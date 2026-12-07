package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/mail"
)

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CurrentTeamID   *int64     `json:"current_team_id"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`

	CurrentTeam *Team  `json:"current_team,omitzero" model:"belongs_to,foreign_key=current_team_id"`
	Teams       []Team `json:"teams,omitzero" model:"belongs_to_many,table=team_members,parent_column=user_id,related_column=team_id"`
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func (u User) MailAddress() mail.Address {
	return mail.Address{Name: u.Name, Email: u.Email}
}
