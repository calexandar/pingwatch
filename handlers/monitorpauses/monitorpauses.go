package monitorpauses

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
)

func Store(r *web.Request) *web.Response {
	monitor, err := model.FromRoute[models.Monitor](r, "monitor")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ManageMonitor(&monitor)); err != nil {
		return web.Fail(err)
	}

	err = model.Update(r, &monitor, db.Values{
		"is_active": false,
		"status":    models.MonitorStatusPaused,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Monitor paused.")

	return web.RedirectRoute("monitors.show", "monitor", &monitor)
}
