"use client"

import { useState } from "react"
import { GitBranch, ChevronDown, ChevronRight, Users, Calendar, CheckCircle2 } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { type TaskAssignment, type UserRole, getDepartmentInfo, LECTURER_TYPES, ROLE_INFO } from "@/lib/types"

interface AssignmentChainProps {
  taskId: string
  taskTitle: string
  assignments: TaskAssignment[]
  currentUserId: string
  currentUserRole: UserRole
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function AssignmentNode({
  assignment,
  depth = 0,
  currentUserId,
}: {
  assignment: TaskAssignment
  depth?: number
  currentUserId: string
}) {
  const [isExpanded, setIsExpanded] = useState(true)
  const hasChildren = assignment.childAssignments && assignment.childAssignments.length > 0

  return (
    <div className={cn("relative", depth > 0 && "ml-6")}>
      {/* Connector line */}
      {depth > 0 && <div className="absolute -left-3 top-5 w-3 h-px bg-border" />}
      {depth > 0 && <div className="absolute -left-3 -top-2 w-px h-7 bg-border" />}

      <div
        className={cn(
          "p-4 rounded-lg border bg-card transition-colors",
          assignment.userId === currentUserId && "ring-2 ring-primary/20 bg-primary/5",
        )}
      >
        <div className="flex items-center gap-3">
          {/* Expand/Collapse for children */}
          {hasChildren ? (
            <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5 rounded hover:bg-muted">
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          ) : (
            <div className="w-5" />
          )}

          {/* Avatar */}
          <Avatar className={cn(
            "w-10 h-10 border-2",
            assignment.isCreator ? "border-primary bg-primary/10" : "border-background"
          )}>
            <AvatarFallback className="text-sm font-medium">
              {assignment.userName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold">{assignment.userName}</span>
              {assignment.isCreator && (
                <Badge className="text-[10px] bg-primary/20 text-primary border-primary/30">
                  Creator
                </Badge>
              )}
              <Badge variant="outline" className="text-[10px]">
                {ROLE_INFO[assignment.userRole]?.label || assignment.userRole}
              </Badge>
              {assignment.lecturerType && (
                <Badge variant="secondary" className={cn("text-[10px]", LECTURER_TYPES[assignment.lecturerType]?.color)}>
                  {LECTURER_TYPES[assignment.lecturerType]?.label || assignment.lecturerType}
                </Badge>
              )}
              <Badge variant="outline" className="text-[10px]">
                {getDepartmentInfo(assignment.userDepartment)?.name || assignment.userDepartment}
              </Badge>
            </div>

            {/* Dates */}
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{assignment.isCreator ? 'Created' : 'Assigned'}: {formatDate(assignment.assignedAt)}</span>
              </div>
              {assignment.completedAt && (
                <div className="flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Completed: {formatDate(assignment.completedAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Child assignments (delegations) */}
      {hasChildren && isExpanded && (
        <div className="mt-2 space-y-2">
          {assignment.childAssignments!.map((child) => (
            <AssignmentNode key={child.id} assignment={child} depth={depth + 1} currentUserId={currentUserId} />
          ))}
        </div>
      )}
    </div>
  )
}

export function AssignmentChain({
  taskId,
  taskTitle,
  assignments,
  currentUserId,
  currentUserRole,
}: AssignmentChainProps) {
  // Build tree structure from flat assignments
  const rootAssignments = assignments.filter((a) => !a.parentAssignmentId)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-primary" />
          <CardTitle className="text-base">Assignment Chain</CardTitle>
          <Badge variant="secondary">{assignments.length} assignee(s)</Badge>
        </div>
        <CardDescription>View assignees for this task</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {rootAssignments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No assignees yet</p>
          </div>
        ) : (
          rootAssignments.map((assignment) => (
            <AssignmentNode key={assignment.id} assignment={assignment} currentUserId={currentUserId} />
          ))
        )}
      </CardContent>
    </Card>
  )
}
