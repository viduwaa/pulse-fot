-- =============================================
-- SEED DATA
-- Faculty of Technology, University of Jaffna
-- =============================================

-- Insert Faculty
INSERT INTO faculties (id, code, name, description)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'TEC',
  'Faculty of Technology',
  'Faculty of Technology, University of Jaffna'
);

-- Insert Departments
INSERT INTO departments (id, faculty_id, code, name, color) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'IT', 'Information Technology', '#3B82F6'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'MTT', 'Materials Technology', '#8B5CF6'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'BPT', 'Bio Process Technology', '#10B981'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'FDT', 'Food Technology', '#F59E0B'),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'EET', 'Electrical & Electronic Technology', '#EF4444');

-- Insert Task Categories
INSERT INTO task_categories (code, name, description, color, icon, requires_academic_context, is_system, display_order) VALUES
  ('paper_marking', 'Paper Marking', 'Examination paper marking and grading', '#EF4444', 'FileText', true, true, 1),
  ('teaching', 'Teaching', 'Lecture preparation and delivery', '#3B82F6', 'GraduationCap', true, true, 2),
  ('research', 'Research', 'Research projects and publications', '#8B5CF6', 'FlaskConical', false, true, 3),
  ('administrative', 'Administrative', 'Administrative duties and responsibilities', '#6B7280', 'Briefcase', false, true, 4),
  ('academic_responsibility', 'Academic Responsibility', 'Academic coordination and management', '#10B981', 'Users', true, true, 5),
  ('student_supervision', 'Student Supervision', 'Student project and thesis supervision', '#F59E0B', 'UserCheck', true, true, 6),
  ('outreach', 'Outreach', 'Community engagement and external activities', '#EC4899', 'Globe', false, true, 7);

-- Insert Academic Year
INSERT INTO academic_years (id, label, start_date, end_date, is_current) VALUES
  ('20000000-0000-0000-0000-000000000001', '2024/2025', '2024-10-01', '2025-09-30', true),
  ('20000000-0000-0000-0000-000000000002', '2023/2024', '2023-10-01', '2024-09-30', false);

-- Insert Semesters for current academic year
INSERT INTO semesters (id, academic_year_id, number, name, start_date, end_date, is_current) VALUES
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 1, 'First Semester', '2024-10-01', '2025-02-28', true),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 2, 'Second Semester', '2025-03-01', '2025-09-30', false);

-- Insert Batches for IT Department (as example)
INSERT INTO batches (id, year, department_id, current_student_year, total_students) VALUES
  ('40000000-0000-0000-0000-000000000001', 2021, '10000000-0000-0000-0000-000000000001', 4, 45),
  ('40000000-0000-0000-0000-000000000002', 2022, '10000000-0000-0000-0000-000000000001', 3, 52),
  ('40000000-0000-0000-0000-000000000003', 2023, '10000000-0000-0000-0000-000000000001', 2, 48),
  ('40000000-0000-0000-0000-000000000004', 2024, '10000000-0000-0000-0000-000000000001', 1, 55);

-- Insert Default System Settings
INSERT INTO system_settings (key, value, description, is_public) VALUES
  ('app_name', '"Pulse"', 'Application name', true),
  ('faculty_name', '"Faculty of Technology"', 'Faculty name', true),
  ('university_name', '"University of Jaffna"', 'University name', true),
  ('default_reminder_hours', '[24, 72]', 'Default reminder hours before deadline', false),
  ('max_file_upload_size', '10485760', 'Maximum file upload size in bytes (10MB)', false),
  ('allowed_file_types', '["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "jpg", "jpeg", "png", "zip"]', 'Allowed file types for upload', false),
  ('session_timeout_minutes', '1440', 'Session timeout in minutes (24 hours)', false),
  ('password_min_length', '8', 'Minimum password length', false),
  ('enable_email_notifications', 'true', 'Enable email notifications', false),
  ('maintenance_mode', 'false', 'Enable maintenance mode', false);

-- Insert Default Labels
INSERT INTO labels (name, color, department_id) VALUES
  ('Urgent', '#EF4444', NULL),
  ('Important', '#F59E0B', NULL),
  ('Review Required', '#8B5CF6', NULL),
  ('Waiting', '#6B7280', NULL),
  ('In Discussion', '#3B82F6', NULL);

-- Create default announcement channel
INSERT INTO chat_channels (id, name, description, type, is_direct)
VALUES (
  '50000000-0000-0000-0000-000000000001',
  'Faculty Announcements',
  'Official announcements from the Faculty of Technology',
  'announcement',
  false
);

-- Create department channels
INSERT INTO chat_channels (name, description, type, department_id, is_direct)
SELECT 
  name || ' Channel',
  'Discussion channel for ' || name || ' department',
  'department',
  id,
  false
FROM departments;
