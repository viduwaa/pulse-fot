# Templates Migration Summary

## Overview
Templates have been successfully moved from System Settings to Categories View. Each category can now have its own set of subtask templates for standardized task creation.

## Changes Made

### 1. **Type Definitions** (`lib/types.ts`)
- Added `TaskTemplate` interface with fields:
  - `id`, `name`, `description`
  - `subtasks` array with `title` and `dueOffset`
  - `createdAt`, `createdBy`, `categoryId`
- Updated `TaskCategory` interface to include optional `templates` array

### 2. **Categories View** (`components/dashboard/views/categories-view.tsx`)
- Added template management UI for each category
- Added "Manage Templates" option in category dropdown menu
- Created template dialog for creating/editing templates within categories
- Template features:
  - Create new templates with subtasks
  - Edit existing templates
  - Delete templates
  - View template details
  - Each template is linked to its parent category

### 3. **Settings View** (`components/dashboard/views/settings-view.tsx`)
- ~~Removed "Templates" tab completely~~
- Templates are no longer managed in system settings
- Focus on: Departments, Academic Years, Semesters, Subjects, Notifications

### 4. **Create Task Modal** (`components/dashboard/shared/create-task-modal.tsx`)
- Updated to accept `categories` prop with templates
- Template loading now fetches from category-specific templates
- Templates filtered by selected category
- Subtasks loaded with `dueOffset` converted to actual dates
- Save template functionality integrated with categories

## How It Works

### Creating Templates
1. Navigate to **Categories** view
2. Click on a category's menu (three dots)
3. Select "Manage Templates"
4. Click "Create Template"
5. Add template name, description, and subtasks
6. Each subtask has a "due offset" (days from task creation)

### Using Templates in Task Creation
1. Create a new task
2. Select a category
3. In the Subtasks step, click "Load Template"
4. Choose from templates specific to that category
5. Subtasks are loaded with calculated due dates based on offsets
6. Assign team members to each subtask

### Template Structure
```typescript
{
  id: "template-1",
  name: "Standard Paper Marking",
  description: "Complete workflow for marking papers",
  categoryId: "paper-marking",
  subtasks: [
    { title: "Receive answer scripts", dueOffset: 1 },
    { title: "Prepare marking scheme", dueOffset: 2 },
    { title: "Complete marking", dueOffset: 7 }
  ],
  createdAt: "2025-01-10",
  createdBy: "Dr. Silva"
}
```

## Benefits

1. **Better Organization**: Templates are organized by category
2. **Contextual**: Templates appear only for relevant categories
3. **Flexibility**: Each category can have multiple templates
4. **Standardization**: Common workflows can be templated per category
5. **Efficiency**: Quickly create tasks with predefined subtasks

## Future Enhancements

- Template usage analytics
- Template sharing across departments
- Template versioning
- Default template per category
- Template approval workflow for admins
