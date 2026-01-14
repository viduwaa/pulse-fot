-- =============================================
-- PULSE - Row Level Security Policies
-- Version: 2.0.0
-- =============================================
-- 
-- RLS policies ensure data access control at the database level
-- Based on user roles:
-- - super_admin: Full access to everything
-- - admin: Department-level access
-- - staff_admin: Department-level access (limited)
-- - project_leader: Project-based access
-- - team_member: Own data only
-- =============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_assignees ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- =============================================
-- HELPER FUNCTIONS (in public schema)
-- =============================================
-- Note: We use public schema because Supabase Cloud 
-- doesn't allow modifying the auth schema

-- Get current user's ID from JWT (using Supabase's auth.uid())
CREATE OR REPLACE FUNCTION public.current_user_id()
RETURNS UUID AS $$
  SELECT COALESCE(
    auth.uid(),  -- Supabase built-in function
    current_setting('app.current_user_id', true)::UUID
  );
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Get current user's role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role AS $$
  SELECT role FROM users WHERE id = public.current_user_id();
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Get current user's department
CREATE OR REPLACE FUNCTION public.current_user_department()
RETURNS UUID AS $$
  SELECT department_id FROM users WHERE id = public.current_user_id();
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Check if user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() = 'super_admin';
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Check if user is admin (includes super_admin)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'admin');
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Check if user is staff admin
CREATE OR REPLACE FUNCTION public.is_staff_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() = 'staff_admin';
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- =============================================
-- USERS POLICIES
-- =============================================

-- Super admin: full access
CREATE POLICY users_super_admin ON users
  FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- Admin/Staff Admin: view and manage department users
CREATE POLICY users_admin_select ON users
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin() OR 
    (public.is_staff_admin() AND department_id = public.current_user_department()) OR
    id = public.current_user_id()  -- Users can always see themselves
  );

CREATE POLICY users_admin_insert ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_super_admin() OR
    (public.is_admin() AND department_id = public.current_user_department()) OR
    (public.is_staff_admin() AND department_id = public.current_user_department())
  );

CREATE POLICY users_admin_update ON users
  FOR UPDATE
  TO authenticated
  USING (
    public.is_super_admin() OR
    (public.is_admin() AND department_id = public.current_user_department()) OR
    id = public.current_user_id()  -- Users can update their own profile
  )
  WITH CHECK (
    public.is_super_admin() OR
    (public.is_admin() AND department_id = public.current_user_department()) OR
    id = public.current_user_id()
  );

-- =============================================
-- DEPARTMENTS POLICIES
-- =============================================

-- All authenticated users can view departments
CREATE POLICY departments_select ON departments
  FOR SELECT
  TO authenticated
  USING (true);

-- Only super admin can modify departments
CREATE POLICY departments_modify ON departments
  FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- =============================================
-- TASKS POLICIES
-- =============================================

-- Super admin: full access
CREATE POLICY tasks_super_admin ON tasks
  FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- Admin: department tasks
CREATE POLICY tasks_admin ON tasks
  FOR ALL
  TO authenticated
  USING (
    public.current_user_role() = 'admin' AND 
    department_id = public.current_user_department()
  )
  WITH CHECK (
    public.current_user_role() = 'admin' AND 
    department_id = public.current_user_department()
  );

-- Project leader & Team member: assigned tasks or created tasks
CREATE POLICY tasks_user_select ON tasks
  FOR SELECT
  TO authenticated
  USING (
    created_by = public.current_user_id() OR
    id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id()) OR
    department_id = public.current_user_department()
  );

CREATE POLICY tasks_user_insert ON tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('project_leader', 'admin', 'super_admin') OR
    (public.current_user_role() = 'staff_admin' AND department_id = public.current_user_department())
  );

CREATE POLICY tasks_user_update ON tasks
  FOR UPDATE
  TO authenticated
  USING (
    created_by = public.current_user_id() OR
    id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
  )
  WITH CHECK (
    created_by = public.current_user_id() OR
    id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
  );

-- =============================================
-- TASK ASSIGNEES POLICIES
-- =============================================

-- View: assignee, task creator, or admin
CREATE POLICY task_assignees_select ON task_assignees
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin() OR
    user_id = public.current_user_id() OR
    assigned_by = public.current_user_id() OR
    task_id IN (SELECT id FROM tasks WHERE created_by = public.current_user_id())
  );

-- Insert: admin, task creator, or project leader
CREATE POLICY task_assignees_insert ON task_assignees
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin() OR
    task_id IN (SELECT id FROM tasks WHERE created_by = public.current_user_id()) OR
    public.current_user_role() = 'project_leader'
  );

-- Update: assignee or assigner
CREATE POLICY task_assignees_update ON task_assignees
  FOR UPDATE
  TO authenticated
  USING (user_id = public.current_user_id() OR assigned_by = public.current_user_id())
  WITH CHECK (user_id = public.current_user_id() OR assigned_by = public.current_user_id());

-- =============================================
-- SUBTASKS POLICIES
-- =============================================

CREATE POLICY subtasks_select ON subtasks
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin() OR
    task_id IN (
      SELECT id FROM tasks 
      WHERE created_by = public.current_user_id() OR 
            id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
    )
  );

CREATE POLICY subtasks_modify ON subtasks
  FOR ALL
  TO authenticated
  USING (
    public.is_admin() OR
    task_id IN (
      SELECT id FROM tasks 
      WHERE created_by = public.current_user_id() OR 
            id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
    )
  )
  WITH CHECK (
    public.is_admin() OR
    task_id IN (
      SELECT id FROM tasks 
      WHERE created_by = public.current_user_id() OR 
            id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
    )
  );

-- =============================================
-- TASK COMMENTS POLICIES
-- =============================================

CREATE POLICY task_comments_select ON task_comments
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin() OR
    task_id IN (
      SELECT id FROM tasks 
      WHERE created_by = public.current_user_id() OR 
            id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
    )
  );

CREATE POLICY task_comments_insert ON task_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = public.current_user_id() AND
    task_id IN (
      SELECT id FROM tasks 
      WHERE created_by = public.current_user_id() OR 
            id IN (SELECT task_id FROM task_assignees WHERE user_id = public.current_user_id())
    )
  );

CREATE POLICY task_comments_update ON task_comments
  FOR UPDATE
  TO authenticated
  USING (user_id = public.current_user_id())
  WITH CHECK (user_id = public.current_user_id());

CREATE POLICY task_comments_delete ON task_comments
  FOR DELETE
  TO authenticated
  USING (user_id = public.current_user_id() OR public.is_admin());

-- =============================================
-- NOTIFICATIONS POLICIES
-- =============================================

-- Users can only see their own notifications
CREATE POLICY notifications_select ON notifications
  FOR SELECT
  TO authenticated
  USING (user_id = public.current_user_id());

CREATE POLICY notifications_update ON notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = public.current_user_id())
  WITH CHECK (user_id = public.current_user_id());

-- System can create notifications for any user
CREATE POLICY notifications_insert ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- =============================================
-- CHAT POLICIES
-- =============================================

-- Chat channels: member or department channel
CREATE POLICY chat_channels_select ON chat_channels
  FOR SELECT
  TO authenticated
  USING (
    type = 'announcement' OR
    (type = 'department' AND department_id = public.current_user_department()) OR
    id IN (SELECT channel_id FROM channel_members WHERE user_id = public.current_user_id())
  );

-- Channel members
CREATE POLICY channel_members_select ON channel_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = public.current_user_id() OR
    channel_id IN (SELECT channel_id FROM channel_members WHERE user_id = public.current_user_id())
  );

-- Messages: member of channel
CREATE POLICY messages_select ON messages
  FOR SELECT
  TO authenticated
  USING (
    channel_id IN (
      SELECT channel_id FROM channel_members WHERE user_id = public.current_user_id()
      UNION
      SELECT id FROM chat_channels WHERE type = 'announcement'
      UNION
      SELECT id FROM chat_channels WHERE type = 'department' AND department_id = public.current_user_department()
    )
  );

CREATE POLICY messages_insert ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = public.current_user_id() AND
    channel_id IN (
      SELECT channel_id FROM channel_members WHERE user_id = public.current_user_id()
      UNION
      SELECT id FROM chat_channels WHERE type = 'department' AND department_id = public.current_user_department()
    )
  );

-- =============================================
-- ACTIVITY LOGS POLICIES
-- =============================================

-- Super admin: all logs
CREATE POLICY activity_logs_super_admin ON activity_logs
  FOR SELECT
  TO authenticated
  USING (public.is_super_admin());

-- Admin: department logs
CREATE POLICY activity_logs_admin ON activity_logs
  FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() = 'admin' AND 
    department_id = public.current_user_department()
  );

-- Users: own activity
CREATE POLICY activity_logs_user ON activity_logs
  FOR SELECT
  TO authenticated
  USING (user_id = public.current_user_id());

-- System can insert logs
CREATE POLICY activity_logs_insert ON activity_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
