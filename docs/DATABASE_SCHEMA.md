# PULSE Database Schema Documentation

## Overview

The PULSE (Progress University Lecturer Efficiency) system uses PostgreSQL as its primary database. This document provides comprehensive documentation of the database schema, relationships, and usage patterns.

## Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│    faculties    │───┬──>│   departments   │<──┬───│     users       │
└─────────────────┘   │   └─────────────────┘   │   └─────────────────┘
                      │           │              │           │
                      │           │              │           │
                      │   ┌───────┴───────┐     │   ┌───────┴───────┐
                      │   │               │     │   │               │
                      │   ▼               ▼     │   ▼               ▼
                      │ ┌─────────┐  ┌─────────┐│ ┌─────────┐ ┌─────────┐
                      │ │ batches │  │subjects ││ │  tasks  │ │sessions │
                      │ └─────────┘  └─────────┘│ └─────────┘ └─────────┘
                      │                         │       │
                      │                         │       │
                      │                         │   ┌───┴────────────────┐
                      │                         │   │                    │
                      │                         │   ▼                    ▼
                      │                         │ ┌─────────────┐  ┌──────────┐
                      │                         │ │task_assignees│  │ subtasks │
                      │                         │ └─────────────┘  └──────────┘
                      │                         │       │
                      │                         │       ▼
                      │                         │ ┌──────────────┐
                      │                         │ │task_comments │
                      │                         │ └──────────────┘
                      │                         │
                      │   ┌─────────────────────┴───────────────────────┐
                      │   │                                             │
                      │   ▼                                             ▼
                      │ ┌───────────────┐                     ┌─────────────────┐
                      │ │ notifications │                     │  activity_logs  │
                      │ └───────────────┘                     └─────────────────┘
                      │
                      │ ┌─────────────────┐     ┌─────────────────┐
                      └>│  chat_channels  │<────│ channel_members │
                        └─────────────────┘     └─────────────────┘
                                │
                                ▼
                        ┌─────────────────┐
                        │    messages     │
                        └─────────────────┘
```

## Tables Summary

### Core Tables (8)
| Table | Description | Row Count Estimate |
|-------|-------------|-------------------|
| faculties | University faculties | 1 |
| departments | 5 departments | 5 |
| users | All system users | 30-50 |
| user_sessions | Active login sessions | Variable |
| email_verifications | Email verification tokens | Variable |
| academic_years | Academic year definitions | 3-5 |
| semesters | Semesters per year | 6-10 |
| batches | Student batches | 20+ |

### Task Management Tables (12)
| Table | Description | Row Count Estimate |
|-------|-------------|-------------------|
| task_categories | Task types (Paper Marking, Teaching, etc.) | 7+ |
| task_templates | Reusable task templates | 50+ |
| template_subtasks | Predefined subtasks for templates | 200+ |
| template_questions | Progress tracking questions | 100+ |
| tasks | Main task records | 500+ |
| task_assignees | Task assignments (M:N) | 1000+ |
| subtasks | Task subtasks | 2000+ |
| task_questions | Per-task progress questions | 2000+ |
| task_responses | User responses to questions | 5000+ |
| task_comments | Task discussion comments | 3000+ |
| task_delay_requests | Delay request workflow | 100+ |
| labels | Task labels/tags | 20+ |

### Communication Tables (5)
| Table | Description | Row Count Estimate |
|-------|-------------|-------------------|
| chat_channels | Communication channels | 10+ |
| channel_members | Channel membership | 100+ |
| messages | Chat messages | 5000+ |
| message_reactions | Message reactions | 1000+ |
| message_mentions | @mentions in messages | 500+ |

### System Tables (6)
| Table | Description | Row Count Estimate |
|-------|-------------|-------------------|
| notifications | User notifications | 10000+ |
| notification_preferences | User notification settings | 50 |
| activity_logs | System activity audit | 50000+ |
| kpi_snapshots | Daily KPI metrics | 365+ per year |
| system_settings | Application configuration | 20+ |
| audit_logs | Sensitive operation audit | 5000+ |

## Role-Based Access Control

### User Roles Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                      SUPER_ADMIN                             │
│  - Full system access                                        │
│  - Manage all users, departments, settings                   │
│  - View all data across faculty                              │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┴───────────────┐
            ▼                               ▼
┌─────────────────────────┐     ┌─────────────────────────┐
│         ADMIN           │     │      STAFF_ADMIN        │
│  - Department level     │     │  - Department level     │
│  - Manage dept users    │     │  - Create users only    │
│  - Assign tasks         │     │  - Limited management   │
│  - View dept reports    │     │  - No task assignment   │
└─────────────────────────┘     └─────────────────────────┘
            │
            ▼
┌─────────────────────────┐
│    PROJECT_LEADER       │
│  - Project level        │
│  - Assign to team       │
│  - View project tasks   │
│  - Delegate tasks       │
└─────────────────────────┘
            │
            ▼
┌─────────────────────────┐
│     TEAM_MEMBER         │
│  - Own tasks only       │
│  - Update progress      │
│  - Comment on tasks     │
│  - View assigned work   │
└─────────────────────────┘
```

### Permission Matrix

| Action | Super Admin | Admin | Staff Admin | Project Leader | Team Member |
|--------|-------------|-------|-------------|----------------|-------------|
| Create Users | All | Department | Department | No | No |
| Delete Users | All | Department | No | No | No |
| Manage Roles | All | Limited | No | No | No |
| Create Tasks | All | Department | No | Project | No |
| Assign Tasks | All | Department | No | Project | No |
| View All Tasks | Yes | Department | No | Project | Own |
| Update Tasks | All | Department | No | Assigned | Own |
| View Reports | All | Department | Department | Project | Own |
| System Settings | Yes | No | No | No | No |

## Key Indexes

### Performance Indexes
```sql
-- User lookup
idx_users_email
idx_users_department
idx_users_role

-- Task queries
idx_tasks_department
idx_tasks_status
idx_tasks_due_date
idx_tasks_dept_status (composite)
idx_tasks_overdue

-- Notifications
idx_notifications_user
idx_notifications_unread

-- Activity logs
idx_activity_logs_created
idx_activity_logs_entity
```

## Common Query Patterns

### Get User's Tasks
```sql
SELECT t.*, tc.name as category_name
FROM tasks t
JOIN task_categories tc ON t.category_id = tc.id
JOIN task_assignees ta ON t.id = ta.task_id
WHERE ta.user_id = $1
  AND t.deleted_at IS NULL
ORDER BY t.due_date ASC;
```

### Department Dashboard Stats
```sql
SELECT 
  COUNT(*) FILTER (WHERE status = 'pending') as pending,
  COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress,
  COUNT(*) FILTER (WHERE status = 'completed') as completed,
  COUNT(*) FILTER (WHERE status = 'overdue') as overdue
FROM tasks
WHERE department_id = $1
  AND deleted_at IS NULL;
```

### Overdue Tasks Alert
```sql
SELECT t.*, u.email, u.full_name
FROM tasks t
JOIN task_assignees ta ON t.id = ta.task_id
JOIN users u ON ta.user_id = u.id
WHERE t.status NOT IN ('completed', 'cancelled')
  AND t.due_date < NOW()
  AND t.deleted_at IS NULL;
```

## Migration Strategy

### Order of Execution
1. `001_complete_schema.sql` - Create all tables, indexes, functions
2. `002_seed_data.sql` - Insert initial data
3. `003_row_level_security.sql` - Enable RLS policies

### Rollback Strategy
Each migration should have a corresponding rollback script:
- Drop RLS policies first
- Drop triggers and functions
- Drop tables in reverse dependency order

## Backup & Recovery

### Recommended Backup Schedule
- Full backup: Daily at 2:00 AM
- WAL archiving: Continuous
- Retention: 30 days

### Key Tables to Monitor
- `tasks` - Core business data
- `users` - Authentication data
- `activity_logs` - Audit trail
- `notifications` - User communications
```
