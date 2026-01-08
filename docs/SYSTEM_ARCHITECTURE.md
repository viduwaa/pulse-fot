# PULSE - University Work Progress Tracking System
## System Architecture & Folder Structure Documentation

---

## Overview

PULSE is a comprehensive task management system for the Faculty of Technology, University of Jaffna. The system supports 5 distinct user roles with different permissions and access levels.

---

## User Roles Hierarchy

### 1. Super Admin (Dean/Developer)
- **Access Level**: Full system access
- **Permissions**: 
  - Manage all users across all departments
  - Create/Edit/Delete any task
  - Access all reports and analytics
  - System settings configuration
  - Manage all categories and templates
- **Views**: Admin Dashboard, Tasks, Users, Categories, Reports, Settings, Kanban, Workload

### 2. Admin (Department Head)
- **Access Level**: Department-level access
- **Permissions**:
  - Manage users within their department
  - Create/Edit tasks for department
  - View department reports
  - Assign tasks to project leaders and team members
- **Views**: Admin Dashboard, Tasks, Users (department), Reports, Kanban, Workload

### 3. Project Leader (Senior Lecturer)
- **Access Level**: Project-level access
- **Permissions**:
  - Manage assigned projects
  - Assign tasks to team members
  - View project progress
  - Cannot create users
- **Views**: Project Leader Dashboard, Tasks (assigned), Kanban, Calendar

### 4. Team Member (Lecturer)
- **Access Level**: Task-level access
- **Permissions**:
  - View and update assigned tasks only
  - Add comments and attachments
  - Cannot assign or delegate tasks
- **Views**: Team Member Dashboard, My Tasks, Calendar

### 5. Staff Admin (Administrative Staff)
- **Access Level**: Department user management
- **Permissions**:
  - Create users within their department
  - Manage department user profiles
  - Limited system settings access
  - Cannot manage tasks
- **Views**: Users (department), Settings, Profile

---

## Folder Structure

```
pulse/
├── app/                                    # Next.js App Router
│   ├── (auth)/                            # Authentication routes (public)
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   └── verify-email/
│   │       └── page.tsx
│   │
│   ├── (dashboard)/                       # Protected dashboard routes
│   │   ├── layout.tsx                     # Dashboard layout with sidebar
│   │   │
│   │   ├── super-admin/                   # Super Admin routes
│   │   │   ├── page.tsx                   # Dashboard overview
│   │   │   ├── users/
│   │   │   │   └── page.tsx              # All users management
│   │   │   ├── departments/
│   │   │   │   └── page.tsx              # Department management
│   │   │   ├── settings/
│   │   │   │   └── page.tsx              # System settings
│   │   │   └── reports/
│   │   │       └── page.tsx              # System-wide reports
│   │   │
│   │   ├── admin/                         # Department Admin routes
│   │   │   ├── page.tsx                   # Department dashboard
│   │   │   ├── users/
│   │   │   │   └── page.tsx              # Department users
│   │   │   ├── tasks/
│   │   │   │   └── page.tsx              # Department tasks
│   │   │   └── reports/
│   │   │       └── page.tsx              # Department reports
│   │   │
│   │   ├── project-leader/                # Project Leader routes
│   │   │   ├── page.tsx                   # Project dashboard
│   │   │   ├── tasks/
│   │   │   │   └── page.tsx              # Project tasks
│   │   │   └── team/
│   │   │       └── page.tsx              # Team overview
│   │   │
│   │   ├── team-member/                   # Team Member routes
│   │   │   ├── page.tsx                   # Personal dashboard
│   │   │   └── tasks/
│   │   │       └── page.tsx              # My tasks
│   │   │
│   │   ├── staff-admin/                   # Staff Admin routes
│   │   │   ├── page.tsx                   # Staff admin dashboard
│   │   │   └── users/
│   │   │       └── page.tsx              # Department user management
│   │   │
│   │   └── shared/                        # Shared dashboard routes
│   │       ├── profile/
│   │       │   └── page.tsx              # User profile
│   │       ├── notifications/
│   │       │   └── page.tsx              # Notifications
│   │       ├── calendar/
│   │       │   └── page.tsx              # Calendar view
│   │       └── task/[id]/
│   │           └── page.tsx              # Task detail
│   │
│   ├── api/                               # API routes
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   ├── register/route.ts
│   │   │   ├── forgot-password/route.ts
│   │   │   ├── reset-password/route.ts
│   │   │   └── verify-email/route.ts
│   │   │
│   │   ├── users/
│   │   │   ├── route.ts                  # GET all, POST create
│   │   │   ├── [id]/route.ts             # GET, PUT, DELETE by id
│   │   │   └── department/[dept]/route.ts # Users by department
│   │   │
│   │   ├── tasks/
│   │   │   ├── route.ts                  # GET all, POST create
│   │   │   ├── [id]/route.ts             # GET, PUT, DELETE by id
│   │   │   ├── [id]/assign/route.ts      # Task assignment
│   │   │   ├── [id]/comments/route.ts    # Task comments
│   │   │   ├── [id]/attachments/route.ts # Task attachments
│   │   │   └── [id]/progress/route.ts    # Task progress
│   │   │
│   │   ├── categories/
│   │   │   ├── route.ts
│   │   │   ├── [id]/route.ts
│   │   │   └── [id]/templates/route.ts   # Category templates
│   │   │
│   │   ├── departments/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   │
│   │   ├── reports/
│   │   │   ├── overview/route.ts
│   │   │   ├── department/[dept]/route.ts
│   │   │   └── user/[id]/route.ts
│   │   │
│   │   └── notifications/
│   │       ├── route.ts
│   │       └── [id]/read/route.ts
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                           # Landing/redirect
│
├── components/
│   ├── auth/                              # Authentication components
│   │   ├── login-form.tsx
│   │   ├── forgot-password-form.tsx
│   │   ├── reset-password-form.tsx
│   │   └── verify-email.tsx
│   │
│   ├── dashboard/
│   │   ├── layouts/                       # Role-specific layouts
│   │   │   ├── super-admin-layout.tsx
│   │   │   ├── admin-layout.tsx
│   │   │   ├── project-leader-layout.tsx
│   │   │   ├── team-member-layout.tsx
│   │   │   └── staff-admin-layout.tsx
│   │   │
│   │   ├── navigation/                    # Navigation components
│   │   │   ├── sidebar.tsx               # Main sidebar
│   │   │   ├── nav-items/
│   │   │   │   ├── super-admin-nav.tsx
│   │   │   │   ├── admin-nav.tsx
│   │   │   │   ├── project-leader-nav.tsx
│   │   │   │   ├── team-member-nav.tsx
│   │   │   │   └── staff-admin-nav.tsx
│   │   │   ├── header.tsx
│   │   │   └── breadcrumbs.tsx
│   │   │
│   │   ├── views/                         # Shared view components
│   │   │   ├── dashboards/
│   │   │   │   ├── admin-dashboard.tsx
│   │   │   │   ├── project-leader-dashboard.tsx
│   │   │   │   └── team-member-dashboard.tsx
│   │   │   │
│   │   │   ├── tasks/
│   │   │   │   ├── tasks-view.tsx
│   │   │   │   ├── task-detail-view.tsx
│   │   │   │   ├── kanban-view.tsx
│   │   │   │   └── calendar-view.tsx
│   │   │   │
│   │   │   ├── users/
│   │   │   │   ├── users-view.tsx
│   │   │   │   ├── user-detail-panel.tsx
│   │   │   │   └── user-create-form.tsx
│   │   │   │
│   │   │   ├── categories/
│   │   │   │   ├── categories-view.tsx
│   │   │   │   └── template-manager.tsx
│   │   │   │
│   │   │   ├── reports/
│   │   │   │   └── reports-view.tsx
│   │   │   │
│   │   │   ├── settings/
│   │   │   │   └── settings-view.tsx
│   │   │   │
│   │   │   └── shared/
│   │   │       ├── profile-view.tsx
│   │   │       ├── notifications-center.tsx
│   │   │       └── workload-view.tsx
│   │   │
│   │   ├── shared/                        # Shared dashboard components
│   │   │   ├── task-card.tsx
│   │   │   ├── create-task-modal.tsx
│   │   │   ├── alerts-list.tsx
│   │   │   └── assignment-chain.tsx
│   │   │
│   │   └── charts/
│   │       └── department-chart.tsx
│   │
│   ├── ui/                                # shadcn/ui components
│   │   └── [all ui components]
│   │
│   └── providers/
│       ├── theme-provider.tsx
│       └── auth-provider.tsx
│
├── lib/
│   ├── types/                             # TypeScript types
│   │   ├── index.ts                      # Main exports
│   │   ├── user.ts                       # User-related types
│   │   ├── task.ts                       # Task-related types
│   │   ├── department.ts                 # Department types
│   │   ├── category.ts                   # Category types
│   │   └── api.ts                        # API response types
│   │
│   ├── permissions/                       # RBAC system
│   │   ├── index.ts
│   │   ├── roles.ts                      # Role definitions
│   │   ├── permissions.ts                # Permission checks
│   │   └── guards.tsx                    # Route guards
│   │
│   ├── api/                              # API utilities
│   │   ├── client.ts                     # API client
│   │   ├── endpoints.ts                  # API endpoints
│   │   └── hooks/                        # React Query/SWR hooks
│   │       ├── use-users.ts
│   │       ├── use-tasks.ts
│   │       ├── use-categories.ts
│   │       └── use-notifications.ts
│   │
│   ├── db/                               # Database utilities
│   │   ├── client.ts                     # Database client
│   │   ├── queries/                      # SQL query builders
│   │   │   ├── users.ts
│   │   │   ├── tasks.ts
│   │   │   └── categories.ts
│   │   └── migrations/                   # Migration utilities
│   │
│   ├── auth/                             # Authentication utilities
│   │   ├── session.ts                    # Session management
│   │   ├── password.ts                   # Password hashing
│   │   └── jwt.ts                        # JWT utilities
│   │
│   ├── utils.ts                          # General utilities
│   └── constants.ts                      # App constants
│
├── middleware.ts                          # Next.js middleware for auth
│
├── hooks/                                 # Custom React hooks
│   ├── use-auth.ts
│   ├── use-permissions.ts
│   ├── use-toast.ts
│   └── use-mobile.ts
│
├── scripts/                               # Database scripts
│   ├── 001_initial_schema.sql
│   ├── 002_seed_data.sql
│   ├── 003_create_admin_user.sql
│   ├── 004_sample_subjects_it.sql
│   └── 005_assignment_chaining.sql
│
├── public/
│   └── [static assets]
│
└── docs/                                  # Documentation
    ├── SYSTEM_ARCHITECTURE.md
    ├── API_DOCUMENTATION.md
    ├── DEPLOYMENT_GUIDE.md
    └── ROLE_PERMISSIONS.md
```

---

## Database Schema Overview

### Core Tables
- `users` - User accounts and profiles
- `departments` - Faculty departments
- `faculties` - Faculty information

### Task Management
- `tasks` - Main task records
- `task_assignees` - Task assignments (many-to-many)
- `subtasks` - Task subtasks
- `task_categories` - Task categories
- `task_templates` - Task templates per category
- `task_comments` - Task comments
- `task_attachments` - File attachments

### Academic Structure
- `academic_years` - Academic year definitions
- `semesters` - Semester periods
- `batches` - Student batches by enrollment year
- `subjects` - Course/subject definitions

### Communication
- `chat_channels` - Communication channels
- `messages` - Chat messages
- `notifications` - User notifications

### System
- `sessions` - User sessions
- `activity_logs` - Audit trail
- `system_settings` - System configuration

---

## API Endpoints Summary

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| POST | /api/auth/register | User registration (admin only) |
| POST | /api/auth/forgot-password | Request password reset |
| POST | /api/auth/reset-password | Reset password with token |
| POST | /api/auth/verify-email | Verify email with OTP |

### Users
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/users | List all users | Super Admin |
| GET | /api/users/department/:dept | List department users | Admin, Staff Admin |
| POST | /api/users | Create user | Admin, Staff Admin |
| GET | /api/users/:id | Get user details | Admin+ |
| PUT | /api/users/:id | Update user | Admin+ |
| DELETE | /api/users/:id | Delete user | Super Admin |

### Tasks
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/tasks | List tasks | Role-filtered |
| POST | /api/tasks | Create task | Admin, Project Leader |
| GET | /api/tasks/:id | Get task details | Assigned users |
| PUT | /api/tasks/:id | Update task | Creator, Admin |
| DELETE | /api/tasks/:id | Delete task | Admin+ |
| POST | /api/tasks/:id/assign | Assign task | Admin, Project Leader |
| POST | /api/tasks/:id/comments | Add comment | Assigned users |
| POST | /api/tasks/:id/progress | Update progress | Assigned users |

### Categories
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/categories | List categories | All |
| POST | /api/categories | Create category | Super Admin |
| PUT | /api/categories/:id | Update category | Super Admin |
| DELETE | /api/categories/:id | Delete category | Super Admin |
| GET | /api/categories/:id/templates | Get templates | Admin+ |
| POST | /api/categories/:id/templates | Create template | Admin+ |

---

## Role-Based Access Control (RBAC)

### Permission Matrix

| Permission | Super Admin | Admin | Project Leader | Team Member | Staff Admin |
|------------|-------------|-------|----------------|-------------|-------------|
| View All Users | ✓ | ✗ | ✗ | ✗ | ✗ |
| View Dept Users | ✓ | ✓ | ✗ | ✗ | ✓ |
| Create Users | ✓ | ✓ | ✗ | ✗ | ✓ (dept) |
| Delete Users | ✓ | ✗ | ✗ | ✗ | ✗ |
| View All Tasks | ✓ | ✗ | ✗ | ✗ | ✗ |
| View Dept Tasks | ✓ | ✓ | ✗ | ✗ | ✗ |
| Create Tasks | ✓ | ✓ | ✓ | ✗ | ✗ |
| Assign Tasks | ✓ | ✓ (dept) | ✓ (project) | ✗ | ✗ |
| Update Any Task | ✓ | ✓ (dept) | ✗ | ✗ | ✗ |
| Update Own Task | ✓ | ✓ | ✓ | ✓ | ✗ |
| Manage Categories | ✓ | ✗ | ✗ | ✗ | ✗ |
| Manage Templates | ✓ | ✓ | ✗ | ✗ | ✗ |
| System Settings | ✓ | ✗ | ✗ | ✗ | ✓ (limited) |
| View Reports | ✓ | ✓ (dept) | ✓ (project) | ✓ (own) | ✗ |

---

## Implementation Notes for Backend

### Authentication Flow
1. User submits credentials to `/api/auth/login`
2. Server validates credentials against `users` table
3. Create session in `sessions` table with JWT token
4. Return token to client, store in HTTP-only cookie
5. Middleware validates token on protected routes

### Task Assignment Flow
1. Admin/Project Leader creates task
2. Task stored in `tasks` table
3. Assignees added to `task_assignees` table
4. Notifications created in `notifications` table
5. Activity logged in `activity_logs` table

### Permission Checking
```typescript
// Example middleware for route protection
export async function checkPermission(
  userId: string,
  action: string,
  resource: string,
  resourceId?: string
): Promise<boolean> {
  const user = await getUser(userId);
  const roleInfo = ROLE_INFO[user.role];
  
  // Check role-based permissions
  if (action === 'create_user') {
    if (roleInfo.isSuperAdmin) return true;
    if (roleInfo.isStaffAdmin && resource.department === user.department) return true;
    return false;
  }
  
  // ... more permission checks
}
```

### Data Filtering by Role
```typescript
// Example: Filter tasks based on user role
export async function getTasks(user: User): Promise<Task[]> {
  const roleInfo = ROLE_INFO[user.role];
  
  if (roleInfo.isSuperAdmin) {
    return await db.query('SELECT * FROM tasks');
  }
  
  if (roleInfo.isAdmin) {
    return await db.query(
      'SELECT * FROM tasks WHERE department_id = $1',
      [user.departmentId]
    );
  }
  
  if (roleInfo.isProjectLeader || roleInfo.isTeamMember) {
    return await db.query(
      `SELECT t.* FROM tasks t
       JOIN task_assignees ta ON t.id = ta.task_id
       WHERE ta.user_id = $1`,
      [user.id]
    );
  }
  
  return [];
}
```

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/pulse

# Authentication
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Email
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASSWORD=your-password

# Storage (for file uploads)
STORAGE_PROVIDER=local|s3
S3_BUCKET=pulse-uploads
S3_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=PULSE
```

---

## Next Steps for Backend Implementation

1. **Set up database connection** - Configure PostgreSQL with connection pooling
2. **Implement authentication** - JWT-based auth with session management
3. **Create API routes** - RESTful endpoints for all resources
4. **Implement RBAC middleware** - Permission checking on all routes
5. **Add file upload handling** - Support for task attachments
6. **Set up email notifications** - SMTP integration for alerts
7. **Implement real-time updates** - WebSocket for live notifications
8. **Add audit logging** - Track all user actions
9. **Performance optimization** - Caching, query optimization
10. **Security hardening** - Rate limiting, input validation, CORS
