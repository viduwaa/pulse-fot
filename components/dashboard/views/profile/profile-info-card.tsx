"use client"

import { Briefcase } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { UserProfile } from "@/lib/hooks/api"

interface ProfileInfoCardProps {
    user: UserProfile
    isEditing: boolean
    editData: Record<string, string>
    onEditDataChange: (data: Record<string, string>) => void
}

export function ProfileInfoCard({
    user,
    isEditing,
    editData,
    onEditDataChange,
}: ProfileInfoCardProps) {
    const getValue = (field: string) => {
        return isEditing ? (editData[field] || '') : (user[field as keyof UserProfile] as string || '')
    }

    const handleChange = (field: string, value: string) => {
        onEditDataChange({ ...editData, [field]: value })
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Personal Information
                </CardTitle>
                <CardDescription>Your personal details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-sm font-medium">First Name</Label>
                        <Input
                            id="firstName"
                            value={getValue('first_name')}
                            disabled={!isEditing}
                            onChange={(e) => handleChange('first_name', e.target.value)}
                            className="transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-sm font-medium">Last Name</Label>
                        <Input
                            id="lastName"
                            value={getValue('last_name')}
                            disabled={!isEditing}
                            onChange={(e) => handleChange('last_name', e.target.value)}
                            className="transition-all"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={user.email}
                            disabled
                            className="opacity-60"
                        />
                        <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                        <Input
                            id="phone"
                            value={getValue('phone')}
                            disabled={!isEditing}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            className="transition-all"
                            placeholder="+94 XX XXX XXXX"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="specialization" className="text-sm font-medium">Specialization</Label>
                    <Input
                        id="specialization"
                        value={getValue('specialization')}
                        disabled={!isEditing}
                        onChange={(e) => handleChange('specialization', e.target.value)}
                        className="transition-all"
                        placeholder="e.g., Software Engineering, AI/ML"
                    />
                </div>
            </CardContent>
        </Card>
    )
}
