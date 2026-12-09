package monitorchecks

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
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

	if !monitor.IsActive || monitor.Status == models.MonitorStatusPaused {
		inertia.Flash(r, "status", "Resume the monitor before running a check.")

		return web.RedirectRoute("monitors.show", "monitor", &monitor)
	}

	if err := model.Update(r, &monitor, db.Values{"next_check_at": date.Now(r)}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Check queued.")

	return web.RedirectRoute("monitors.show", "monitor", &monitor)
}
