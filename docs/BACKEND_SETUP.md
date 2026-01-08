# PULSE System - Backend Development Guide

## Overview

This guide covers setting up the Supabase backend locally for the PULSE University Task Management System.

---

## Separation Strategy: Monorepo vs Separate Repos

### Recommendation: **Monorepo (Single Repository)**

For your PULSE system with Next.js frontend and Supabase backend, a **monorepo structure** is recommended because:

| Factor | Monorepo | Separate Repos |
|--------|----------|----------------|
| **Deployment** | Single Vercel deployment | Complex CI/CD coordination |
| **Type Safety** | Shared types between frontend/backend | Manual type synchronization |
| **Development** | Single `npm run dev` starts everything | Multiple terminals/processes |
| **Supabase Integration** | Native support with `supabase/` folder | Extra configuration needed |
| **Team Size (30-50 users)** | Perfect fit | Overkill for this scale |

### When to Separate

Only consider separate repositories if:
- You have different teams managing frontend and backend
- You need independent deployment cycles
- You plan to have multiple frontend clients (web, mobile, desktop)

---

## Recommended Folder Structure

```
pulse-system/
├── app/                          # Next.js App Router pages
│   ├── (auth)/                   # Auth-related pages (grouped)
│   │   ├── login/
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   └── verify-email/
│   ├── (dashboard)/              # Protected dashboard pages
│   │   └── dashboard/
│   ├── api/                      # API Route Handlers
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── register/route.ts
│   │   ├── users/
│   │   │   ├── route.ts          # GET all, POST create
│   │   │   └── [id]/route.ts     # GET, PUT, DELETE by ID
│   │   ├── tasks/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   ├── departments/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   ├── categories/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       └── templates/route.ts
│   │   ├── notifications/
│   │   │   └── route.ts
│   │   └── reports/
│   │       └── route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/                   # React Components
│   ├── auth/                     # Authentication components
│   ├── dashboard/
│   │   ├── dialogs/              # Modal dialogs
│   │   ├── shared/               # Shared dashboard components
│   │   └── views/                # Main view components
│   │       ├── super-admin/      # Super Admin specific views
│   │       ├── admin/            # Admin specific views
│   │       ├── project-leader/   # Project Leader views
│   │       ├── team-member/      # Team Member views
│   │       └── staff-admin/      # Staff Admin views
│   └── ui/                       # shadcn/ui components
│
├── lib/                          # Shared utilities and logic
│   ├── supabase/                 # Supabase client configuration
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   ├── middleware.ts         # Auth middleware helper
│   │   └── admin.ts              # Admin client (service role)
│   ├── types/                    # TypeScript type definitions
│   │   ├── index.ts              # Main export
│   │   ├── user.ts               # User-related types
│   │   ├── task.ts               # Task-related types
│   │   ├── department.ts         # Department types
│   │   ├── category.ts           # Category types
│   │   ├── database.ts           # Supabase generated types
│   │   └── api.ts                # API request/response types
│   ├── permissions/              # RBAC and permissions
│   │   ├── index.ts
│   │   ├── roles.ts              # Role definitions
│   │   ├── policies.ts           # Permission policies
│   │   └── guards.ts             # React permission guards
│   ├── validations/              # Zod schemas for validation
│   │   ├── user.ts
│   │   ├── task.ts
│   │   └── auth.ts
│   ├── hooks/                    # Custom React hooks
│   │   ├── use-user.ts
│   │   ├── use-tasks.ts
│   │   └── use-permissions.ts
│   ├── actions/                  # Server Actions
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   ├── tasks.ts
│   │   └── notifications.ts
│   └── utils.ts                  # General utilities
│
├── supabase/                     # Supabase Local Development
│   ├── config.toml               # Supabase configuration
│   ├── seed.sql                  # Seed data for development
│   ├── migrations/               # Database migrations
│   │   ├── 20240101000000_initial_schema.sql
│   │   ├── 20240101000001_create_users.sql
│   │   ├── 20240101000002_create_departments.sql
│   │   ├── 20240101000003_create_tasks.sql
│   │   ├── 20240101000004_create_categories.sql
│   │   ├── 20240101000005_create_notifications.sql
│   │   ├── 20240101000006_create_audit_logs.sql
│   │   └── 20240101000007_row_level_security.sql
│   └── functions/                # Supabase Edge Functions
│       ├── send-notification/
│       │   └── index.ts
│       ├── daily-task-reminder/
│       │   └── index.ts
│       ├── task-deadline-check/
│       │   └── index.ts
│       └── generate-report/
│           └── index.ts
│
├── scripts/                      # Utility scripts
│   ├── generate-types.ts         # Generate Supabase types
│   └── seed-data.ts              # Seed database
│
├── public/                       # Static assets
│
├── docs/                         # Documentation
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── ROLE_PERMISSIONS.md
│   ├── API_DOCUMENTATION.md
│   ├── BACKEND_SETUP.md
│   └── DEPLOYMENT.md
│
├── middleware.ts                 # Next.js middleware (auth)
├── next.config.mjs
├── package.json
├── tsconfig.json
└── .env.local                    # Environment variables
```

---

## Local Supabase Setup

### Prerequisites

```bash
# Install Supabase CLI
npm install -g supabase

# Or using npx (no global install)
npx supabase --version
```

### Initialize Supabase

```bash
# Navigate to your project
cd pulse-system

# Initialize Supabase (creates supabase/ folder)
supabase init

# Start local Supabase (requires Docker)
supabase start
```

### Local Supabase Services

After running `supabase start`, you'll have:

| Service | URL | Description |
|---------|-----|-------------|
| **API** | http://localhost:54321 | REST & GraphQL API |
| **Studio** | http://localhost:54323 | Database management UI |
| **Inbucket** | http://localhost:54324 | Email testing (catches all emails) |
| **Database** | localhost:54322 | PostgreSQL direct connection |

### Environment Variables

Create `.env.local`:

```env
# Supabase Local Development
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-local-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-local-service-role-key>

# Displayed after running `supabase start`
# Copy the anon key and service_role key from the output

# Email (for local dev, emails go to Inbucket)
SMTP_HOST=localhost
SMTP_PORT=54325

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Database Migrations

### Migration Naming Convention

```
YYYYMMDDHHMMSS_description.sql
```

### Creating Migrations

```bash
# Create a new migration
supabase migration new create_users_table

# This creates:
# supabase/migrations/20240101120000_create_users_table.sql
```

### Migration Examples

#### 001_initial_schema.sql
```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum types
CREATE TYPE user_role AS ENUM (
  'super_admin',
  'admin', 
  'project_leader',
  'team_member',
  'staff_admin'
);

CREATE TYPE user_type AS ENUM (
  'academic',
  'non_academic'
);

CREATE TYPE task_status AS ENUM (
  'pending',
  'in_progress',
  'completed',
  'delayed'
);

CREATE TYPE task_priority AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);
```

#### 002_create_departments.sql
```sql
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  head_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX idx_departments_code ON departments(code);
```

#### 003_create_users.sql
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'team_member',
  user_type user_type NOT NULL DEFAULT 'academic',
  department_id UUID REFERENCES departments(id),
  phone VARCHAR(50),
  employee_id VARCHAR(50) UNIQUE,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_email ON users(email);

-- Add foreign key for department head
ALTER TABLE departments 
ADD CONSTRAINT fk_department_head 
FOREIGN KEY (head_id) REFERENCES users(id);
```

#### 004_create_tasks.sql
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  status task_status DEFAULT 'pending',
  priority task_priority DEFAULT 'medium',
  category_id UUID REFERENCES categories(id),
  department_id UUID REFERENCES departments(id),
  created_by UUID REFERENCES users(id) NOT NULL,
  assigned_to UUID REFERENCES users(id),
  start_date DATE,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  estimated_hours DECIMAL(5,2),
  actual_hours DECIMAL(5,2),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  parent_task_id UUID REFERENCES tasks(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX idx_tasks_department ON tasks(department_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_parent ON tasks(parent_task_id);
```

#### 005_row_level_security.sql
```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Super admins can view all users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role = 'super_admin'
    )
  );

CREATE POLICY "Admins can view department users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() 
      AND u.role IN ('admin', 'staff_admin')
      AND u.department_id = users.department_id
    )
  );

-- Tasks policies
CREATE POLICY "Users can view assigned tasks"
  ON tasks FOR SELECT
  USING (
    assigned_to = auth.uid() OR
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Users can create tasks based on role"
  ON tasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin', 'project_leader', 'staff_admin')
    )
  );

CREATE POLICY "Users can update own/assigned tasks"
  ON tasks FOR UPDATE
  USING (
    assigned_to = auth.uid() OR
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('super_admin', 'admin')
    )
  );
```

### Running Migrations

```bash
# Apply all pending migrations
supabase db push

# Reset database and rerun all migrations
supabase db reset

# Generate TypeScript types from database
supabase gen types typescript --local > lib/types/database.ts
```

---

## Supabase Client Setup

### Browser Client (lib/supabase/client.ts)

```typescript
import { createBrowserClient } from '@supabase/ssr'
import { Database } from '@/lib/types/database'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### Server Client (lib/supabase/server.ts)

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/lib/types/database'

export async function createClient() {
  const cookieStore = await cookies()
  
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from Server Component
          }
        },
      },
    }
  )
}
```

### Admin Client (lib/supabase/admin.ts)

```typescript
import { createClient } from '@supabase/supabase-js'
import { Database } from '@/lib/types/database'

// Use service role key - NEVER expose to client
export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)
```

### Middleware (middleware.ts)

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => 
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Protect dashboard routes
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

## Edge Functions

### Send Notification Function

```typescript
// supabase/functions/send-notification/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { userId, title, message, type } = await req.json()

    // Insert notification
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        type,
        is_read: false
      })
      .select()
      .single()

    if (error) throw error

    // Optionally send email
    if (type === 'email') {
      // Use Resend/Brevo API here
    }

    return new Response(
      JSON.stringify({ success: true, notification: data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
```

### Daily Task Reminder (Scheduled)

```typescript
// supabase/functions/daily-task-reminder/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  // Find tasks due tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]

  const { data: tasks, error } = await supabase
    .from('tasks')
    .select('*, assigned_user:users!assigned_to(*)')
    .eq('due_date', tomorrowStr)
    .neq('status', 'completed')

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }

  // Send notifications for each task
  for (const task of tasks || []) {
    await supabase.from('notifications').insert({
      user_id: task.assigned_to,
      title: 'Task Due Tomorrow',
      message: `Your task "${task.title}" is due tomorrow.`,
      type: 'reminder'
    })
  }

  return new Response(
    JSON.stringify({ processed: tasks?.length || 0 }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

---

## API Route Handlers

### Users API (app/api/users/route.ts)

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { z } from 'zod'

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(2),
  role: z.enum(['super_admin', 'admin', 'project_leader', 'team_member', 'staff_admin']),
  department_id: z.string().uuid(),
  user_type: z.enum(['academic', 'non_academic']),
})

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get current user's role
  const { data: currentUser } = await supabase
    .from('users')
    .select('role, department_id')
    .eq('id', user.id)
    .single()

  let query = supabase
    .from('users')
    .select('*, department:departments(*)')

  // Filter by department for staff admins
  if (currentUser?.role === 'staff_admin') {
    query = query.eq('department_id', currentUser.department_id)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check permission
  const { data: currentUser } = await supabase
    .from('users')
    .select('role, department_id')
    .eq('id', user.id)
    .single()

  const canCreate = ['super_admin', 'admin', 'staff_admin'].includes(currentUser?.role || '')
  if (!canCreate) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const validation = createUserSchema.safeParse(body)
  
  if (!validation.success) {
    return NextResponse.json({ error: validation.error.errors }, { status: 400 })
  }

  const { email, password, full_name, role, department_id, user_type } = validation.data

  // Staff admins can only create users in their department
  if (currentUser?.role === 'staff_admin' && department_id !== currentUser.department_id) {
    return NextResponse.json(
      { error: 'Can only create users in your department' }, 
      { status: 403 }
    )
  }

  // Create auth user with admin client
  const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 500 })
  }

  // Create user profile
  const { data: newUser, error: profileError } = await supabaseAdmin
    .from('users')
    .insert({
      id: authUser.user.id,
      email,
      full_name,
      role,
      department_id,
      user_type
    })
    .select()
    .single()

  if (profileError) {
    // Rollback: delete auth user
    await supabaseAdmin.auth.admin.deleteUser(authUser.user.id)
    return NextResponse.json({ error: profileError.message }, { status: 500 })
  }

  return NextResponse.json(newUser, { status: 201 })
}
```

---

## Development Workflow

### Daily Commands

```bash
# Start local Supabase (run once per session)
supabase start

# Start Next.js dev server
npm run dev

# View Supabase Studio
open http://localhost:54323

# View email inbox (Inbucket)
open http://localhost:54324

# Stop Supabase when done
supabase stop
```

### After Schema Changes

```bash
# Create new migration
supabase migration new your_change_description

# Edit the migration file, then apply
supabase db push

# Regenerate TypeScript types
supabase gen types typescript --local > lib/types/database.ts
```

### Before Deploying to Production

```bash
# Link to your Supabase project
supabase link --project-ref your-project-ref

# Push migrations to production
supabase db push

# Deploy Edge Functions
supabase functions deploy send-notification
supabase functions deploy daily-task-reminder
```

---

## Production Deployment Checklist

- [ ] All migrations tested locally
- [ ] RLS policies verified for all tables
- [ ] Edge Functions deployed
- [ ] Environment variables set in Vercel
- [ ] Custom SMTP configured (Brevo/Resend)
- [ ] Domain configured (pulse-rusl.com)
- [ ] SSL certificate active
- [ ] Backup strategy configured
- [ ] Monitoring set up

---

## Useful Commands Reference

| Command | Description |
|---------|-------------|
| `supabase start` | Start local Supabase |
| `supabase stop` | Stop local Supabase |
| `supabase status` | Show local service URLs/keys |
| `supabase db reset` | Reset DB and rerun migrations |
| `supabase db push` | Push migrations |
| `supabase migration new <name>` | Create new migration |
| `supabase gen types typescript --local` | Generate TS types |
| `supabase functions serve` | Run Edge Functions locally |
| `supabase functions deploy <name>` | Deploy Edge Function |
| `supabase link --project-ref <ref>` | Link to remote project |
