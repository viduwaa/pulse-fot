"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Users, UserPlus, ShieldCheck, AlertCircle, Settings, Save, Loader2, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth/auth-context"

export function StaffAdminDashboard() {
    const { profile } = useAuth()
    const [allUsers, setAllUsers] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isProcessing, setIsProcessing] = useState<string | null>(null)

    const fetchUsers = useCallback(async () => {
        setIsLoading(true)
        setError(null)
        try {
            const response = await fetch('/api/users?status=all')
            if (!response.ok) throw new Error('Failed to fetch user data')
            const data = await response.json()
            setAllUsers(data.users || [])
        } catch (err) {
            console.error('Error fetching users:', err)
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchUsers()
    }, [fetchUsers])

    const handleApproveUser = async (userId: string, active: boolean) => {
        setIsProcessing(userId)
        try {
            const response = await fetch('/api/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, isActive: active })
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to update user status')
            }

            // Refresh list
            await fetchUsers()
        } catch (err) {
            console.error('Status update error:', err)
            alert(err instanceof Error ? err.message : 'Failed to update user')
        } finally {
            setIsProcessing(null)
        }
    }

    const { pendingApprovals, metrics } = useMemo(() => {
        const pending = allUsers.filter(u => !u.is_active)
        const active = allUsers.filter(u => u.is_active)

        return {
            pendingApprovals: pending,
            metrics: {
                totalUsers: allUsers.length,
                pendingCount: pending.length,
                verifiedCount: active.length,
                activeSessions: Math.floor(active.length * 0.4) // Simulated metric based on active users
            }
        }
    }, [allUsers])

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-24 space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Loading administration data...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-8">
                <Card className="border-destructive/20 bg-destructive/5">
                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                        <AlertTriangle className="w-12 h-12 text-destructive" />
                        <div>
                            <h3 className="text-lg font-bold text-destructive">Admin Error</h3>
                            <p className="text-muted-foreground">{error}</p>
                        </div>
                        <Button variant="outline" onClick={fetchUsers}>Try Again</Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-display">
                        Administration Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">Manage users and faculty roles for {profile?.departmentCode}</p>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-4 gap-6">
                <Card className="bg-primary/5 border-primary/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">{metrics.totalUsers}</h3>
                            </div>
                            <Users className="w-8 h-8 text-primary/40" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-amber-500/5 border-amber-500/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pending Approvals</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">{metrics.pendingCount}</h3>
                            </div>
                            <UserPlus className="w-8 h-8 text-amber-500/40" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-emerald-500/5 border-emerald-500/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Verified Accounts</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">{metrics.verifiedCount}</h3>
                            </div>
                            <ShieldCheck className="w-8 h-8 text-emerald-500/40" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/5 border-blue-500/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Est. Activity</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">{metrics.activeSessions}</h3>
                            </div>
                            <Save className="w-8 h-8 text-blue-500/40" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-3 gap-6">
                {/* Pending Approvals */}
                <Card className="col-span-2 shadow-sm border-0">
                    <CardHeader>
                        <CardTitle className="text-lg">User Approvals</CardTitle>
                        <CardDescription>Review and approve new registrations for your department</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {pendingApprovals.map((user) => (
                                <div key={user.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {user.first_name[0]}{user.last_name[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm">{user.full_name}</h4>
                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{user.role.replace('_', ' ')}</Badge>
                                            <p className="text-[10px] text-muted-foreground mt-1">
                                                Joined {new Date(user.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="default"
                                                className="h-8 gap-2"
                                                onClick={() => handleApproveUser(user.id, true)}
                                                disabled={isProcessing === user.id}
                                            >
                                                {isProcessing === user.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                                                Approve
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-8 text-destructive hover:text-destructive gap-2"
                                                onClick={() => handleApproveUser(user.id, false)}
                                                disabled={isProcessing === user.id}
                                            >
                                                <XCircle className="w-3 h-3" />
                                                Reject
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {pendingApprovals.length === 0 && (
                                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
                                    <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p>No pending approvals. Your department is up to date!</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions / System Status */}
                <Card className="shadow-sm border-0">
                    <CardHeader>
                        <CardTitle className="text-lg text-foreground">System Health</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Database</span>
                                <span className="text-emerald-500 font-medium">Operational</span>
                            </div>
                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-full" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Approval Status</span>
                                <span className="text-blue-500 font-medium">All Regions Active</span>
                            </div>
                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-full" />
                            </div>
                        </div>
                        <div className="h-px bg-border my-4" />
                        <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                            <h5 className="text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                                <AlertCircle className="w-3 h-3" />
                                Review Reminder
                            </h5>
                            <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                                Please verify employee IDs before approving new registrations to maintain system integrity.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
