-- =============================================
-- PULSE - University Work Progress Tracking System
-- Complete PostgreSQL Database Schema
-- Version: 2.0.0
-- Faculty of Technology, University of Rajarata
-- =============================================
-- 
-- This schema supports the complete PULSE system with:
-- - Role-based access control (RBAC) for 5 roles
-- - Academic context (years, semesters, batches, subjects)
-- - Task management with templates, subtasks, assignments
-- - Real-time notifications and activity tracking
-- - Communication channels and messaging
-- - Reporting and analytics
-- - File management and audit logging
--
-- Roles Hierarchy:
-- 1. Super Admin (Dean/Developer) - Full system access
-- 2. Admin (Department Head) - Department-level access
-- 3. Staff Admin - Administrative staff, user management in department
-- 4. Project Leader - Project-level access
-- 5. Team Member (Lecturer) - Individual task access
-- =============================================

-- =============================================
-- EXTENSIONS
-- =============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";       -- Password hashing
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Text search

-- =============================================
-- DROP EXISTING OBJECTS (for clean reinstall)
-- =============================================
-- Uncomment these lines for a fresh install
-- DROP SCHEMA public CASCADE;
-- CREATE SCHEMA public;

-- =============================================
-- ENUM TYPES
-- =============================================

-- User role hierarchy (matches frontend UserRole type)
CREATE TYPE user_role AS ENUM (
  'super_admin',      -- Full system access
  'admin',            -- Department-level access (Department Head)
  'staff_admin',      -- Administrative staff for department
  'project_leader',   -- Project-level access
  'team_member'       -- Individual lecturer
);

-- Lecturer classification types
CREATE TYPE lecturer_type AS ENUM (
  'senior',           -- Senior Lecturer
  'junior',           -- Junior Lecturer
  'temporary',        -- Temporary/Visiting Lecturer
  'demonstrator'      -- Demonstrator/Teaching Assistant
);

-- Department codes (matches frontend Department type)
CREATE TYPE department_code AS ENUM (
  'IT',   -- Information Technology
  'MTT',  -- Materials Technology
  'BPT',  -- Bio Process Technology
  'FDT',  -- Food Technology
  'EET'   -- Electrical & Electronic Technology
);

-- Task status (matches frontend task status)
CREATE TYPE task_status AS ENUM (
  'pending',
  'in_progress',
  'in_review',
  'completed',
  'overdue',
  'cancelled'
);

-- Task priority levels
CREATE TYPE task_priority AS ENUM (
  'low',
  'medium',
  'high',
  'urgent'
);

-- Assignment status for task delegation
CREATE TYPE assignment_status AS ENUM (
  'pending',
  'accepted',
  'delegated',
  'in_progress',
  'completed',
  'rejected'
);

-- Delegation types
CREATE TYPE delegation_type AS ENUM (
  'full',
  'partial',
  'supervision'
);

-- Question types for progress tracking
CREATE TYPE question_type AS ENUM (
  'text',
  'number',
  'percentage',
  'yes_no',
  'select',
  'date',
  'file'
);

-- Subject classification
CREATE TYPE subject_type AS ENUM (
  'compulsory',
  'optional',
  'elective'
);

-- Communication channel types
CREATE TYPE channel_type AS ENUM (
  'department',
  'project',
  'announcement',
  'direct'
);

-- Notification types
CREATE TYPE notification_type AS ENUM (
  'mention',
  'assignment',
  'deadline',
  'comment',
  'update',
  'system',
  'task_created',
  'task_completed',
  'task_overdue',
  'delay_request',
  'delay_approved',
  'delay_rejected'
);

-- Activity types for audit
CREATE TYPE activity_type AS ENUM (
  'task_created',
  'task_updated',
  'task_completed',
  'task_deleted',
  'task_assigned',
  'task_unassigned',
  'comment_added',
  'file_uploaded',
  'user_mentioned',
  'deadline_approaching',
  'status_changed',
  'progress_updated',
  'user_created',
  'user_updated',
  'user_deleted',
  'login',
  'logout'
);

-- Delay request status
CREATE TYPE delay_status AS ENUM (
  'pending',
  'approved',
  'rejected'
);

-- =============================================
-- CORE TABLES
-- =============================================

-- ---------------------------------------------
-- 1. FACULTIES
-- For future multi-faculty expansion
-- ---------------------------------------------
CREATE TABLE faculties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(10) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(500),
  description TEXT,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  website VARCHAR(255),
  logo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE faculties IS 'University faculties - supports future multi-faculty deployment';

-- ---------------------------------------------
-- 2. DEPARTMENTS
-- Core organizational unit
-- ---------------------------------------------
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  faculty_id UUID REFERENCES faculties(id) ON DELETE SET NULL,
  code department_code UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(500),
  description TEXT,
  color VARCHAR(50),                    -- CSS color value for UI
  icon VARCHAR(50),                     -- Icon name for UI
  head_id UUID,                         -- Will reference users after users table created
  phone VARCHAR(20),
  email VARCHAR(255),
  location VARCHAR(255),
  lecturer_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE departments IS 'University departments - 5 departments in Faculty of Technology';

-- ---------------------------------------------
-- 3. USERS
-- All system users with role-based access
-- ---------------------------------------------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Authentication
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  password_changed_at TIMESTAMPTZ,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMPTZ,
  
  -- Profile Information
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  full_name VARCHAR(200) GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
  employee_id VARCHAR(50) UNIQUE,       -- University staff ID
  phone VARCHAR(20),
  address TEXT,
  avatar_url TEXT,
  
  -- Role & Department
  role user_role NOT NULL DEFAULT 'team_member',
  lecturer_type lecturer_type,          -- Only for lecturers
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  
  -- Additional Info
  qualifications TEXT[],                -- Academic qualifications
  specialization TEXT,                  -- Area of expertise
  joined_date DATE,
  
  -- Status & Verification
  is_active BOOLEAN DEFAULT true,
  is_email_verified BOOLEAN DEFAULT false,
  email_verified_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  login_count INTEGER DEFAULT 0,
  
  -- Preferences (JSON for flexibility)
  preferences JSONB DEFAULT '{}',
  
  -- Audit
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ                -- Soft delete
);

COMMENT ON TABLE users IS 'System users - supports 5 role types with department association';

-- Add foreign key for department head after users table exists
ALTER TABLE departments 
ADD CONSTRAINT fk_department_head 
FOREIGN KEY (head_id) REFERENCES users(id) ON DELETE SET NULL;

-- ---------------------------------------------
-- 4. USER SESSIONS
-- Track active login sessions
-- ---------------------------------------------
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) UNIQUE NOT NULL,
  refresh_token_hash VARCHAR(255) UNIQUE,
  device_info JSONB,                    -- Browser, OS, device type
  ip_address INET,
  user_agent TEXT,
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMPTZ NOT NULL,
  last_activity_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE user_sessions IS 'Active user sessions for authentication tracking';

-- ---------------------------------------------
-- 5. EMAIL VERIFICATIONS
-- OTP-based email verification
-- ---------------------------------------------
CREATE TABLE email_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  token VARCHAR(6) NOT NULL,            -- 6-digit OTP
  token_hash VARCHAR(255) NOT NULL,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE email_verifications IS 'Email verification tokens with OTP support';

-- =============================================
-- ACADEMIC STRUCTURE TABLES
-- =============================================

-- ---------------------------------------------
-- 6. ACADEMIC YEARS
-- Academic year tracking
-- ---------------------------------------------
CREATE TABLE academic_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label VARCHAR(20) NOT NULL UNIQUE,    -- e.g., "2024/2025"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_academic_year_dates CHECK (end_date > start_date)
);

-- Ensure only one current academic year
CREATE UNIQUE INDEX idx_current_academic_year ON academic_years (is_current) WHERE is_current = true;

COMMENT ON TABLE academic_years IS 'Academic year definitions';

-- ---------------------------------------------
-- 7. SEMESTERS
-- Semester within academic years
-- ---------------------------------------------
CREATE TABLE semesters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  number SMALLINT NOT NULL CHECK (number IN (1, 2)),
  name VARCHAR(50),                     -- e.g., "First Semester"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_semester_dates CHECK (end_date > start_date),
  CONSTRAINT unique_semester_per_year UNIQUE (academic_year_id, number)
);

CREATE UNIQUE INDEX idx_current_semester ON semesters (is_current) WHERE is_current = true;

COMMENT ON TABLE semesters IS 'Semesters within academic years';

-- ---------------------------------------------
-- 8. BATCHES
-- Student batches by enrollment year
-- ---------------------------------------------
CREATE TABLE batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year INTEGER NOT NULL,                -- Enrollment year, e.g., 2021
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  current_year SMALLINT NOT NULL CHECK (current_year BETWEEN 1 AND 6),
  total_students INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_batch_per_dept UNIQUE (year, department_id)
);

COMMENT ON TABLE batches IS 'Student batches by enrollment year and department';

-- ---------------------------------------------
-- 9. SUBJECTS
-- Course/Subject definitions
-- ---------------------------------------------
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(20) NOT NULL,            -- e.g., "ICT 31233"
  name VARCHAR(255) NOT NULL,
  description TEXT,
  credits SMALLINT NOT NULL CHECK (credits > 0),
  type subject_type NOT NULL DEFAULT 'compulsory',
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  target_year SMALLINT CHECK (target_year BETWEEN 1 AND 6),
  hours_per_week SMALLINT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_subject_code_dept UNIQUE (code, department_id)
);

COMMENT ON TABLE subjects IS 'Academic subjects/courses';

-- Subject-Semester mapping (many-to-many)
CREATE TABLE subject_semesters (
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  PRIMARY KEY (subject_id, semester_id)
);

-- Subject-Batch mapping (many-to-many)
CREATE TABLE subject_batches (
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  PRIMARY KEY (subject_id, batch_id)
);

-- Subject-Lecturer mapping (who teaches what)
CREATE TABLE subject_lecturers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  semester_id UUID REFERENCES semesters(id) ON DELETE SET NULL,
  is_coordinator BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_subject_lecturer UNIQUE (subject_id, user_id, semester_id)
);

COMMENT ON TABLE subject_lecturers IS 'Lecturer assignments to subjects';

-- =============================================
-- TASK MANAGEMENT TABLES
-- =============================================

-- ---------------------------------------------
-- 10. TASK CATEGORIES
-- Configurable task categories
-- ---------------------------------------------
CREATE TABLE task_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  color VARCHAR(50),
  icon VARCHAR(50),
  requires_academic_context BOOLEAN DEFAULT false,
  is_system BOOLEAN DEFAULT false,      -- System categories can't be deleted
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  task_count INTEGER DEFAULT 0,
  checklist_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE task_categories IS 'Task categories like Paper Marking, Teaching, Research, etc.';

-- ---------------------------------------------
-- 11. TASK TEMPLATES
-- Reusable task templates with subtasks
-- ---------------------------------------------
CREATE TABLE task_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES task_categories(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,  -- NULL = all departments
  default_priority task_priority DEFAULT 'medium',
  estimated_hours INTEGER,
  is_active BOOLEAN DEFAULT true,
  usage_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE task_templates IS 'Reusable task templates for quick task creation';

-- Template subtasks (predefined subtasks)
CREATE TABLE template_subtasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID NOT NULL REFERENCES task_templates(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_offset_days INTEGER DEFAULT 0,    -- Days from task start
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE template_subtasks IS 'Predefined subtasks for templates';

-- Template questions (for progress tracking)
CREATE TABLE template_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID NOT NULL REFERENCES task_templates(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type question_type NOT NULL DEFAULT 'text',
  options JSONB,                        -- For select type: ["Option 1", "Option 2"]
  placeholder TEXT,
  help_text TEXT,
  validation_rules JSONB,               -- {"min": 0, "max": 100, "required": true}
  order_index INTEGER DEFAULT 0,
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE template_questions IS 'Progress tracking questions for templates';

-- ---------------------------------------------
-- 12. TASKS
-- Main task entity
-- ---------------------------------------------
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Basic Information
  title VARCHAR(500) NOT NULL,
  description TEXT,
  priority task_priority NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'pending',
  
  -- Categorization
  category_id UUID REFERENCES task_categories(id) ON DELETE SET NULL,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  template_id UUID REFERENCES task_templates(id) ON DELETE SET NULL,
  
  -- Academic Context (for academic tasks)
  academic_year_id UUID REFERENCES academic_years(id) ON DELETE SET NULL,
  semester_id UUID REFERENCES semesters(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  
  -- Timeline
  start_date TIMESTAMPTZ,
  due_date TIMESTAMPTZ NOT NULL,
  original_due_date TIMESTAMPTZ,        -- Track original before delays
  completed_at TIMESTAMPTZ,
  
  -- Progress
  progress_percentage SMALLINT DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  estimated_hours INTEGER,
  actual_hours INTEGER,
  
  -- Delay tracking
  is_delayed BOOLEAN DEFAULT false,
  delay_count INTEGER DEFAULT 0,
  
  -- Labels/Tags
  labels TEXT[] DEFAULT '{}',
  
  -- Audit
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ                -- Soft delete
);

COMMENT ON TABLE tasks IS 'Core task management table';

-- ---------------------------------------------
-- 13. TASK ASSIGNEES
-- Task assignment tracking (many-to-many)
-- ---------------------------------------------
CREATE TABLE task_assignees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Assignment details
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  -- Assignment status tracking
  status assignment_status DEFAULT 'pending',
  acknowledged_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Individual progress
  individual_progress SMALLINT DEFAULT 0 CHECK (individual_progress BETWEEN 0 AND 100),
  
  -- Delegation support
  parent_assignment_id UUID REFERENCES task_assignees(id) ON DELETE SET NULL,
  delegation_type delegation_type,
  delegation_note TEXT,
  can_delegate BOOLEAN DEFAULT false,
  chain_depth INTEGER DEFAULT 0,
  
  CONSTRAINT unique_task_assignee UNIQUE (task_id, user_id)
);

COMMENT ON TABLE task_assignees IS 'Task assignments with delegation support';

-- ---------------------------------------------
-- 14. SUBTASKS
-- Task subtasks for granular tracking
-- ---------------------------------------------
CREATE TABLE subtasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  completion_comment TEXT,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  due_date TIMESTAMPTZ,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE subtasks IS 'Subtasks for granular task breakdown';

-- ---------------------------------------------
-- 15. TASK DELAY REQUESTS
-- Delay request workflow
-- ---------------------------------------------
CREATE TABLE task_delay_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Dates
  original_due_date TIMESTAMPTZ NOT NULL,
  requested_due_date TIMESTAMPTZ NOT NULL,
  
  -- Request details
  reason TEXT NOT NULL,
  additional_notes TEXT,
  
  -- Review workflow
  status delay_status DEFAULT 'pending',
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_note TEXT,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE task_delay_requests IS 'Task delay request workflow';

-- ---------------------------------------------
-- 16. TASK QUESTIONS & RESPONSES
-- Progress tracking questions
-- ---------------------------------------------
CREATE TABLE task_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  template_question_id UUID REFERENCES template_questions(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  question_type question_type NOT NULL DEFAULT 'text',
  options JSONB,
  order_index INTEGER DEFAULT 0,
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE task_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES task_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  response_value TEXT NOT NULL,
  response_metadata JSONB,              -- Additional data like file info
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_response_per_user UNIQUE (question_id, user_id)
);

COMMENT ON TABLE task_questions IS 'Progress tracking questions for tasks';
COMMENT ON TABLE task_responses IS 'User responses to progress questions';

-- ---------------------------------------------
-- 17. TASK COMMENTS
-- Threaded comments on tasks
-- ---------------------------------------------
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES task_comments(id) ON DELETE CASCADE,  -- For threading
  content TEXT NOT NULL,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ
);

-- Comment mentions (for @mentions)
CREATE TABLE comment_mentions (
  comment_id UUID NOT NULL REFERENCES task_comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (comment_id, user_id)
);

-- Comment reactions
CREATE TABLE comment_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  comment_id UUID NOT NULL REFERENCES task_comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_comment_reaction UNIQUE (comment_id, user_id, emoji)
);

COMMENT ON TABLE task_comments IS 'Threaded comments on tasks';

-- ---------------------------------------------
-- 18. LABELS
-- Task labels/tags
-- ---------------------------------------------
CREATE TABLE labels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL,
  color VARCHAR(50) NOT NULL,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,  -- NULL = global
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_label_name UNIQUE (name, department_id)
);

-- Task-Label mapping
CREATE TABLE task_labels (
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  label_id UUID NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (task_id, label_id)
);

COMMENT ON TABLE labels IS 'Reusable task labels/tags';

-- =============================================
-- FILE MANAGEMENT TABLES
-- =============================================

-- ---------------------------------------------
-- 19. FILE UPLOADS
-- Central file storage tracking
-- ---------------------------------------------
CREATE TABLE file_uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- File information
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,              -- Storage path or S3 key
  file_url TEXT,                        -- Public URL
  file_size BIGINT NOT NULL,            -- Size in bytes
  mime_type VARCHAR(100) NOT NULL,
  checksum VARCHAR(64),                 -- SHA-256 for integrity
  
  -- Categorization
  entity_type VARCHAR(50),              -- task, comment, message, avatar
  entity_id UUID,
  
  -- Status
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ
);

COMMENT ON TABLE file_uploads IS 'Central file upload tracking';

-- Task attachments view (references file_uploads)
CREATE TABLE task_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  file_id UUID NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_task_attachment UNIQUE (task_id, file_id)
);

-- =============================================
-- COMMUNICATION TABLES
-- =============================================

-- ---------------------------------------------
-- 20. CHAT CHANNELS
-- Communication channels
-- ---------------------------------------------
CREATE TABLE chat_channels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  type channel_type NOT NULL DEFAULT 'project',
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  
  -- For direct messages
  is_direct BOOLEAN DEFAULT false,
  
  -- Status
  is_archived BOOLEAN DEFAULT false,
  
  -- Audit
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE chat_channels IS 'Communication channels for messaging';

-- Channel members
CREATE TABLE channel_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'member',    -- admin, member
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
  parent_id UUID REFERENCES messages(id) ON DELETE SET NULL,  -- For threads
  content TEXT NOT NULL,
  attachments JSONB,                    -- [{name, url, size, type}]
  is_pinned BOOLEAN DEFAULT false,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ
);

-- Message reactions
CREATE TABLE message_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_message_reaction UNIQUE (message_id, user_id, emoji)
);

-- Message mentions
CREATE TABLE message_mentions (
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (message_id, user_id)
);

COMMENT ON TABLE messages IS 'Chat messages with threading support';

-- =============================================
-- NOTIFICATION & ACTIVITY TABLES
-- =============================================

-- ---------------------------------------------
-- 21. NOTIFICATIONS
-- User notifications
-- ---------------------------------------------
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  
  -- Related entities
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  channel_id UUID REFERENCES chat_channels(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,  -- Who triggered
  
  -- Navigation
  action_url TEXT,                      -- Deep link
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  -- Email tracking
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE notifications IS 'User notifications for in-app and email';

-- Notification preferences
CREATE TABLE notification_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- In-app notifications
  in_app_task_assigned BOOLEAN DEFAULT true,
  in_app_task_updated BOOLEAN DEFAULT true,
  in_app_task_completed BOOLEAN DEFAULT true,
  in_app_deadline_reminder BOOLEAN DEFAULT true,
  in_app_comment_mention BOOLEAN DEFAULT true,
  in_app_chat_message BOOLEAN DEFAULT true,
  
  -- Email notifications
  email_task_assigned BOOLEAN DEFAULT true,
  email_deadline_reminder BOOLEAN DEFAULT true,
  email_weekly_digest BOOLEAN DEFAULT false,
  email_daily_summary BOOLEAN DEFAULT false,
  
  -- Reminder timing
  reminder_hours INTEGER[] DEFAULT '{24, 72}',
  
  -- Quiet hours
  quiet_hours_enabled BOOLEAN DEFAULT false,
  quiet_hours_start TIME,
  quiet_hours_end TIME,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_user_preferences UNIQUE (user_id)
);

COMMENT ON TABLE notification_preferences IS 'User notification preferences';

-- ---------------------------------------------
-- 22. ACTIVITY LOGS
-- System activity tracking
-- ---------------------------------------------
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action activity_type NOT NULL,
  
  -- Entity reference
  entity_type VARCHAR(50) NOT NULL,     -- task, user, department, etc.
  entity_id UUID,
  
  -- Related entities
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  
  -- Change details
  description TEXT,
  old_values JSONB,
  new_values JSONB,
  metadata JSONB,                       -- Additional context
  
  -- Request info
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE activity_logs IS 'System-wide activity log for audit';

-- =============================================
-- REPORTING & ANALYTICS TABLES
-- =============================================

-- ---------------------------------------------
-- 23. KPI SNAPSHOTS
-- Daily aggregated metrics
-- ---------------------------------------------
CREATE TABLE kpi_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  snapshot_date DATE NOT NULL,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,  -- NULL = faculty-wide
  
  -- Task metrics
  total_tasks INTEGER DEFAULT 0,
  pending_tasks INTEGER DEFAULT 0,
  in_progress_tasks INTEGER DEFAULT 0,
  completed_tasks INTEGER DEFAULT 0,
  overdue_tasks INTEGER DEFAULT 0,
  
  -- Performance metrics
  completion_rate DECIMAL(5,2),
  avg_completion_time_hours DECIMAL(10,2),
  on_time_completion_rate DECIMAL(5,2),
  
  -- Workload metrics
  total_users INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  avg_tasks_per_user DECIMAL(5,2),
  
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_daily_snapshot UNIQUE (snapshot_date, department_id)
);

COMMENT ON TABLE kpi_snapshots IS 'Daily aggregated KPI metrics';

-- Saved reports
CREATE TABLE saved_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  report_type VARCHAR(50) NOT NULL,
  filters JSONB NOT NULL,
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
  frequency VARCHAR(20) NOT NULL,       -- daily, weekly, monthly
  day_of_week SMALLINT,
  day_of_month SMALLINT,
  time_of_day TIME NOT NULL,
  recipients UUID[] NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_sent_at TIMESTAMPTZ,
  next_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- SYSTEM CONFIGURATION TABLES
-- =============================================

-- ---------------------------------------------
-- 24. SYSTEM SETTINGS
-- Application configuration
-- ---------------------------------------------
CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  category VARCHAR(50) DEFAULT 'general',
  is_public BOOLEAN DEFAULT false,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE system_settings IS 'System-wide configuration settings';

-- ---------------------------------------------
-- 25. AUDIT LOGS
-- Sensitive operation audit
-- ---------------------------------------------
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

COMMENT ON TABLE audit_logs IS 'Audit log for sensitive operations';

-- =============================================
-- INDEXES
-- =============================================

-- Users
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_department ON users(department_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(role) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_active ON users(is_active) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_full_name ON users USING gin(full_name gin_trgm_ops);

-- Sessions
CREATE INDEX idx_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at) WHERE is_active = true;

-- Academic
CREATE INDEX idx_semesters_year ON semesters(academic_year_id);
CREATE INDEX idx_batches_department ON batches(department_id);
CREATE INDEX idx_subjects_department ON subjects(department_id);

-- Tasks
CREATE INDEX idx_tasks_department ON tasks(department_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_status ON tasks(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_priority ON tasks(priority) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_due_date ON tasks(due_date) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_created_by ON tasks(created_by) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_category ON tasks(category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_dept_status ON tasks(department_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_dept_due ON tasks(department_id, due_date) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_overdue ON tasks(due_date) WHERE status NOT IN ('completed', 'cancelled') AND deleted_at IS NULL;

-- Task assignees
CREATE INDEX idx_task_assignees_task ON task_assignees(task_id);
CREATE INDEX idx_task_assignees_user ON task_assignees(user_id);
CREATE INDEX idx_task_assignees_status ON task_assignees(status);

-- Subtasks
CREATE INDEX idx_subtasks_task ON subtasks(task_id);

-- Comments
CREATE INDEX idx_task_comments_task ON task_comments(task_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_task_comments_user ON task_comments(user_id) WHERE deleted_at IS NULL;

-- Chat
CREATE INDEX idx_messages_channel ON messages(channel_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_messages_created ON messages(channel_id, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_channel_members_user ON channel_members(user_id);

-- Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE is_read = false;
CREATE INDEX idx_notifications_created ON notifications(user_id, created_at DESC);

-- Activity logs
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at DESC);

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

-- Apply to tables
CREATE TRIGGER tr_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_departments_updated_at BEFORE UPDATE ON departments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_task_categories_updated_at BEFORE UPDATE ON task_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_task_templates_updated_at BEFORE UPDATE ON task_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_subjects_updated_at BEFORE UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_academic_years_updated_at BEFORE UPDATE ON academic_years FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_semesters_updated_at BEFORE UPDATE ON semesters FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_chat_channels_updated_at BEFORE UPDATE ON chat_channels FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_messages_updated_at BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_notification_prefs_updated_at BEFORE UPDATE ON notification_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_system_settings_updated_at BEFORE UPDATE ON system_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-update task progress from subtasks
CREATE OR REPLACE FUNCTION update_task_progress_from_subtasks()
RETURNS TRIGGER AS $$
DECLARE
  v_task_id UUID;
  v_total INTEGER;
  v_completed INTEGER;
  v_progress INTEGER;
BEGIN
  v_task_id := COALESCE(NEW.task_id, OLD.task_id);
  
  SELECT COUNT(*), COUNT(*) FILTER (WHERE is_completed = true)
  INTO v_total, v_completed
  FROM subtasks
  WHERE task_id = v_task_id;
  
  IF v_total > 0 THEN
    v_progress := (v_completed * 100) / v_total;
    
    UPDATE tasks
    SET 
      progress_percentage = v_progress,
      status = CASE 
        WHEN v_progress = 100 THEN 'completed'::task_status
        WHEN v_progress > 0 THEN 'in_progress'::task_status
        ELSE status
      END,
      completed_at = CASE 
        WHEN v_progress = 100 THEN CURRENT_TIMESTAMP
        ELSE NULL
      END
    WHERE id = v_task_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_subtask_progress
AFTER INSERT OR UPDATE OR DELETE ON subtasks
FOR EACH ROW EXECUTE FUNCTION update_task_progress_from_subtasks();

-- Auto-mark overdue tasks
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

-- Update department lecturer count
CREATE OR REPLACE FUNCTION update_department_lecturer_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE departments
    SET lecturer_count = (
      SELECT COUNT(*) FROM users 
      WHERE department_id = NEW.department_id 
        AND deleted_at IS NULL 
        AND is_active = true
    )
    WHERE id = NEW.department_id;
  END IF;
  
  IF TG_OP = 'DELETE' OR TG_OP = 'UPDATE' THEN
    UPDATE departments
    SET lecturer_count = (
      SELECT COUNT(*) FROM users 
      WHERE department_id = OLD.department_id 
        AND deleted_at IS NULL 
        AND is_active = true
    )
    WHERE id = OLD.department_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_update_dept_count
AFTER INSERT OR UPDATE OR DELETE ON users
FOR EACH ROW EXECUTE FUNCTION update_department_lecturer_count();

-- Update category task count
CREATE OR REPLACE FUNCTION update_category_task_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE task_categories
    SET task_count = (
      SELECT COUNT(*) FROM tasks 
      WHERE category_id = NEW.category_id AND deleted_at IS NULL
    )
    WHERE id = NEW.category_id;
  END IF;
  
  IF TG_OP = 'DELETE' OR TG_OP = 'UPDATE' THEN
    IF OLD.category_id IS NOT NULL THEN
      UPDATE task_categories
      SET task_count = (
        SELECT COUNT(*) FROM tasks 
        WHERE category_id = OLD.category_id AND deleted_at IS NULL
      )
      WHERE id = OLD.category_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_update_category_count
AFTER INSERT OR UPDATE OR DELETE ON tasks
FOR EACH ROW EXECUTE FUNCTION update_category_task_count();

-- =============================================
-- VIEWS
-- =============================================

-- User summary view
CREATE OR REPLACE VIEW v_user_summary AS
SELECT 
  u.id,
  u.email,
  u.first_name,
  u.last_name,
  u.full_name,
  u.employee_id,
  u.role,
  u.lecturer_type,
  u.is_active,
  u.avatar_url,
  d.code as department_code,
  d.name as department_name,
  u.last_login_at,
  COUNT(DISTINCT ta.task_id) as assigned_tasks,
  COUNT(DISTINCT ta.task_id) FILTER (WHERE t.status = 'completed') as completed_tasks,
  COUNT(DISTINCT ta.task_id) FILTER (WHERE t.status = 'overdue') as overdue_tasks,
  COUNT(DISTINCT ta.task_id) FILTER (WHERE t.status IN ('pending', 'in_progress')) as active_tasks
FROM users u
LEFT JOIN departments d ON u.department_id = d.id
LEFT JOIN task_assignees ta ON u.id = ta.user_id
LEFT JOIN tasks t ON ta.task_id = t.id AND t.deleted_at IS NULL
WHERE u.deleted_at IS NULL
GROUP BY u.id, d.code, d.name;

-- Department summary view
CREATE OR REPLACE VIEW v_department_summary AS
SELECT 
  d.id,
  d.code,
  d.name,
  d.full_name,
  d.color,
  d.head_id,
  h.full_name as head_name,
  d.lecturer_count,
  COUNT(DISTINCT t.id) as total_tasks,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'completed') as completed_tasks,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'overdue') as overdue_tasks,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status IN ('pending', 'in_progress')) as active_tasks,
  ROUND(
    COALESCE(
      COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'completed')::DECIMAL / 
      NULLIF(COUNT(DISTINCT t.id), 0) * 100, 0
    ), 2
  ) as completion_rate
FROM departments d
LEFT JOIN users h ON d.head_id = h.id
LEFT JOIN tasks t ON t.department_id = d.id AND t.deleted_at IS NULL
GROUP BY d.id, h.full_name;

-- Task overview view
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
  sem.number as semester,
  b.year as batch_year,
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
LEFT JOIN batches b ON t.batch_id = b.id
LEFT JOIN subjects sub ON t.subject_id = sub.id
LEFT JOIN task_assignees ta ON t.id = ta.task_id
LEFT JOIN users assignee ON ta.user_id = assignee.id AND assignee.deleted_at IS NULL
LEFT JOIN subtasks st ON t.id = st.task_id
LEFT JOIN task_comments tc2 ON t.id = tc2.task_id AND tc2.deleted_at IS NULL
WHERE t.deleted_at IS NULL
GROUP BY t.id, tc.name, tc.color, d.code, d.name, creator.full_name,
         ay.label, sem.number, b.year, sub.code, sub.name;

-- =============================================
-- INITIAL DATA (RUN AFTER SCHEMA)
-- =============================================
-- See 002_seed_data.sql for initial data population
