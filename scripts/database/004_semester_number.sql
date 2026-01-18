-- =============================================
-- Migration: Replace semester_id with semester_number
-- PULSE - University Work Progress Tracking System
-- =============================================
-- Tasks now store semester as a simple number (1 or 2) instead of
-- referencing the semesters table, since there are only 2 options.
-- =============================================

-- 1. Drop the view first (it may reference semester_id)
DROP VIEW IF EXISTS v_task_overview;

-- 2. Add new semester_number column
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS semester_number SMALLINT CHECK (semester_number IN (1, 2));

-- 3. Migrate existing data (copy semester number from referenced semester)
UPDATE tasks t
SET semester_number = s.semester_number
FROM semesters s
WHERE t.semester_id = s.id AND t.semester_id IS NOT NULL;

-- 4. Drop the old semester_id column
ALTER TABLE tasks DROP COLUMN IF EXISTS semester_id;

-- 5. Recreate the v_task_overview view with semester_number
CREATE OR REPLACE VIEW v_task_overview AS
SELECT 
  t.id,
  t.title,
  t.description,
  t.priority,
  t.status,
  t.due_date,
  t.progress_percentage,
  t.is_delayed,
  t.delay_count,
  t.created_at,
  t.completed_at,
  tc.name as category_name,
  tc.color as category_color,
  d.code as department_code,
  d.name as department_name,
  creator.full_name as created_by_name,
  ay.label as academic_year,
  t.semester_number as semester,
  sub.code as subject_code,
  sub.name as subject_name,
  ARRAY_AGG(DISTINCT assignee.full_name) FILTER (WHERE assignee.id IS NOT NULL) as assignee_names,
  ARRAY_AGG(DISTINCT assignee.id) FILTER (WHERE assignee.id IS NOT NULL) as assignee_ids,
  COUNT(DISTINCT st.id) as subtask_count,
  COUNT(DISTINCT st.id) FILTER (WHERE st.is_completed = true) as completed_subtasks,
  COUNT(DISTINCT tc2.id) as comment_count
FROM tasks t
JOIN departments d ON t.department_id = d.id
JOIN users creator ON t.created_by = creator.id
LEFT JOIN task_categories tc ON t.category_id = tc.id
LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
LEFT JOIN subjects sub ON t.subject_id = sub.id
LEFT JOIN task_assignees ta ON t.id = ta.task_id
LEFT JOIN users assignee ON ta.user_id = assignee.id AND assignee.deleted_at IS NULL
LEFT JOIN subtasks st ON t.id = st.task_id
LEFT JOIN task_comments tc2 ON t.id = tc2.task_id AND tc2.deleted_at IS NULL
WHERE t.deleted_at IS NULL
GROUP BY t.id, tc.name, tc.color, d.code, d.name, creator.full_name,
         ay.label, t.semester_number, sub.code, sub.name;

-- Done! Tasks now use semester_number (1 or 2) instead of semester_id.
