package teams

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
)

func Show(r *web.Request) *web.Response {
	team, err := model.Query[models.Team]().
		With("owner", "memberships.user").
		FromRoute(r, "team")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ViewTeam(&team)); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Teams/Show", inertia.Props{"team": team})
}

func Switch(r *web.Request) *web.Response {
	team, err := model.FromRoute[models.Team](r, "team")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.ViewTeam(&team)); err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)

	if err := model.Update(r, user, db.Values{"current_team_id": team.ID}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Switched to "+team.Name+".")

	return web.RedirectRoute("dashboard")
}
