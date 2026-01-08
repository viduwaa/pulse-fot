# PULSE System - Database Schema Documentation

## Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐
│   departments   │       │   categories    │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ name            │       │ name            │
│ code            │       │ description     │
│ description     │       │ color           │
│ head_id (FK)────┼──┐    │ icon            │
│ created_at      │  │    │ is_active       │
│ updated_at      │  │    │ created_at      │
└────────┬────────┘  │    └────────┬────────┘
         │           │             │
         │           │             │
         │           │             │
┌────────▼────────┐  │    ┌────────▼────────┐
│     users       │◄─┘    │   templates     │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ email           │       │ name            │
│ full_name       │       │ category_id(FK) │
│ role            │       │ subtasks (JSON) │
│ user_type       │       │ created_at      │
│ department_id(FK)│      └─────────────────┘
│ phone           │
│ employee_id     │       ┌─────────────────┐
│ avatar_url      │       │  notifications  │
│ is_active       │       ├─────────────────┤
│ last_login      │       │ id (PK)         │
│ created_at      │  ┌───►│ user_id (FK)    │
│ updated_at      │  │    │ title           │
└────────┬────────┘  │    │ message         │
         │           │    │ type            │
         │           │    │ is_read         │
         │           │    │ created_at      │
         │           │    └─────────────────┘
         │           │
┌────────▼────────┐  │    ┌─────────────────┐
│     tasks       │  │    │   audit_logs    │
├─────────────────┤  │    ├─────────────────┤
│ id (PK)         │  │    │ id (PK)         │
│ title           │  │    │ user_id (FK)    │
│ description     │  │    │ action          │
│ status          │  │    │ table_name      │
│ priority        │  │    │ record_id       │
│ category_id(FK) │  │    │ old_data (JSON) │
│ department_id(FK)│ │    │ new_data (JSON) │
│ created_by (FK)─┼──┤    │ ip_address      │
│ assigned_to(FK)─┼──┘    │ created_at      │
│ start_date      │       └─────────────────┘
│ due_date        │
│ completed_at    │       ┌─────────────────┐
│ estimated_hours │       │  task_comments  │
│ actual_hours    │       ├─────────────────┤
│ progress        │       │ id (PK)         │
│ parent_task_id  │◄──────│ task_id (FK)    │
│ created_at      │       │ user_id (FK)    │
│ updated_at      │       │ content         │
└─────────────────┘       │ created_at      │
                          └─────────────────┘
```

## Tables Specification

### users
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, FK to auth.users | User unique identifier |
| email | VARCHAR(255) | NOT NULL, UNIQUE | User email address |
| full_name | VARCHAR(255) | NOT NULL | Full name |
| role | user_role | NOT NULL, DEFAULT 'team_member' | System role |
| user_type | user_type | NOT NULL, DEFAULT 'academic' | Academic/Non-academic |
| department_id | UUID | FK to departments | Associated department |
| phone | VARCHAR(50) | | Phone number |
| employee_id | VARCHAR(50) | UNIQUE | Employee ID |
| avatar_url | TEXT | | Profile picture URL |
| is_active | BOOLEAN | DEFAULT true | Account status |
| last_login | TIMESTAMPTZ | | Last login timestamp |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update time |

### departments
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Department unique identifier |
| name | VARCHAR(255) | NOT NULL, UNIQUE | Department name |
| code | VARCHAR(50) | NOT NULL, UNIQUE | Short code (e.g., "CSE") |
| description | TEXT | | Department description |
| head_id | UUID | FK to users | Department head user |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update time |

### tasks
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Task unique identifier |
| title | VARCHAR(500) | NOT NULL | Task title |
| description | TEXT | | Task description |
| status | task_status | DEFAULT 'pending' | Current status |
| priority | task_priority | DEFAULT 'medium' | Task priority |
| category_id | UUID | FK to categories | Task category |
| department_id | UUID | FK to departments | Associated department |
| created_by | UUID | FK to users, NOT NULL | Creator user |
| assigned_to | UUID | FK to users | Assigned user |
| start_date | DATE | | Task start date |
| due_date | DATE | | Task deadline |
| completed_at | TIMESTAMPTZ | | Completion timestamp |
| estimated_hours | DECIMAL(5,2) | | Estimated hours |
| actual_hours | DECIMAL(5,2) | | Actual hours spent |
| progress | INTEGER | CHECK 0-100, DEFAULT 0 | Progress percentage |
| parent_task_id | UUID | FK to tasks | Parent task (for subtasks) |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update time |

### categories
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Category unique identifier |
| name | VARCHAR(255) | NOT NULL, UNIQUE | Category name |
| description | TEXT | | Category description |
| color | VARCHAR(50) | | Display color |
| icon | VARCHAR(50) | | Icon identifier |
| is_active | BOOLEAN | DEFAULT true | Category status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |

### templates
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Template unique identifier |
| name | VARCHAR(255) | NOT NULL | Template name |
| category_id | UUID | FK to categories, NOT NULL | Parent category |
| subtasks | JSONB | DEFAULT '[]' | Array of subtask definitions |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |

### notifications
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Notification unique identifier |
| user_id | UUID | FK to users, NOT NULL | Recipient user |
| title | VARCHAR(255) | NOT NULL | Notification title |
| message | TEXT | | Notification content |
| type | VARCHAR(50) | | Notification type |
| is_read | BOOLEAN | DEFAULT false | Read status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |

### audit_logs
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Log unique identifier |
| user_id | UUID | FK to users | User who performed action |
| action | VARCHAR(50) | NOT NULL | Action type (INSERT/UPDATE/DELETE) |
| table_name | VARCHAR(100) | NOT NULL | Affected table |
| record_id | UUID | | Affected record ID |
| old_data | JSONB | | Previous data state |
| new_data | JSONB | | New data state |
| ip_address | INET | | Client IP address |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Record creation time |

## Enum Types

### user_role
```sql
'super_admin' | 'admin' | 'project_leader' | 'team_member' | 'staff_admin'
```

### user_type
```sql
'academic' | 'non_academic'
```

### task_status
```sql
'pending' | 'in_progress' | 'completed' | 'delayed'
```

### task_priority
```sql
'low' | 'medium' | 'high' | 'critical'
```

## Row Level Security (RLS) Summary

| Table | Policy | Description |
|-------|--------|-------------|
| users | View own | Users can view their own profile |
| users | Super admin view all | Super admins can view all users |
| users | Admin view department | Admins see department users only |
| tasks | View assigned | Users see their assigned/created tasks |
| tasks | Create by role | Only certain roles can create tasks |
| tasks | Update own | Users can update their own tasks |
| notifications | Own only | Users only see their notifications |
| audit_logs | Admin only | Only admins can view audit logs |

## Indexes

```sql
-- Performance indexes
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX idx_tasks_department ON tasks(department_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_parent ON tasks(parent_task_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE is_read = false;
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_table ON audit_logs(table_name);
