package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "0001_01_01_000003_create_teams_table", Run: createTeamsTable},
	{Name: "0001_01_01_000004_create_team_members_table", Run: createTeamMembersTable},
	{Name: "0001_01_01_000005_add_current_team_id_to_users_table", Run: addCurrentTeamIDToUsersTable},
	{Name: "0001_01_01_000006_create_monitors_table", Run: createMonitorsTable},
}
