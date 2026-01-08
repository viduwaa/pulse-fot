-- =============================================
-- CREATE INITIAL ADMIN USERS
-- Run this after deployment with secure passwords
-- =============================================

-- Note: In production, use bcrypt hashed passwords
-- This is a placeholder - replace with actual hashed password

-- Create Dean (Super Admin)
-- Password should be generated and sent via email
INSERT INTO users (
  id,
  email,
  password_hash,
  first_name,
  last_name,
  employee_id,
  role,
  is_active,
  is_email_verified,
  email_verified_at
) VALUES (
  '00000000-0000-0000-0001-000000000001',
  'dean@tec.uoj.ac.lk',
  '$2a$12$placeholder_hash_replace_in_production', -- Replace with bcrypt hash
  'Dean',
  'Faculty of Technology',
  'DEAN001',
  'dean',
  true,
  true,
  CURRENT_TIMESTAMP
);

-- Create Developer (Super Admin)
INSERT INTO users (
  id,
  email,
  password_hash,
  first_name,
  last_name,
  employee_id,
  role,
  is_active,
  is_email_verified,
  email_verified_at
) VALUES (
  '00000000-0000-0000-0001-000000000002',
  'admin@tec.uoj.ac.lk',
  '$2a$12$placeholder_hash_replace_in_production', -- Replace with bcrypt hash
  'System',
  'Administrator',
  'DEV001',
  'developer',
  true,
  true,
  CURRENT_TIMESTAMP
);

-- Add admin users to announcement channel
INSERT INTO channel_members (channel_id, user_id, role)
VALUES 
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000001', 'admin'),
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000002', 'admin');
