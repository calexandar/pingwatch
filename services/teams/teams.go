package teams

import (
	"context"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

// Create makes a team and gives the user the owner membership.
func Create(ctx context.Context, user *models.User, name string, personal bool) (*models.Team, error) {
	return db.TransactionValue(ctx, func(ctx context.Context) (*models.Team, error) {
		team := models.Team{Name: name, OwnerID: user.ID, IsPersonal: personal}
		if err := model.Create(ctx, &team); err != nil {
			return nil, err
		}

		member := models.TeamMember{TeamID: team.ID, UserID: user.ID, Role: models.TeamRoleOwner}
		if err := model.Create(ctx, &member); err != nil {
			return nil, err
		}

		return &team, nil
	})
}

// CreatePersonal makes a user's default team and selects it as their current team.
func CreatePersonal(ctx context.Context, user *models.User) (*models.Team, error) {
	team, err := Create(ctx, user, fmt.Sprintf("%s's Team", user.Name), true)
	if err != nil {
		return nil, err
	}

	if err := model.Update(ctx, user, db.Values{"current_team_id": team.ID}); err != nil {
		return nil, err
	}
	user.CurrentTeamID = &team.ID

	return team, nil
}
