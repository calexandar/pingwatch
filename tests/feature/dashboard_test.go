package feature_test

import (
	"testing"

	"app/models"
	"app/tests"
)

func TestTheDashboardSharesTheCurrentTeam(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")

	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("auth.user.email", user.Email).
		AssertProp("currentTeam.id", team.ID).
		AssertProp("currentTeamRole", models.TeamRoleOwner).
		AssertProp("teams.0.id", team.ID)
}

func TestNavigationPagesRender(t *testing.T) {
	client := tests.New(t)
	user, _ := userWithTeam(t, client, "Acme Monitoring")
	auth := client.ActingAs(&user)

	pages := map[string]string{
		"/dashboard":    "Dashboard",
		"/monitors":     "monitors/index",
		"/incidents":    "Incidents/Index",
		"/status-pages": "StatusPages/Index",
		"/integrations": "Integrations/Index",
		"/settings":     "Settings/Index",
	}

	for path, component := range pages {
		t.Run(path, func(t *testing.T) {
			auth.Get(path).AssertOK().AssertInertia(component)
		})
	}
}
