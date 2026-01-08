# PULSE - Role Permissions Detail

## Super Admin (Dean/Developer)

### Dashboard Access
- Full admin dashboard with system-wide metrics
- All department statistics
- System health monitoring

### User Management
- Create users in ANY department
- Assign ANY role including other super admins
- Delete users (soft delete)
- Reset user passwords
- View all user activity

### Task Management
- View ALL tasks across all departments
- Create tasks for any department
- Assign tasks to any user
- Modify/delete any task
- Manage task categories

### Reports
- System-wide reports
- Cross-department analytics
- User performance metrics
- Export all data

### Settings
- System configuration
- Department management
- Role permissions
- Email templates
- Backup/restore

---

## Admin (Department Head)

### Dashboard Access
- Department dashboard only
- Department statistics
- Team workload overview

### User Management
- Create users in OWN department only
- Assign roles: Project Leader, Team Member
- Cannot create Admin or Super Admin
- View department user profiles
- Cannot delete users

### Task Management
- View tasks in OWN department
- Create tasks for department
- Assign tasks to department members
- Modify department tasks
- Cannot delete tasks (only archive)

### Reports
- Department reports only
- Team performance metrics
- Task completion analytics

### Settings
- Department preferences
- Task templates for department
- Cannot access system settings

---

## Project Leader (Senior Lecturer)

### Dashboard Access
- Project-focused dashboard
- Assigned tasks overview
- Team members' progress

### User Management
- View team members only
- Cannot create users
- Cannot modify user profiles

### Task Management
- View assigned project tasks
- Create tasks within projects
- Assign tasks to team members
- Update task progress
- Cannot delete tasks

### Reports
- Project progress reports
- Team performance (limited)

### Settings
- Personal preferences only

---

## Team Member (Lecturer)

### Dashboard Access
- Personal dashboard
- My tasks view
- Deadline calendar

### User Management
- View own profile only
- Update own profile
- Cannot view other users

### Task Management
- View ONLY assigned tasks
- Update task progress
- Add comments
- Upload attachments
- Cannot create or delete tasks

### Reports
- Personal performance only

### Settings
- Personal preferences
- Notification settings

---

## Staff Admin (Administrative Staff)

### Dashboard Access
- Staff admin dashboard
- Department user overview

### User Management
- Create users in OWN department
- Assign roles: Project Leader, Team Member
- Update department user profiles
- Cannot delete users
- Cannot create Admin roles

### Task Management
- NO access to task management
- Cannot view tasks
- Cannot create tasks

### Reports
- NO access to reports

### Settings
- Limited system settings
- Department user settings
- Cannot modify system config

---

## Permission Implementation Guide

### Frontend Route Guards

```typescript
// lib/permissions/guards.tsx
import { useAuth } from '@/hooks/use-auth';
import { ROLE_INFO } from '@/lib/types';

export function withPermission(
  WrappedComponent: React.ComponentType,
  requiredPermission: string
) {
  return function ProtectedComponent(props: any) {
    const { user } = useAuth();
    const roleInfo = ROLE_INFO[user.role];
    
    if (!checkPermission(roleInfo, requiredPermission)) {
      return <AccessDenied />;
    }
    
    return <WrappedComponent {...props} />;
  };
}
```

### Backend Middleware

```typescript
// middleware/permissions.ts
export function requirePermission(permission: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    const roleInfo = ROLE_INFO[user.role];
    
    if (!checkPermission(roleInfo, permission, req.params)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    next();
  };
}

// Usage in routes
router.post('/users', 
  requirePermission('create_user'),
  createUserHandler
);
```

### Database-Level Security (RLS)

```sql
-- Row Level Security for tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Super admin can see all
CREATE POLICY super_admin_tasks ON tasks
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'dean' OR role = 'developer'
    )
  );

-- Admin can see department tasks
CREATE POLICY admin_dept_tasks ON tasks
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'department_head'
      AND department_id = tasks.department_id
    )
  );

-- Team members see assigned tasks
CREATE POLICY member_assigned_tasks ON tasks
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM task_assignees 
      WHERE task_id = tasks.id 
      AND user_id = auth.uid()
    )
  );
