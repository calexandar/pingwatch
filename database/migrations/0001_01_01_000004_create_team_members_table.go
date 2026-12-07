package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createTeamMembersTable(ctx context.Context) error {
	return schema.Create(ctx, "team_members", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("team_id").References("teams").CascadeOnDelete()
		table.ForeignID("user_id").References("users").CascadeOnDelete()
		table.String("role").Default("member")
		table.Timestamps()

		table.Unique("team_id", "user_id")
		table.Index("user_id")
	})
}
