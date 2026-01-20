-- =============================================
-- NOTIFICATION SYSTEM TRIGGERS & FUNCTIONS
-- Creates automated notifications for:
-- 1. Task assignment (when user is assigned to a task)
-- 2. Task completion (notify creator when task is completed)
-- 3. Deadline approaching (24h reminder)
-- 4. Task overdue (when deadline passes)
-- =============================================

-- =============================================
-- 1. FUNCTION: Create notification for task assignment
-- =============================================
CREATE OR REPLACE FUNCTION handle_task_assignment_notification()
RETURNS TRIGGER AS $$
DECLARE
    v_task RECORD;
    v_assigner RECORD;
    v_assignee RECORD;
BEGIN
    -- Get task details
    SELECT id, title, due_date, created_by INTO v_task
    FROM tasks WHERE id = NEW.task_id;

    -- Get assigner details (who assigned the task)
    SELECT id, full_name INTO v_assigner
    FROM users WHERE id = COALESCE(NEW.assigned_by, v_task.created_by);

    -- Get assignee details
    SELECT id, full_name INTO v_assignee
    FROM users WHERE id = NEW.user_id;

    -- Create notification for the assignee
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
        'assignment',
        'New Task Assignment',
        format('You have been assigned to task "%s" by %s', v_task.title, v_assigner.full_name),
        NEW.task_id,
        NEW.assigned_by,
        format('/dashboard/tasks/%s', NEW.task_id::text)
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for task assignment
DROP TRIGGER IF EXISTS trigger_task_assignment_notification ON task_assignees;
CREATE TRIGGER trigger_task_assignment_notification
    AFTER INSERT ON task_assignees
    FOR EACH ROW
    EXECUTE FUNCTION handle_task_assignment_notification();

-- =============================================
-- 2. FUNCTION: Notify creator when task is completed
-- =============================================
CREATE OR REPLACE FUNCTION handle_task_completion_notification()
RETURNS TRIGGER AS $$
DECLARE
    v_completer RECORD;
BEGIN
    -- Only trigger when status changes TO 'completed'
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
        
        -- Get the user who completed it (last updater, or we can assume it's from the system)
        -- For now, we'll notify the creator that the task is complete
        
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            task_id,
            action_url
        ) VALUES (
            NEW.created_by,
            'task_completed',
            'Task Completed',
            format('The task "%s" has been marked as completed.', NEW.title),
            NEW.id,
            format('/dashboard/tasks/%s', NEW.id::text)
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for task completion
DROP TRIGGER IF EXISTS trigger_task_completion_notification ON tasks;
CREATE TRIGGER trigger_task_completion_notification
    AFTER UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION handle_task_completion_notification();

-- =============================================
-- 3. FUNCTION: Check for approaching deadlines
-- This should be called by pg_cron every hour
-- =============================================
CREATE OR REPLACE FUNCTION check_deadline_approaching()
RETURNS void AS $$
DECLARE
    v_task RECORD;
    v_assignee RECORD;
    v_notification_exists BOOLEAN;
BEGIN
    -- Find tasks due in the next 24-25 hours that are not completed
    FOR v_task IN 
        SELECT t.id, t.title, t.due_date, ta.user_id
        FROM tasks t
        JOIN task_assignees ta ON t.id = ta.task_id
        WHERE t.status NOT IN ('completed', 'cancelled')
          AND t.due_date > NOW()
          AND t.due_date <= NOW() + INTERVAL '25 hours'
          AND t.due_date > NOW() + INTERVAL '24 hours'
    LOOP
        -- Check if we already sent a deadline notification for this task/user combo
        SELECT EXISTS(
            SELECT 1 FROM notifications 
            WHERE task_id = v_task.id 
              AND user_id = v_task.user_id 
              AND type = 'deadline'
              AND created_at > NOW() - INTERVAL '24 hours'
        ) INTO v_notification_exists;

        IF NOT v_notification_exists THEN
            INSERT INTO notifications (
                user_id,
                type,
                title,
                message,
                task_id,
                action_url
            ) VALUES (
                v_task.user_id,
                'deadline',
                'Deadline Approaching',
                format('Task "%s" is due in less than 24 hours!', v_task.title),
                v_task.id,
                format('/dashboard/tasks/%s', v_task.id::text)
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 4. FUNCTION: Check for overdue tasks
-- This should be called by pg_cron every hour
-- =============================================
CREATE OR REPLACE FUNCTION check_overdue_tasks()
RETURNS void AS $$
DECLARE
    v_task RECORD;
    v_notification_exists BOOLEAN;
BEGIN
    -- Find tasks that just became overdue (due_date passed in last hour)
    FOR v_task IN 
        SELECT t.id, t.title, t.due_date, ta.user_id, t.created_by
        FROM tasks t
        JOIN task_assignees ta ON t.id = ta.task_id
        WHERE t.status NOT IN ('completed', 'cancelled')
          AND t.due_date < NOW()
          AND t.due_date >= NOW() - INTERVAL '1 hour'
    LOOP
        -- Check if we already sent an overdue notification
        SELECT EXISTS(
            SELECT 1 FROM notifications 
            WHERE task_id = v_task.id 
              AND user_id = v_task.user_id 
              AND type = 'task_overdue'
        ) INTO v_notification_exists;

        IF NOT v_notification_exists THEN
            -- Notify the assignee
            INSERT INTO notifications (
                user_id,
                type,
                title,
                message,
                task_id,
                action_url
            ) VALUES (
                v_task.user_id,
                'task_overdue',
                'Task Overdue',
                format('Task "%s" is now overdue!', v_task.title),
                v_task.id,
                format('/dashboard/tasks/%s', v_task.id::text)
            );

            -- Also notify the creator if different from assignee
            IF v_task.created_by != v_task.user_id THEN
                INSERT INTO notifications (
                    user_id,
                    type,
                    title,
                    message,
                    task_id,
                    action_url
                ) VALUES (
                    v_task.created_by,
                    'task_overdue',
                    'Task Overdue',
                    format('Task "%s" assigned to a team member is now overdue!', v_task.title),
                    v_task.id,
                    format('/dashboard/tasks/%s', v_task.id::text)
                );
            END IF;

            -- Update task status to overdue
            UPDATE tasks SET status = 'overdue' WHERE id = v_task.id AND status != 'overdue';
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 5. ENABLE pg_cron EXTENSION (if not already)
-- Note: This requires superuser privileges on Supabase
-- You may need to enable this via the Supabase Dashboard
-- =============================================
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the deadline check to run every hour
-- SELECT cron.schedule('check-deadlines', '0 * * * *', 'SELECT check_deadline_approaching()');

-- Schedule the overdue check to run every hour
-- SELECT cron.schedule('check-overdue', '5 * * * *', 'SELECT check_overdue_tasks()');

-- =============================================
-- 6. HELPER: Manual trigger for testing
-- =============================================
CREATE OR REPLACE FUNCTION trigger_notification_check()
RETURNS void AS $$
BEGIN
    PERFORM check_deadline_approaching();
    PERFORM check_overdue_tasks();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION trigger_notification_check() IS 'Manually trigger deadline and overdue checks for testing';
