package feature_test

import (
	"fmt"
	"net/url"
	"slices"
	"strconv"
	"testing"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanCreateMonitors(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")

	client.ActingAs(&user).Get("/monitors/create").AssertOK().AssertInertia("monitors/create")

	response := client.ActingAs(&user).
		Post("/monitors", monitorForm("https://8.8.8.8/health"))

	monitor, err := model.Query[models.Monitor]().
		WhereEq("team_id", team.ID).
		First(client.Context())
	if err != nil {
		t.Fatalf("finding the created monitor: %v", err)
	}

	response.AssertRedirect(fmt.Sprintf("/monitors/%d", monitor.ID))

	if monitor.Name != "API health" || monitor.URL != "https://8.8.8.8/health" {
		t.Errorf("monitor = %+v, want the submitted name and URL", monitor)
	}
	if monitor.TeamID != team.ID || monitor.Method != models.MonitorMethodGet {
		t.Errorf("monitor team/method = %d/%s, want %d/GET", monitor.TeamID, monitor.Method, team.ID)
	}
	if monitor.IntervalSeconds != models.MonitorInterval5Minutes || monitor.TimeoutSeconds != 10 {
		t.Errorf("monitor interval/timeout = %d/%d, want 300/10", monitor.IntervalSeconds, monitor.TimeoutSeconds)
	}
	if !slices.Equal(monitor.ExpectedStatusCodes.V, []int{200, 204}) {
		t.Errorf("expected status codes = %v, want [200 204]", monitor.ExpectedStatusCodes.V)
	}
	if monitor.Status != models.MonitorStatusPending || !monitor.IsActive || monitor.NextCheckAt.IsZero() {
		t.Errorf("monitor status/active/next check = %s/%t/%v, want pending/true/a scheduled check", monitor.Status, monitor.IsActive, monitor.NextCheckAt)
	}

	client.AssertDatabaseHas("monitors", db.Values{
		"id":        monitor.ID,
		"team_id":   team.ID,
		"name":      "API health",
		"is_active": true,
		"status":    models.MonitorStatusPending,
	})

	client.ActingAs(&user).
		Get(fmt.Sprintf("/monitors/%d", monitor.ID)).
		AssertOK().
		AssertInertia("monitors/show").
		AssertProp("monitor.id", monitor.ID).
		AssertProp("monitor.name", "API health")
}

func TestMonitorsAcceptJSONPayloadsFromInertia(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")

	response := client.ActingAs(&user).PostJSON("/monitors", map[string]any{
		"name":                  "JSON monitor",
		"url":                   "https://1.1.1.1/health",
		"method":                models.MonitorMethodPost,
		"interval_seconds":      models.MonitorInterval1Minute,
		"timeout_seconds":       5,
		"expected_status_codes": []int{200, 202},
		"failure_threshold":     2,
		"recovery_threshold":    1,
	})

	created, err := model.Query[models.Monitor]().WhereEq("team_id", team.ID).First(client.Context())
	if err != nil {
		t.Fatalf("finding the created monitor: %v", err)
	}

	response.AssertRedirect(fmt.Sprintf("/monitors/%d", created.ID))

	if created.Method != models.MonitorMethodPost || created.IntervalSeconds != models.MonitorInterval1Minute {
		t.Errorf("monitor method/interval = %q/%d, want POST/%d", created.Method, created.IntervalSeconds, models.MonitorInterval1Minute)
	}
	if !slices.Equal(created.ExpectedStatusCodes.V, []int{200, 202}) {
		t.Errorf("expected status codes = %v, want [200 202]", created.ExpectedStatusCodes.V)
	}
}

func TestMonitorIndexListsOnlyTheCurrentTeamsMonitors(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")
	_, otherTeam := userWithTeam(t, client, "Other Team")

	createMonitor(t, client, team.ID, "Mine")
	createMonitor(t, client, otherTeam.ID, "Theirs")
	createMonitor(t, client, otherTeam.ID, "Also theirs")

	response := client.ActingAs(&user).
		Get("/monitors").
		AssertOK().
		AssertInertia("monitors/index")

	monitors := response.Prop[[]models.Monitor]("monitors")
	if len(monitors) != 1 || monitors[0].Name != "Mine" {
		t.Errorf("monitors = %+v, want only the current team's monitor", monitors)
	}
}

func TestUsersCanUpdateMonitors(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")
	monitor := createMonitor(t, client, team.ID, "Old name")
	show := fmt.Sprintf("/monitors/%d", monitor.ID)

	client.ActingAs(&user).
		Get(show+"/edit").
		AssertOK().
		AssertInertia("monitors/edit").
		AssertProp("monitor.id", monitor.ID)

	form := monitorForm("https://1.1.1.1/status")
	form.Set("name", "New name")
	form.Set("method", models.MonitorMethodHead)
	form.Set("interval_seconds", strconv.Itoa(models.MonitorInterval15Minutes))
	form.Set("timeout_seconds", "15")
	form.Set("failure_threshold", "4")
	form.Set("recovery_threshold", "3")
	form["expected_status_codes[]"] = []string{"200", "301"}

	client.ActingAs(&user).Put(show, form).AssertRedirect(show)

	updated, err := model.Find[models.Monitor](client.Context(), monitor.ID)
	if err != nil {
		t.Fatalf("reloading the monitor: %v", err)
	}

	if updated.Name != "New name" || updated.URL != "https://1.1.1.1/status" {
		t.Errorf("monitor name/URL = %q/%q, want the submitted values", updated.Name, updated.URL)
	}
	if updated.Method != models.MonitorMethodHead || updated.IntervalSeconds != models.MonitorInterval15Minutes {
		t.Errorf("monitor method/interval = %q/%d, want HEAD/%d", updated.Method, updated.IntervalSeconds, models.MonitorInterval15Minutes)
	}
	if updated.TimeoutSeconds != 15 || updated.FailureThreshold != 4 || updated.RecoveryThreshold != 3 {
		t.Errorf("monitor timeouts = %d/%d/%d, want 15/4/3", updated.TimeoutSeconds, updated.FailureThreshold, updated.RecoveryThreshold)
	}
	if !slices.Equal(updated.ExpectedStatusCodes.V, []int{200, 301}) {
		t.Errorf("expected status codes = %v, want [200 301]", updated.ExpectedStatusCodes.V)
	}
}

func TestUsersCanDeleteMonitors(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")
	monitor := createMonitor(t, client, team.ID, "Temporary")

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/monitors/%d", monitor.ID)).
		AssertRedirect("/monitors")

	client.AssertDatabaseMissing("monitors", db.Values{"id": monitor.ID})
}

func TestUsersCanPauseAndResumeMonitors(t *testing.T) {
	client := tests.New(t)
	user, team := userWithTeam(t, client, "Acme Monitoring")
	monitor := client.Create(factories.Monitor, func(monitor *models.Monitor) {
		monitor.TeamID = team.ID
		monitor.Status = models.MonitorStatusUp
		monitor.IsActive = true
		monitor.ConsecutiveFailures = 2
		monitor.ConsecutiveSuccesses = 1
	})
	show := fmt.Sprintf("/monitors/%d", monitor.ID)

	client.ActingAs(&user).Post(show+"/pause", nil).AssertRedirect(show)

	paused, err := model.Find[models.Monitor](client.Context(), monitor.ID)
	if err != nil {
		t.Fatalf("reloading the paused monitor: %v", err)
	}
	if paused.IsActive || paused.Status != models.MonitorStatusPaused {
		t.Errorf("paused monitor active/status = %t/%s, want false/paused", paused.IsActive, paused.Status)
	}

	client.ActingAs(&user).Post(show+"/resume", nil).AssertRedirect(show)

	resumed, err := model.Find[models.Monitor](client.Context(), monitor.ID)
	if err != nil {
		t.Fatalf("reloading the resumed monitor: %v", err)
	}
	if !resumed.IsActive || resumed.Status != models.MonitorStatusPending {
		t.Errorf("resumed monitor active/status = %t/%s, want true/pending", resumed.IsActive, resumed.Status)
	}
	if resumed.ConsecutiveFailures != 0 || resumed.ConsecutiveSuccesses != 0 {
		t.Errorf("resumed counters = %d/%d, want 0/0", resumed.ConsecutiveFailures, resumed.ConsecutiveSuccesses)
	}
}

func TestUsersCanQueueAManualCheck(t *testing.T) {
	client := tests.New(t).FreezeSecond()
	user, team := userWithTeam(t, client, "Acme Monitoring")
	now := client.Now()

	monitor := client.Create(factories.Monitor, func(monitor *models.Monitor) {
		monitor.TeamID = team.ID
		monitor.Status = models.MonitorStatusUp
		monitor.IsActive = true
		monitor.NextCheckAt = now.Add(time.Hour)
	})
	show := fmt.Sprintf("/monitors/%d", monitor.ID)

	client.ActingAs(&user).Post(show+"/check", nil).AssertRedirect(show)

	checked, err := model.Find[models.Monitor](client.Context(), monitor.ID)
	if err != nil {
		t.Fatalf("reloading the checked monitor: %v", err)
	}
	if !checked.NextCheckAt.Equal(now) {
		t.Errorf("next check = %v, want %v", checked.NextCheckAt, now)
	}
}

func TestPausedMonitorsDoNotQueueChecks(t *testing.T) {
	client := tests.New(t).FreezeSecond()
	user, team := userWithTeam(t, client, "Acme Monitoring")
	later := client.Now().Add(time.Hour)

	monitor := client.Create(factories.Monitor, func(monitor *models.Monitor) {
		monitor.TeamID = team.ID
		monitor.Status = models.MonitorStatusPaused
		monitor.IsActive = false
		monitor.NextCheckAt = later
	})
	show := fmt.Sprintf("/monitors/%d", monitor.ID)

	client.ActingAs(&user).Post(show+"/check", nil).AssertRedirect(show)

	checked, err := model.Find[models.Monitor](client.Context(), monitor.ID)
	if err != nil {
		t.Fatalf("reloading the paused monitor: %v", err)
	}
	if !checked.NextCheckAt.Equal(later) {
		t.Errorf("paused monitor next check = %v, want %v", checked.NextCheckAt, later)
	}
}

func TestUsersCannotManageAnotherTeamsMonitors(t *testing.T) {
	client := tests.New(t)
	_, team := userWithTeam(t, client, "Acme Monitoring")
	outsider, _ := userWithTeam(t, client, "Other Team")

	monitor := createMonitor(t, client, team.ID, "Private")
	show := fmt.Sprintf("/monitors/%d", monitor.ID)

	client.ActingAs(&outsider).Get(show).AssertNotFound()
	client.ActingAs(&outsider).Get(show + "/edit").AssertNotFound()
	client.ActingAs(&outsider).Put(show, monitorForm("https://1.1.1.1/")).AssertNotFound()
	client.ActingAs(&outsider).Delete(show).AssertNotFound()
	client.ActingAs(&outsider).Post(show+"/pause", nil).AssertNotFound()
	client.ActingAs(&outsider).Post(show+"/resume", nil).AssertNotFound()
	client.ActingAs(&outsider).Post(show+"/check", nil).AssertNotFound()

	response := client.ActingAs(&outsider).
		Get("/monitors").
		AssertOK().
		AssertInertia("monitors/index")

	if monitors := response.Prop[[]models.Monitor]("monitors"); len(monitors) != 0 {
		t.Errorf("monitors = %+v, want none for the outsider", monitors)
	}

	client.AssertDatabaseHas("monitors", db.Values{"id": monitor.ID, "team_id": team.ID})
}

func TestMonitorValidationRejectsInvalidConfiguration(t *testing.T) {
	client := tests.New(t)
	user, _ := userWithTeam(t, client, "Acme Monitoring")

	client.ActingAs(&user).
		From("/monitors/create").
		Post("/monitors", url.Values{
			"name":                    {""},
			"url":                     {"ftp://8.8.8.8"},
			"method":                  {"DELETE"},
			"interval_seconds":        {"10"},
			"timeout_seconds":         {"0"},
			"expected_status_codes[]": {},
			"failure_threshold":       {"0"},
			"recovery_threshold":      {"0"},
		}).
		AssertRedirectBackWithErrors(
			"name",
			"url",
			"method",
			"interval_seconds",
			"timeout_seconds",
			"expected_status_codes",
			"failure_threshold",
			"recovery_threshold",
		)

	client.AssertDatabaseEmpty("monitors")
}

func TestMonitorValidationRejectsOutOfRangeStatusCodes(t *testing.T) {
	client := tests.New(t)
	user, _ := userWithTeam(t, client, "Acme Monitoring")

	form := monitorForm("https://8.8.8.8/health")
	form["expected_status_codes[]"] = []string{"200", "600"}

	client.ActingAs(&user).
		From("/monitors/create").
		Post("/monitors", form).
		AssertRedirectBackWithErrors("expected_status_codes")

	client.AssertDatabaseEmpty("monitors")
}

func TestMonitorURLValidationRejectsUnsafeDestinations(t *testing.T) {
	client := tests.New(t)
	user, _ := userWithTeam(t, client, "Acme Monitoring")

	unsafe := []string{
		"http://localhost/",
		"http://127.0.0.1/",
		"http://10.0.0.1/",
		"http://192.168.1.1/",
		"http://169.254.169.254/latest/meta-data/",
		"http://100.64.0.1/",
		"http://[::1]/",
		"http://metadata.google.internal/",
		"http://user:password@8.8.8.8/",
	}

	for i, target := range unsafe {
		t.Run(strconv.Itoa(i), func(t *testing.T) {
			client.ActingAs(&user).
				From("/monitors/create").
				Post("/monitors", monitorForm(target)).
				AssertRedirectBackWithErrors("url")
		})
	}

	client.AssertDatabaseEmpty("monitors")
}

func TestGuestsCannotManageMonitors(t *testing.T) {
	client := tests.New(t)

	client.Get("/monitors").AssertRedirect("/login")
	client.Get("/monitors/create").AssertRedirect("/login")
}

func monitorForm(target string) url.Values {
	return url.Values{
		"name":                    {"API health"},
		"url":                     {target},
		"method":                  {models.MonitorMethodGet},
		"interval_seconds":        {strconv.Itoa(models.MonitorInterval5Minutes)},
		"timeout_seconds":         {"10"},
		"expected_status_codes[]": {"200", "204"},
		"failure_threshold":       {"3"},
		"recovery_threshold":      {"2"},
	}
}

func createMonitor(t *testing.T, client *laraveltest.Client, teamID int64, name string) models.Monitor {
	t.Helper()

	return client.Create(factories.Monitor, func(monitor *models.Monitor) {
		monitor.TeamID = teamID
		monitor.Name = name
	})
}
