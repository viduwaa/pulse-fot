import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import type { ViewType, UserRole, Department } from "../types"

interface RoleState {
  currentView: ViewType | string
  userRole: UserRole
  userDepartment: Department
  selectedTaskId: string | null
  
  // Actions
  setNavigate: (view: ViewType | string) => void
  setRole: (role: UserRole) => void
  setDepartment: (dept: Department) => void
  setTaskSelect: (taskId: string) => void
  reset: () => void
}

export const useRoleStore = create<RoleState>()(
  persist(
    (set) => ({
      currentView: "admin-dashboard",
      userRole: "super_admin",
      userDepartment: "ITT",
      selectedTaskId: null,

      setNavigate: (view) => 
        set((state) => ({ 
          currentView: view,
          selectedTaskId: view === "task-detail" ? state.selectedTaskId : null 
        })),

      setRole: (role) => set({ userRole: role }),
      
      setDepartment: (dept) => set({ userDepartment: dept }),

      setTaskSelect: (taskId) => set({ 
        selectedTaskId: taskId,
        currentView: "task-detail"
      }),

      reset: () => set({
        currentView: "admin-dashboard",
        userRole: "super_admin",
        userDepartment: "ITT",
        selectedTaskId: null,
      }),
    }),
    {
      name: "pulse-role-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
)
