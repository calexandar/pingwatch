package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createMonitorsTable(ctx context.Context) error {
	return schema.Create(ctx, "monitors", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("team_id").References("teams").CascadeOnDelete()
		table.String("name")
		table.Text("url")
		table.String("method").Default("GET")
		table.Integer("interval_seconds").Default(300)
		table.Integer("timeout_seconds").Default(10)
		table.JSON("expected_status_codes").Default("[]")
		table.Integer("failure_threshold").Default(3)
		table.Integer("recovery_threshold").Default(2)
		table.String("status").Default("pending")
		table.Integer("consecutive_failures").Default(0)
		table.Integer("consecutive_successes").Default(0)
		table.Timestamp("last_checked_at").Nullable()
		table.Timestamp("next_check_at")
		table.Integer("last_response_time_ms").Nullable()
		table.Boolean("is_active").Default(true)
		table.Timestamps()

		table.Index("team_id")
		table.Index("status")
		table.Index("is_active")
		table.Index("next_check_at")
	})
}
