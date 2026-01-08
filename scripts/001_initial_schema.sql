-- =============================================
-- PULSE - University Work Progress Tracking System
-- Database Schema v1.0.0
-- Faculty of Technology, University of Jaffna
-- =============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================
-- ENUMS
-- =============================================

-- User roles hierarchy
CREATE TYPE user_role AS ENUM (
  'dean',           -- Super Admin - Faculty level
  'developer',      -- Super Admin - System level
  'department_head', -- Admin - Department level
  'lecturer'        -- End user
);

-- Lecturer types/grades
CREATE TYPE lecturer_type AS ENUM (
  'senior',
  'junior',
  'temporary',
  'demonstrator'
);

-- Task statuses
CREATE TYPE task_status AS ENUM (
  'pending',
  'in_progress',
  'in_review',
  'completed',
  'overdue',
  'cancelled'
);

-- Task priorities
CREATE TYPE task_priority AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

-- Task categories
CREATE TYPE task_category AS ENUM (
  'paper_marking',
  'teaching',
  'research',
  'administrative',
  'academic_responsibility',
  'student_supervision',
  'outreach'
);

-- Question types for progress tracking
CREATE TYPE question_type AS ENUM (
  'text',
  'number',
  'percentage',
  'yes_no',
  'multiple_choice',
  'date',
  'file_upload'
);

-- Subject types
CREATE TYPE subject_type AS ENUM (
  'compulsory',
  'optional'
);

-- Chat channel types
CREATE TYPE channel_type AS ENUM (
  'department',
  'project',
  'announcement',
  'direct'
);

-- Notification types
CREATE TYPE notification_type AS ENUM (
  'task_assigned',
  'task_updated',
  'task_completed',
  'task_overdue',
  'comment_added',
  'comment_mention',
  'deadline_reminder',
  'system_announcement',
  'chat_message',
  'chat_mention'
);

-- Activity action types
CREATE TYPE activity_action AS ENUM (
  'created',
  'updated',
  'deleted',
  'completed',
  'assigned',
  'unassigned',
  'commented',
  'attached',
  'status_changed',
  'progress_updated',
  'logged_in',
  'logged_out'
);

-- =============================================
-- CORE TABLES
-- =============================================

-- Faculties (for future multi-faculty expansion)
CREATE TABLE faculties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(10) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Departments
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  faculty_id UUID REFERENCES faculties(id) ON DELETE SET NULL,
  code VARCHAR(10) UNIQUE NOT NULL, -- IT, MTT, BPT, FDT, EET
  name VARCHAR(255) NOT NULL,
  description TEXT,
  color VARCHAR(7), -- Hex color for UI
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Authentication
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  password_changed_at TIMESTAMPTZ,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMPTZ,
  
  -- Profile
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  employee_id VARCHAR(50) UNIQUE, -- University staff ID
  phone VARCHAR(20),
  avatar_url TEXT,
  
  -- Role & Department
  role user_role NOT NULL DEFAULT 'lecturer',
  lecturer_type lecturer_type, -- Only for lecturers
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  
  -- Metadata
  is_active BOOLEAN DEFAULT true,
  is_email_verified BOOLEAN DEFAULT false,
  email_verified_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  login_count INTEGER DEFAULT 0,
  
  -- Audit
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ -- Soft delete
);

-- Department heads reference (after users table exists)
ALTER TABLE departments 
ADD COLUMN head_id UUID REFERENCES users(id) ON DELETE SET NULL;

-- User sessions
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) UNIQUE NOT NULL, -- Hashed access token
  refresh_token_hash VARCHAR(255) UNIQUE NOT NULL,
  user_agent TEXT,
  ip_address INET,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  last_activity_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Email verification tokens
CREATE TABLE email_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(6) NOT NULL, -- 6-digit OTP
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ACADEMIC STRUCTURE
-- =============================================

-- Academic years
CREATE TABLE academic_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label VARCHAR(20) NOT NULL, -- e.g., "2024/2025"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_date_range CHECK (end_date > start_date),
  CONSTRAINT unique_current_year EXCLUDE (is_current WITH =) WHERE (is_current = true)
);

-- Semesters
CREATE TABLE semesters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  number SMALLINT NOT NULL CHECK (number IN (1, 2)),
  name VARCHAR(50), -- e.g., "First Semester"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_semester_dates CHECK (end_date > start_date),
  CONSTRAINT unique_semester_per_year UNIQUE (academic_year_id, number)
);

-- Batches (student groups by enrollment year)
CREATE TABLE batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year INTEGER NOT NULL, -- Enrollment year, e.g., 2021
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  current_student_year SMALLINT NOT NULL CHECK (current_student_year BETWEEN 1 AND 6),
  total_students INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_batch_per_dept UNIQUE (year, department_id)
);

-- Subjects/Courses
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(20) NOT NULL, -- e.g., "ICT 31233"
  name VARCHAR(255) NOT NULL,
  credits SMALLINT NOT NULL CHECK (credits > 0),
  type subject_type NOT NULL DEFAULT 'compulsory',
  description TEXT,
  
  -- Relationships
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  semester_id UUID REFERENCES semesters(id) ON DELETE SET NULL,
  
  -- For subjects that span multiple batches/years
  target_year SMALLINT CHECK (target_year BETWEEN 1 AND 6),
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_subject_code UNIQUE (code, department_id)
);

-- =============================================
-- TASK MANAGEMENT
-- =============================================

-- Task categories (customizable)
CREATE TABLE task_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  color VARCHAR(7), -- Hex color
  icon VARCHAR(50), -- Icon name
  requires_academic_context BOOLEAN DEFAULT false,
  is_system BOOLEAN DEFAULT false, -- System categories can't be deleted
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Task templates
CREATE TABLE task_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES task_categories(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE, -- NULL = all departments
  
  -- Default values
  default_priority task_priority DEFAULT 'medium',
  estimated_hours INTEGER,
  
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Template questions
CREATE TABLE template_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID NOT NULL REFERENCES task_templates(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type question_type NOT NULL DEFAULT 'text',
  options JSONB, -- For multiple choice: ["Option 1", "Option 2"]
  placeholder TEXT,
  help_text TEXT,
  validation_rules JSONB, -- {"min": 0, "max": 100, "required": true}
  order_index INTEGER NOT NULL DEFAULT 0,
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Tasks
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Basic info
  title VARCHAR(500) NOT NULL,
  description TEXT,
  category task_category NOT NULL,
  category_id UUID REFERENCES task_categories(id) ON DELETE SET NULL,
  priority task_priority NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'pending',
  
  -- Department & Assignment
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  
  -- Academic context (required for academic tasks)
  academic_year_id UUID REFERENCES academic_years(id) ON DELETE SET NULL,
  semester_id UUID REFERENCES semesters(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  
  -- Template reference
  template_id UUID REFERENCES task_templates(id) ON DELETE SET NULL,
  
  -- Dates
  due_date TIMESTAMPTZ NOT NULL,
  start_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Progress
  progress_percentage SMALLINT DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  estimated_hours INTEGER,
  actual_hours INTEGER,
  
  -- Audit
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ -- Soft delete
);

-- Task assignees (many-to-many)
CREATE TABLE task_assignees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Individual progress tracking
  individual_progress SMALLINT DEFAULT 0 CHECK (individual_progress BETWEEN 0 AND 100),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_task_assignee UNIQUE (task_id, user_id)
);

-- Task labels/tags
CREATE TABLE labels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL,
  color VARCHAR(7) NOT NULL, -- Hex color
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE, -- NULL = global
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_label_name UNIQUE (name, department_id)
);

-- Task-label relationship
CREATE TABLE task_labels (
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  label_id UUID NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (task_id, label_id)
);

-- Subtasks
CREATE TABLE subtasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Task questions (progress tracking questions per task)
CREATE TABLE task_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  template_question_id UUID REFERENCES template_questions(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  question_type question_type NOT NULL DEFAULT 'text',
  options JSONB,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Task responses (answers to progress questions)
CREATE TABLE task_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES task_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  response_value TEXT NOT NULL,
  response_metadata JSONB, -- Additional data like file info
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_response_per_user UNIQUE (question_id, user_id)
);

-- Task comments (threaded)
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES task_comments(id) ON DELETE CASCADE, -- For threading
  content TEXT NOT NULL,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ -- Soft delete
);

-- Comment mentions
CREATE TABLE comment_mentions (
  comment_id UUID NOT NULL REFERENCES task_comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (comment_id, user_id)
);

-- Task attachments
CREATE TABLE task_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL, -- Server path or S3 key
  file_url TEXT, -- Public URL if applicable
  file_size BIGINT NOT NULL, -- In bytes
  mime_type VARCHAR(100) NOT NULL,
  checksum VARCHAR(64), -- SHA-256 for integrity
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Task time tracking
CREATE TABLE task_time_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  description TEXT,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_minutes INTEGER, -- Calculated on end
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- COMMUNICATION
-- =============================================

-- Chat channels
CREATE TABLE chat_channels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  type channel_type NOT NULL DEFAULT 'project',
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  
  -- For direct messages
  is_direct BOOLEAN DEFAULT false,
  
  is_archived BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Channel members
CREATE TABLE channel_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'member', -- admin, member
  is_muted BOOLEAN DEFAULT false,
  last_read_at TIMESTAMPTZ,
  joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_channel_member UNIQUE (channel_id, user_id)
);

-- Messages
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES messages(id) ON DELETE SET NULL, -- For threads
  content TEXT NOT NULL,
  attachments JSONB, -- [{name, url, size, type}]
  is_pinned BOOLEAN DEFAULT false,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ -- Soft delete
);

-- Message reactions
CREATE TABLE message_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_reaction UNIQUE (message_id, user_id, emoji)
);

-- Message mentions
CREATE TABLE message_mentions (
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (message_id, user_id)
);

-- =============================================
-- ACTIVITY & NOTIFICATIONS
-- =============================================

-- Activity log
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action activity_action NOT NULL,
  entity_type VARCHAR(50) NOT NULL, -- task, user, department, etc.
  entity_id UUID NOT NULL,
  
  -- Related entities
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  
  -- Change details
  old_values JSONB,
  new_values JSONB,
  metadata JSONB, -- Additional context
  
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  
  -- Related entities
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  channel_id UUID REFERENCES chat_channels(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Who triggered it
  
  action_url TEXT, -- Deep link
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  -- For email notifications
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Notification preferences
CREATE TABLE notification_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- In-app notifications
  task_assigned BOOLEAN DEFAULT true,
  task_updated BOOLEAN DEFAULT true,
  task_completed BOOLEAN DEFAULT true,
  deadline_reminder BOOLEAN DEFAULT true,
  comment_mention BOOLEAN DEFAULT true,
  chat_message BOOLEAN DEFAULT true,
  
  -- Email notifications
  email_task_assigned BOOLEAN DEFAULT true,
  email_deadline_reminder BOOLEAN DEFAULT true,
  email_weekly_digest BOOLEAN DEFAULT true,
  email_daily_summary BOOLEAN DEFAULT false,
  
  -- Reminder timing (hours before deadline)
  reminder_hours INTEGER[] DEFAULT '{24, 72}',
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_user_preferences UNIQUE (user_id)
);

-- =============================================
-- REPORTS & ANALYTICS
-- =============================================

-- Saved reports
CREATE TABLE saved_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  report_type VARCHAR(50) NOT NULL, -- kpi, task_summary, department_analytics, etc.
  filters JSONB NOT NULL, -- Saved filter configuration
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT false,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Report schedules
CREATE TABLE report_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES saved_reports(id) ON DELETE CASCADE,
  frequency VARCHAR(20) NOT NULL, -- daily, weekly, monthly
  day_of_week SMALLINT, -- 0-6 for weekly
  day_of_month SMALLINT, -- 1-31 for monthly
  time_of_day TIME NOT NULL,
  recipients UUID[] NOT NULL, -- Array of user IDs
  is_active BOOLEAN DEFAULT true,
  last_sent_at TIMESTAMPTZ,
  next_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- KPI snapshots (daily aggregated metrics)
CREATE TABLE kpi_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  snapshot_date DATE NOT NULL,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE, -- NULL = faculty-wide
  
  -- Task metrics
  total_tasks INTEGER DEFAULT 0,
  pending_tasks INTEGER DEFAULT 0,
  in_progress_tasks INTEGER DEFAULT 0,
  completed_tasks INTEGER DEFAULT 0,
  overdue_tasks INTEGER DEFAULT 0,
  
  -- Performance metrics
  completion_rate DECIMAL(5,2), -- Percentage
  avg_completion_time_hours DECIMAL(10,2),
  on_time_completion_rate DECIMAL(5,2),
  
  -- Workload metrics
  total_lecturers INTEGER DEFAULT 0,
  active_lecturers INTEGER DEFAULT 0,
  avg_tasks_per_lecturer DECIMAL(5,2),
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_daily_snapshot UNIQUE (snapshot_date, department_id)
);

-- =============================================
-- SYSTEM CONFIGURATION
-- =============================================

-- System settings
CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false, -- Can be read by frontend
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Audit log for sensitive operations
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- File uploads tracking
CREATE TABLE file_uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  checksum VARCHAR(64),
  is_public BOOLEAN DEFAULT false,
  
  -- Reference to where it's used
  entity_type VARCHAR(50), -- task, message, avatar, etc.
  entity_id UUID,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ
);

-- =============================================
-- INDEXES
-- =============================================

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_department ON users(department_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(role) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_active ON users(is_active) WHERE deleted_at IS NULL;

-- Sessions
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);

-- Academic
CREATE INDEX idx_semesters_academic_year ON semesters(academic_year_id);
CREATE INDEX idx_batches_department ON batches(department_id);
CREATE INDEX idx_subjects_department ON subjects(department_id);
CREATE INDEX idx_subjects_semester ON subjects(semester_id);
CREATE INDEX idx_subjects_batch ON subjects(batch_id);

-- Tasks
CREATE INDEX idx_tasks_department ON tasks(department_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_status ON tasks(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_priority ON tasks(priority) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_due_date ON tasks(due_date) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_created_by ON tasks(created_by) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_academic_year ON tasks(academic_year_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_semester ON tasks(semester_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_category ON tasks(category) WHERE deleted_at IS NULL;

-- Composite indexes for common queries
CREATE INDEX idx_tasks_dept_status ON tasks(department_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_dept_due ON tasks(department_id, due_date) WHERE deleted_at IS NULL;

-- Task assignees
CREATE INDEX idx_task_assignees_task ON task_assignees(task_id);
CREATE INDEX idx_task_assignees_user ON task_assignees(user_id);

-- Task comments
CREATE INDEX idx_task_comments_task ON task_comments(task_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_task_comments_user ON task_comments(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_task_comments_parent ON task_comments(parent_id) WHERE deleted_at IS NULL;

-- Chat
CREATE INDEX idx_messages_channel ON messages(channel_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_messages_created ON messages(channel_id, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_channel_members_user ON channel_members(user_id);
CREATE INDEX idx_channel_members_channel ON channel_members(channel_id);

-- Activity & Notifications
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_task ON activity_logs(task_id) WHERE task_id IS NOT NULL;

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX idx_notifications_created ON notifications(user_id, created_at DESC);

-- KPI snapshots
CREATE INDEX idx_kpi_snapshots_date ON kpi_snapshots(snapshot_date);
CREATE INDEX idx_kpi_snapshots_dept ON kpi_snapshots(department_id);

-- =============================================
-- FUNCTIONS & TRIGGERS
-- =============================================

-- Update timestamp function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_subjects_updated_at BEFORE UPDATE ON subjects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_task_templates_updated_at BEFORE UPDATE ON task_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_chat_channels_updated_at BEFORE UPDATE ON chat_channels
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-update task progress based on subtasks
CREATE OR REPLACE FUNCTION update_task_progress_from_subtasks()
RETURNS TRIGGER AS $$
DECLARE
  total_count INTEGER;
  completed_count INTEGER;
  new_progress INTEGER;
BEGIN
  SELECT COUNT(*), COUNT(*) FILTER (WHERE is_completed = true)
  INTO total_count, completed_count
  FROM subtasks
  WHERE task_id = COALESCE(NEW.task_id, OLD.task_id);
  
  IF total_count > 0 THEN
    new_progress := (completed_count * 100) / total_count;
    
    UPDATE tasks
    SET progress_percentage = new_progress,
        status = CASE 
          WHEN new_progress = 100 THEN 'completed'::task_status
          WHEN new_progress > 0 THEN 'in_progress'::task_status
          ELSE status
        END,
        completed_at = CASE 
          WHEN new_progress = 100 THEN CURRENT_TIMESTAMP
          ELSE NULL
        END
    WHERE id = COALESCE(NEW.task_id, OLD.task_id);
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_task_progress
AFTER INSERT OR UPDATE OR DELETE ON subtasks
FOR EACH ROW EXECUTE FUNCTION update_task_progress_from_subtasks();

-- Auto-mark tasks as overdue
CREATE OR REPLACE FUNCTION mark_overdue_tasks()
RETURNS void AS $$
BEGIN
  UPDATE tasks
  SET status = 'overdue'
  WHERE status IN ('pending', 'in_progress')
    AND due_date < CURRENT_TIMESTAMP
    AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate task completion time
CREATE OR REPLACE FUNCTION calculate_completion_time(task_id UUID)
RETURNS INTERVAL AS $$
DECLARE
  task_record RECORD;
BEGIN
  SELECT created_at, completed_at INTO task_record
  FROM tasks WHERE id = task_id;
  
  IF task_record.completed_at IS NOT NULL THEN
    RETURN task_record.completed_at - task_record.created_at;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- VIEWS
-- =============================================

-- User summary view
CREATE OR REPLACE VIEW user_summary AS
SELECT 
  u.id,
  u.email,
  u.first_name,
  u.last_name,
  u.role,
  u.lecturer_type,
  u.is_active,
  d.code as department_code,
  d.name as department_name,
  COUNT(DISTINCT ta.task_id) as assigned_tasks,
  COUNT(DISTINCT ta.task_id) FILTER (WHERE t.status = 'completed') as completed_tasks,
  COUNT(DISTINCT ta.task_id) FILTER (WHERE t.status = 'overdue') as overdue_tasks
FROM users u
LEFT JOIN departments d ON u.department_id = d.id
LEFT JOIN task_assignees ta ON u.id = ta.user_id
LEFT JOIN tasks t ON ta.task_id = t.id AND t.deleted_at IS NULL
WHERE u.deleted_at IS NULL
GROUP BY u.id, d.code, d.name;

-- Department summary view
CREATE OR REPLACE VIEW department_summary AS
SELECT 
  d.id,
  d.code,
  d.name,
  d.head_id,
  CONCAT(u.first_name, ' ', u.last_name) as head_name,
  COUNT(DISTINCT usr.id) FILTER (WHERE usr.role = 'lecturer') as lecturer_count,
  COUNT(DISTINCT t.id) as total_tasks,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'completed') as completed_tasks,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'overdue') as overdue_tasks,
  ROUND(
    COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'completed')::DECIMAL / 
    NULLIF(COUNT(DISTINCT t.id), 0) * 100, 2
  ) as completion_rate
FROM departments d
LEFT JOIN users u ON d.head_id = u.id
LEFT JOIN users usr ON usr.department_id = d.id AND usr.deleted_at IS NULL
LEFT JOIN tasks t ON t.department_id = d.id AND t.deleted_at IS NULL
GROUP BY d.id, u.first_name, u.last_name;

-- Task overview view
CREATE OR REPLACE VIEW task_overview AS
SELECT 
  t.id,
  t.title,
  t.category,
  t.priority,
  t.status,
  t.due_date,
  t.progress_percentage,
  t.created_at,
  d.code as department_code,
  d.name as department_name,
  CONCAT(creator.first_name, ' ', creator.last_name) as created_by_name,
  ay.label as academic_year,
  s.number as semester,
  b.year as batch_year,
  sub.code as subject_code,
  sub.name as subject_name,
  ARRAY_AGG(DISTINCT CONCAT(assignee.first_name, ' ', assignee.last_name)) 
    FILTER (WHERE assignee.id IS NOT NULL) as assignees,
  COUNT(DISTINCT st.id) as subtask_count,
  COUNT(DISTINCT st.id) FILTER (WHERE st.is_completed = true) as completed_subtasks,
  COUNT(DISTINCT tc.id) as comment_count
FROM tasks t
JOIN departments d ON t.department_id = d.id
JOIN users creator ON t.created_by = creator.id
LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
LEFT JOIN semesters s ON t.semester_id = s.id
LEFT JOIN batches b ON t.batch_id = b.id
LEFT JOIN subjects sub ON t.subject_id = sub.id
LEFT JOIN task_assignees ta ON t.id = ta.task_id
LEFT JOIN users assignee ON ta.user_id = assignee.id
LEFT JOIN subtasks st ON t.id = st.task_id
LEFT JOIN task_comments tc ON t.id = tc.task_id AND tc.deleted_at IS NULL
WHERE t.deleted_at IS NULL
GROUP BY t.id, d.code, d.name, creator.first_name, creator.last_name,
         ay.label, s.number, b.year, sub.code, sub.name;
