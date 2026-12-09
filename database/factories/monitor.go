package factories

import (
	"go.laravel.com/db"
	"go.laravel.com/factory"

	"app/models"
)

var Monitor = factory.New(func(fake *factory.Faker) models.Monitor {
	return models.Monitor{
		Name:                fake.Company() + " status",
		URL:                 "https://93.184.216.34/health",
		Method:              models.MonitorMethodGet,
		IntervalSeconds:     300,
		TimeoutSeconds:      10,
		ExpectedStatusCodes: db.NewJSON([]int{200}),
		FailureThreshold:    3,
		RecoveryThreshold:   2,
		Status:              models.MonitorStatusPending,
		NextCheckAt:         fake.Now(),
		IsActive:            true,
	}
})
