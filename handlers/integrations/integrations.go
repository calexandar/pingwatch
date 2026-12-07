package integrations

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Index(*web.Request) *web.Response {
	return inertia.Render("Integrations/Index")
}
