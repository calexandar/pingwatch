package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createTeamsTable(ctx context.Context) error {
	return schema.Create(ctx, "teams", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("owner_id").References("users").CascadeOnDelete()
		table.String("name")
		table.Boolean("is_personal").Default(false)
		table.Timestamps()

		table.Index("owner_id")
	})
}
