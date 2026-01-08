-- =============================================
-- PULSE - Seed Data
-- Version: 2.0.0
-- =============================================

-- Faculty
INSERT INTO faculties (id, code, name, full_name, description)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'TEC',
  'Faculty of Technology',
  'Faculty of Technology, University of Rajarata Sri Lanka',
  'Faculty of Technology offers undergraduate and postgraduate programs in various technology disciplines'
);

-- Departments
INSERT INTO departments (id, faculty_id, code, name, full_name, color, icon) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'IT', 'Information Technology', 'Department of Information Technology', '#3B82F6', 'Monitor'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'MTT', 'Materials Technology', 'Department of Materials Technology', '#8B5CF6', 'Layers'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'BPT', 'Bio Process Technology', 'Department of Bio Process Technology', '#10B981', 'FlaskConical'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'FDT', 'Food Technology', 'Department of Food Technology', '#F59E0B', 'Apple'),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'EET', 'Electrical Technology', 'Department of Electrical & Electronic Technology', '#EF4444', 'Zap');

-- Task Categories
INSERT INTO task_categories (id, code, name, description, color, icon, requires_academic_context, is_system, display_order) VALUES
  ('20000000-0000-0000-0000-000000000001', 'paper_marking', 'Paper Marking', 'Examination paper marking and grading tasks', '#EF4444', 'FileText', true, true, 1),
  ('20000000-0000-0000-0000-000000000002', 'teaching', 'Teaching', 'Lecture preparation, delivery and related activities', '#3B82F6', 'GraduationCap', true, true, 2),
  ('20000000-0000-0000-0000-000000000003', 'research', 'Research', 'Research projects, publications and grants', '#8B5CF6', 'FlaskConical', false, true, 3),
  ('20000000-0000-0000-0000-000000000004', 'administrative', 'Administrative', 'Administrative duties and responsibilities', '#6B7280', 'Briefcase', false, true, 4),
  ('20000000-0000-0000-0000-000000000005', 'academic_responsibility', 'Academic Responsibility', 'Academic coordination and curriculum management', '#10B981', 'Users', true, true, 5),
  ('20000000-0000-0000-0000-000000000006', 'student_supervision', 'Student Supervision', 'Final year project and thesis supervision', '#F59E0B', 'UserCheck', true, true, 6),
  ('20000000-0000-0000-0000-000000000007', 'outreach', 'Outreach', 'Community engagement and external activities', '#EC4899', 'Globe', false, true, 7);

-- Academic Years
INSERT INTO academic_years (id, label, start_date, end_date, is_current) VALUES
  ('30000000-0000-0000-0000-000000000001', '2024/2025', '2024-10-01', '2025-09-30', true),
  ('30000000-0000-0000-0000-000000000002', '2023/2024', '2023-10-01', '2024-09-30', false),
  ('30000000-0000-0000-0000-000000000003', '2025/2026', '2025-10-01', '2026-09-30', false);

-- Semesters
INSERT INTO semesters (id, academic_year_id, number, name, start_date, end_date, is_current) VALUES
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 1, 'First Semester', '2024-10-01', '2025-02-28', true),
  ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', 2, 'Second Semester', '2025-03-01', '2025-09-30', false);

-- Batches (IT Department as example)
INSERT INTO batches (id, year, department_id, current_year, total_students, is_active) VALUES
  ('50000000-0000-0000-0000-000000000001', 2021, '10000000-0000-0000-0000-000000000001', 4, 45, true),
  ('50000000-0000-0000-0000-000000000002', 2022, '10000000-0000-0000-0000-000000000001', 3, 52, true),
  ('50000000-0000-0000-0000-000000000003', 2023, '10000000-0000-0000-0000-000000000001', 2, 48, true),
  ('50000000-0000-0000-0000-000000000004', 2024, '10000000-0000-0000-0000-000000000001', 1, 55, true);

-- Sample Subjects (IT Department)
INSERT INTO subjects (id, code, name, credits, type, department_id, target_year, description) VALUES
  ('60000000-0000-0000-0000-000000000001', 'ICT 11013', 'Introduction to Programming', 3, 'compulsory', '10000000-0000-0000-0000-000000000001', 1, 'Fundamentals of programming using Python'),
  ('60000000-0000-0000-0000-000000000002', 'ICT 21023', 'Data Structures & Algorithms', 3, 'compulsory', '10000000-0000-0000-0000-000000000001', 2, 'Core data structures and algorithm design'),
  ('60000000-0000-0000-0000-000000000003', 'ICT 31033', 'Database Systems', 3, 'compulsory', '10000000-0000-0000-0000-000000000001', 3, 'Relational database design and SQL'),
  ('60000000-0000-0000-0000-000000000004', 'ICT 31043', 'Web Development', 3, 'compulsory', '10000000-0000-0000-0000-000000000001', 3, 'Modern web application development'),
  ('60000000-0000-0000-0000-000000000005', 'ICT 41053', 'Machine Learning', 3, 'optional', '10000000-0000-0000-0000-000000000001', 4, 'Introduction to machine learning algorithms');

-- Default Labels
INSERT INTO labels (id, name, color, department_id) VALUES
  ('70000000-0000-0000-0000-000000000001', 'Urgent', '#EF4444', NULL),
  ('70000000-0000-0000-0000-000000000002', 'Important', '#F59E0B', NULL),
  ('70000000-0000-0000-0000-000000000003', 'Review Required', '#8B5CF6', NULL),
  ('70000000-0000-0000-0000-000000000004', 'Waiting', '#6B7280', NULL),
  ('70000000-0000-0000-0000-000000000005', 'In Discussion', '#3B82F6', NULL),
  ('70000000-0000-0000-0000-000000000006', 'Blocked', '#DC2626', NULL);

-- System Settings
INSERT INTO system_settings (key, value, description, category, is_public) VALUES
  ('app_name', '"PULSE"', 'Application name', 'general', true),
  ('app_version', '"2.0.0"', 'Application version', 'general', true),
  ('faculty_name', '"Faculty of Technology"', 'Faculty name', 'general', true),
  ('university_name', '"University of Rajarata Sri Lanka"', 'University name', 'general', true),
  ('default_reminder_hours', '[24, 72]', 'Default reminder hours before deadline', 'notifications', false),
  ('max_file_upload_size', '10485760', 'Maximum file upload size in bytes (10MB)', 'files', false),
  ('allowed_file_types', '["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "jpg", "jpeg", "png", "zip"]', 'Allowed file types', 'files', false),
  ('session_timeout_minutes', '1440', 'Session timeout in minutes (24 hours)', 'security', false),
  ('password_min_length', '8', 'Minimum password length', 'security', false),
  ('max_login_attempts', '5', 'Maximum login attempts before lockout', 'security', false),
  ('lockout_duration_minutes', '30', 'Account lockout duration', 'security', false),
  ('enable_email_notifications', 'true', 'Enable email notifications', 'notifications', false),
  ('enable_push_notifications', 'true', 'Enable push notifications', 'notifications', false),
  ('maintenance_mode', 'false', 'Enable maintenance mode', 'system', false),
  ('academic_year_start_month', '10', 'Academic year start month (October)', 'academic', false);

-- Create Faculty Announcements Channel
INSERT INTO chat_channels (id, name, description, type, is_direct)
VALUES (
  '80000000-0000-0000-0000-000000000001',
  'Faculty Announcements',
  'Official announcements from the Faculty of Technology',
  'announcement',
  false
);

-- Create Department Channels
INSERT INTO chat_channels (name, description, type, department_id, is_direct)
SELECT 
  name || ' Channel',
  'Discussion channel for ' || name || ' department',
  'department'::channel_type,
  id,
  false
FROM departments;

-- Sample Task Templates
INSERT INTO task_templates (id, name, description, category_id, default_priority, estimated_hours) VALUES
  ('90000000-0000-0000-0000-000000000001', 'Final Exam Paper Marking', 'Template for marking final examination papers', '20000000-0000-0000-0000-000000000001', 'high', 40),
  ('90000000-0000-0000-0000-000000000002', 'Mid-Semester Paper Marking', 'Template for marking mid-semester examination papers', '20000000-0000-0000-0000-000000000001', 'medium', 20),
  ('90000000-0000-0000-0000-000000000003', 'Lecture Preparation', 'Template for preparing lecture materials', '20000000-0000-0000-0000-000000000002', 'medium', 8);

-- Template Subtasks
INSERT INTO template_subtasks (template_id, title, due_offset_days, order_index) VALUES
  ('90000000-0000-0000-0000-000000000001', 'Collect answer scripts from examination branch', 0, 1),
  ('90000000-0000-0000-0000-000000000001', 'Prepare marking scheme', 1, 2),
  ('90000000-0000-0000-0000-000000000001', 'First marking round', 5, 3),
  ('90000000-0000-0000-0000-000000000001', 'Second marking verification', 7, 4),
  ('90000000-0000-0000-0000-000000000001', 'Enter marks to system', 9, 5),
  ('90000000-0000-0000-0000-000000000001', 'Submit final marks', 10, 6),
  ('90000000-0000-0000-0000-000000000002', 'Collect answer scripts', 0, 1),
  ('90000000-0000-0000-0000-000000000002', 'Mark papers', 3, 2),
  ('90000000-0000-0000-0000-000000000002', 'Enter marks to system', 5, 3),
  ('90000000-0000-0000-0000-000000000003', 'Review syllabus topics', 0, 1),
  ('90000000-0000-0000-0000-000000000003', 'Prepare presentation slides', 2, 2),
  ('90000000-0000-0000-0000-000000000003', 'Prepare practical exercises', 3, 3);

-- Template Questions (Progress tracking)
INSERT INTO template_questions (template_id, question_text, question_type, options, order_index, is_required) VALUES
  ('90000000-0000-0000-0000-000000000001', 'Total number of scripts to mark', 'number', NULL, 1, true),
  ('90000000-0000-0000-0000-000000000001', 'Number of scripts marked so far', 'number', NULL, 2, true),
  ('90000000-0000-0000-0000-000000000001', 'Any issues encountered?', 'text', NULL, 3, false),
  ('90000000-0000-0000-0000-000000000001', 'Completion percentage', 'percentage', NULL, 4, true),
  ('90000000-0000-0000-0000-000000000002', 'Total scripts', 'number', NULL, 1, true),
  ('90000000-0000-0000-0000-000000000002', 'Scripts completed', 'number', NULL, 2, true),
  ('90000000-0000-0000-0000-000000000003', 'Lecture duration (hours)', 'number', NULL, 1, true),
  ('90000000-0000-0000-0000-000000000003', 'Materials ready?', 'yes_no', NULL, 2, true);
