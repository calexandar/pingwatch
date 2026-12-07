package feature_test

import (
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

// newTeam creates a team owned by user with user as its owner member.
func newTeam(t *testing.T, client *laraveltest.Client, user *models.User, name string, personal bool) models.Team {
	t.Helper()

	team := client.Create(factories.Team, func(team *models.Team) {
		team.Name = name
		team.OwnerID = user.ID
		team.IsPersonal = personal
	})

	client.Create(factories.TeamMember, func(member *models.TeamMember) {
		member.TeamID = team.ID
		member.UserID = user.ID
		member.Role = models.TeamRoleOwner
	})

	return team
}

// addMember adds user to team with the given role.
func addMember(t *testing.T, client *laraveltest.Client, team models.Team, user models.User, role string) models.TeamMember {
	t.Helper()

	return client.Create(factories.TeamMember, func(member *models.TeamMember) {
		member.TeamID = team.ID
		member.UserID = user.ID
		member.Role = role
	})
}

// userWithTeam creates a user whose current team is their own personal team.
func userWithTeam(t *testing.T, client *laraveltest.Client, name string) (models.User, models.Team) {
	t.Helper()

	user := client.Create(factories.User)
	team := newTeam(t, client, &user, name, true)

	if err := model.Update(client.Context(), &user, db.Values{"current_team_id": team.ID}); err != nil {
		t.Fatalf("setting the user's current team: %v", err)
	}
	user.CurrentTeamID = &team.ID

	return user, team
}
