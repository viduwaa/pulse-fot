"use client"

import {
    X,
    Mail,
    Calendar,
    Clock,
    MapPin,
    CheckCircle2,
    AlertTriangle,
    Target,
    TrendingUp,
    Activity,
    ClipboardList,
    Shield,
    UserMinus,
    UserCheck,
    Timer,
    Hourglass,
    Loader2,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"
import { getDepartmentInfo, ROLE_INFO, LECTURER_TYPES } from "@/lib/types"
import type { UserData } from "./types"
import { getInitials } from "./types"
import { useUserActivity } from "@/lib/hooks/api/use-users"
import { formatDistanceToNow } from "date-fns"

interface UserDetailPanelProps {
    user: UserData | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onChangeRole: (user: UserData) => void
    onReactivate: (user: UserData) => void
    onDeactivate: (user: UserData) => void
    canManage: boolean
    isLoading?: boolean
}

export function UserDetailPanel({
    user,
    open,
    onOpenChange,
    onChangeRole,
    onReactivate,
    onDeactivate,
    canManage,
    isLoading,
}: UserDetailPanelProps) {
    // Fetch user activity for Activity tab - must be called before any conditional returns
    const { data: activityData, isLoading: activityLoading } = useUserActivity({
        userId: user?.id || '',
        limit: 20
    })

    if (!user) return null

    // Calculate task stats for Performance tab
    const totalTasks = user.activeTasks + user.completedTasks
    const onTimeCompletions = user.completedTasks - (user.overdueTasks > 0 ? Math.min(user.overdueTasks, user.completedTasks) : 0)
    const delayedTasks = user.overdueTasks

    const activities = activityData?.activities || []

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[900px] h-[90vh] p-0 flex flex-col overflow-hidden">
                <Tabs defaultValue="overview" className="flex flex-col h-full">
                    {/* Sticky Header with Tabs */}
                    <div className="shrink-0 bg-background border-b">
                        {/* User Info Header */}
                        <div className="p-6 pb-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-16 w-16 border-4 border-primary/20">
                                        <AvatarFallback className="text-xl font-semibold bg-linear-to-br from-primary/20 to-primary/10">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h2 className="text-xl font-semibold">{user.name}</h2>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2 mt-0.5">
                                            <Mail className="w-3.5 h-3.5" />
                                            {user.email}
                                        </p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Badge variant="outline" className="text-xs">{ROLE_INFO[user.role]?.label}</Badge>
                                            {user.role !== 'staff_admin' && user.lecturerType && (
                                                <Badge variant="secondary" className={`text-xs ${LECTURER_TYPES[user.lecturerType]?.color}`}>
                                                    {LECTURER_TYPES[user.lecturerType]?.label}
                                                </Badge>
                                            )}
                                            <Badge
                                                variant="outline"
                                                className="text-xs"
                                                style={{ borderColor: getDepartmentInfo(user.department)?.color }}
                                            >
                                                {getDepartmentInfo(user.department)?.name}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Tab Navigation */}
                        <div className="px-6">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="performance">Performance</TabsTrigger>
                                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                                <TabsTrigger value="activity">Activity</TabsTrigger>
                            </TabsList>
                        </div>
                    </div>

                    {/* Scrollable Content Area */}
                    <div className="flex-1 overflow-y-auto">
                        {/* Overview Tab */}
                        <TabsContent value="overview" className="m-0 min-h-[400px]">
                            <div className="p-6 space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Quick Stats</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-4 gap-4">
                                            <div className="text-center p-4 rounded-lg bg-primary/5">
                                                <ClipboardList className="w-6 h-6 mx-auto mb-2 text-primary" />
                                                <p className="text-2xl font-bold">{user.activeTasks}</p>
                                                <p className="text-xs text-muted-foreground">Active Tasks</p>
                                            </div>
                                            <div className="text-center p-4 rounded-lg bg-emerald-500/10">
                                                <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                                                <p className="text-2xl font-bold text-emerald-600">{user.completedTasks}</p>
                                                <p className="text-xs text-muted-foreground">Completed</p>
                                            </div>
                                            <div className="text-center p-4 rounded-lg bg-red-500/10">
                                                <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-red-600" />
                                                <p className="text-2xl font-bold text-red-600">{user.overdueTasks}</p>
                                                <p className="text-xs text-muted-foreground">Overdue</p>
                                            </div>
                                            <div className="text-center p-4 rounded-lg bg-amber-500/10">
                                                <Target className="w-6 h-6 mx-auto mb-2 text-amber-600" />
                                                <p className="text-2xl font-bold text-amber-600">{totalTasks}</p>
                                                <p className="text-xs text-muted-foreground">Total Tasks</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Employment Information</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="flex items-start gap-3">
                                                <Calendar className="w-5 h-5 mt-0.5 text-muted-foreground" />
                                                <div>
                                                    <p className="text-sm font-medium">Join Date</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(user.joinedDate).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Clock className="w-5 h-5 mt-0.5 text-muted-foreground" />
                                                <div>
                                                    <p className="text-sm font-medium">Last Active</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(user.lastActive).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Badge className="w-5 h-5 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium">Status</p>
                                                    <p className="text-sm text-muted-foreground capitalize">{user.status}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <MapPin className="w-5 h-5 mt-0.5 text-muted-foreground" />
                                                <div>
                                                    <p className="text-sm font-medium">Department</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {getDepartmentInfo(user.department)?.fullName}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Admin Actions inside scrollable area */}
                                {canManage && (
                                    <Card className="border-destructive/50">
                                        <CardHeader>
                                            <CardTitle className="text-lg text-destructive">Admin Actions</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex flex-wrap gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={isLoading}
                                                    onClick={() => {
                                                        onOpenChange(false)
                                                        onChangeRole(user)
                                                    }}
                                                >
                                                    {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                    <Shield className="w-4 h-4 mr-2" />
                                                    Change Role
                                                </Button>
                                                {user.status === 'inactive' ? (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                                        disabled={isLoading}
                                                        onClick={() => {
                                                            onReactivate(user)
                                                        }}
                                                    >
                                                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                        <UserCheck className="w-4 h-4 mr-2" />
                                                        Reactivate User
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        disabled={isLoading}
                                                        onClick={() => {
                                                            onDeactivate(user)
                                                        }}
                                                    >
                                                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                        <UserMinus className="w-4 h-4 mr-2" />
                                                        Deactivate User
                                                    </Button>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </TabsContent>

                        {/* Performance Tab */}
                        <TabsContent value="performance" className="m-0 min-h-[400px]">
                            <div className="p-6 space-y-4">
                                {/* Task Counts Grid */}
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <Card>
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-3 rounded-lg bg-emerald-500/10">
                                                    <Timer className="w-5 h-5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-emerald-600">{onTimeCompletions}</p>
                                                    <p className="text-xs text-muted-foreground">Completed On Time</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-3 rounded-lg bg-amber-500/10">
                                                    <Hourglass className="w-5 h-5 text-amber-600" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-amber-600">{delayedTasks}</p>
                                                    <p className="text-xs text-muted-foreground">Delayed Tasks</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-3 rounded-lg bg-primary/10">
                                                    <ClipboardList className="w-5 h-5 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold">{user.activeTasks}</p>
                                                    <p className="text-xs text-muted-foreground">Active Tasks</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-3 rounded-lg bg-blue-500/10">
                                                    <TrendingUp className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-blue-600">{totalTasks}</p>
                                                    <p className="text-xs text-muted-foreground">Total Assigned</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Task Breakdown */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Task Breakdown</CardTitle>
                                        <CardDescription>Overview of task completion status</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                                    <span className="text-sm">Completed Tasks</span>
                                                </div>
                                                <span className="text-sm font-semibold text-emerald-600">
                                                    {user.completedTasks}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <ClipboardList className="w-4 h-4 text-primary" />
                                                    <span className="text-sm">In Progress</span>
                                                </div>
                                                <span className="text-sm font-semibold">
                                                    {user.activeTasks}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <AlertTriangle className="w-4 h-4 text-red-600" />
                                                    <span className="text-sm">Overdue</span>
                                                </div>
                                                <span className="text-sm font-semibold text-red-600">
                                                    {user.overdueTasks}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        {/* Tasks Tab */}
                        <TabsContent value="tasks" className="m-0 min-h-[400px]">
                            <div className="p-6 space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            Recent Tasks ({user.recentTasks.length})
                                        </CardTitle>
                                        <CardDescription>Currently assigned tasks and their status</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {user.recentTasks.length > 0 ? (
                                            <div className="space-y-3">
                                                {user.recentTasks.map((task) => (
                                                    <Card key={task.id} className="border-border/50">
                                                        <CardContent className="pt-4">
                                                            <div className="flex items-start justify-between">
                                                                <div>
                                                                    <h4 className="font-semibold">{task.title}</h4>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {task.dueDate && `Due: ${new Date(task.dueDate).toLocaleDateString()}`}
                                                                    </p>
                                                                </div>
                                                                <Badge
                                                                    variant={
                                                                        task.status === "completed"
                                                                            ? "default"
                                                                            : task.status === "overdue"
                                                                                ? "destructive"
                                                                                : "secondary"
                                                                    }
                                                                >
                                                                    {task.status === "completed" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                                                    {task.status === "overdue" && <AlertTriangle className="w-3 h-3 mr-1" />}
                                                                    {task.status.replace("_", " ")}
                                                                </Badge>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <ClipboardList className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                                <p>No active tasks</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        {/* Activity Tab */}
                        <TabsContent value="activity" className="m-0 min-h-[400px]">
                            <div className="p-6 space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Activity className="w-5 h-5" />
                                            Recent Activity
                                        </CardTitle>
                                        <CardDescription>Latest actions and updates</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {activityLoading ? (
                                                <div className="flex flex-col items-center justify-center py-12">
                                                    <Loader2 className="w-8 h-8 animate-spin text-primary/40 mb-2" />
                                                    <p className="text-sm text-muted-foreground">Loading activity...</p>
                                                </div>
                                            ) : activities.length > 0 ? (
                                                activities.map((item) => (
                                                    <div key={item.id} className="flex gap-3">
                                                        <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium">{item.description}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-center py-12">
                                                    <Activity className="w-12 h-12 mx-auto mb-2 text-muted-foreground opacity-20" />
                                                    <p className="text-sm text-muted-foreground">No recent activity found</p>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>
                    </div>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}
