"use client"

import { useState, useEffect } from "react"
import { Loader2, Lock, Shield, Bell, Activity } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { useCurrentUser, useUpdateProfile, useChangePassword, useUserActivity, type UserActivity } from "@/lib/hooks/api"

// Local components
import { ProfileHeader } from "./profile-header"
import { ProfileInfoCard } from "./profile-info-card"
import { SecurityTab } from "./security-tab"
import { PreferencesTab } from "./preferences-tab"
import { ActivityTab } from "./activity-tab"

export function ProfileView() {
    const { toast } = useToast()
    const { data: user, isLoading, error } = useCurrentUser()

    // Activity State
    const [search, setSearch] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const [offset, setOffset] = useState(0)
    const [accumulatedActivities, setAccumulatedActivities] = useState<UserActivity[]>([])
    const LIMIT = 15

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search)
            setOffset(0) // Reset pagination on search
        }, 400)
        return () => clearTimeout(timer)
    }, [search])

    const {
        data: activityData,
        isLoading: activitiesLoading,
        isFetching: isFetchingMore
    } = useUserActivity({
        limit: LIMIT,
        offset,
        search: debouncedSearch
    })

    // Handle accumulated activities for "View More"
    useEffect(() => {
        if (activityData) {
            if (offset === 0) {
                setAccumulatedActivities(activityData.activities)
            } else {
                setAccumulatedActivities(prev => {
                    // Filter duplicates just in case
                    const newActivities = activityData.activities.filter(
                        na => !prev.some(pa => pa.id === na.id)
                    )
                    return [...prev, ...newActivities]
                })
            }
        }
    }, [activityData, offset])

    const updateProfileMutation = useUpdateProfile()
    const changePasswordMutation = useChangePassword()

    const [isEditing, setIsEditing] = useState(false)
    const [editData, setEditData] = useState<Record<string, string>>({})

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    if (error || !user) {
        return (
            <div className="h-full flex items-center justify-center text-muted-foreground">
                <p>Failed to load profile</p>
            </div>
        )
    }

    const handleEditStart = () => {
        setEditData({
            first_name: user.first_name,
            last_name: user.last_name,
            phone: user.phone || '',
            specialization: user.specialization || '',
        })
        setIsEditing(true)
    }

    const handleEditCancel = () => {
        setIsEditing(false)
        setEditData({})
    }

    const handleEditSave = () => {
        updateProfileMutation.mutate(editData, {
            onSuccess: () => {
                setIsEditing(false)
                setEditData({})
                toast({ title: "Profile updated", description: "Your changes have been saved." })
            },
            onError: (err) => {
                toast({ title: "Error", description: err.message, variant: "destructive" })
            },
        })
    }

    const handlePasswordChange = (currentPassword: string, newPassword: string) => {
        changePasswordMutation.mutate(
            { current_password: currentPassword, new_password: newPassword },
            {
                onSuccess: () => {
                    toast({ title: "Password changed", description: "Your password has been updated." })
                },
                onError: (err) => {
                    toast({ title: "Error", description: err.message, variant: "destructive" })
                },
            }
        )
    }

    return (
        <div className="p-6 space-y-6 animate-fade-in">
            <Toaster />

            {/* Hero Header */}
            <div className="relative overflow-hidden rounded-lg bg-linear-to-br from-primary/10 via-primary/5 to-transparent border p-8">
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
                    <ProfileHeader
                        user={user}
                        isEditing={isEditing}
                        isSaving={updateProfileMutation.isPending}
                        onEditStart={handleEditStart}
                        onEditCancel={handleEditCancel}
                        onEditSave={handleEditSave}
                    />
                    <ProfileInfoCard
                        user={user}
                        isEditing={isEditing}
                        editData={editData}
                        onEditDataChange={setEditData}
                    />
                </TabsContent>

                <TabsContent value="security" className="space-y-6">
                    <SecurityTab
                        onPasswordChange={handlePasswordChange}
                        isChangingPassword={changePasswordMutation.isPending}
                    />
                </TabsContent>

                <TabsContent value="preferences" className="space-y-6">
                    <PreferencesTab />
                </TabsContent>

                <TabsContent value="activity" className="space-y-6">
                    <ActivityTab
                        activities={accumulatedActivities}
                        isLoading={activitiesLoading && offset === 0}
                        hasMore={activityData?.hasMore || false}
                        onLoadMore={() => setOffset(prev => prev + LIMIT)}
                        onSearch={setSearch}
                        isLoadingMore={isFetchingMore && offset > 0}
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}
