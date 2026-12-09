package models

import (
	"time"

	"go.laravel.com/db"
)

const (
	MonitorMethodGet  = "GET"
	MonitorMethodHead = "HEAD"
	MonitorMethodPost = "POST"

	MonitorStatusPending  = "pending"
	MonitorStatusUp       = "up"
	MonitorStatusDegraded = "degraded"
	MonitorStatusDown     = "down"
	MonitorStatusPaused   = "paused"

	MonitorInterval30Seconds = 30
	MonitorInterval1Minute   = 60
	MonitorInterval5Minutes  = 300
	MonitorInterval15Minutes = 900
	MonitorInterval30Minutes = 1800
	MonitorInterval60Minutes = 3600
)

// Monitor describes a URL that Pulse checks on a schedule.
type Monitor struct {
	ID                   int64          `json:"id"`
	TeamID               int64          `json:"team_id"`
	Name                 string         `json:"name"`
	URL                  string         `json:"url"`
	Method               string         `json:"method" db:",default"`
	IntervalSeconds      int            `json:"interval_seconds"`
	TimeoutSeconds       int            `json:"timeout_seconds"`
	ExpectedStatusCodes  db.JSON[[]int] `json:"expected_status_codes"`
	FailureThreshold     int            `json:"failure_threshold"`
	RecoveryThreshold    int            `json:"recovery_threshold"`
	Status               string         `json:"status" db:",default"`
	ConsecutiveFailures  int            `json:"consecutive_failures"`
	ConsecutiveSuccesses int            `json:"consecutive_successes"`
	LastCheckedAt        *time.Time     `json:"last_checked_at"`
	NextCheckAt          time.Time      `json:"next_check_at"`
	LastResponseTimeMS   *int           `json:"last_response_time_ms"`
	IsActive             bool           `json:"is_active" db:",default"`
	CreatedAt            time.Time      `json:"created_at"`
	UpdatedAt            time.Time      `json:"updated_at"`

	Team *Team `json:"team,omitzero" model:"belongs_to"`
}
