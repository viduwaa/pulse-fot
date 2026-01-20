'use client'

import { useState, useMemo } from 'react'
import { useUserReportSearch, useUserReport } from '@/lib/hooks/api/use-reports'
import { useDebounce } from '@/lib/hooks/use-debounce'
import { UserReportStats } from './user-report-stats'
import { UserReportTasks } from './user-report-tasks'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import {
    Search,
    User,
    Users,
    Building2,
    Mail,
    ChevronDown,
    X,
    Loader2,
    UserCircle,
    BarChart3,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const roleColors: Record<string, string> = {
    super_admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    project_leader: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    team_member: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
}

const roleLabels: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    project_leader: 'Project Leader',
    team_member: 'Team Member',
}

export function UserReportView() {
    const [open, setOpen] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

    const debouncedSearch = useDebounce(searchValue, 300)

    const { data: searchData, isLoading: isSearching } = useUserReportSearch(debouncedSearch)
    const { data: reportData, isLoading: isLoadingReport, error: reportError } = useUserReport(selectedUserId)

    const selectedUser = reportData?.user

    const handleSelectUser = (userId: string) => {
        setSelectedUserId(userId)
        setOpen(false)
        setSearchValue('')
    }

    const handleClearSelection = () => {
        setSelectedUserId(null)
    }

    return (
        <div className="space-y-6">
            {/* Header with Search */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                        User Performance Report
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        Search and analyze individual user task performance
                    </p>
                </div>

                {/* User Search Combobox */}
                <div className="flex items-center gap-2">
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={open}
                                className="w-[300px] justify-between h-11 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                                {selectedUser ? (
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-6 w-6">
                                            <AvatarImage src={selectedUser.avatar || undefined} />
                                            <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                                {selectedUser.name.split(' ').map(n => n[0]).join('')}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="truncate">{selectedUser.name}</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Search className="h-4 w-4" />
                                        <span>Search for a user...</span>
                                    </div>
                                )}
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[350px] p-0" align="end">
                            <Command shouldFilter={false}>
                                <CommandInput
                                    placeholder="Type to search users..."
                                    value={searchValue}
                                    onValueChange={setSearchValue}
                                />
                                <CommandList>
                                    {isSearching && (
                                        <div className="flex items-center justify-center py-6">
                                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                                        </div>
                                    )}
                                    {!isSearching && debouncedSearch.length >= 2 && (!searchData?.users || searchData.users.length === 0) && (
                                        <CommandEmpty>No users found.</CommandEmpty>
                                    )}
                                    {!isSearching && debouncedSearch.length < 2 && (
                                        <div className="py-6 text-center text-sm text-muted-foreground">
                                            Type at least 2 characters to search
                                        </div>
                                    )}
                                    {searchData?.users && searchData.users.length > 0 && (
                                        <CommandGroup heading="Users">
                                            {searchData.users.map((user) => (
                                                <CommandItem
                                                    key={user.id}
                                                    value={user.id}
                                                    onSelect={() => handleSelectUser(user.id)}
                                                    className="flex items-center gap-3 py-3 cursor-pointer"
                                                >
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={user.avatar || undefined} />
                                                        <AvatarFallback className="text-xs bg-gradient-to-br from-slate-500 to-slate-700 text-white">
                                                            {user.name.split(' ').map(n => n[0]).join('')}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-medium truncate">{user.name}</p>
                                                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                                    </div>
                                                    <Badge variant="secondary" className="text-xs">
                                                        {user.department}
                                                    </Badge>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    )}
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>

                    {selectedUserId && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleClearSelection}
                            className="h-11 w-11"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Main Content */}
            {!selectedUserId ? (
                <EmptyState />
            ) : isLoadingReport ? (
                <LoadingSkeleton />
            ) : reportError ? (
                <ErrorState message={(reportError as Error).message} />
            ) : reportData ? (
                <div className="space-y-6">
                    {/* User Info Card */}
                    <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
                        <CardContent className="p-6">
                            <div className="flex flex-col md:flex-row md:items-center gap-6">
                                <Avatar className="h-20 w-20 ring-4 ring-white dark:ring-slate-700 shadow-xl">
                                    <AvatarImage src={reportData.user.avatar || undefined} />
                                    <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                        {reportData.user.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h3 className="text-2xl font-bold">{reportData.user.name}</h3>
                                        <Badge className={cn('font-medium', roleColors[reportData.user.role])}>
                                            {roleLabels[reportData.user.role] || reportData.user.role}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1.5">
                                            <Mail className="h-4 w-4" />
                                            {reportData.user.email}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Building2 className="h-4 w-4" />
                                            {reportData.user.department}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Stats */}
                    <UserReportStats stats={reportData.stats} />

                    {/* Tasks */}
                    <UserReportTasks tasks={reportData.tasks} />
                </div>
            ) : null}
        </div>
    )
}

function EmptyState() {
    return (
        <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 blur-3xl rounded-full" />
                    <div className="relative p-6 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700">
                        <UserCircle className="h-12 w-12 text-slate-400" />
                    </div>
                </div>
                <h3 className="mt-6 text-xl font-semibold">Select a User</h3>
                <p className="mt-2 text-muted-foreground text-center max-w-sm">
                    Search for a user using the search box above to view their task performance report
                </p>
            </CardContent>
        </Card>
    )
}

function LoadingSkeleton() {
    return (
        <div className="space-y-6">
            {/* User Card Skeleton */}
            <Card>
                <CardContent className="p-6">
                    <div className="flex items-center gap-6">
                        <Skeleton className="h-20 w-20 rounded-full" />
                        <div className="space-y-3 flex-1">
                            <Skeleton className="h-7 w-48" />
                            <Skeleton className="h-4 w-64" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stats Skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i}>
                        <CardContent className="p-4">
                            <Skeleton className="h-4 w-20 mb-2" />
                            <Skeleton className="h-8 w-16" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Table Skeleton */}
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="h-6 w-32 mb-4" />
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Skeleton key={i} className="h-12 w-full" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function ErrorState({ message }: { message: string }) {
    return (
        <Card className="border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20">
            <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="p-4 rounded-full bg-red-100 dark:bg-red-900/30">
                    <X className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-red-900 dark:text-red-100">
                    Error Loading Report
                </h3>
                <p className="mt-2 text-red-700 dark:text-red-300 text-center">
                    {message}
                </p>
            </CardContent>
        </Card>
    )
}
