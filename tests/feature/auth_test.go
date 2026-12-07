package feature_test

import (
	"net/url"
	"strings"
	"testing"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/mailtest"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanRegisterAndReceiveAPersonalTeam(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {"Taylor Otwell"},
		"email":                 {"Taylor@Example.com"},
		"password":              {"password"},
		"password_confirmation": {"password"},
	}).AssertRedirect("/dashboard").AssertAuthenticated()

	user, err := model.Query[models.User]().WhereEq("email", "taylor@example.com").First(client.Context())
	if err != nil {
		t.Fatalf("finding the registered user: %v", err)
	}

	if user.CurrentTeamID == nil {
		t.Fatal("the registered user has no current team")
	}

	team, err := model.Find[models.Team](client.Context(), *user.CurrentTeamID)
	if err != nil {
		t.Fatalf("finding the personal team: %v", err)
	}

	if !team.IsPersonal || team.OwnerID != user.ID || team.Name != "Taylor Otwell's Team" {
		t.Errorf("personal team = %+v, want an owned personal team named after the user", team)
	}

	client.AssertDatabaseHas("team_members", db.Values{
		"team_id": team.ID,
		"user_id": user.ID,
		"role":    models.TeamRoleOwner,
	})

	client.Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("auth.user.email", "taylor@example.com").
		AssertProp("currentTeam.id", team.ID)
}

func TestGuestsAreRedirectedToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login").AssertInertia("auth/Login")
}

func TestUsersCanLogInAndOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")

	client.Post("/logout", nil).AssertRedirect("/").AssertGuest()

	client.Get("/dashboard").AssertRedirect("/login")
}

func TestInvalidCredentialsAreRejected(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.From("/login").Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"not-the-password"},
	}).AssertInertia("auth/Login").AssertProp("errors.email", "These credentials do not match our records.").
		AssertGuest()
}

func TestGuestAuthPagesRender(t *testing.T) {
	client := tests.New(t)

	pages := map[string]string{
		"/register":        "auth/Register",
		"/forgot-password": "auth/ForgotPassword",
		"/reset-password/test-token?email=taylor%40example.com": "auth/ResetPassword",
	}

	for path, component := range pages {
		t.Run(path, func(t *testing.T) {
			client.Get(path).AssertOK().AssertInertia(component)
		})
	}
}

func TestUsersCanResetTheirPassword(t *testing.T) {
	client := tests.New(t)
	mail := mailtest.New(client)
	user := client.Create(factories.User)

	client.From("/forgot-password").Post("/forgot-password", url.Values{
		"email": {user.Email},
	}).AssertRedirectBack()

	queued := mail.Queued[auth.ResetPasswordEmail]()
	if len(queued) != 1 {
		t.Fatalf("queued %d password reset emails, want 1", len(queued))
	}

	link, err := url.Parse(queued[0].Mailable.URL)
	if err != nil {
		t.Fatalf("parsing the reset link: %v", err)
	}

	token := strings.TrimPrefix(link.Path, "/reset-password/")
	if token == "" || token == link.Path {
		t.Fatalf("the reset link %q doesn't carry a token", queued[0].Mailable.URL)
	}

	client.Post("/reset-password", url.Values{
		"token":                 {token},
		"email":                 {user.Email},
		"password":              {"new-password"},
		"password_confirmation": {"new-password"},
	}).AssertRedirect("/login")

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"new-password"},
	}).AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)
}
