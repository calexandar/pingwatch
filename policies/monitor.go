package policies

import (
	"context"

	"go.laravel.com/auth"
	"go.laravel.com/model"

	"app/models"
)

// ViewMonitor allows members of the monitor's team to see it.
func ViewMonitor(monitor *models.Monitor) auth.Ability[models.User] {
	return memberOfMonitorTeam(monitor)
}

// ManageMonitor allows members of the monitor's team to change it, hiding
// other teams' monitors behind a 404.
func ManageMonitor(monitor *models.Monitor) auth.Ability[models.User] {
	return memberOfMonitorTeam(monitor)
}

func memberOfMonitorTeam(monitor *models.Monitor) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		member, err := model.Query[models.TeamMember]().
			WhereEq("team_id", monitor.TeamID).
			WhereEq("user_id", user.ID).
			Exists(ctx)
		if err != nil {
			return err
		}

		if !member {
			return auth.DenyAsNotFound()
		}

		return nil
	}
}
