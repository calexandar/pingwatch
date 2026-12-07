package bootstrap

import (
	"errors"

	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/db/postgres"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/commands"
	"app/database/migrations"
	"app/database/schema"
	"app/database/seeders"
	"app/jobs"
	"app/listeners"
	"app/models"
	"app/resources"
	"app/routes"
	"app/services"
)

func Options() laravel.Options {
	return laravel.Options{
		Routes: laravel.Routes{
			Web:      routes.Web,
			API:      routes.API,
			Channels: routes.Channels,
			Health:   "/up",
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(auth.Session[models.User]{})

			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},
		Views: resources.Views,

		Drivers:    []db.Driver{postgres.Driver},
		Migrations: migrations.All,
		Schema:     schema.Dumps,
		Seeders:    seeders.All,

		Commands:  commands.All,
		Schedule:  commands.Schedule,
		Listeners: listeners.All,
		Jobs:      jobs.All,

		Services: laravel.BuildServices(services.New),
	}
}

func share(r *web.Request) (inertia.Props, error) {
	props := inertia.Props{
		"name":   config.From(r).App.Name,
		"status": r.Session().Get("status"),
	}

	user := models.CurrentUser(r)
	if user == nil {
		return props, nil
	}

	if err := model.Load(r, user, "teams", "current_team"); err != nil {
		return nil, err
	}

	props["auth"] = inertia.Props{"user": user}
	props["currentTeam"] = user.CurrentTeam
	props["teams"] = user.Teams

	if user.CurrentTeamID != nil {
		role, err := model.Query[models.TeamMember]().
			WhereEq("team_id", *user.CurrentTeamID).
			WhereEq("user_id", user.ID).
			Value[string](r, "role")
		if _, missing := errors.AsType[*db.NotFoundError](err); err != nil && !missing {
			return nil, err
		}
		if err == nil {
			props["currentTeamRole"] = role
		}
	}

	return props, nil
}
