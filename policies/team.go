package policies

import (
	"context"

	"go.laravel.com/auth"
	"go.laravel.com/model"

	"app/models"
)

// ViewTeam allows only members of the team, hiding other teams behind a 404.
func ViewTeam(team *models.Team) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		member, err := model.Query[models.TeamMember]().
			WhereEq("team_id", team.ID).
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
