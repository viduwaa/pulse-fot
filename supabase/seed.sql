-- =============================================
-- PULSE - Seed Data for Test Users
-- =============================================
-- Run this in Supabase SQL Editor after running the schema
-- 
-- IMPORTANT: Create corresponding users in Supabase Auth first!
-- Go to: Authentication > Users > Add user
-- Then run this script to create matching profiles
-- =============================================

-- First, ensure we have the Faculty and a Department
-- Use ON CONFLICT on 'code' since that's the unique constraint
INSERT INTO faculties (id, code, name, full_name, is_active) 
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'FOT',
  'Faculty of Technology',
  'Faculty of Technology - University of Rajarata',
  true
) ON CONFLICT (code) DO UPDATE SET 
  name = EXCLUDED.name,
  full_name = EXCLUDED.full_name;

-- Get the IT department ID for user inserts (works with existing data)
-- First insert/update departments
INSERT INTO departments (id, code, name, full_name, faculty_id, is_active, color) 
VALUES 
  ('d0000000-0000-0000-0000-000000000001', 'IT', 'IT Department', 'Department of Information Technology', 
   (SELECT id FROM faculties WHERE code = 'FOT'), true, '#3B82F6'),
  ('d0000000-0000-0000-0000-000000000002', 'MTT', 'MTT Department', 'Department of Mechanical & Manufacturing Technology', 
   (SELECT id FROM faculties WHERE code = 'FOT'), true, '#10B981'),
  ('d0000000-0000-0000-0000-000000000003', 'BPT', 'BPT Department', 'Department of Bio Process Technology', 
   (SELECT id FROM faculties WHERE code = 'FOT'), true, '#8B5CF6'),
  ('d0000000-0000-0000-0000-000000000004', 'FDT', 'FDT Department', 'Department of Food Technology', 
   (SELECT id FROM faculties WHERE code = 'FOT'), true, '#F59E0B'),
  ('d0000000-0000-0000-0000-000000000005', 'EET', 'EET Department', 'Department of Electrical & Electronic Technology', 
   (SELECT id FROM faculties WHERE code = 'FOT'), true, '#EF4444')
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  full_name = EXCLUDED.full_name;

-- =============================================
-- TEST USERS - Create in Auth first with these emails:
-- =============================================
-- Note: full_name is auto-generated, so don't include it

-- Super Admin (has access to everything)
-- Email: viduladenethsalwathura@gmail.com
INSERT INTO users (
  id, email, first_name, last_name,
  role, department_id, password_hash, is_active
) VALUES (
  '9224f68b-7fee-4395-b534-e458ce30a196',
  'viduladenethsalwathura@gmail.com',
  'System',
  'Administrator',
  'super_admin',
  (SELECT id FROM departments WHERE code = 'IT'),
  'supabase_auth_managed',
  true
) ON CONFLICT (id) DO UPDATE SET 
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;

-- IT Department Admin
-- Email: it.admin@tec.rjt.ac.lk
INSERT INTO users (
  id, email, first_name, last_name,
  role, department_id, password_hash, is_active
) VALUES (
  '284e7155-37e6-43db-8380-6f4d9ef1f1ca',
  'it.admin@tec.rjt.ac.lk',
  'IT',
  'Admin',
  'admin',
  (SELECT id FROM departments WHERE code = 'IT'),
  'supabase_auth_managed',
  true
) ON CONFLICT (id) DO UPDATE SET 
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;

-- Project Leader
-- Email: leader@tec.rjt.ac.lk
INSERT INTO users (
  id, email, first_name, last_name,
  role, department_id, password_hash, is_active
) VALUES (
  'f4c12ed8-268d-4f7c-92b1-b9fd6c7babf6',
  'leader@tec.rjt.ac.lk',
  'Project',
  'Leader',
  'project_leader',
  (SELECT id FROM departments WHERE code = 'IT'),
  'supabase_auth_managed',
  true
) ON CONFLICT (id) DO UPDATE SET 
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;

-- Team Member
-- Email: member@tec.rjt.ac.lk
INSERT INTO users (
  id, email, first_name, last_name,
  role, department_id, password_hash, is_active
) VALUES (
  'b0404428-f738-4a66-98d0-d8b4eb83e01d',
  'member@tec.rjt.ac.lk',
  'Team',
  'Member',
  'team_member',
  (SELECT id FROM departments WHERE code = 'IT'),
  'supabase_auth_managed',
  true
) ON CONFLICT (id) DO UPDATE SET 
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;

-- Staff Admin
-- Email: staff.admin@tec.rjt.ac.lk
INSERT INTO users (
  id, email, first_name, last_name,
  role, department_id, password_hash, is_active
) VALUES (
  '94adde86-f966-428f-a700-e2b315355b16',
  'staff.admin@tec.rjt.ac.lk',
  'Staff',
  'Admin',
  'staff_admin',
  (SELECT id FROM departments WHERE code = 'IT'),
  'supabase_auth_managed',
  true
) ON CONFLICT (id) DO UPDATE SET 
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;
