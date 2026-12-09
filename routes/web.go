package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/dashboard"
	"app/handlers/incidents"
	"app/handlers/integrations"
	"app/handlers/monitorchecks"
	"app/handlers/monitorpauses"
	"app/handlers/monitorresumes"
	"app/handlers/monitors"
	"app/handlers/passwords"
	"app/handlers/registrations"
	"app/handlers/sessions"
	"app/handlers/settings"
	"app/handlers/statuspages"
	"app/handlers/teams"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/register", registrations.Create).Name("register")
		route.Post("/register", registrations.Store)

		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)

		route.Get("/forgot-password", passwords.ShowForgotPassword).Name("password.request")
		route.Post("/forgot-password", passwords.SendResetLink).Name("password.email")
		route.Get("/reset-password/{token}", passwords.ShowResetPassword).Name("password.reset")
		route.Post("/reset-password", passwords.ResetPassword).Name("password.update")
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy).Name("logout")

		route.Get("/dashboard", dashboard.Show).Name("dashboard")

		route.Get("/monitors", monitors.Index).Name("monitors.index")
		route.Get("/monitors/create", monitors.Create).Name("monitors.create")
		route.Post("/monitors", monitors.Store).Name("monitors.store")
		route.Get("/monitors/{monitor}", monitors.Show).Name("monitors.show")
		route.Get("/monitors/{monitor}/edit", monitors.Edit).Name("monitors.edit")
		route.Put("/monitors/{monitor}", monitors.Update).Name("monitors.update")
		route.Delete("/monitors/{monitor}", monitors.Destroy).Name("monitors.destroy")
		route.Post("/monitors/{monitor}/pause", monitorpauses.Store).Name("monitors.pause")
		route.Post("/monitors/{monitor}/resume", monitorresumes.Store).Name("monitors.resume")
		route.Post("/monitors/{monitor}/check", monitorchecks.Store).Name("monitors.check")

		route.Get("/incidents", incidents.Index).Name("incidents.index")
		route.Get("/status-pages", statuspages.Index).Name("status-pages.index")
		route.Get("/integrations", integrations.Index).Name("integrations.index")
		route.Get("/settings", settings.Index).Name("settings.index")

		route.Get("/teams/{team}", teams.Show).Name("teams.show")
		route.Post("/teams/{team}/switch", teams.Switch).Name("teams.switch")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
