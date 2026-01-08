"use client"
import { redirect } from "next/navigation"

export type ViewType =
  | "admin-dashboard"
  | "lecturer-dashboard"
  | "tasks"
  | "users"
  | "categories"
  | "templates"
  | "reports"
  | "settings"
  | "task-detail"

export type UserRole = "admin" | "lecturer"

export default function Home() {
  // Redirect to login page
  redirect("/login")
}
