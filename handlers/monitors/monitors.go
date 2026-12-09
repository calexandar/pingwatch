package monitors

import (
	"context"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
	"app/services/monitoring"
)

const unsafeURLMessage = "The URL must point to a public HTTP or HTTPS address."

type MonitorInput struct {
	Name                string `json:"name"`
	URL                 string `json:"url"`
	Method              string `json:"method"`
	IntervalSeconds     int    `json:"interval_seconds"`
	TimeoutSeconds      int    `json:"timeout_seconds"`
	ExpectedStatusCodes []int  `json:"expected_status_codes"`
	FailureThreshold    int    `json:"failure_threshold"`
	RecoveryThreshold   int    `json:"recovery_threshold"`
}

func (f *MonitorInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.URL, rule.Required, rule.URL, rule.Max(2048)),
		rule.Field(&f.Method, rule.Required, rule.In(
			models.MonitorMethodGet,
			models.MonitorMethodHead,
			models.MonitorMethodPost,
		)),
		rule.Field(&f.IntervalSeconds, rule.Required, rule.In(
			models.MonitorInterval30Seconds,
			models.MonitorInterval1Minute,
			models.MonitorInterval5Minutes,
			models.MonitorInterval15Minutes,
			models.MonitorInterval30Minutes,
			models.MonitorInterval60Minutes,
		)),
		rule.Field(&f.TimeoutSeconds, rule.Required, rule.Between(1, 60)),
		rule.Field(&f.ExpectedStatusCodes,
			rule.Required,
			rule.List,
			rule.Max(20),
			rule.Func(statusCodesInRange),
		),
		rule.Field(&f.FailureThreshold, rule.Required, rule.Between(1, 20)),
		rule.Field(&f.RecoveryThreshold, rule.Required, rule.Between(1, 20)),
	)
}

func statusCodesInRange(_ context.Context, field validation.Field) error {
	value, ok := field.Bound()
	if !ok {
		return nil
	}

	codes, ok := value.([]int)
	if !ok {
		return nil
	}

	for _, code := range codes {
		if code < 100 || code > 599 {
			return field.Fail("Each status code must be between 100 and 599.")
		}
	}

	return nil
}

func Index(r *web.Request) *web.Response {
	monitors := []models.Monitor{}

	user := models.CurrentUser(r)
	if user != nil && user.CurrentTeamID != nil {
		member, err := model.Query[models.TeamMember]().
			WhereEq("team_id", *user.CurrentTeamID).
			WhereEq("user_id", user.ID).
			Exists(r)
		if err != nil {
			return web.Fail(err)
		}

		if member {
			monitors, err = model.Query[models.Monitor]().
				WhereEq("team_id", *user.CurrentTeamID).
				OrderBy("name").
				OrderBy("id").
				Get(r)
			if err != nil {
				return web.Fail(err)
			}
		}
	}

	return inertia.Render("monitors/index", inertia.Props{"monitors": monitors})
}

func Create(r *web.Request) *web.Response {
	if _, err := currentTeam(r); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("monitors/create")
}

func Store(r *web.Request) *web.Response {
	team, err := currentTeam(r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[MonitorInput]()
	if err != nil {
		return web.Fail(err)
	}

	if err := monitoring.ValidateURL(r, form.URL); err != nil {
		return web.Invalid("url", unsafeURLMessage)
	}

	now := date.Now(r)
	monitor := models.Monitor{
		TeamID:              team.ID,
		Name:                form.Name,
		URL:                 form.URL,
		Method:              form.Method,
		IntervalSeconds:     form.IntervalSeconds,
		TimeoutSeconds:      form.TimeoutSeconds,
		ExpectedStatusCodes: db.NewJSON(form.ExpectedStatusCodes),
		FailureThreshold:    form.FailureThreshold,
		RecoveryThreshold:   form.RecoveryThreshold,
		Status:              models.MonitorStatusPending,
		NextCheckAt:         now,
		IsActive:            true,
	}

	if err := model.Create(r, &monitor); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Monitor created.")

	return web.RedirectRoute("monitors.show", "monitor", &monitor)
}

func Show(r *web.Request) *web.Response {
	monitor, err := model.FromRoute[models.Monitor](r, "monitor")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ViewMonitor(&monitor)); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("monitors/show", inertia.Props{"monitor": monitor})
}

func Edit(r *web.Request) *web.Response {
	monitor, err := model.FromRoute[models.Monitor](r, "monitor")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ManageMonitor(&monitor)); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("monitors/edit", inertia.Props{"monitor": monitor})
}

func Update(r *web.Request) *web.Response {
	monitor, err := model.FromRoute[models.Monitor](r, "monitor")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ManageMonitor(&monitor)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[MonitorInput]()
	if err != nil {
		return web.Fail(err)
	}

	if err := monitoring.ValidateURL(r, form.URL); err != nil {
		return web.Invalid("url", unsafeURLMessage)
	}

	err = model.Update(r, &monitor, db.Values{
		"name":                  form.Name,
		"url":                   form.URL,
		"method":                form.Method,
		"interval_seconds":      form.IntervalSeconds,
		"timeout_seconds":       form.TimeoutSeconds,
		"expected_status_codes": db.NewJSON(form.ExpectedStatusCodes),
		"failure_threshold":     form.FailureThreshold,
		"recovery_threshold":    form.RecoveryThreshold,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Monitor updated.")

	return web.RedirectRoute("monitors.show", "monitor", &monitor)
}

func Destroy(r *web.Request) *web.Response {
	monitor, err := model.FromRoute[models.Monitor](r, "monitor")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ManageMonitor(&monitor)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &monitor); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Monitor deleted.")

	return web.RedirectRoute("monitors.index")
}

func currentTeam(r *web.Request) (models.Team, error) {
	user := models.CurrentUser(r)
	if user == nil || user.CurrentTeamID == nil {
		return models.Team{}, auth.DenyAsNotFound()
	}

	team, err := model.Find[models.Team](r, *user.CurrentTeamID)
	if err != nil {
		return models.Team{}, err
	}

	if err := auth.Authorize(r, policies.ViewTeam(&team)); err != nil {
		return models.Team{}, err
	}

	return team, nil
}
