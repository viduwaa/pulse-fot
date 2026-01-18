"use client"

import { useState } from "react"
import { Lock, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

interface SecurityTabProps {
    onPasswordChange: (currentPassword: string, newPassword: string) => void
    isChangingPassword: boolean
}

export function SecurityTab({ onPasswordChange, isChangingPassword }: SecurityTabProps) {
    const [currentPassword, setCurrentPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState("")

    const handleSubmit = () => {
        setError("")

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError("All fields are required")
            return
        }

        if (newPassword.length < 8) {
            setError("Password must be at least 8 characters")
            return
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match")
            return
        }

        onPasswordChange(currentPassword, newPassword)
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
    }

    return (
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
                    <Input
                        id="current-password"
                        type="password"
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        disabled={isChangingPassword}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-sm font-medium">
                        New Password
                    </Label>
                    <Input
                        id="new-password"
                        type="password"
                        placeholder="Enter new password (min. 8 characters)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        disabled={isChangingPassword}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-sm font-medium">
                        Confirm New Password
                    </Label>
                    <Input
                        id="confirm-password"
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={isChangingPassword}
                    />
                </div>

                {error && (
                    <p className="text-sm text-destructive">{error}</p>
                )}

                <Separator className="my-4" />

                <Button onClick={handleSubmit} className="gap-2" disabled={isChangingPassword}>
                    {isChangingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                    Update Password
                </Button>
            </CardContent>
        </Card>
    )
}
