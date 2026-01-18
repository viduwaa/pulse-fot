-- =============================================
-- Migration: Remove Batches from Academic Context
-- PULSE - University Work Progress Tracking System
-- =============================================
-- Tasks will link directly to academic_years and semesters only.
-- The batches concept is being removed as it's redundant.
-- =============================================

-- 1. Drop the view that depends on batch_id
DROP VIEW IF EXISTS v_task_overview;

-- 2. Remove batch_id from tasks table
ALTER TABLE tasks DROP COLUMN IF EXISTS batch_id;

-- 3. Drop subject_batches junction table
DROP TABLE IF EXISTS subject_batches;

-- 4. Drop batches table
DROP TABLE IF EXISTS batches;

-- 5. Drop related indexes (if they still exist)
DROP INDEX IF EXISTS idx_batches_department;

-- 6. Recreate the v_task_overview view without batch references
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
  sem.semester_number as semester,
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
LEFT JOIN semesters sem ON t.semester_id = sem.id
LEFT JOIN subjects sub ON t.subject_id = sub.id
LEFT JOIN task_assignees ta ON t.id = ta.task_id
LEFT JOIN users assignee ON ta.user_id = assignee.id AND assignee.deleted_at IS NULL
LEFT JOIN subtasks st ON t.id = st.task_id
LEFT JOIN task_comments tc2 ON t.id = tc2.task_id AND tc2.deleted_at IS NULL
WHERE t.deleted_at IS NULL
GROUP BY t.id, tc.name, tc.color, d.code, d.name, creator.full_name,
         ay.label, sem.semester_number, sub.code, sub.name;

-- Done! Batches have been removed from the schema.
