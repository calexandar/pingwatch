# Pulse — Website Uptime & Latency Monitor
## Implementation Plan for Laravel Go

**Project type:** SaaS Website Monitoring Platform  
**Backend:** Laravel Go  
**Frontend:** React + TypeScript + Inertia  
**Database:** PostgreSQL  
**Cache / Queue:** Redis, where supported by the installed Laravel Go version  
**Styling:** Tailwind CSS 4  
**Charts:** Recharts  
**Architecture:** Modular monolith with asynchronous monitoring workers

---

# 1. Project Vision

Build a production-oriented website uptime and latency monitoring platform that allows users to monitor hundreds of URLs, detect outages, track response times, receive notifications, and manage incidents.

The application should demonstrate the capabilities of Laravel Go:

- Native Go concurrency and goroutines.
- `task.Run` for concurrent independent operations.
- Queued background jobs for reliable health checks.
- Durable workflows for incident escalation.
- Scheduled tasks for recurring monitoring.
- Real-time broadcasting for dashboard updates.
- Strongly typed Go models and request validation.
- React + Inertia for the frontend.

The application must be designed as a real SaaS product, not a demonstration or a basic CRUD application.

## Core product features

1. User authentication and team management.
2. Website and API endpoint monitoring.
3. Configurable monitoring intervals.
4. Concurrent HTTP health checks.
5. Response time and uptime tracking.
6. Automatic incident detection.
7. Durable incident escalation workflows.
8. Email notifications.
9. Real-time dashboard updates.
10. Historical performance analytics.
11. Public status pages.
12. Subscription and usage management.

---

# 2. Mandatory Development Instructions

Before implementing anything, inspect the existing project.

## Repository inspection

1. Inspect the complete existing project structure.
2. Read `AGENTS.md` and all relevant project instructions.
3. Identify the installed Laravel Go version.
4. Read the version-matched Laravel Go documentation.
5. Inspect available framework examples and conventions.
6. Identify the installed frontend stack and dependencies.
7. Inspect existing migrations, models, handlers, services, jobs, and tests.
8. Identify which framework features are available in the installed version.

Load the relevant Laravel Go agent skills before implementation:

- `writing-laravel-go-apps`
- `database-and-models`
- `validation-and-input`
- `auth-and-authorization`
- `queues-and-workflows`
- `testing-laravel-go-apps`
- `inertia-frontend`

Use the skill files and installed framework documentation as the source of truth.

## Implementation rules

- Use idiomatic Go.
- Do not reproduce PHP Laravel architecture unnecessarily.
- Prefer small, cohesive packages and explicit dependencies.
- Keep handlers focused on HTTP concerns.
- Keep business logic outside HTTP handlers.
- Use typed structs for domain data and validation.
- Use context propagation throughout asynchronous operations.
- Reuse framework capabilities before introducing dependencies.
- Do not introduce speculative abstractions or unnecessary repository layers.
- Avoid global mutable state.
- Use dependency injection and existing Laravel Go service patterns.
- Use database transactions where consistency requires them.
- Make background operations idempotent.
- Never silently ignore errors.
- Do not overwrite working functionality.
- Do not implement future phases prematurely.
- Add tests alongside every feature.
- Run formatting, tests, and relevant static analysis after each phase.

**Important:** Do not assume PHP Laravel APIs exist in Laravel Go. Verify every API against the installed Go framework version.

---

# 3. Technical Architecture

## Backend

Laravel Go responsibilities:

- HTTP routing and middleware.
- Authentication and authorization.
- Database operations.
- Application services.
- Scheduled tasks.
- Queue jobs.
- Concurrent task execution.
- Durable workflows.
- Event handling and broadcasting.
- API endpoints.

## Frontend

React + TypeScript + Inertia responsibilities:

- Dashboard.
- Monitor management.
- Monitor details.
- Response time charts.
- Incident management.
- Notification settings.
- Team management.
- Application settings.

Use the existing Inertia integration and frontend conventions.

## Infrastructure

- PostgreSQL for persistent application data.
- Redis for queues and caching, if supported and configured.
- Laravel Go queue workers.
- Laravel Go scheduler.
- Supported broadcasting/WebSocket driver.
- Docker for local development and deployment.

## Architectural principles

Use a modular monolith.

Do not split the application into microservices.

The monitoring engine should be logically separated from the application interface so it can eventually run as independently scaled worker processes.

---

# 4. Proposed Project Structure

Follow the existing Laravel Go project conventions. Adapt this structure rather than forcing it onto the repository.

```text
bootstrap/
    app.go

routes/
    web.go
    api.go
    channels.go

handlers/
    dashboard/
    monitors/
    incidents/
    teams/
    notifications/
    settings/

models/
    user.go
    team.go
    team_member.go
    monitor.go
    monitor_check.go
    incident.go
    incident_update.go
    notification_channel.go

services/
    monitoring/
        checker.go
        scheduler.go
        result_processor.go
        uptime.go
    incidents/
        detector.go
        resolver.go
    notifications/
        dispatcher.go
    security/
        url_validator.go

jobs/
    dispatch_due_monitors.go
    execute_monitor_check.go
    cleanup_monitor_checks.go

workflows/
    incident_escalation.go

events/
    monitor_status_updated.go
    incident_created.go
    incident_resolved.go

listeners/
    monitor_status_listener.go
    incident_notification_listener.go

commands/
    monitoring/
    maintenance/

database/
    migrations/
    seeders/
    factories/

resources/
    js/
        components/
        layouts/
        pages/
            dashboard/
            monitors/
            incidents/
            teams/
            settings/
        types/
```

Avoid creating empty packages just to match this example. Introduce each package when its functionality is implemented.

---

# PHASE 1 — Project Foundation

## Objective

Create the initial application structure, authentication, database foundation, and dashboard shell.

## 1.1 Project setup

- Verify the Laravel Go application starts correctly.
- Verify frontend development and production builds.
- Configure PostgreSQL.
- Configure Redis if supported.
- Configure environment variables.
- Configure application logging.
- Configure queue infrastructure.
- Configure the scheduler.
- Configure testing infrastructure.

Create or update the Docker Compose configuration for local development.

## 1.2 Authentication

Implement:

- User registration.
- Login.
- Logout.
- Password reset, if supported.
- Authenticated routes.
- Session management.
- Protected dashboard routes.

Use the framework's supported authentication implementation.

## 1.3 Team foundation

Users should eventually be able to manage multiple monitoring projects.

Implement:

- Teams.
- Team memberships.
- Team ownership.
- Team roles.
- Current team selection.

Initially, every registered user can have a default personal team.

Implement authorization so that users cannot access another team's resources.

## 1.4 Database foundation

Create initial migrations for:

- Users.
- Teams.
- Team memberships.

Use appropriate foreign keys, indexes, and timestamps.

## 1.5 Frontend foundation

Build the main application layout.

Navigation:

- Overview.
- Monitors.
- Incidents.
- Status Pages.
- Integrations.
- Settings.

Dashboard overview should initially contain placeholder states and empty-state components.

Design direction:

- Modern SaaS monitoring dashboard.
- Dark sidebar.
- Light main content.
- Neutral background.
- Clear status indicators.
- Consistent spacing.
- Responsive layout.

Use reusable components.

## Acceptance criteria

- Application starts locally.
- Authentication works.
- Users can access their own team.
- Team authorization works.
- Dashboard renders through Inertia.
- Database migrations execute successfully.
- Tests cover authentication and team access.

---

# PHASE 2 — Monitor Management

## Objective

Allow authenticated users to create and manage website monitors.

## 2.1 Monitor database model

Create the `monitors` table.

Suggested fields:

| Field                 | Type                |
| --------------------- | ------------------- |
| id                    | Primary key         |
| team_id               | Foreign key         |
| name                  | String              |
| url                   | Text                |
| method                | String              |
| interval_seconds      | Integer             |
| timeout_seconds       | Integer             |
| expected_status_codes | JSON                |
| failure_threshold     | Integer             |
| recovery_threshold    | Integer             |
| status                | String              |
| consecutive_failures  | Integer             |
| consecutive_successes | Integer             |
| last_checked_at       | Timestamp, nullable |
| next_check_at         | Timestamp           |
| last_response_time_ms | Integer, nullable   |
| is_active             | Boolean             |
| created_at            | Timestamp           |
| updated_at            | Timestamp           |

Add indexes for:

- `team_id`
- `status`
- `is_active`
- `next_check_at`

## 2.2 Monitor functionality

Implement:

- Create monitor.
- Edit monitor.
- Delete monitor.
- View monitor.
- Pause monitor.
- Resume monitor.
- Manually trigger a health check.

Supported HTTP methods:

- GET
- HEAD
- POST

Initially, GET and HEAD should be the primary methods.

## 2.3 Monitor configuration

Allow users to configure:

- Monitor name.
- Target URL.
- HTTP method.
- Monitoring interval.
- Request timeout.
- Expected HTTP status codes.
- Failure threshold.
- Recovery threshold.

Initial interval options:

- 30 seconds.
- 1 minute.
- 5 minutes.
- 15 minutes.
- 30 minutes.
- 60 minutes.

Set sensible limits and validate all values on the backend.

## 2.4 URL validation

Implement strict URL validation.

Requirements:

- Only HTTP and HTTPS.
- Valid hostname.
- Reject unsupported URL schemes.
- Reject localhost.
- Reject private and reserved IP addresses.
- Reject cloud metadata addresses.
- Validate DNS resolution.
- Validate resolved IP addresses.
- Prevent access to internal services.

Do not rely exclusively on URL string validation. The actual HTTP transport must enforce destination restrictions.

## 2.5 Frontend pages

Create:

`resources/js/pages/monitors/index.tsx`

Monitor listing:

- Name.
- URL.
- Current status.
- Uptime.
- Last response time.
- Monitoring interval.
- Last checked.
- Actions.

Create:

`resources/js/pages/monitors/create.tsx`

`resources/js/pages/monitors/edit.tsx`

`resources/js/pages/monitors/show.tsx`

Implement reusable monitor forms.

## Acceptance criteria

- Users can create and manage monitors.
- Team isolation is enforced.
- URL validation prevents unsafe destinations.
- Monitor configuration persists correctly.
- All CRUD functionality has feature tests.

---

# PHASE 3 — Monitoring Engine and Go Concurrency

## Objective

Build the core monitoring engine.

This is the most important technical phase of the project.

The monitoring engine must support hundreds of URLs without creating an uncontrolled number of goroutines or HTTP connections.

## 3.1 HTTP checker service

Create a monitoring checker service.

Responsibilities:

1. Receive a monitor configuration.
2. Prepare the HTTP request.
3. Start measuring elapsed time.
4. Execute the request.
5. Capture HTTP status code.
6. Capture response latency.
7. Determine whether the result is successful.
8. Capture errors.
9. Return a structured check result.

Suggested result structure:

```go
type CheckResult struct {
    MonitorID       uint64
    StatusCode      int
    ResponseTimeMS  int64
    IsSuccessful    bool
    ErrorMessage    string
    CheckedAt       time.Time
}
```

Adapt types to the actual model definitions.

## 3.2 HTTP client requirements

Implement a reusable HTTP client with:

- Connection pooling.
- Configurable timeouts.
- Context cancellation.
- Redirect validation.
- TLS certificate verification.
- Maximum response size.
- Controlled connection limits.
- Safe DNS resolution.
- No unrestricted proxy configuration.

Avoid creating a new HTTP transport for every request.

## 3.3 Concurrency strategy

Use Go concurrency intentionally.

Use Laravel Go's `task.Run` for independent concurrent operations where appropriate.

For multiple monitor checks, choose between:

- Bounded concurrent task execution.
- Queue workers with configurable concurrency.
- A combination of both.

Do not assume `task.Run` itself provides a durable job queue.

The queue should be responsible for reliable asynchronous execution. Goroutines should provide controlled concurrency inside suitable execution boundaries.

Initial configuration:

```text
Default batch size: 100
Maximum concurrent HTTP requests: 50
Default timeout: 10 seconds
Maximum redirects: 3
```

All values should be configurable.

The concurrency limit must be enforced globally or per worker pool, not just independently inside each batch.

## 3.4 Queue jobs

Create:

`jobs/execute_monitor_check.go`

Responsibilities:

- Load the monitor.
- Confirm that the monitor is active.
- Execute the HTTP checker.
- Persist the result.
- Update monitor scheduling data.
- Trigger result processing.

Jobs must handle retries and duplicate delivery safely.

Avoid scheduling overlapping checks for the same monitor.

Use an idempotency strategy and appropriate atomic locking or database coordination.

## 3.5 Scheduling

Implement a recurring scheduler process.

Responsibilities:

1. Find active monitors whose `next_check_at` is due.
2. Claim due monitors safely.
3. Dispatch health-check jobs.
4. Advance their next scheduled time.
5. Release or recover expired claims.

Use indexed queries and batch processing.

Do not load all monitors into memory.

Support sub-minute scheduling only through the documented Laravel Go scheduler or tick functionality available in the installed version.

Prevent duplicate dispatch when multiple application instances are running.

## 3.6 Check history

Create the `monitor_checks` table.

Fields:

- id
- monitor_id
- status_code
- response_time_ms
- is_successful
- error_message
- checked_at

Add indexes for:

- `monitor_id`
- `checked_at`
- `monitor_id + checked_at`

Persist enough information to investigate outages.

Avoid storing complete response bodies.

## 3.7 Monitor status calculation

Initial states:

- Pending.
- Up.
- Degraded.
- Down.
- Paused.

Suggested rules:

- First failed check: Degraded.
- Consecutive failures reach configured threshold: Down.
- Successful check after failure: evaluate recovery threshold.
- Recovery threshold reached: Up.

Do not create an incident for every failed request.

## 3.8 Uptime calculation

Calculate uptime using successful checks over a specified period.

```text
Uptime percentage =
Successful checks / Total valid checks * 100
```

Support:

- Last 24 hours.
- Last 7 days.
- Last 30 days.

Use UTC for stored timestamps.

Define behavior for periods with no checks and excluded maintenance windows.

## Acceptance criteria

- Multiple monitors execute concurrently.
- Concurrency limits are enforced.
- HTTP results are persisted.
- Monitor status changes correctly.
- Scheduler dispatches due checks.
- Duplicate jobs do not create duplicate results or corrupt state.
- Failed checks do not crash workers.
- Tests cover timeouts, DNS failures, HTTP errors, and successful requests.

---

# PHASE 4 — Incident Management and Durable Workflows

## Objective

Automatically detect outages and implement reliable incident management.

## 4.1 Incident database

Create the `incidents` table.

Fields:

- id
- team_id
- monitor_id
- title
- status
- severity
- started_at
- acknowledged_at
- resolved_at
- duration_seconds
- created_at
- updated_at

Incident statuses:

- Open.
- Acknowledged.
- Resolved.

Create `incident_updates`:

- id
- incident_id
- type
- message
- metadata
- created_at

## 4.2 Incident detection service

Create an incident detector service.

Responsibilities:

- Evaluate consecutive failures.
- Determine when a monitor becomes unavailable.
- Create an incident.
- Prevent duplicate open incidents.
- Record status transitions.
- Dispatch incident events.

An incident must be created only once for a continuous outage.

## 4.3 Incident recovery

When a monitor recovers:

1. Verify the configured recovery threshold.
2. Resolve the active incident.
3. Calculate downtime duration.
4. Record a recovery update.
5. Dispatch a recovery event.

## 4.4 Durable escalation workflow

Create:

`workflows/incident_escalation.go`

Implement an escalation workflow using the installed Laravel Go durable workflow APIs.

Example flow:

```text
Incident Created
      |
      v
Send Immediate Notification
      |
      v
Wait 5 Minutes
      |
      v
Check Incident Status
      |
      +---- Recovered ----> Complete
      |
      v
Still Down?
      |
      v
Escalate Notification
      |
      v
Wait 15 Minutes
      |
      v
Check Incident Again
      |
      +---- Recovered ----> Complete
      |
      v
Send Final Escalation
```

Requirements:

- Workflow must survive worker restarts.
- Workflow must survive application deployments.
- Sleeping workflows must not occupy workers.
- Resolved incidents must not receive unnecessary escalation.
- Workflow execution must be idempotent.
- Notification failures must be handled safely.

Do not implement long-running escalation using ordinary sleeping goroutines.

## 4.5 Incident management UI

Create:

`resources/js/pages/incidents/index.tsx`

`resources/js/pages/incidents/show.tsx`

Incident listing:

- Incident title.
- Affected monitor.
- Status.
- Severity.
- Started time.
- Duration.

Incident detail:

- Incident timeline.
- Failure history.
- Response time information.
- Acknowledge action.
- Resolution information.

## Acceptance criteria

- Outages create incidents automatically.
- Duplicate incidents are prevented.
- Recovery resolves incidents.
- Escalation workflows survive worker restarts.
- Notification failures do not corrupt workflow state.
- Incident history is available in the dashboard.

---

# PHASE 5 — Notifications and Real-Time Updates

## Objective

Notify users about incidents and provide live dashboard updates.

## 5.1 Notification infrastructure

Create `notification_channels`.

Suggested fields:

- id
- team_id
- type
- name
- configuration
- is_enabled
- created_at
- updated_at

Initially support:

- Email.
- Slack.
- Discord.

Store credentials securely. Never expose integration secrets to Inertia page props or API responses.

## 5.2 Notification dispatcher

Create a notification dispatcher service.

Responsibilities:

- Resolve applicable notification channels.
- Format notification messages.
- Dispatch notifications asynchronously.
- Record delivery attempts.
- Handle retryable failures.
- Avoid duplicate notifications.

Notification types:

- Monitor down.
- Monitor recovered.
- Incident escalated.
- SSL certificate expiring.

SSL notifications can be implemented in a later phase.

## 5.3 Broadcasting

Implement real-time broadcasting using a driver supported by the installed Laravel Go version.

Inspect the actual framework broadcasting documentation before selecting a driver.

Create events:

- `MonitorStatusUpdated`.
- `MonitorCheckCompleted`.
- `IncidentCreated`.
- `IncidentUpdated`.
- `IncidentResolved`.

Use authenticated team-specific channels.

Example payload:

```json
{
  "monitor_id": 42,
  "status": "down",
  "response_time_ms": 0,
  "checked_at": "2026-12-07T09:30:00Z"
}
```

Do not expose sensitive monitor configuration or integration credentials.

## 5.4 React real-time integration

Connect the React dashboard to the supported broadcasting system.

Update automatically:

- Monitor status.
- Overall uptime.
- Latest response time.
- Active incidents.
- Incident timeline.

Do not reload the entire dashboard when a single monitor changes.

Use optimistic UI updates only where appropriate.

## 5.5 Notification settings UI

Create:

`resources/js/pages/settings/notifications.tsx`

Implement:

- Add notification channel.
- Edit channel.
- Enable or disable channel.
- Test notification.
- Remove channel.

## Acceptance criteria

- Notifications are delivered asynchronously.
- Notification failures can be retried.
- Dashboard receives live status updates.
- Team-specific channel authorization works.
- Users cannot subscribe to another team's events.

---

# PHASE 6 — Dashboard Analytics and Historical Data

## Objective

Build the analytical side of Pulse.

## 6.1 Main dashboard

Implement:

- Total monitors.
- Monitors currently up.
- Monitors degraded.
- Monitors down.
- Overall uptime.
- Average response time.
- Active incidents.
- Recent activity.

## 6.2 Monitor details analytics

Create response-time charts.

Time ranges:

- 1 hour.
- 24 hours.
- 7 days.
- 30 days.

Display:

- Average latency.
- Minimum latency.
- Maximum latency.
- Successful requests.
- Failed requests.
- Uptime percentage.

Use Recharts.

## 6.3 Response-time history

Build time-series aggregation.

Avoid returning thousands of individual records to the frontend.

Use appropriate grouping:

- Short intervals for recent history.
- Larger intervals for longer periods.

Consider database aggregation or scheduled summary tables as data volume grows.

## 6.4 Data retention

Implement configurable retention policies.

Initial defaults:

- Detailed checks: 30 days.
- Aggregated statistics: 12 months.
- Incident records: retain indefinitely unless deleted by the account owner.

Create cleanup jobs.

Ensure cleanup does not interfere with active incidents or reporting.

## Acceptance criteria

- Dashboard statistics are accurate.
- Historical charts display correct data.
- Time-range filters work.
- Aggregation does not create unnecessary database load.
- Retention jobs execute safely.

---

# PHASE 7 — SaaS Features and Public Status Pages

## Objective

Prepare Pulse for multiple customers and commercial operation.

## 7.1 Subscription plans

Design subscription support without coupling billing logic to the monitoring engine.

Suggested initial plans:

| Plan     | Monitors | Minimum interval |
| -------- | -------: | ---------------: |
| Free     |        5 |        5 minutes |
| Starter  |       25 |         1 minute |
| Pro      |      100 |       30 seconds |
| Business |      500 |       30 seconds |

These are initial product assumptions, not enforced technical limits. Validate infrastructure capacity before launching them.

Implement:

- Subscription records.
- Plan definitions.
- Usage tracking.
- Monitor limits.
- Feature entitlements.
- Billing integration.

Choose a billing provider after inspecting the available Laravel Go integrations.

## 7.2 Usage management

Track:

- Active monitors.
- Monthly check executions.
- Notification usage.
- Team members.
- Status pages.

Enforce limits server-side.

Do not rely on frontend validation for subscription restrictions.

## 7.3 Public status pages

Allow teams to create public status pages.

Features:

- Custom page title.
- Custom URL slug.
- Selected monitors.
- Current service status.
- Historical uptime.
- Incident history.
- Maintenance announcements.

Public pages must expose only explicitly selected information.

## 7.4 API access

Create an authenticated API.

Support:

- List monitors.
- Create monitor.
- Update monitor.
- Delete monitor.
- View monitor status.
- List incidents.
- View check history.

Implement API tokens with scopes and revocation.

## Acceptance criteria

- Subscription limits are enforced.
- Teams can manage their plans.
- Public status pages expose no private information.
- API tokens are securely stored and revocable.
- API authorization is covered by tests.

---

# PHASE 8 — Advanced Monitoring and Production Hardening

## Objective

Improve monitoring accuracy, reliability, and operational scalability.

## 8.1 Advanced monitoring

Implement optional capabilities:

### SSL monitoring

- Certificate expiration date.
- Certificate validity.
- Expiration notifications.

### Domain monitoring

- Domain expiration information.
- Expiration notifications.

### Content monitoring

- Expected keyword.
- Missing keyword detection.
- Basic response assertions.

### Advanced HTTP checks

- Custom headers.
- Custom request body.
- Authentication options.
- Expected response codes.
- Response-time thresholds.

Validate and restrict all custom request capabilities to prevent SSRF and credential leakage.

## 8.2 Multiple monitoring locations

Design for future distributed monitoring agents.

Possible architecture:

```text
                Pulse Application
                       |
                 Monitoring Jobs
                       |
              Location Assignment
                       |
          +------------+------------+
          |            |            |
        Europe        USA          Asia
          |            |            |
        Agent        Agent        Agent
          |            |            |
          +------------+------------+
                       |
                 Check Results
                       |
                Pulse Database
```

Do not implement distributed agents until the single-region monitoring engine is stable.

Each monitoring agent should have authenticated communication and a clearly defined result protocol.

## 8.3 Security hardening

Implement:

- SSRF protection.
- DNS rebinding protection.
- Redirect destination validation.
- Private IP restrictions.
- Rate limiting.
- API token scopes.
- Team authorization.
- Secret encryption.
- Audit logging.
- Request timeouts.
- Response-size limits.
- Secure cookie configuration.
- CSRF protection where applicable.

## 8.4 Reliability and observability

Implement:

- Structured logs.
- Queue failure monitoring.
- Workflow failure monitoring.
- Worker health checks.
- Scheduler health checks.
- Database connection monitoring.
- Metrics for check execution.
- Metrics for queue latency.
- Metrics for check success rates.

Add load tests simulating hundreds and eventually thousands of monitors.

## Acceptance criteria

- Application can handle configured concurrency limits.
- Worker failures do not permanently stop monitoring.
- Scheduled checks recover after downtime.
- Security tests cover SSRF scenarios.
- Application health is observable.
- Deployment and recovery procedures are documented.

---

# 5. Database Overview

Expected core tables:

```text
users
teams
team_members

monitors
monitor_checks

incidents
incident_updates

notification_channels
notification_deliveries

subscriptions
plans
usage_records

status_pages
status_page_monitors
maintenance_windows

api_tokens
audit_logs
```

Additional tables should only be introduced when their functionality is implemented.

Use foreign keys, appropriate indexes, unique constraints, and transactions.

For large `monitor_checks` datasets, plan for time-based partitioning or archival when justified by actual data volume.

---

# 6. Testing Strategy

Every phase must include automated tests.

## Unit tests

Test:

- HTTP response evaluation.
- Latency calculation.
- Uptime calculation.
- Failure thresholds.
- Recovery thresholds.
- URL validation.
- Incident detection.
- Incident resolution.

## Integration tests

Test:

- Database operations.
- Queue dispatch.
- Scheduled monitor discovery.
- Check result persistence.
- Workflow execution.
- Notification delivery.
- Broadcasting.

Use framework test fakes where appropriate.

## Feature tests

Test:

- Authentication.
- Team authorization.
- Monitor CRUD.
- Incident management.
- Notification configuration.
- API access.
- Subscription limits.

## Concurrency tests

Test:

- Concurrent monitor execution.
- Global concurrency limits.
- Cancellation behavior.
- Duplicate job delivery.
- Concurrent status updates.
- Race conditions.

Use Go's race detector where supported by the project test environment.

## Load tests

Simulate:

- 100 monitors.
- 500 monitors.
- 1,000 monitors.

Measure:

- Checks per second.
- Average response processing time.
- Queue latency.
- Database query load.
- Memory consumption.
- Goroutine count.

Do not claim a particular throughput until measured.

---

# 7. Development Order and Milestones

Follow this order strictly.

| Milestone | Phase   | Deliverable                       |
| --------- | ------- | --------------------------------- |
| M1        | Phase 1 | Working application foundation    |
| M2        | Phase 2 | Monitor management                |
| M3        | Phase 3 | Working monitoring engine         |
| M4        | Phase 4 | Incident detection and escalation |
| M5        | Phase 5 | Notifications and live updates    |
| M6        | Phase 6 | Analytics dashboard               |
| M7        | Phase 7 | SaaS functionality                |
| M8        | Phase 8 | Production hardening              |

Do not start a new milestone until the previous milestone's acceptance criteria pass.

---

# 8. Instructions for OpenCode Execution

Implement this plan incrementally.

## First task

Only implement Phase 1.

Before writing code:

1. Inspect the existing repository.
2. Read the project instructions.
3. Read the relevant Laravel Go skills.
4. Identify framework-specific APIs.
5. Present a short implementation breakdown.
6. Implement Phase 1.
7. Run migrations and tests.
8. Fix any issues.
9. Summarize changed files and completed functionality.

## Subsequent tasks

For each subsequent phase:

1. Read the relevant phase from this plan.
2. Inspect existing implementation.
3. Identify dependencies and existing reusable components.
4. Implement only the requested phase.
5. Add tests.
6. Run formatting and tests.
7. Fix failures.
8. Update implementation documentation.
9. Report what is complete and what remains.

Never rewrite existing working functionality simply to match the proposed architecture.

Do not silently skip acceptance criteria.

If a framework feature is unavailable, explain the limitation and propose the closest supported implementation before proceeding.

## Final development principle

Build a reliable monitoring engine first.

The most important demonstration of Pulse is:

- Hundreds of websites can be monitored concurrently.
- Check execution is bounded and reliable.
- Outages are detected correctly.
- Durable workflows manage escalation.
- React receives live status updates.
- Historical data accurately represents website availability.

Everything else should build on this foundation.