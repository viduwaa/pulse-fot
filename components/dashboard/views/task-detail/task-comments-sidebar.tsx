"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Trash2, Loader2, MessageSquare, Smile } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatTimeAgo, type Comment } from "./types"

interface TaskCommentsSidebarProps {
    comments: Comment[]
    currentUserId: string
    newComment: string
    isCreating: boolean
    isDeleting: boolean
    onNewCommentChange: (value: string) => void
    onAddComment: () => void
    onDeleteComment: (commentId: string) => void
}

const QUICK_EMOJIS = ["👍", "👎", "❤️", "🎉", "🚀", "💯", "🔥", "✨", "👀", "💡", "⚠️", "✅"]

export function TaskCommentsSidebar({
    comments,
    currentUserId,
    newComment,
    isCreating,
    isDeleting,
    onNewCommentChange,
    onAddComment,
    onDeleteComment,
}: TaskCommentsSidebarProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const [emojiOpen, setEmojiOpen] = useState(false)

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (newComment.trim()) {
                onAddComment()
            }
        }
    }

    const insertEmoji = (emoji: string) => {
        onNewCommentChange(newComment + emoji)
        setEmojiOpen(false)
        textareaRef.current?.focus()
    }

    return (
        <div className="w-80 border-l border-border flex flex-col bg-background">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
                <div className="flex items-center gap-2 font-semibold text-sm">
                    <MessageSquare className="w-4 h-4" />
                    Comments
                </div>
                <Badge variant="outline" className="bg-background text-xs">
                    {comments.length}
                </Badge>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
                {comments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <p className="text-xs">No comments yet</p>
                        <p className="text-[10px] mt-1">Be the first to comment</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {comments.map((comment) => (
                            <div key={comment.id} className="group animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="flex items-start gap-2.5">
                                    <Avatar className="w-7 h-7 shrink-0 border border-border">
                                        <AvatarFallback className="text-[10px] font-semibold">
                                            {comment.userName
                                                .split(" ")
                                                .map((n) => n[0])
                                                .join("")}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold">{comment.userName}</span>
                                            <span className="text-[10px] text-muted-foreground">
                                                {formatTimeAgo(comment.createdAt)}
                                            </span>
                                        </div>
                                        <div className="mt-1 p-2.5 rounded-lg rounded-tl-none bg-muted/50 border border-border/50 text-xs leading-relaxed">
                                            {comment.content}
                                        </div>

                                        {/* Only delete button for comment owner */}
                                        {comment.userId === currentUserId && (
                                            <div className="mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 px-2 text-[10px] text-muted-foreground hover:text-destructive"
                                                    onClick={() => onDeleteComment(comment.id)}
                                                    disabled={isDeleting}
                                                >
                                                    <Trash2 className="w-3 h-3 mr-1" />
                                                    Delete
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Comment Input */}
            <div className="p-3 border-t border-border bg-muted/10">
                <div className="relative">
                    <Textarea
                        ref={textareaRef}
                        placeholder="Write a comment..."
                        value={newComment}
                        onChange={(e) => onNewCommentChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="min-h-[70px] max-h-[120px] pr-20 resize-none rounded-lg text-xs bg-background"
                        disabled={isCreating}
                    />
                    <div className="absolute bottom-2 right-2 flex items-center gap-1">
                        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="w-7 h-7 rounded-full hover:bg-muted"
                                    type="button"
                                >
                                    <Smile className="w-4 h-4 text-muted-foreground" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-2" align="end" side="top">
                                <div className="grid grid-cols-6 gap-1">
                                    {QUICK_EMOJIS.map((emoji) => (
                                        <Button
                                            key={emoji}
                                            variant="ghost"
                                            size="icon"
                                            className="w-8 h-8 text-base hover:bg-muted"
                                            onClick={() => insertEmoji(emoji)}
                                        >
                                            {emoji}
                                        </Button>
                                    ))}
                                </div>
                            </PopoverContent>
                        </Popover>
                        <Button
                            size="icon"
                            className="w-7 h-7 rounded-full"
                            onClick={onAddComment}
                            disabled={!newComment.trim() || isCreating}
                        >
                            {isCreating ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Send className="w-3.5 h-3.5" />
                            )}
                        </Button>
                    </div>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1.5">
                    Enter to send • Shift+Enter for new line
                </p>
            </div>
        </div>
    )
}
