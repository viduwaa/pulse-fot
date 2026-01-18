"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"

export function PreferencesTab() {
    const [prefs, setPrefs] = useState({
        emailNotifications: true,
        taskReminders: true,
        deadlineAlerts: true,
        weeklyDigest: false,
        mentionNotifications: true,
    })

    const togglePref = (key: keyof typeof prefs) => {
        setPrefs({ ...prefs, [key]: !prefs[key] })
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Notification Preferences
                </CardTitle>
                <CardDescription>Manage how you receive notifications and updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                        <Label className="text-base">Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                    </div>
                    <Switch
                        checked={prefs.emailNotifications}
                        onCheckedChange={() => togglePref('emailNotifications')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                        <Label className="text-base">Task Reminders</Label>
                        <p className="text-sm text-muted-foreground">Get reminded about upcoming deadlines</p>
                    </div>
                    <Switch
                        checked={prefs.taskReminders}
                        onCheckedChange={() => togglePref('taskReminders')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                        <Label className="text-base">Deadline Alerts</Label>
                        <p className="text-sm text-muted-foreground">Receive alerts for critical deadlines</p>
                    </div>
                    <Switch
                        checked={prefs.deadlineAlerts}
                        onCheckedChange={() => togglePref('deadlineAlerts')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                        <Label className="text-base">Weekly Digest</Label>
                        <p className="text-sm text-muted-foreground">Receive a weekly summary of your tasks</p>
                    </div>
                    <Switch
                        checked={prefs.weeklyDigest}
                        onCheckedChange={() => togglePref('weeklyDigest')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                        <Label className="text-base">Mention Notifications</Label>
                        <p className="text-sm text-muted-foreground">Get notified when someone mentions you</p>
                    </div>
                    <Switch
                        checked={prefs.mentionNotifications}
                        onCheckedChange={() => togglePref('mentionNotifications')}
                    />
                </div>
            </CardContent>
        </Card>
    )
}
