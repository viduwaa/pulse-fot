-- =============================================
-- PULSE - Assignment Chaining Schema Update
-- Version 1.1.0
-- Adds support for cascading task assignments
-- =============================================

-- Assignment status enum
CREATE TYPE assignment_status AS ENUM (
  'pending',      -- Waiting for acknowledgment
  'accepted',     -- Assignee accepted the task
  'delegated',    -- Assignee delegated to others
  'in_progress',  -- Work in progress
  'completed',    -- Completed by assignee
  'rejected'      -- Rejected/declined
);

-- Delegation type enum
CREATE TYPE delegation_type AS ENUM (
  'full',         -- Full responsibility transfer
  'partial',      -- Shared responsibility
  'supervision'   -- Oversight only, actual work by delegatee
);

-- =============================================
-- ENHANCED TASK ASSIGNEES TABLE
-- =============================================

-- Drop old constraint if exists
ALTER TABLE task_assignees DROP CONSTRAINT IF EXISTS unique_task_assignee;

-- Add new columns to task_assignees for chaining
ALTER TABLE task_assignees 
  ADD COLUMN IF NOT EXISTS assignment_status assignment_status DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS status_changed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS parent_assignment_id UUID REFERENCES task_assignees(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS delegation_type delegation_type,
  ADD COLUMN IF NOT EXISTS delegation_note TEXT,
  ADD COLUMN IF NOT EXISTS can_delegate BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS acknowledged_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rejected_reason TEXT,
  ADD COLUMN IF NOT EXISTS notification_sent BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS notification_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS email_sent BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS email_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS chat_notified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS chat_notified_at TIMESTAMPTZ;

-- Re-add unique constraint
ALTER TABLE task_assignees ADD CONSTRAINT unique_task_assignee UNIQUE (task_id, user_id);

-- Index for parent assignments (chain traversal)
CREATE INDEX IF NOT EXISTS idx_task_assignees_parent ON task_assignees(parent_assignment_id);
CREATE INDEX IF NOT EXISTS idx_task_assignees_status ON task_assignees(assignment_status);

-- =============================================
-- ASSIGNMENT CHAIN TABLE
-- For complex delegation tracking
-- =============================================

CREATE TABLE IF NOT EXISTS assignment_chains (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  
  -- The full chain path (array of user IDs from original assigner to final assignee)
  chain_path UUID[] NOT NULL,
  
  -- Chain depth (1 = direct assignment, 2 = one delegation, etc.)
  depth INTEGER NOT NULL DEFAULT 1,
  
  -- Original assigner (Dean/Admin who started the chain)
  root_assigner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Final assignee in this chain
  final_assignee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Chain status
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assignment_chains_task ON assignment_chains(task_id);
CREATE INDEX IF NOT EXISTS idx_assignment_chains_root ON assignment_chains(root_assigner_id);
CREATE INDEX IF NOT EXISTS idx_assignment_chains_final ON assignment_chains(final_assignee_id);

-- =============================================
-- ASSIGNMENT NOTIFICATIONS TABLE
-- Track all notifications sent for assignments
-- =============================================

CREATE TABLE IF NOT EXISTS assignment_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_assignee_id UUID NOT NULL REFERENCES task_assignees(id) ON DELETE CASCADE,
  
  -- Notification channels
  in_app_sent BOOLEAN DEFAULT false,
  in_app_sent_at TIMESTAMPTZ,
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMPTZ,
  chat_sent BOOLEAN DEFAULT false,
  chat_sent_at TIMESTAMPTZ,
  
  -- Notification content
  subject VARCHAR(500),
  message TEXT,
  
  -- Acknowledgment
  acknowledged BOOLEAN DEFAULT false,
  acknowledged_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assignment_notifications_assignee ON assignment_notifications(task_assignee_id);

-- =============================================
-- DELEGATION REQUESTS TABLE
-- When assignee wants to delegate but needs approval
-- =============================================

CREATE TABLE IF NOT EXISTS delegation_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_assignee_id UUID NOT NULL REFERENCES task_assignees(id) ON DELETE CASCADE,
  
  -- Who is requesting to delegate
  requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Who they want to delegate to
  proposed_delegatee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Delegation details
  delegation_type delegation_type NOT NULL DEFAULT 'full',
  reason TEXT,
  
  -- Approval workflow
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_note TEXT,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_delegation_requests_status ON delegation_requests(status);

-- =============================================
-- VIEWS FOR ASSIGNMENT CHAIN QUERIES
-- =============================================

-- View: Get full assignment chain for a task
CREATE OR REPLACE VIEW v_task_assignment_chains AS
SELECT 
  ta.id AS assignment_id,
  ta.task_id,
  t.title AS task_title,
  ta.user_id AS assignee_id,
  u.first_name || ' ' || u.last_name AS assignee_name,
  u.role AS assignee_role,
  u.lecturer_type,
  d.code AS department_code,
  d.name AS department_name,
  ta.assignment_status,
  ta.assigned_by,
  assigner.first_name || ' ' || assigner.last_name AS assigner_name,
  assigner.role AS assigner_role,
  ta.parent_assignment_id,
  ta.delegation_type,
  ta.can_delegate,
  ta.assigned_at,
  ta.acknowledged_at,
  ta.completed_at,
  -- Calculate chain depth
  (
    WITH RECURSIVE chain AS (
      SELECT id, parent_assignment_id, 1 AS depth
      FROM task_assignees
      WHERE id = ta.id
      UNION ALL
      SELECT ta2.id, ta2.parent_assignment_id, chain.depth + 1
      FROM task_assignees ta2
      JOIN chain ON ta2.id = chain.parent_assignment_id
    )
    SELECT MAX(depth) FROM chain
  ) AS chain_depth
FROM task_assignees ta
JOIN tasks t ON ta.task_id = t.id
JOIN users u ON ta.user_id = u.id
LEFT JOIN users assigner ON ta.assigned_by = assigner.id
LEFT JOIN departments d ON u.department_id = d.id
WHERE t.deleted_at IS NULL;

-- View: Get direct reports for delegation
CREATE OR REPLACE VIEW v_delegatable_users AS
SELECT 
  u.id,
  u.first_name || ' ' || u.last_name AS full_name,
  u.email,
  u.role,
  u.lecturer_type,
  d.id AS department_id,
  d.code AS department_code,
  d.name AS department_name,
  -- Count of current active assignments
  (
    SELECT COUNT(*) 
    FROM task_assignees ta 
    JOIN tasks t ON ta.task_id = t.id
    WHERE ta.user_id = u.id 
    AND ta.assignment_status NOT IN ('completed', 'rejected')
    AND t.deleted_at IS NULL
  ) AS active_task_count
FROM users u
LEFT JOIN departments d ON u.department_id = d.id
WHERE u.is_active = true
AND u.deleted_at IS NULL;

-- =============================================
-- FUNCTIONS FOR ASSIGNMENT CHAIN MANAGEMENT
-- =============================================

-- Function: Get full chain path for an assignment
CREATE OR REPLACE FUNCTION get_assignment_chain(assignment_id UUID)
RETURNS TABLE (
  level INTEGER,
  assignee_id UUID,
  assignee_name TEXT,
  assignee_role user_role,
  assigned_by_id UUID,
  assigned_by_name TEXT,
  delegation_type delegation_type,
  assigned_at TIMESTAMPTZ
) AS $$
WITH RECURSIVE chain AS (
  -- Base case: start with the given assignment
  SELECT 
    1 AS level,
    ta.id,
    ta.user_id,
    ta.assigned_by,
    ta.parent_assignment_id,
    ta.delegation_type,
    ta.assigned_at
  FROM task_assignees ta
  WHERE ta.id = assignment_id
  
  UNION ALL
  
  -- Recursive: go up the chain
  SELECT 
    chain.level + 1,
    ta.id,
    ta.user_id,
    ta.assigned_by,
    ta.parent_assignment_id,
    ta.delegation_type,
    ta.assigned_at
  FROM task_assignees ta
  JOIN chain ON ta.id = chain.parent_assignment_id
)
SELECT 
  c.level,
  c.user_id AS assignee_id,
  u.first_name || ' ' || u.last_name AS assignee_name,
  u.role AS assignee_role,
  c.assigned_by AS assigned_by_id,
  assigner.first_name || ' ' || assigner.last_name AS assigned_by_name,
  c.delegation_type,
  c.assigned_at
FROM chain c
JOIN users u ON c.user_id = u.id
LEFT JOIN users assigner ON c.assigned_by = assigner.id
ORDER BY c.level DESC;
$$ LANGUAGE SQL;

-- Function: Check if user can delegate a task
CREATE OR REPLACE FUNCTION can_user_delegate(
  p_assignment_id UUID,
  p_user_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
  v_can_delegate BOOLEAN;
  v_user_role user_role;
  v_assignment_status assignment_status;
BEGIN
  -- Get assignment details
  SELECT ta.can_delegate, ta.assignment_status, u.role
  INTO v_can_delegate, v_assignment_status, v_user_role
  FROM task_assignees ta
  JOIN users u ON ta.user_id = u.id
  WHERE ta.id = p_assignment_id AND ta.user_id = p_user_id;
  
  -- Super admins can always delegate
  IF v_user_role IN ('dean', 'developer') THEN
    RETURN true;
  END IF;
  
  -- Department heads can delegate if allowed
  IF v_user_role = 'department_head' AND v_can_delegate THEN
    RETURN true;
  END IF;
  
  -- Check explicit permission
  IF v_can_delegate AND v_assignment_status IN ('pending', 'accepted', 'in_progress') THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql;

-- Function: Create delegation (with chain tracking)
CREATE OR REPLACE FUNCTION delegate_assignment(
  p_parent_assignment_id UUID,
  p_delegator_id UUID,
  p_delegatee_id UUID,
  p_delegation_type delegation_type DEFAULT 'full',
  p_delegation_note TEXT DEFAULT NULL,
  p_can_further_delegate BOOLEAN DEFAULT false
) RETURNS UUID AS $$
DECLARE
  v_task_id UUID;
  v_new_assignment_id UUID;
BEGIN
  -- Get task ID from parent assignment
  SELECT task_id INTO v_task_id
  FROM task_assignees
  WHERE id = p_parent_assignment_id;
  
  IF v_task_id IS NULL THEN
    RAISE EXCEPTION 'Parent assignment not found';
  END IF;
  
  -- Check if user can delegate
  IF NOT can_user_delegate(p_parent_assignment_id, p_delegator_id) THEN
    RAISE EXCEPTION 'User is not authorized to delegate this assignment';
  END IF;
  
  -- Create new assignment
  INSERT INTO task_assignees (
    task_id,
    user_id,
    assigned_by,
    parent_assignment_id,
    delegation_type,
    delegation_note,
    can_delegate,
    assignment_status
  ) VALUES (
    v_task_id,
    p_delegatee_id,
    p_delegator_id,
    p_parent_assignment_id,
    p_delegation_type,
    p_delegation_note,
    p_can_further_delegate,
    'pending'
  )
  RETURNING id INTO v_new_assignment_id;
  
  -- Update parent assignment status to delegated (if full delegation)
  IF p_delegation_type = 'full' THEN
    UPDATE task_assignees
    SET assignment_status = 'delegated',
        status_changed_at = CURRENT_TIMESTAMP
    WHERE id = p_parent_assignment_id;
  END IF;
  
  -- Log activity
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, task_id, metadata)
  VALUES (
    p_delegator_id,
    'assigned',
    'task_assignee',
    v_new_assignment_id,
    v_task_id,
    jsonb_build_object(
      'delegation_type', p_delegation_type,
      'delegatee_id', p_delegatee_id,
      'parent_assignment_id', p_parent_assignment_id
    )
  );
  
  RETURN v_new_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- TRIGGERS FOR AUTOMATIC NOTIFICATIONS
-- =============================================

-- Trigger: Notify on new assignment
CREATE OR REPLACE FUNCTION notify_on_assignment()
RETURNS TRIGGER AS $$
DECLARE
  v_task_title VARCHAR(500);
  v_assigner_name TEXT;
BEGIN
  -- Get task title
  SELECT title INTO v_task_title FROM tasks WHERE id = NEW.task_id;
  
  -- Get assigner name
  SELECT first_name || ' ' || last_name INTO v_assigner_name
  FROM users WHERE id = NEW.assigned_by;
  
  -- Create in-app notification
  INSERT INTO notifications (
    user_id,
    type,
    title,
    message,
    task_id,
    actor_id,
    action_url
  ) VALUES (
    NEW.user_id,
    'task_assigned',
    'New Task Assignment',
    CASE 
      WHEN NEW.parent_assignment_id IS NOT NULL THEN
        v_assigner_name || ' delegated a task to you: "' || v_task_title || '"'
      ELSE
        v_assigner_name || ' assigned a task to you: "' || v_task_title || '"'
    END,
    NEW.task_id,
    NEW.assigned_by,
    '/dashboard/tasks/' || NEW.task_id::TEXT
  );
  
  -- Mark notification as pending (to be sent via email/chat by background job)
  NEW.notification_sent := false;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_notify_on_assignment
  AFTER INSERT ON task_assignees
  FOR EACH ROW
  EXECUTE FUNCTION notify_on_assignment();

-- Trigger: Update chain when assignment status changes
CREATE OR REPLACE FUNCTION update_chain_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Update status changed timestamp
  NEW.status_changed_at := CURRENT_TIMESTAMP;
  
  -- If completed, update task progress
  IF NEW.assignment_status = 'completed' AND OLD.assignment_status != 'completed' THEN
    NEW.completed_at := CURRENT_TIMESTAMP;
    
    -- Log completion
    INSERT INTO activity_logs (user_id, action, entity_type, entity_id, task_id)
    VALUES (NEW.user_id, 'completed', 'task_assignee', NEW.id, NEW.task_id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_chain_on_status
  BEFORE UPDATE OF assignment_status ON task_assignees
  FOR EACH ROW
  EXECUTE FUNCTION update_chain_on_status_change();

-- =============================================
-- SAMPLE DATA FOR TESTING
-- =============================================

-- This would be run separately for testing
-- INSERT INTO task_assignees (task_id, user_id, assigned_by, can_delegate, assignment_status)
-- VALUES ('task-uuid', 'dept-head-uuid', 'dean-uuid', true, 'accepted');
