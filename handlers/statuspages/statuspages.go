package statuspages

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Index(*web.Request) *web.Response {
	return inertia.Render("StatusPages/Index")
}
