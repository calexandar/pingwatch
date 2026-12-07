package models

import "time"

type Team struct {
	ID         int64     `json:"id"`
	Name       string    `json:"name"`
	OwnerID    int64     `json:"owner_id"`
	IsPersonal bool      `json:"is_personal" db:",default"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`

	Owner       *User        `json:"owner,omitzero" model:"belongs_to"`
	Memberships []TeamMember `json:"memberships,omitzero" model:"has_many"`
}
