"use client"

import {
    Edit2,
    Save,
    X,
    Camera,
    Mail,
    Phone,
    Shield,
    Building2,
    Calendar,
    Loader2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { UserProfile } from "@/lib/hooks/api"

const ROLE_LABELS: Record<string, string> = {
    super_admin: "Super Admin",
    admin: "Administrator",
    hod: "Head of Department",
    senior_lecturer: "Senior Lecturer",
    lecturer: "Lecturer",
    team_member: "Team Member",
}

interface ProfileHeaderProps {
    user: UserProfile
    isEditing: boolean
    isSaving: boolean
    onEditStart: () => void
    onEditCancel: () => void
    onEditSave: () => void
}

export function ProfileHeader({
    user,
    isEditing,
    isSaving,
    onEditStart,
    onEditCancel,
    onEditSave,
}: ProfileHeaderProps) {
    const initials = `${user.first_name[0] || ''}${user.last_name[0] || ''}`

    return (
        <Card className="border-primary/20">
            <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                    {/* Avatar */}
                    <div className="relative group">
                        <Avatar className="w-32 h-32 border-4 border-primary/20 shadow-xl transition-all group-hover:border-primary/40">
                            <AvatarImage src={user.avatar_url || undefined} />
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

                    {/* Info */}
                    <div className="flex-1 space-y-4">
                        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold tracking-tight">{user.full_name}</h2>
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Mail className="h-4 w-4" />
                                        <span className="text-sm">{user.email}</span>
                                    </div>
                                    {user.phone && (
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Phone className="h-4 w-4" />
                                            <span className="text-sm">{user.phone}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {!isEditing ? (
                                <Button onClick={onEditStart} className="gap-2">
                                    <Edit2 className="h-4 w-4" />
                                    Edit Profile
                                </Button>
                            ) : (
                                <div className="flex gap-2">
                                    <Button onClick={onEditSave} className="gap-2" disabled={isSaving}>
                                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        Save
                                    </Button>
                                    <Button onClick={onEditCancel} variant="outline" className="gap-2" disabled={isSaving}>
                                        <X className="h-4 w-4" />
                                        Cancel
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-2">
                            <Badge className="gap-1.5 px-3 py-1">
                                <Shield className="h-3.5 w-3.5" />
                                {ROLE_LABELS[user.role] || user.role}
                            </Badge>
                            {user.department && (
                                <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                                    <Building2 className="h-3.5 w-3.5" />
                                    {user.department.name}
                                </Badge>
                            )}
                            <Badge variant="outline" className="gap-1.5 px-3 py-1">
                                <Calendar className="h-3.5 w-3.5" />
                                Member since {new Date(user.created_at).getFullYear()}
                            </Badge>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
