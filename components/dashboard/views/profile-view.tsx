"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Calendar,
  Shield,
  Building2,
  Edit2,
  Save,
  X,
  Camera,
  Lock,
  Activity,
  Mail,
  Phone,
  Briefcase,
  CheckCircle2,
  Bell,
  Eye,
  Globe,
  Moon,
} from "lucide-react"
import type { UserRole, Department } from "@/lib/types"
import { ROLE_INFO, getDepartmentInfo } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface ProfileViewProps {
  currentUserRole: UserRole
  currentUserDepartment: Department
}

export function ProfileView({ currentUserRole, currentUserDepartment }: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false)
  const { toast } = useToast()
  const roleInfo = ROLE_INFO[currentUserRole]
  const departmentInfo = getDepartmentInfo(currentUserDepartment)

  const [notificationPrefs, setNotificationPrefs] = useState({
    emailNotifications: true,
    taskReminders: true,
    deadlineAlerts: true,
    weeklyDigest: false,
    mentionNotifications: true,
  })

  const [userData, setUserData] = useState({
    title: "Dr.",
    firstName: "Kumara",
    lastName: "Silva",
    email: "silva@fot.edu.lk",
    phone: "+94 11 234 5678",
    bio: "Senior Lecturer with 10+ years of experience in Software Engineering and Database Systems. Currently leading multiple research projects in AI and Machine Learning.",
    joinDate: "2014-03-15",
    specialization: "Software Engineering, AI/ML",
  })

  const handleSave = () => {
    setIsEditing(false)
    toast({
      title: "Profile updated",
      description: "Your profile information has been saved successfully.",
    })
  }

  const handlePasswordChange = () => {
    toast({
      title: "Password updated",
      description: "Your password has been changed successfully.",
    })
  }

  const recentActivities = [
    {
      action: "Updated task status",
      detail: "Research Proposal - Changed to In Progress",
      time: "2 hours ago",
      icon: CheckCircle2,
      color: "text-success",
    },
    {
      action: "Added comment",
      detail: "Grant Application Review - Provided feedback",
      time: "5 hours ago",
      icon: Activity,
      color: "text-primary",
    },
    {
      action: "Created new task",
      detail: "Student Supervision - Final Year Projects",
      time: "1 day ago",
      icon: Activity,
      color: "text-primary",
    },
    {
      action: "Updated profile",
      detail: "Changed contact information",
      time: "3 days ago",
      icon: Edit2,
      color: "text-muted-foreground",
    },
    {
      action: "Completed task",
      detail: "Semester Exam Paper Review",
      time: "5 days ago",
      icon: CheckCircle2,
      color: "text-success",
    },
  ]

  const displayName = `${userData.title} ${userData.firstName} ${userData.lastName}`
  const initials = `${userData.firstName[0]}${userData.lastName[0]}`

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border p-8">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold tracking-tight">My Profile</h1>
          <p className="text-lg text-muted-foreground mt-2">Manage your personal information and account settings</p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 h-auto p-1">
          <TabsTrigger value="profile" className="gap-2 py-2.5">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2 py-2.5">
            <Lock className="h-4 w-4" />
            <span className="hidden sm:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="preferences" className="gap-2 py-2.5">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Preferences</span>
          </TabsTrigger>
          <TabsTrigger value="activity" className="gap-2 py-2.5">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">Activity</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="border-primary/20">
            <CardContent className="pt-8">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="relative group">
                  <Avatar className="w-32 h-32 border-4 border-primary/20 shadow-xl transition-all group-hover:border-primary/40">
                    <AvatarImage src="/professor-avatar.png" />
                    <AvatarFallback className="text-3xl bg-primary/10 text-primary font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    className="absolute bottom-0 right-0 h-10 w-10 rounded-full shadow-lg bg-primary hover:bg-primary/90 transition-all hover:scale-110"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex-1 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h2 className="text-3xl font-bold tracking-tight">{displayName}</h2>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          <span className="text-sm">{userData.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          <span className="text-sm">{userData.phone}</span>
                        </div>
                      </div>
                    </div>
                    {!isEditing ? (
                      <Button onClick={() => setIsEditing(true)} className="gap-2">
                        <Edit2 className="h-4 w-4" />
                        Edit Profile
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button onClick={handleSave} className="gap-2">
                          <Save className="h-4 w-4" />
                          Save
                        </Button>
                        <Button onClick={() => setIsEditing(false)} variant="outline" className="gap-2">
                          <X className="h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge className="gap-1.5 px-3 py-1">
                      <Shield className="h-3.5 w-3.5" />
                      {roleInfo.label}
                    </Badge>
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {departmentInfo?.fullName}
                    </Badge>
                    <Badge variant="outline" className="gap-1.5 px-3 py-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Member since {new Date(userData.joinDate).getFullYear()}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Personal Information
              </CardTitle>
              <CardDescription>Your personal details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">
                    Title
                  </Label>
                  <Select
                    value={userData.title}
                    onValueChange={(value) => setUserData({ ...userData, title: value })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger id="title">
                      <SelectValue placeholder="Select title" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mr.">Mr.</SelectItem>
                      <SelectItem value="Mrs.">Mrs.</SelectItem>
                      <SelectItem value="Ms.">Ms.</SelectItem>
                      <SelectItem value="Dr.">Dr.</SelectItem>
                      <SelectItem value="Prof.">Prof.</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-sm font-medium">
                    First Name
                  </Label>
                  <Input
                    id="firstName"
                    value={userData.firstName}
                    disabled={!isEditing}
                    onChange={(e) => setUserData({ ...userData, firstName: e.target.value })}
                    className="transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-sm font-medium">
                    Last Name
                  </Label>
                  <Input
                    id="lastName"
                    value={userData.lastName}
                    disabled={!isEditing}
                    onChange={(e) => setUserData({ ...userData, lastName: e.target.value })}
                    className="transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={userData.email}
                    disabled={!isEditing}
                    onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                    className="transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium">
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    value={userData.phone}
                    disabled={!isEditing}
                    onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                    className="transition-all"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="specialization" className="text-sm font-medium">
                    Specialization
                  </Label>
                  <Input
                    id="specialization"
                    value={userData.specialization}
                    disabled={!isEditing}
                    onChange={(e) => setUserData({ ...userData, specialization: e.target.value })}
                    className="transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-sm font-medium">
                  Bio
                </Label>
                <Textarea
                  id="bio"
                  value={userData.bio}
                  disabled={!isEditing}
                  rows={4}
                  onChange={(e) => setUserData({ ...userData, bio: e.target.value })}
                  className="resize-none transition-all"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Role & Permissions
              </CardTitle>
              <CardDescription>Your current role and access level in the system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border border-primary/20 rounded-lg bg-primary/5">
                <div className="space-y-1">
                  <p className="text-lg font-semibold">{roleInfo.label}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{roleInfo.description}</p>
                </div>
                <Badge variant="secondary" className="px-3 py-1.5 text-sm whitespace-nowrap">
                  {currentUserDepartment} Department
                </Badge>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" />
                  Access Permissions
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {roleInfo.canCreateUsers && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-success/10 border border-success/20">
                      <div className="h-2 w-2 rounded-full bg-success animate-pulse-ring" />
                      <span className="text-sm font-medium">Create Users</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse-ring" />
                    <span className="text-sm font-medium">View {roleInfo.canViewProjects} Projects</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse-ring" />
                    <span className="text-sm font-medium">Manage {roleInfo.canManageUsers} Users</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse-ring" />
                    <span className="text-sm font-medium">Assign {roleInfo.canAssignTasks} Tasks</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                Change Password
              </CardTitle>
              <CardDescription>Update your password to keep your account secure</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password" className="text-sm font-medium">
                  Current Password
                </Label>
                <Input id="current-password" type="password" placeholder="Enter current password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password" className="text-sm font-medium">
                  New Password
                </Label>
                <Input id="new-password" type="password" placeholder="Enter new password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-sm font-medium">
                  Confirm New Password
                </Label>
                <Input id="confirm-password" type="password" placeholder="Confirm new password" />
              </div>
              <Separator className="my-4" />
              <Button onClick={handlePasswordChange} className="gap-2">
                <Lock className="h-4 w-4" />
                Update Password
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription>Add an extra layer of security to your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <p className="font-medium">2FA Status</p>
                  <p className="text-sm text-muted-foreground">Two-factor authentication is currently disabled</p>
                </div>
                <Badge variant="outline">Disabled</Badge>
              </div>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Shield className="h-4 w-4" />
                Enable 2FA
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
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
                  checked={notificationPrefs.emailNotifications}
                  onCheckedChange={(checked) =>
                    setNotificationPrefs({ ...notificationPrefs, emailNotifications: checked })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div className="space-y-0.5">
                  <Label className="text-base">Task Reminders</Label>
                  <p className="text-sm text-muted-foreground">Get reminded about upcoming deadlines</p>
                </div>
                <Switch
                  checked={notificationPrefs.taskReminders}
                  onCheckedChange={(checked) => setNotificationPrefs({ ...notificationPrefs, taskReminders: checked })}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div className="space-y-0.5">
                  <Label className="text-base">Deadline Alerts</Label>
                  <p className="text-sm text-muted-foreground">Receive alerts for critical deadlines</p>
                </div>
                <Switch
                  checked={notificationPrefs.deadlineAlerts}
                  onCheckedChange={(checked) => setNotificationPrefs({ ...notificationPrefs, deadlineAlerts: checked })}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div className="space-y-0.5">
                  <Label className="text-base">Weekly Digest</Label>
                  <p className="text-sm text-muted-foreground">Receive a weekly summary of your tasks</p>
                </div>
                <Switch
                  checked={notificationPrefs.weeklyDigest}
                  onCheckedChange={(checked) => setNotificationPrefs({ ...notificationPrefs, weeklyDigest: checked })}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between py-3">
                <div className="space-y-0.5">
                  <Label className="text-base">Mention Notifications</Label>
                  <p className="text-sm text-muted-foreground">Get notified when someone mentions you</p>
                </div>
                <Switch
                  checked={notificationPrefs.mentionNotifications}
                  onCheckedChange={(checked) =>
                    setNotificationPrefs({ ...notificationPrefs, mentionNotifications: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Display Preferences
              </CardTitle>
              <CardDescription>Customize your viewing experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div className="space-y-0.5">
                  <Label className="text-base">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Moon className="h-4 w-4" />
                  Toggle
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your recent actions and updates in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className={`p-2 rounded-full bg-primary/10 ${activity.color}`}>
                      <activity.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">{activity.detail}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
