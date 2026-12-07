package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var TeamMember = factory.New(func(*factory.Faker) models.TeamMember {
	return models.TeamMember{Role: models.TeamRoleMember}
})
