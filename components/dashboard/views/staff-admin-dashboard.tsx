"use client"

import { useState } from "react"
import { Users, UserPlus, ShieldCheck, AlertCircle, Search, Settings, Save } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRoleStore } from "@/lib/store/use-role-store"

const pendingApprovals = [
    { id: "1", name: "Dr. Kasun Abey", email: "kasun@fot.ruh.ac.lk", department: "IT", role: "Team Member", date: "2 hours ago" },
    { id: "2", name: "Ms. Dilini Perera", email: "dilini@fot.ruh.ac.lk", department: "BPT", role: "Team Member", date: "5 hours ago" },
    { id: "3", name: "Prof. Rohana Silva", email: "rohana@fot.ruh.ac.lk", department: "MTT", role: "Project Leader", date: "Yesterday" },
]

export function StaffAdminDashboard() {
    const { setNavigate } = useRoleStore()

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-display">
                        Administration Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">Manage users, roles, and system maintenance</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="gap-2" onClick={() => setNavigate("settings")}>
                        <Settings className="w-4 h-4" />
                        System Settings
                    </Button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-4 gap-6">
                <Card className="bg-primary/5 border-primary/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">156</h3>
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
                                <h3 className="text-3xl font-bold text-foreground mt-1">{pendingApprovals.length}</h3>
                            </div>
                            <UserPlus className="w-8 h-8 text-amber-500/40" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-emerald-500/5 border-emerald-500/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Verified Roles</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">142</h3>
                            </div>
                            <ShieldCheck className="w-8 h-8 text-emerald-500/40" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/5 border-blue-500/20 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Active Sessions</p>
                                <h3 className="text-3xl font-bold text-foreground mt-1">24</h3>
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
                        <CardDescription>Review and approve new faculty registrations</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {pendingApprovals.map((user) => (
                                <div key={user.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {user.name[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm">{user.name}</h4>
                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{user.department}</Badge>
                                            <p className="text-[10px] text-muted-foreground mt-1">{user.date}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button size="sm" variant="default" className="h-8">Approve</Button>
                                            <Button size="sm" variant="ghost" className="h-8 text-destructive hover:text-destructive">Reject</Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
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
                                <span className="text-muted-foreground">Storage (Media)</span>
                                <span className="text-emerald-500 font-medium">68% Available</span>
                            </div>
                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 w-[32%]" />
                            </div>
                        </div>
                        <Separator className="my-4" />
                        <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                            <h5 className="text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                                <AlertCircle className="w-3 h-3" />
                                Maintenance Note
                            </h5>
                            <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                                Database backup scheduled for Saturday at 02:00 AM (SLT).
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

function Separator({ className }: { className?: string }) {
    return <div className={`h-px bg-border ${className}`} />
}
