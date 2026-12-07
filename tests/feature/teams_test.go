package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestTeamMembersCanViewTheirTeam(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	team := newTeam(t, client, &owner, "Acme Monitoring", false)
	member := client.Create(factories.User)
	addMember(t, client, team, member, models.TeamRoleMember)

	response := client.ActingAs(&member).
		Get(fmt.Sprintf("/teams/%d", team.ID)).
		AssertOK().
		AssertInertia("Teams/Show").
		AssertProp("team.id", team.ID).
		AssertProp("team.name", "Acme Monitoring").
		AssertProp("team.owner.email", owner.Email)

	memberships := response.Prop[[]models.TeamMember]("team.memberships")
	if len(memberships) != 2 {
		t.Fatalf("the page has %d memberships, want 2", len(memberships))
	}

	roles := map[string]string{}
	for _, membership := range memberships {
		if membership.User == nil {
			t.Fatalf("membership %d has no loaded user", membership.ID)
		}
		roles[membership.User.Email] = membership.Role
	}

	if roles[owner.Email] != models.TeamRoleOwner || roles[member.Email] != models.TeamRoleMember {
		t.Errorf("membership roles = %v, want the owner and member roles", roles)
	}
}

func TestUsersCannotViewATeamTheyDontBelongTo(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	team := newTeam(t, client, &owner, "Private Team", false)
	outsider := client.Create(factories.User)

	client.ActingAs(&outsider).
		Get(fmt.Sprintf("/teams/%d", team.ID)).
		AssertNotFound()
}

func TestUsersCanSwitchTheirCurrentTeam(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	personal := newTeam(t, client, &user, "Personal", true)
	other := newTeam(t, client, &user, "Acme Monitoring", false)

	if err := model.Update(client.Context(), &user, db.Values{"current_team_id": personal.ID}); err != nil {
		t.Fatalf("setting the user's current team: %v", err)
	}

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/dashboard")

	client.Post(fmt.Sprintf("/teams/%d/switch", other.ID), nil).AssertRedirect("/dashboard")

	client.Get("/dashboard").
		AssertOK().
		AssertProp("currentTeam.id", other.ID)

	client.AssertDatabaseHas("users", db.Values{"id": user.ID, "current_team_id": other.ID})
}

func TestUsersCannotSwitchToATeamTheyDontBelongTo(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	otherOwner := client.Create(factories.User)
	foreign := newTeam(t, client, &otherOwner, "Foreign Team", false)

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/dashboard")

	client.Post(fmt.Sprintf("/teams/%d/switch", foreign.ID), nil).AssertNotFound()

	client.Get("/dashboard").AssertOK().AssertProp("currentTeam", nil)
}
