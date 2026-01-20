// API Hooks - Centralized data fetching with TanStack Query

export { useAcademicYears } from './use-academic-years'
export { useDepartments } from './use-departments'
export { useSubjects } from './use-subjects'
export { useTemplates } from './use-templates'
export { useUsers, useActiveUsers, useUpdateUser, useDeactivateUser, type User } from './use-users'
export { useSemesters } from './use-semesters'
export { useTasks } from './use-tasks'
export { 
  useTaskDetail,
  useUpdateTask,
  useDeleteTask,
  useCreateSubtask,
  useUpdateSubtask,
  useDeleteSubtask,
  useCreateComment,
  useUpdateComment,
  useDeleteComment,
  useAssignTask,
  useUnassignTask,
  useCreateAttachment,
  useDeleteAttachment,
} from './use-task-detail'

// Mutations
export { useCategories, useActiveCategories, type CategoryTemplate, type TaskCategoryData } from './use-categories'
export {
  useCreateSubject,
  useUpdateSubject,
  useDeleteSubject,
  useCreateDepartment,
  useUpdateDepartment,
  useCreateAcademicYear,
  useUpdateAcademicYear,
  useUpdateSemester,
  useCreateTemplate,
  useUpdateTemplate,
  useDeleteTemplate,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  useCreateTask,
} from './mutations'

// Profile hooks
export {
  useCurrentUser,
  useUserActivity,
  useUpdateProfile,
  useChangePassword,
  type UserProfile,
  type UserActivity,
} from './use-profile'

// Notification hooks
export {
  useNotifications,
  useUnreadNotificationCount,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDeleteNotification,
  useClearAllNotifications,
  type Notification,
} from './use-notifications'
