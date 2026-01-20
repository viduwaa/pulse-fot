import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/users - List users with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile to check role
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Parse query params
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') // 'active', 'pending', or 'all'
    const departmentId = searchParams.get('department_id')
    const role = searchParams.get('role')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '15', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    // DEBUG: Direct query to check for inactive users in DB (before any filters)
    const { data: allInactiveUsers, error: debugError } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, is_active, deleted_at, department_id')
      .eq('is_active', false)
    
    console.log('[/api/users] DEBUG - ALL inactive users in DB (no filters):', allInactiveUsers)
    console.log('[/api/users] DEBUG - Inactive users count:', allInactiveUsers?.length || 0)
    if (debugError) console.log('[/api/users] DEBUG - Error fetching inactive users:', debugError)

    // Build query with supabaseAdmin to see all users (including inactive)
    let query = supabaseAdmin
      .from('users')
      .select(`
        id,
        first_name,
        last_name,
        full_name,
        email,
        phone,
        employee_id,
        avatar_url,
        role,
        lecturer_type,
        department_id,
        is_active,
        created_at,
        department:departments!users_department_id_fkey(id, code, name)
      `, { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // DEBUG: Log incoming status filter
    console.log('[/api/users] DEBUG - Status filter param:', status)
    console.log('[/api/users] DEBUG - Current user role:', profile.role)

    // Apply status filter
    if (status === 'active') {
      console.log('[/api/users] DEBUG - Filtering for ACTIVE users only')
      query = query.eq('is_active', true)
    } else if (status === 'pending' || status === 'inactive') {
      console.log('[/api/users] DEBUG - Filtering for INACTIVE users only')
      query = query.eq('is_active', false)
    } else {
      console.log('[/api/users] DEBUG - No status filter applied, showing ALL users')
    }
    // If status is 'all' or undefined, don't filter by is_active (show all users)

    // Apply role filter
    if (role) {
      query = query.eq('role', role as 'super_admin' | 'admin' | 'staff_admin' | 'project_leader' | 'team_member')
    }

    // Apply search filter (name or email)
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,employee_id.ilike.%${search}%`)
    }

    // Role-based filtering
    const allDepartments = searchParams.get('all_departments') === 'true'
    
    if (profile.role === 'admin' || profile.role === 'staff_admin') {
      // Admin/Staff Admin: filter to their department UNLESS all_departments flag is set (for dashboard charts)
      if (!allDepartments && !departmentId) {
        query = query.eq('department_id', profile.department_id)
      } else if (departmentId) {
        query = query.eq('department_id', departmentId)
      }
    } else if (profile.role === 'super_admin') {
      // Super admin can see all users, but apply department filter if provided
      if (departmentId) {
        query = query.eq('department_id', departmentId)
      }
    } else if (profile.role === 'project_leader') {
      // For project leaders, show only users they've worked with (assigned subtasks to)
      // Get users from subtask assignments for tasks the project leader is assigned to
      const { data: assignedUserIds, error: assignedError } = await supabaseAdmin
        .from('subtasks')
        .select(`
          assigned_to,
          task:tasks!subtasks_task_id_fkey!inner(
            id,
            task_assignees!inner(user_id)
          )
        `)
        .eq('task.task_assignees.user_id', user.id)
        .not('assigned_to', 'is', null)
      
      if (!assignedError && assignedUserIds && assignedUserIds.length > 0) {
        // Get unique user IDs that have been assigned subtasks by this project leader
        const uniqueUserIds = [...new Set(assignedUserIds.map(s => s.assigned_to).filter(Boolean))]
        // Include the project leader themselves
        uniqueUserIds.push(user.id)
        
        const idsFilter = `(${uniqueUserIds.join(',')})`
        query = query.filter('id', 'in', idsFilter)
      } else {
        // No assignments found, show only the project leader themselves
        query = query.eq('id', user.id)
      }
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const { data: users, error, count } = await query

    // DEBUG: Log query results
    console.log('[/api/users] DEBUG - Query returned', users?.length, 'users, total count:', count)
    console.log('[/api/users] DEBUG - Users is_active values:', users?.map(u => ({ id: u.id, name: u.full_name, is_active: u.is_active })))

    if (error) {
      console.error('Users fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Fetch subtask stats for users
    const userIds = users?.map(u => u.id) || []
    
    if (userIds.length > 0) {
      const now = new Date().toISOString()
      
      const { data: subtaskAssignments } = await supabaseAdmin
        .from('subtasks')
        .select(`
          id,
          title,
          assigned_to,
          is_completed,
          due_date,
          task:tasks!subtasks_task_id_fkey(id, title, due_date)
        `)
        .in('assigned_to', userIds)
      
      const userStatsMap = new Map<string, {
        activeTasks: number
        completedTasks: number
        overdueTasks: number
        nearDeadlineTasks: number
        recentTasks: Array<{ id: string; title: string; status: string; dueDate?: string }>
      }>()
      
      userIds.forEach(id => {
        userStatsMap.set(id, {
          activeTasks: 0,
          completedTasks: 0,
          overdueTasks: 0,
          nearDeadlineTasks: 0,
          recentTasks: []
        })
      })
      
      // Get today at start of day for proper comparison
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      // Near deadline = within 3 days
      const nearDeadlineThreshold = new Date(today)
      nearDeadlineThreshold.setDate(nearDeadlineThreshold.getDate() + 3)
      
      subtaskAssignments?.forEach(subtask => {
        if (!subtask.assigned_to) return
        const stats = userStatsMap.get(subtask.assigned_to)
        if (!stats) return
        
        const parentTask = subtask.task as { id: string; title: string; due_date: string } | null
        const dueDate = subtask.due_date || parentTask?.due_date
        const dueDateObj = dueDate ? new Date(dueDate) : null
        if (dueDateObj) dueDateObj.setHours(0, 0, 0, 0)
        
        if (subtask.is_completed) {
          stats.completedTasks++
        } else {
          stats.activeTasks++
          
          if (dueDateObj) {
            // Overdue = deadline has PASSED (strictly before today)
            if (dueDateObj < today) {
              stats.overdueTasks++
            } 
            // Near deadline = due within 3 days (including today)
            else if (dueDateObj <= nearDeadlineThreshold) {
              stats.nearDeadlineTasks++
            }
          }
        }
        
        if (stats.recentTasks.length < 3) {
          let displayStatus = subtask.is_completed ? 'completed' : 'in_progress'
          if (!subtask.is_completed && dueDateObj) {
            if (dueDateObj < today) {
              displayStatus = 'overdue'
            } else if (dueDateObj <= nearDeadlineThreshold) {
              displayStatus = 'near_deadline'
            }
          }
          
          stats.recentTasks.push({
            id: subtask.id,
            title: `${parentTask?.title || 'Task'}: ${subtask.title}`,
            status: displayStatus,
            dueDate: dueDate || undefined
          })
        }
      })
      
      const usersWithStats = users?.map(u => ({
        ...u,
        active_tasks: userStatsMap.get(u.id)?.activeTasks || 0,
        completed_tasks: userStatsMap.get(u.id)?.completedTasks || 0,
        overdue_tasks: userStatsMap.get(u.id)?.overdueTasks || 0,
        near_deadline_tasks: userStatsMap.get(u.id)?.nearDeadlineTasks || 0,
        recent_tasks: userStatsMap.get(u.id)?.recentTasks || []
      }))
      
      return NextResponse.json({ users: usersWithStats, total: count, limit, offset })
    }

    return NextResponse.json({ users, total: count, limit, offset })
  } catch (error) {
    console.error('Users API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/users - Update user status
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile || !(['super_admin', 'admin', 'staff_admin'].includes(profile.role))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { userId, isActive } = body

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    if (profile.role !== 'super_admin') {
      const { data: targetUser } = await supabaseAdmin
        .from('users')
        .select('department_id')
        .eq('id', userId)
        .single()
      
      if (!targetUser || targetUser.department_id !== profile.department_id) {
        return NextResponse.json({ error: 'Unauthorized to manage users in other departments' }, { status: 403 })
      }
    }

    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('users')
      .update({ is_active: isActive })
      .eq('id', userId)
      .select()
      .single()

    if (updateError) {
      console.error('User update error:', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('User PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile || !(['super_admin', 'admin', 'staff_admin'].includes(profile.role))) {
      return NextResponse.json({ error: 'Forbidden - Only admins can create users' }, { status: 403 })
    }

    const body = await request.json()
    const { firstName, lastName, email, role, departmentId, lecturerType, phone, employeeId } = body

    if (!firstName || !lastName || !email || !role || !departmentId) {
      return NextResponse.json({ 
        error: 'Missing required fields: firstName, lastName, email, role, departmentId' 
      }, { status: 400 })
    }

    // Staff admin can only create project_leader and team_member roles
    if (profile.role === 'staff_admin' && !['project_leader', 'team_member'].includes(role)) {
      return NextResponse.json({ 
        error: 'Staff admins can only create Project Leader and Team Member accounts' 
      }, { status: 403 })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
    }

    if ((profile.role === 'staff_admin' || profile.role === 'admin') && departmentId !== profile.department_id) {
      return NextResponse.json({ 
        error: 'You can only create users in your own department' 
      }, { status: 403 })
    }

    const { generateTempPassword } = await import('@/lib/utils/password')
    const tempPassword = generateTempPassword()

    const { data: authData, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { first_name: firstName, last_name: lastName }
    })

    if (createAuthError) {
      console.error('Auth user creation error:', createAuthError)
      if (createAuthError.message.includes('already registered')) {
        return NextResponse.json({ error: 'A user with this email already exists' }, { status: 409 })
      }
      return NextResponse.json({ error: createAuthError.message }, { status: 500 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'Failed to create auth user' }, { status: 500 })
    }

    const { data: department } = await supabaseAdmin
      .from('departments')
      .select('name, code')
      .eq('id', departmentId)
      .single()

    const { data: newUser, error: insertError } = await supabaseAdmin
      .from('users')
      .insert({
        id: authData.user.id,
        first_name: firstName,
        last_name: lastName,
        email,
        role,
        department_id: departmentId,
        lecturer_type: lecturerType || 'junior',
        phone: phone || null,
        employee_id: employeeId || null,
        password_hash: 'SUPABASE_AUTH_MANAGED',
        is_active: true,
      })
      .select()
      .single()

    if (insertError) {
      console.error('User profile insertion error:', insertError)
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    try {
      const { sendEmail, welcomeCredentialsEmail } = await import('@/lib/email/brevo')
      const roleLabels: Record<string, string> = {
        super_admin: 'Super Administrator',
        admin: 'Administrator',
        staff_admin: 'Staff Administrator',
        project_leader: 'Project Leader',
        team_member: 'Team Member',
      }

      const emailContent = welcomeCredentialsEmail({
        recipientName: `${firstName} ${lastName}`,
        email,
        tempPassword,
        role: roleLabels[role] || role,
        department: department?.name || 'Unknown Department',
        loginUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login`,
      })

      await sendEmail({
        to: email,
        toName: `${firstName} ${lastName}`,
        subject: emailContent.subject,
        html: emailContent.html,
      })
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError)
    }

    return NextResponse.json({
      user: newUser,
      message: 'User created successfully. Login credentials have been sent via email.',
    }, { status: 201 })

  } catch (error) {
    console.error('User POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
