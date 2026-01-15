"use client"

import type React from "react"

import { useState, useCallback, useEffect } from "react"
import {
  Building2,
  GraduationCap,
  BookOpen,
  Calendar,
  Plus,
  Pencil,
  Trash2,
  Upload,
  FileSpreadsheet,
  FileJson,
  ClipboardPaste,
  Check,
  AlertCircle,
  Download,
  Filter,
  Search,
  BookTemplate as FileTemplate,
  Eye,
  Loader2,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster" // Added Toaster
import type { UserRole, Department } from "@/lib/types"
import { ROLE_INFO, DEPARTMENTS } from "@/lib/types" // DEPARTMENTS added

// Faculty of Technology Departments
const departmentsData = [
  // Renamed to avoid conflict with imported DEPARTMENTS
  { id: "1", name: "Information Technology", code: "IT", head: "Dr. Kumara Jayasuriya", staff: 12 },
  { id: "2", name: "Materials Technology", code: "MTT", head: "Prof. Nimal Perera", staff: 10 },
  { id: "3", name: "Bio Process Technology", code: "BPT", head: "Dr. Chamari Fernando", staff: 9 },
  { id: "4", name: "Food Technology", code: "FDT", head: "Dr. Saman Wickrama", staff: 11 },
  { id: "5", name: "Electrical & Electronic Technology", code: "EET", head: "Prof. Ajith Silva", staff: 14 },
]

const academicYears = [
  { id: "1", year: "2024/2025", status: "active" },
  { id: "2", year: "2023/2024", status: "completed" },
  { id: "3", year: "2022/2023", status: "completed" },
]

const semesters = [
  { id: "1", name: "Semester 1", year: "2024/2025", startDate: "2024-09-01", endDate: "2025-01-15", status: "active" },
  {
    id: "2",
    name: "Semester 2",
    year: "2024/2025",
    startDate: "2025-02-01",
    endDate: "2025-06-15",
    status: "upcoming",
  },
  {
    id: "3",
    name: "Semester 1",
    year: "2023/2024",
    startDate: "2023-09-01",
    endDate: "2024-01-15",
    status: "completed",
  },
]

// Sample subjects based on the PDF structure
const initialSubjectsData = [
  // Renamed to avoid conflict
  {
    id: "1",
    code: "ICT 3201",
    name: "Software Project Management",
    department: "IT",
    credits: 2,
    type: "Compulsory",
    year: 3,
    semester: 1,
  },
  {
    id: "2",
    code: "ICT 3203",
    name: "Scientific Computer Applications",
    department: "IT",
    credits: 2,
    type: "Compulsory",
    year: 3,
    semester: 1,
  },
  {
    id: "3",
    code: "ICT 3307",
    name: "Computational Statistics",
    department: "IT",
    credits: 3,
    type: "Optional",
    year: 3,
    semester: 1,
  },
  {
    id: "4",
    code: "ICT 3205",
    name: "Fundamentals of Image Processing",
    department: "IT",
    credits: 2,
    type: "Compulsory",
    year: 3,
    semester: 1,
  },
  {
    id: "5",
    code: "MTT 3101",
    name: "Materials Science Fundamentals",
    department: "MTT",
    credits: 3,
    type: "Compulsory",
    year: 3,
    semester: 1,
  },
  {
    id: "6",
    code: "BPT 3102",
    name: "Bioprocess Engineering",
    department: "BPT",
    credits: 3,
    type: "Compulsory",
    year: 3,
    semester: 1,
  },
]

interface TaskTemplate {
  id: string
  name: string
  description: string
  subtasks: { title: string; dueOffset: number }[]
  createdAt: string
  createdBy: string
  category: string
}

const initialTemplates: TaskTemplate[] = [
  {
    id: "1",
    name: "Course Material Preparation",
    description: "Standard template for preparing course materials",
    subtasks: [
      { title: "Prepare lecture slides", dueOffset: 7 },
      { title: "Create assignments", dueOffset: 10 },
      { title: "Develop lab exercises", dueOffset: 14 },
      { title: "Review and finalize", dueOffset: 21 },
    ],
    createdAt: "2025-01-10",
    createdBy: "Dr. Silva",
    category: "Academic",
  },
  {
    id: "2",
    name: "Research Project Setup",
    description: "Template for initiating research projects",
    subtasks: [
      { title: "Literature review", dueOffset: 14 },
      { title: "Methodology design", dueOffset: 21 },
      { title: "Resource allocation", dueOffset: 28 },
      { title: "Timeline planning", dueOffset: 35 },
    ],
    createdAt: "2025-01-08",
    createdBy: "Prof. Jayasena",
    category: "Research",
  },
  {
    id: "3",
    name: "Exam Preparation",
    description: "Standard workflow for exam preparation",
    subtasks: [
      { title: "Draft question paper", dueOffset: 7 },
      { title: "Peer review", dueOffset: 10 },
      { title: "Moderation", dueOffset: 14 },
      { title: "Final submission", dueOffset: 17 },
    ],
    createdAt: "2025-01-05",
    createdBy: "Dr. Kumari",
    category: "Academic",
  },
]

interface SettingsViewProps {
  currentUserRole: UserRole
  currentUserDepartment: Department
}

type ImportMethod = "excel" | "json" | "clipboard"

interface ParsedSubject {
  code: string
  name: string
  credits: number
  type: string
}

// Subject interface from updates
interface Subject {
  id: string
  code: string
  name: string
  department: Department
  year: string
  credits: number
  type: "Compulsory" | "Optional"
  lecturerId: string
  lecturerName: string
  isActive: boolean
  enrollmentCount: number
  semesters?: {
    semester_id: string
    semester: {
      id: string
      year_number: number
      semester_number: number
      academic_year: {
        id: string
        label: string
      }
    }
  }[]
}

// Initial subjects data from updates
const initialSubjects: Subject[] = [
  {
    id: "1",
    code: "IT3010",
    name: "Software Engineering",
    department: "IT",
    year: "3",
    credits: 3,
    type: "Compulsory",
    lecturerId: "1",
    lecturerName: "Dr. Perera",
    isActive: true,
    enrollmentCount: 45,
    semesters: []
  },
  // ... more subjects ...
]

// Types for System Settings
type AcademicYearStatus = 'pending' | 'active' | 'completed'

interface Semester {
  id: string
  academic_year_id: string
  year_number: number
  semester_number: number
  status: 'pending' | 'ongoing' | 'completed'
}

interface AcademicYear {
  id: string
  label: string
  start_year: number
  end_year: number
  status: AcademicYearStatus
  semesters?: Semester[]
}

interface DepartmentData {
  id: string
  code: string
  name: string
  full_name?: string
  head_id?: string
  head?: { id: string; full_name: string }
  lecturer_count: number
}

export function SettingsView({ currentUserRole, currentUserDepartment }: SettingsViewProps) {
  const { toast } = useToast()

  // API Data States
  const [academicYearsData, setAcademicYearsData] = useState<AcademicYear[]>([])
  const [departmentsDataState, setDepartmentsDataState] = useState<DepartmentData[]>([])
  const [batchesData, setBatchesData] = useState<{ id: string; year: number; current_year: number; department_id: string; is_active: boolean }[]>([])
  const [usersData, setUsersData] = useState<{ id: string; first_name: string; last_name: string; full_name: string; role: string; department_id: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState<string>("all")
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [semesterFilter, setSemesterFilter] = useState<string>("all")
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [importMethod, setImportMethod] = useState<ImportMethod>("excel")
  const [clipboardData, setClipboardData] = useState("")
  const [parsedSubjects, setParsedSubjects] = useState<ParsedSubject[]>([])
  const [importError, setImportError] = useState<string | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<string>("IT")
  const [selectedYear, setSelectedYear] = useState<number>(3)
  const [selectedSemester, setSelectedSemester] = useState<string>("")
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null)
  const [deleteSubjectId, setDeleteSubjectId] = useState<string | null>(null)

  const [templates, setTemplates] = useState<TaskTemplate[]>([])
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null)
  const [viewingTemplate, setViewingTemplate] = useState<TaskTemplate | null>(null)
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null)
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    category: "Academic",
    subtasks: [{ title: "", dueOffset: 7 }],
  })

  // Edit/Add dialog states for Departments, Academic Years, Semesters
  const [isEditDeptDialogOpen, setIsEditDeptDialogOpen] = useState(false)
  const [isAddDeptDialogOpen, setIsAddDeptDialogOpen] = useState(false)
  const [editingDept, setEditingDept] = useState<{ id: string; name: string; full_name: string; head_id: string; code?: string } | null>(null)
  const [newDept, setNewDept] = useState({ code: '', name: '', full_name: '', head_id: '', color: '#3b82f6', icon: 'building' })

  const [isEditYearDialogOpen, setIsEditYearDialogOpen] = useState(false)
  const [isAddYearDialogOpen, setIsAddYearDialogOpen] = useState(false)
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null)
  const [newYear, setNewYear] = useState<{ label: string; start_year: number; end_year: number; status: AcademicYearStatus }>({ label: '', start_year: new Date().getFullYear(), end_year: new Date().getFullYear() + 1, status: 'pending' })

  // Loading state for form submissions
  const [isSaving, setIsSaving] = useState(false)


  // From updates: Initialize subject search and filter states
  const [subjectSearch, setSubjectSearch] = useState("")
  const [subjectDeptFilter, setSubjectDeptFilter] = useState<string>("all")
  const [isSubjectDialogOpen, setIsSubjectDialogOpen] = useState(false)
  const [newSubject, setNewSubject] = useState<{
    code: string
    name: string
    department: Department
    year: string
    semester_ids: string[]
    credits: number
    type: "Compulsory" | "Optional"
    lecturerId: string
    lecturerName: string
  }>({
    code: "",
    name: "",
    department: currentUserDepartment,
    year: "1",
    semester_ids: [] as string[],
    credits: 3,
    type: "Compulsory",
    lecturerId: "",
    lecturerName: "",
  })

  // Fetch data from APIs on mount
  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true)
      try {
        const [yearsRes, deptsRes, subjectsRes, templatesRes, batchesRes, usersRes] = await Promise.all([
          fetch('/api/academic/years'),
          fetch('/api/departments'),
          fetch('/api/academic/subjects'),
          fetch('/api/categories/templates'),
          fetch('/api/academic/batches'),
          fetch('/api/users?status=active'),
        ])

        if (yearsRes.ok) {
          const years = await yearsRes.json()
          setAcademicYearsData(years)
        }
        if (deptsRes.ok) {
          const depts = await deptsRes.json()
          setDepartmentsDataState(depts)
        }
        if (batchesRes.ok) {
          const batchesList = await batchesRes.json()
          setBatchesData(batchesList)
        }
        if (usersRes.ok) {
          const usersList = await usersRes.json()
          setUsersData(usersList)
        }
        if (subjectsRes.ok) {
          const subjectsFromApi = await subjectsRes.json()
          // Transform API data to match Subject interface with relations
          const transformedSubjects: Subject[] = subjectsFromApi.map((s: any) => {
            // Find coordinator from lecturers
            const coordinator = s.lecturers?.find((l: any) => l.is_coordinator)?.user
            return {
              id: s.id,
              code: s.code,
              name: s.name,
              department: s.department?.code || currentUserDepartment,
              year: s.target_year?.toString() || "1",
              credits: s.credits,
              type: s.type === 'optional' ? 'Optional' : 'Compulsory',
              lecturerId: coordinator?.id || "",
              lecturerName: coordinator?.full_name || "",
              isActive: s.is_active,
              enrollmentCount: 0,
              semesters: s.semesters || [],
              // Store raw relations for editing
              _semesters: s.semesters || [],
              _batches: s.batches || [],
              _lecturers: s.lecturers || [],
            }
          })
          setSubjects(transformedSubjects)
        }
        if (templatesRes.ok) {
          const templatesFromApi = await templatesRes.json()
          const transformedTemplates: TaskTemplate[] = templatesFromApi.map((t: any) => ({
            id: t.id,
            name: t.name,
            description: t.description || "",
            category: t.category?.name || "Academic",
            subtasks: (t.subtasks || []).map((st: any) => ({
              title: st.title,
              dueOffset: st.due_offset_days || 0,
            })),
            createdAt: t.created_at?.split('T')[0] || "",
            createdBy: "System",
          }))
          setTemplates(transformedTemplates)
        }
      } catch (error) {
        console.error('Error fetching settings data:', error)
        toast({ title: "Error", description: "Failed to load settings data.", variant: "destructive" })
      } finally {
        setIsLoading(false)
      }
    }

    fetchAllData()
  }, [currentUserDepartment, toast])

  const roleInfo = ROLE_INFO[currentUserRole]
  const canManageDepartments = roleInfo.isSuperAdmin
  const canManageAllSettings = roleInfo.isSuperAdmin || roleInfo.isStaffAdmin
  const canManageSubjects = roleInfo.isSuperAdmin || roleInfo.isAdmin || roleInfo.isStaffAdmin


  // Main Subject Filter
  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch =
      subject.code.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      subject.name.toLowerCase().includes(subjectSearch.toLowerCase())
    const matchesDept = subjectDeptFilter === "all" || subject.department === subjectDeptFilter
    const matchesYear = yearFilter === "all" || subject.year.toString() === yearFilter
    const matchesSemester = semesterFilter === 'all' ||
      subject.semesters?.some(s => s.semester_id === semesterFilter)
    const matchesUserDept = canManageDepartments || subject.department === currentUserDepartment

    return matchesSearch && matchesDept && matchesYear && matchesSemester && matchesUserDept
  })

  // Parse clipboard data
  const parseClipboardData = useCallback((data: string) => {
    setImportError(null)
    const lines = data.trim().split("\n")
    const parsed: ParsedSubject[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue

      // Try to parse tab-separated or comma-separated values
      const parts = line.includes("\t") ? line.split("\t") : line.split(",")

      if (parts.length >= 4) {
        // Skip header row if detected
        if (parts[0].toLowerCase().includes("s/n") || parts[0].toLowerCase().includes("code")) {
          continue
        }

        // Handle format: S/N, Code, Name, Credits, Type
        const startIndex = parts[0].match(/^\d+$/) ? 1 : 0
        parsed.push({
          code: parts[startIndex]?.trim() || "",
          name: parts[startIndex + 1]?.trim() || "",
          credits: Number.parseInt(parts[startIndex + 2]?.trim() || "0", 10),
          type: parts[startIndex + 3]?.trim()?.charAt(0) === "C" ? "Compulsory" : "Optional",
        })
      }
    }

    if (parsed.length === 0) {
      setImportError("Could not parse any subjects from the data. Please check the format.")
    }

    setParsedSubjects(parsed)
  }, [])

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    if (importMethod === "json") {
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target?.result as string)
          if (Array.isArray(json)) {
            setParsedSubjects(
              json.map((item) => ({
                code: item.code || "",
                name: item.name || item.subject || "",
                credits: item.credits || 0,
                type: item.type || "Compulsory",
              })),
            )
          }
        } catch {
          setImportError("Invalid JSON format")
        }
      }
      reader.readAsText(file)
    } else {
      // For Excel, we'll use a simple CSV parser
      reader.onload = (e) => {
        parseClipboardData(e.target?.result as string)
      }
      reader.readAsText(file)
    }
  }

  // Import subjects via API
  const handleImport = async () => {
    // Get department ID from state
    const dept = departmentsDataState.find(d => d.code === selectedDepartment)
    if (!dept) {
      toast({ title: "Error", description: "Invalid department selected.", variant: "destructive" })
      return
    }

    const subjectsToCreate = parsedSubjects.map((subject) => ({
      code: subject.code,
      name: subject.name,
      credits: subject.credits,
      type: subject.type === "Optional" ? "optional" : "compulsory",
      department_id: dept.id,
      target_year: selectedYear,
    }))

    try {
      const response = await fetch('/api/academic/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjects: subjectsToCreate,
          semester_id: selectedSemester
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to import subjects')
      }

      const createdSubjects = await response.json()

      // Transform and add to local state
      const transformedSubjects: Subject[] = createdSubjects.map((s: any) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        department: selectedDepartment as Department,
        year: s.target_year?.toString() || selectedYear.toString(),
        credits: s.credits,
        type: s.type === 'optional' ? 'Optional' : 'Compulsory',
        lecturerId: "",
        lecturerName: "",
        isActive: s.is_active,
        enrollmentCount: 0,
        semesters: selectedSemester ? [{
          semester_id: selectedSemester,
          semester: academicYearsData.flatMap(y => y.semesters || []).find(se => se.id === selectedSemester) as any
        }] : []
      }))

      setSubjects((prev) => [...prev, ...transformedSubjects])
      setIsImportDialogOpen(false)
      setParsedSubjects([])
      setClipboardData("")

      toast({
        title: "Subjects Imported",
        description: `Successfully imported ${createdSubjects.length} subjects.`,
      })
    } catch (error) {
      console.error('Import error:', error)
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : 'Failed to import subjects',
        variant: "destructive",
      })
    }
  }

  // Download template
  const downloadTemplate = () => {
    const template = `S/N\tCourse Code\tSubject\tCredits\tCompulsory/Optional
1\tICT 3201\tSoftware Project Management\t2\tC
2\tICT 3203\tScientific Computer Applications\t2\tC
3\tICT 3307\tComputational Statistics\t3\tO`

    const blob = new Blob([template], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "subjects_template.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  const getDepartmentBadgeColor = (dept: string) => {
    const colors: Record<string, string> = {
      IT: "bg-blue-100 text-blue-800",
      MTT: "bg-purple-100 text-purple-800",
      BPT: "bg-green-100 text-green-800",
      FDT: "bg-orange-100 text-orange-800",
      EET: "bg-red-100 text-red-800",
    }
    return colors[dept] || "bg-gray-100 text-gray-800"
  }

  const handleAddSubtask = () => {
    setNewTemplate((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: "", dueOffset: 7 }],
    }))
  }

  const handleRemoveSubtask = (index: number) => {
    setNewTemplate((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index),
    }))
  }

  const handleSubtaskChange = (index: number, field: "title" | "dueOffset", value: string | number) => {
    setNewTemplate((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((st, i) => (i === index ? { ...st, [field]: value } : st)),
    }))
  }

  const handleSaveTemplate = async () => {
    try {
      if (editingTemplate) {
        // Update existing template
        const response = await fetch('/api/categories/templates', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingTemplate.id,
            name: newTemplate.name,
            description: newTemplate.description,
            subtasks: newTemplate.subtasks.map((st, index) => ({
              title: st.title,
              due_offset_days: st.dueOffset,
              order_index: index,
            })),
          }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Failed to update template')
        }

        setTemplates((prev) =>
          prev.map((t) =>
            t.id === editingTemplate.id
              ? { ...t, name: newTemplate.name, description: newTemplate.description, category: newTemplate.category, subtasks: newTemplate.subtasks }
              : t,
          ),
        )
        toast({ title: "Template Updated", description: "Template has been updated successfully." })
      } else {
        // Create new template
        const response = await fetch('/api/categories/templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newTemplate.name,
            description: newTemplate.description,
            subtasks: newTemplate.subtasks.map((st, index) => ({
              title: st.title,
              due_offset_days: st.dueOffset,
              order_index: index,
            })),
          }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Failed to create template')
        }

        const created = await response.json()
        const template: TaskTemplate = {
          id: created.id,
          name: created.name,
          description: created.description || "",
          category: created.category?.name || "Academic",
          subtasks: (created.subtasks || []).map((st: any) => ({
            title: st.title,
            dueOffset: st.due_offset_days || 0,
          })),
          createdAt: new Date().toISOString().split("T")[0],
          createdBy: "Current User",
        }
        setTemplates((prev) => [...prev, template])
        toast({ title: "Template Created", description: "New template has been created successfully." })
      }
    } catch (error) {
      console.error('Template save error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to save template',
        variant: "destructive",
      })
      return
    }

    setIsTemplateDialogOpen(false)
    setEditingTemplate(null)
    setNewTemplate({ name: "", description: "", category: "Academic", subtasks: [{ title: "", dueOffset: 7 }] })
  }

  const handleEditTemplate = (template: TaskTemplate) => {
    setEditingTemplate(template)
    setNewTemplate({
      name: template.name,
      description: template.description,
      category: template.category,
      subtasks: [...template.subtasks],
    })
    setIsTemplateDialogOpen(true)
  }

  const handleDeleteTemplate = async () => {
    if (!deleteTemplateId) return

    try {
      const response = await fetch(`/api/categories/templates?id=${deleteTemplateId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete template')
      }

      setTemplates((prev) => prev.filter((t) => t.id !== deleteTemplateId))
      setDeleteTemplateId(null)
      toast({ title: "Template Deleted", description: "Template has been deleted successfully." })
    } catch (error) {
      console.error('Template delete error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to delete template',
        variant: "destructive",
      })
    }
  }

  // Handler from updates - now calls API
  const handleSaveSubject = async () => {
    const dept = departmentsDataState.find(d => d.code === newSubject.department)
    if (!dept) {
      toast({ title: "Error", description: "Invalid department.", variant: "destructive" })
      return
    }

    try {
      if (editingSubject) {
        // Update existing subject
        const response = await fetch('/api/academic/subjects', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingSubject.id,
            code: newSubject.code,
            name: newSubject.name,
            credits: newSubject.credits,
            type: newSubject.type === 'Optional' ? 'optional' : 'compulsory',
            target_year: parseInt(newSubject.year),
            semester_ids: newSubject.semester_ids,
          }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Failed to update subject')
        }

        setSubjects((prev) =>
          prev.map((s) =>
            s.id === editingSubject.id
              ? { ...s, ...newSubject, isActive: s.isActive, enrollmentCount: s.enrollmentCount }
              : s,
          ),
        )
        toast({ title: "Subject Updated", description: "Subject has been updated successfully." })
      } else {
        // Create new subject
        const response = await fetch('/api/academic/subjects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: newSubject.code,
            name: newSubject.name,
            credits: newSubject.credits,
            type: newSubject.type === 'Optional' ? 'optional' : 'compulsory',
            department_id: dept.id,
            target_year: parseInt(newSubject.year),
            semester_id: newSubject.semester_ids[0], // API currently takes plural for PATCH but maybe single for POST or we update POST
            semester_ids: newSubject.semester_ids, // Better to send both if supported or update API
          }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Failed to create subject')
        }

        const createdSubjects = await response.json()
        const created = Array.isArray(createdSubjects) ? createdSubjects[0] : createdSubjects

        const subject: Subject = {
          id: created.id,
          code: created.code,
          name: created.name,
          department: newSubject.department,
          year: newSubject.year,
          credits: created.credits,
          type: created.type === 'optional' ? 'Optional' : 'Compulsory',
          lecturerId: "",
          lecturerName: "",
          isActive: true,
          enrollmentCount: 0,
          semesters: [] // Will be empty until refreshed or linked
        }
        setSubjects((prev) => [...prev, subject])
        toast({ title: "Subject Created", description: "New subject has been created successfully." })
      }
    } catch (error) {
      console.error('Subject save error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to save subject',
        variant: "destructive",
      })
      return
    }

    setIsSubjectDialogOpen(false)
    setEditingSubject(null)
    setNewSubject({
      code: "",
      name: "",
      department: currentUserDepartment,
      year: "1",
      semester_ids: [],
      credits: 3,
      type: "Compulsory",
      lecturerId: "",
      lecturerName: "",
    })
  }

  // Handler from updates
  const handleEditSubject = (subject: Subject) => {
    setEditingSubject(subject)
    setNewSubject({
      code: subject.code,
      name: subject.name,
      department: subject.department,
      year: subject.year,
      semester_ids: subject.semesters?.map(s => s.semester_id) || [],
      credits: subject.credits,
      type: subject.type,
      lecturerId: subject.lecturerId,
      lecturerName: subject.lecturerName,
    })
    setIsSubjectDialogOpen(true)
  }

  // Handler for creating a Department
  const handleCreateDepartment = async () => {
    // Validation
    if (!newDept.code.trim()) {
      toast({ title: "Validation Error", description: "Department code is required.", variant: "destructive" })
      return
    }
    if (!newDept.name.trim()) {
      toast({ title: "Validation Error", description: "Department name is required.", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDept),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create department')
      }

      const created = await response.json()
      setDepartmentsDataState((prev) => [...prev, created])
      setIsAddDeptDialogOpen(false)
      setNewDept({ code: '', name: '', full_name: '', head_id: '', color: '#3b82f6', icon: 'building' })
      toast({ title: "Department Created", description: "New department has been created successfully." })
    } catch (error) {
      console.error('Department create error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to create department',
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handler for saving Department edits
  const handleSaveDepartment = async () => {
    if (!editingDept) return

    // Validation
    if (!editingDept.name.trim()) {
      toast({ title: "Validation Error", description: "Department name is required.", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/departments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingDept.id,
          name: editingDept.name,
          full_name: editingDept.full_name,
          head_id: editingDept.head_id || null,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update department')
      }

      const updated = await response.json()
      setDepartmentsDataState((prev) =>
        prev.map((d) => (d.id === updated.id ? { ...d, ...updated } : d))
      )
      setIsEditDeptDialogOpen(false)
      setEditingDept(null)
      toast({ title: "Department Updated", description: "Department has been updated successfully." })
    } catch (error) {
      console.error('Department save error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to save department',
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handler for creating an Academic Year
  const handleCreateAcademicYear = async () => {
    // Validation
    if (!newYear.label.trim()) {
      toast({ title: "Validation Error", description: "Academic year label is required.", variant: "destructive" })
      return
    }
    if (!newYear.start_year) {
      toast({ title: "Validation Error", description: "Start year is required.", variant: "destructive" })
      return
    }
    if (!newYear.end_year) {
      toast({ title: "Validation Error", description: "End year is required.", variant: "destructive" })
      return
    }
    if (newYear.start_year >= newYear.end_year) {
      toast({ title: "Validation Error", description: "End year must be after start year.", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/academic/years', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newYear),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create academic year')
      }

      const created = await response.json()
      setAcademicYearsData((prev) => [...prev, created])
      setIsAddYearDialogOpen(false)
      setNewYear({ label: '', start_year: new Date().getFullYear(), end_year: new Date().getFullYear() + 1, status: 'pending' })
      toast({ title: "Academic Year Created", description: "New academic year has been created successfully." })
    } catch (error) {
      console.error('Academic year create error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to create academic year',
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handler for saving Academic Year edits
  const handleSaveAcademicYear = async () => {
    if (!editingYear) return

    // Validation
    if (!editingYear.label.trim()) {
      toast({ title: "Validation Error", description: "Academic year label is required.", variant: "destructive" })
      return
    }
    if (!editingYear.start_year) {
      toast({ title: "Validation Error", description: "Start year is required.", variant: "destructive" })
      return
    }
    if (!editingYear.end_year) {
      toast({ title: "Validation Error", description: "End year is required.", variant: "destructive" })
      return
    }
    if (editingYear.start_year >= editingYear.end_year) {
      toast({ title: "Validation Error", description: "End year must be after start year.", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/academic/years', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingYear.id,
          label: editingYear.label,
          start_year: editingYear.start_year,
          end_year: editingYear.end_year,
          status: editingYear.status,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update academic year')
      }

      const updated = await response.json()
      setAcademicYearsData((prev) =>
        prev.map((y) => (y.id === updated.id ? updated : y))
      )
      setIsEditYearDialogOpen(false)
      setEditingYear(null)
      toast({ title: "Academic Year Updated", description: "Academic year has been updated successfully." })
    } catch (error) {
      console.error('Academic year save error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to save academic year',
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }



  const updateSemesterStatus = async (semesterId: string, newStatus: 'pending' | 'ongoing' | 'completed') => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/academic/semesters', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: semesterId, status: newStatus }),
      })

      if (!response.ok) throw new Error('Failed to update status')

      const updated = await response.json()
      setAcademicYearsData(prev => prev.map(year => ({
        ...year,
        semesters: year.semesters?.map(sem => sem.id === semesterId ? updated : sem)
      })))

      toast({ title: "Status Updated", description: "Semester status has been updated successfully." })
    } catch (error) {
      toast({ title: "Update Failed", description: "Could not update semester status.", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex-1 bg-background p-6 overflow-auto">
      <Toaster /> {/* Added Toaster */}
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">System Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage departments, academic years, semesters, and subjects for the Faculty of Technology
          </p>
        </div>

        <Tabs defaultValue="departments" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:inline-grid">
            <TabsTrigger value="departments" className="gap-2" disabled={!canManageDepartments}>
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Departments</span>
            </TabsTrigger>
            <TabsTrigger value="academic-years" className="gap-2" disabled={!canManageAllSettings}>
              <GraduationCap className="h-4 w-4" />
              <span className="hidden sm:inline">Academic Years</span>
            </TabsTrigger>
            <TabsTrigger value="subjects" className="gap-2" disabled={!canManageSubjects}>
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Subjects</span>
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-2" disabled={!canManageSubjects}>
              <FileTemplate className="h-4 w-4" />
              <span className="hidden sm:inline">Templates</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
          </TabsList>

          {/* Departments Tab */}
          <TabsContent value="departments" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Faculty Departments</CardTitle>
                    <CardDescription>Manage departments within the Faculty of Technology</CardDescription>
                  </div>
                  <Button disabled={!canManageDepartments} onClick={() => setIsAddDeptDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Department
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-5 w-8" />
                        <Skeleton className="h-8 w-8 ml-auto" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Department</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Head</TableHead>
                        <TableHead>Staff</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {departmentsDataState.map((dept) => (
                        <TableRow key={dept.id}>
                          <TableCell className="font-medium">{dept.name}</TableCell>
                          <TableCell>
                            <Badge className={getDepartmentBadgeColor(dept.code)}>{dept.code}</Badge>
                          </TableCell>
                          <TableCell>{dept.head?.full_name || '-'}</TableCell>
                          <TableCell>{dept.lecturer_count || 0}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!canManageDepartments}
                              onClick={() => {
                                setEditingDept({
                                  id: dept.id,
                                  name: dept.name,
                                  full_name: dept.full_name || '',
                                  head_id: dept.head_id || '',
                                })
                                setIsEditDeptDialogOpen(true)
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Academic Years Tab */}
          <TabsContent value="academic-years" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Academic Years</CardTitle>
                    <CardDescription>Manage academic year periods</CardDescription>
                  </div>
                  <Button disabled={!canManageAllSettings} onClick={() => setIsAddYearDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Academic Year
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-5 w-28" />
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-8 w-8 ml-auto" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {academicYearsData.map((year) => (
                      <Card key={year.id} className="border bg-slate-50/50">
                        <CardHeader className="py-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <CardTitle className="text-lg">{year.label}</CardTitle>
                              <div className="flex gap-2">
                                {year.status === 'active' && <Badge variant="default">Active</Badge>}
                                {year.status === 'completed' && <Badge variant="secondary">Completed</Badge>}
                                {year.status === 'pending' && <Badge variant="outline">Pending</Badge>}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!canManageAllSettings}
                              onClick={() => {
                                setEditingYear(year)
                                setIsEditYearDialogOpen(true)
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
                            {year.semesters?.map((sem) => (
                              <div key={sem.id} className="bg-white p-3 rounded-lg border shadow-sm flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-slate-700">Year {sem.year_number} Sem {sem.semester_number}</span>
                                  <Badge variant={sem.status === 'ongoing' ? 'default' : sem.status === 'completed' ? 'secondary' : 'outline'} className="capitalize h-5 px-1.5 text-[10px]">
                                    {sem.status}
                                  </Badge>
                                </div>
                                <Select
                                  value={sem.status}
                                  onValueChange={(val: any) => updateSemesterStatus(sem.id, val)}
                                  disabled={!canManageAllSettings || isSaving}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="ongoing">Ongoing</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>



          {/* Subjects Tab */}
          <TabsContent value="subjects" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Course Subjects</CardTitle>
                    <CardDescription>Manage subjects across all departments</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" disabled={!canManageSubjects}>
                          <Upload className="h-4 w-4 mr-2" />
                          Import
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Import Subjects</DialogTitle>
                          <DialogDescription>
                            Import subjects from Excel, JSON, or paste data directly from spreadsheets
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                          {/* Import Method Selection */}
                          <div className="grid grid-cols-3 gap-2">
                            <Button
                              variant={importMethod === "excel" ? "default" : "outline"}
                              className="flex flex-col h-auto py-4"
                              onClick={() => setImportMethod("excel")}
                            >
                              <FileSpreadsheet className="h-6 w-6 mb-1" />
                              <span className="text-xs">Excel/CSV</span>
                            </Button>
                            <Button
                              variant={importMethod === "json" ? "default" : "outline"}
                              className="flex flex-col h-auto py-4"
                              onClick={() => setImportMethod("json")}
                            >
                              <FileJson className="h-6 w-6 mb-1" />
                              <span className="text-xs">JSON</span>
                            </Button>
                            <Button
                              variant={importMethod === "clipboard" ? "default" : "outline"}
                              className="flex flex-col h-auto py-4"
                              onClick={() => setImportMethod("clipboard")}
                            >
                              <ClipboardPaste className="h-6 w-6 mb-1" />
                              <span className="text-xs">Paste Data</span>
                            </Button>
                          </div>

                          {/* Target Settings */}
                          <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label>Department</Label>
                              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {departmentsData.map(
                                    (
                                      dept, // Use departmentsData
                                    ) => (
                                      <SelectItem key={dept.code} value={dept.code}>
                                        {dept.code}
                                      </SelectItem>
                                    ),
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Year</Label>
                              <Select
                                value={selectedYear.toString()}
                                onValueChange={(v) => setSelectedYear(Number.parseInt(v))}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1">Year 1</SelectItem>
                                  <SelectItem value="2">Year 2</SelectItem>
                                  <SelectItem value="3">Year 3</SelectItem>
                                  <SelectItem value="4">Year 4</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Semester</Label>
                              <Select
                                value={selectedSemester}
                                onValueChange={setSelectedSemester}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select semester" />
                                </SelectTrigger>
                                <SelectContent>
                                  {academicYearsData.map(year => (
                                    year.semesters?.map(sem => (
                                      <SelectItem key={sem.id} value={sem.id}>
                                        {year.label} S{sem.semester_number}
                                      </SelectItem>
                                    ))
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          {/* Import Area */}
                          {importMethod === "clipboard" ? (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label>Paste Data</Label>
                                <Button variant="ghost" size="sm" onClick={downloadTemplate}>
                                  <Download className="h-4 w-4 mr-1" />
                                  Download Template
                                </Button>
                              </div>
                              <Textarea
                                placeholder="Paste data from Excel or Google Sheets here...&#10;Format: S/N, Course Code, Subject Name, Credits, Type (C/O)"
                                className="min-h-[150px] font-mono text-sm"
                                value={clipboardData}
                                onChange={(e) => {
                                  setClipboardData(e.target.value)
                                  parseClipboardData(e.target.value)
                                }}
                              />
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Label>Upload File</Label>
                              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                                <Input
                                  type="file"
                                  accept={importMethod === "json" ? ".json" : ".csv,.txt,.xlsx"}
                                  onChange={handleFileUpload}
                                  className="hidden"
                                  id="file-upload"
                                />
                                <label htmlFor="file-upload" className="cursor-pointer">
                                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                                  <p className="text-sm text-muted-foreground">
                                    Click to upload or drag and drop
                                    <br />
                                    <span className="text-xs">
                                      {importMethod === "json" ? "JSON files" : "CSV, TXT, or XLSX files"}
                                    </span>
                                  </p>
                                </label>
                              </div>
                            </div>
                          )}

                          {/* Error Message */}
                          {importError && (
                            <div className="flex items-center gap-2 text-destructive text-sm">
                              <AlertCircle className="h-4 w-4" />
                              {importError}
                            </div>
                          )}

                          {/* Preview */}
                          {parsedSubjects.length > 0 && (
                            <div className="space-y-2">
                              <Label>Preview ({parsedSubjects.length} subjects found)</Label>
                              <ScrollArea className="h-[200px] border rounded-md">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead className="w-8">
                                        <Checkbox />
                                      </TableHead>
                                      <TableHead>Code</TableHead>
                                      <TableHead>Name</TableHead>
                                      <TableHead>Credits</TableHead>
                                      <TableHead>Type</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {parsedSubjects.map((subject, index) => (
                                      <TableRow key={index}>
                                        <TableCell>
                                          <Checkbox defaultChecked />
                                        </TableCell>
                                        <TableCell className="font-mono text-sm">{subject.code}</TableCell>
                                        <TableCell>{subject.name}</TableCell>
                                        <TableCell>{subject.credits}</TableCell>
                                        <TableCell>
                                          <Badge variant={subject.type === "Compulsory" ? "default" : "outline"}>
                                            {subject.type}
                                          </Badge>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </ScrollArea>
                            </div>
                          )}
                        </div>

                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleImport} disabled={parsedSubjects.length === 0}>
                            <Check className="h-4 w-4 mr-2" />
                            Import {parsedSubjects.length} Subjects
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={isAddSubjectOpen} onOpenChange={setIsAddSubjectOpen}>
                      <DialogTrigger asChild>
                        <Button disabled={!canManageSubjects}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Subject
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Subject</DialogTitle>
                          <DialogDescription>Add a new course subject to the system</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="code">Course Code</Label>
                              <Input
                                id="code"
                                placeholder="ICT 3201"
                                value={newSubject.code}
                                onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="credits">Credits</Label>
                              <Input
                                id="credits"
                                type="number"
                                placeholder="2"
                                value={newSubject.credits}
                                onChange={(e) =>
                                  setNewSubject({ ...newSubject, credits: Number.parseInt(e.target.value) || 0 })
                                }
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="name">Subject Name</Label>
                            <Input
                              id="name"
                              placeholder="Software Project Management"
                              value={newSubject.name}
                              onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Department</Label>
                              <Select
                                value={newSubject.department}
                                onValueChange={(val) => setNewSubject({ ...newSubject, department: val as Department })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select department" />
                                </SelectTrigger>
                                <SelectContent>
                                  {DEPARTMENTS.map(
                                    (
                                      dept, // Use imported DEPARTMENTS
                                    ) => (
                                      <SelectItem key={dept.code} value={dept.code}>
                                        {dept.name}
                                      </SelectItem>
                                    ),
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Type</Label>
                              <Select
                                value={newSubject.type}
                                onValueChange={(val) => setNewSubject({ ...newSubject, type: val as "Compulsory" | "Optional" })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Compulsory">Compulsory</SelectItem>
                                  <SelectItem value="Optional">Optional</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Year</Label>
                              <Select
                                value={newSubject.year}
                                onValueChange={(val) => setNewSubject({ ...newSubject, year: val })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select year" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1">Year 1</SelectItem>
                                  <SelectItem value="2">Year 2</SelectItem>
                                  <SelectItem value="3">Year 3</SelectItem>
                                  <SelectItem value="4">Year 4</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-4">
                              <Label>Semesters</Label>
                              <ScrollArea className="h-[120px] border rounded-md p-2">
                                <div className="space-y-3">
                                  {academicYearsData.map(year => (
                                    <div key={year.id} className="space-y-1">
                                      <p className="text-[10px] font-bold text-muted-foreground uppercase">{year.label}</p>
                                      <div className="grid grid-cols-2 gap-2">
                                        {year.semesters?.map(sem => (
                                          <div key={sem.id} className="flex items-center space-x-2">
                                            <Checkbox
                                              id={`sem-${sem.id}`}
                                              checked={newSubject.semester_ids.includes(sem.id)}
                                              onCheckedChange={(checked) => {
                                                if (checked) {
                                                  setNewSubject(prev => ({
                                                    ...prev,
                                                    semester_ids: [...prev.semester_ids, sem.id]
                                                  }))
                                                } else {
                                                  setNewSubject(prev => ({
                                                    ...prev,
                                                    semester_ids: prev.semester_ids.filter(id => id !== sem.id)
                                                  }))
                                                }
                                              }}
                                            />
                                            <label htmlFor={`sem-${sem.id}`} className="text-xs">S{sem.semester_number}</label>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </ScrollArea>
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsAddSubjectOpen(false)}>
                            Cancel
                          </Button>
                          <Button
                            onClick={() => {
                              handleSaveSubject()
                              setIsAddSubjectOpen(false)
                            }}
                          >
                            Add Subject
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search subjects..."
                      className="pl-9"
                      value={subjectSearch}
                      onChange={(e) => setSubjectSearch(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={subjectDeptFilter} onValueChange={setSubjectDeptFilter}>
                      <SelectTrigger className="w-[140px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Depts</SelectItem>
                        {departmentsData.map(
                          (
                            dept, // Use departmentsData
                          ) => (
                            <SelectItem key={dept.code} value={dept.code}>
                              {dept.code}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                    <Select value={yearFilter} onValueChange={setYearFilter}>
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Years</SelectItem>
                        <SelectItem value="1">Year 1</SelectItem>
                        <SelectItem value="2">Year 2</SelectItem>
                        <SelectItem value="3">Year 3</SelectItem>
                        <SelectItem value="4">Year 4</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Semester" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Semesters</SelectItem>
                        {academicYearsData.map(year => (
                          year.semesters?.map(sem => (
                            <SelectItem key={sem.id} value={sem.id}>
                              {year.label} S{sem.semester_number}
                            </SelectItem>
                          ))
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Table */}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Subject Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Credits</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Year/Sem</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubjects.map((subject) => (
                      <TableRow key={subject.id}>
                        <TableCell className="font-mono text-sm">{subject.code}</TableCell>
                        <TableCell className="font-medium">{subject.name}</TableCell>
                        <TableCell>
                          <Badge className={getDepartmentBadgeColor(subject.department)}>{subject.department}</Badge>
                        </TableCell>
                        <TableCell>{subject.credits}</TableCell>
                        <TableCell>
                          <Badge variant={subject.type === "Compulsory" ? "default" : "outline"}>{subject.type}</Badge>
                        </TableCell>
                        <TableCell className="max-w-[150px]">
                          <div className="flex flex-wrap gap-1">
                            {subject.semesters && subject.semesters.length > 0 ? (
                              subject.semesters.map(s => (
                                <Badge key={s.semester_id} variant="outline" className="text-[10px] px-1 h-4">
                                  {s.semester.academic_year.label} S{s.semester.semester_number}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">No semester</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canManageSubjects}
                            onClick={() => handleEditSubject(subject)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canManageSubjects}
                            onClick={() => setDeleteSubjectId(subject.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {filteredSubjects.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No subjects found matching your criteria</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="templates" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Task Templates</CardTitle>
                    <CardDescription>
                      Create and manage reusable task templates with predefined subtasks
                    </CardDescription>
                  </div>
                  <Button
                    onClick={() => {
                      setEditingTemplate(null)
                      setNewTemplate({
                        name: "",
                        description: "",
                        category: "Academic",
                        subtasks: [{ title: "", dueOffset: 7 }],
                      })
                      setIsTemplateDialogOpen(true)
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Template
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {templates.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No templates created yet. Create your first template to get started.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{template.name}</h4>
                            <Badge variant="outline">{template.category}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{template.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>{template.subtasks.length} subtasks</span>
                            <span>Created by {template.createdBy}</span>
                            <span>{template.createdAt}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setViewingTemplate(template)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditTemplate(template)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleteTemplateId(template.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure how you receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive task updates via email</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Deadline Reminders</Label>
                      <p className="text-sm text-muted-foreground">Get reminded before task deadlines</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Weekly Summary</Label>
                      <p className="text-sm text-muted-foreground">Receive weekly task summary reports</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTemplate ? "Edit Template" : "Create Template"}</DialogTitle>
            <DialogDescription>
              {editingTemplate
                ? "Update the template details and subtasks"
                : "Create a reusable task template with predefined subtasks"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Course Material Preparation"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={newTemplate.category}
                  onValueChange={(value) => setNewTemplate((prev) => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Academic">Academic</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="Administrative">Administrative</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newTemplate.description}
                onChange={(e) => setNewTemplate((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of what this template is for..."
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Subtasks</Label>
                <Button variant="outline" size="sm" onClick={handleAddSubtask}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Subtask
                </Button>
              </div>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {newTemplate.subtasks.map((subtask, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={subtask.title}
                      onChange={(e) => handleSubtaskChange(index, "title", e.target.value)}
                      placeholder="Subtask title"
                      className="flex-1"
                    />
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        value={subtask.dueOffset}
                        onChange={(e) => handleSubtaskChange(index, "dueOffset", Number.parseInt(e.target.value) || 0)}
                        className="w-20"
                        min={1}
                      />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">days</span>
                    </div>
                    {newTemplate.subtasks.length > 1 && (
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveSubtask(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Due offset is the number of days from task creation when the subtask should be due.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveTemplate}
              disabled={!newTemplate.name || newTemplate.subtasks.some((s) => !s.title)}
            >
              {editingTemplate ? "Save Changes" : "Create Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!viewingTemplate} onOpenChange={() => setViewingTemplate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewingTemplate?.name}</DialogTitle>
            <DialogDescription>{viewingTemplate?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{viewingTemplate?.category}</Badge>
              <span className="text-sm text-muted-foreground">
                Created by {viewingTemplate?.createdBy} on {viewingTemplate?.createdAt}
              </span>
            </div>
            <div className="space-y-2">
              <Label>Subtasks ({viewingTemplate?.subtasks.length})</Label>
              <div className="space-y-2 border rounded-lg p-3">
                {viewingTemplate?.subtasks.map((subtask, index) => (
                  <div key={index} className="flex items-center justify-between py-1">
                    <span className="text-sm">{subtask.title}</span>
                    <Badge variant="secondary">{subtask.dueOffset} days</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingTemplate(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                if (viewingTemplate) {
                  handleEditTemplate(viewingTemplate)
                  setViewingTemplate(null)
                }
              }}
            >
              <Pencil className="h-4 w-4 mr-2" />
              Edit Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Delete Template Confirmation */}
      <AlertDialog open={!!deleteTemplateId} onOpenChange={() => setDeleteTemplateId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this template? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTemplate} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Delete Subject Confirmation */}
      <AlertDialog open={!!deleteSubjectId} onOpenChange={() => setDeleteSubjectId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this subject? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setSubjects((prev) => prev.filter((s) => s.id !== deleteSubjectId))
                setDeleteSubjectId(null)
                toast({ title: "Subject Deleted", description: "Subject has been deleted successfully." })
              }}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Subject Dialog (from updates) */}
      <Dialog open={isSubjectDialogOpen} onOpenChange={setIsSubjectDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{editingSubject ? "Edit Subject" : "Add Subject"}</DialogTitle>
            <DialogDescription>
              {editingSubject ? "Edit subject details" : "Add a new academic subject"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject-code">Subject Code</Label>
              <Input
                id="subject-code"
                value={newSubject.code}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, code: e.target.value }))}
                placeholder="e.g., IT3010"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject-name">Subject Name</Label>
              <Input
                id="subject-name"
                value={newSubject.name}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Software Engineering"
              />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select
                value={newSubject.department}
                onValueChange={(val) => setNewSubject((prev) => ({ ...prev, department: val as Department }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept.code} value={dept.code}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Select
                value={newSubject.year}
                onValueChange={(val) => setNewSubject((prev) => ({ ...prev, year: val }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Year 1</SelectItem>
                  <SelectItem value="2">Year 2</SelectItem>
                  <SelectItem value="3">Year 3</SelectItem>
                  <SelectItem value="4">Year 4</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-4">
              <Label>Semesters</Label>
              <ScrollArea className="h-[120px] border rounded-md p-2">
                <div className="space-y-3">
                  {academicYearsData.map(year => (
                    <div key={year.id} className="space-y-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">{year.label}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {year.semesters?.map(sem => (
                          <div key={sem.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`edit-sem-${sem.id}`}
                              checked={newSubject.semester_ids.includes(sem.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setNewSubject(prev => ({
                                    ...prev,
                                    semester_ids: [...prev.semester_ids, sem.id]
                                  }))
                                } else {
                                  setNewSubject(prev => ({
                                    ...prev,
                                    semester_ids: prev.semester_ids.filter(id => id !== sem.id)
                                  }))
                                }
                              }}
                            />
                            <label htmlFor={`edit-sem-${sem.id}`} className="text-xs">S{sem.semester_number}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject-credits">Credits</Label>
              <Input
                id="subject-credits"
                type="number"
                value={newSubject.credits}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, credits: Number.parseInt(e.target.value) || 0 }))}
                placeholder="e.g., 3"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lecturer-id">Lecturer ID</Label>
              <Input
                id="lecturer-id"
                value={newSubject.lecturerId}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, lecturerId: e.target.value }))}
                placeholder="e.g., L101"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lecturer-name">Lecturer Name</Label>
              <Input
                id="lecturer-name"
                value={newSubject.lecturerName}
                onChange={(e) => setNewSubject((prev) => ({ ...prev, lecturerName: e.target.value }))}
                placeholder="e.g., Dr. Perera"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSubjectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleSaveSubject()
                setIsSubjectDialogOpen(false)
              }}
            >
              {editingSubject ? "Update Subject" : "Add Subject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Department Edit Dialog */}
      <Dialog open={isEditDeptDialogOpen} onOpenChange={setIsEditDeptDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Department</DialogTitle>
            <DialogDescription>Update department information.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="dept-name">Department Name</Label>
              <Input
                id="dept-name"
                value={editingDept?.name || ''}
                onChange={(e) => setEditingDept((prev) => prev ? { ...prev, name: e.target.value } : null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dept-full-name">Full Name</Label>
              <Input
                id="dept-full-name"
                value={editingDept?.full_name || ''}
                onChange={(e) => setEditingDept((prev) => prev ? { ...prev, full_name: e.target.value } : null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dept-head">Department Head</Label>
              <Select
                value={editingDept?.head_id || ''}
                onValueChange={(value) => setEditingDept((prev) => prev ? { ...prev, head_id: value } : null)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select head" />
                </SelectTrigger>
                <SelectContent>
                  {usersData.filter(u => ['admin', 'staff_admin', 'project_leader'].includes(u.role)).map((user) => (
                    <SelectItem key={user.id} value={user.id}>{user.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDeptDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveDepartment} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Academic Year Edit Dialog */}
      <Dialog open={isEditYearDialogOpen} onOpenChange={setIsEditYearDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Academic Year</DialogTitle>
            <DialogDescription>Update academic year details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="year-label">Label</Label>
              <Input
                id="year-label"
                value={editingYear?.label || ''}
                onChange={(e) => setEditingYear((prev) => prev ? { ...prev, label: e.target.value } : null)}
                placeholder="e.g., 2024/2025"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="year-start">Start Year</Label>
                <Input
                  id="year-start"
                  type="number"
                  value={editingYear?.start_year || ''}
                  onChange={(e) => setEditingYear((prev) => prev ? { ...prev, start_year: parseInt(e.target.value) } : null)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="year-end">End Year</Label>
                <Input
                  id="year-end"
                  type="number"
                  value={editingYear?.end_year || ''}
                  onChange={(e) => setEditingYear((prev) => prev ? { ...prev, end_year: parseInt(e.target.value) } : null)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="year-status">Status</Label>
              <Select
                value={editingYear?.status || 'pending'}
                onValueChange={(value: AcademicYearStatus) => setEditingYear((prev) => prev ? { ...prev, status: value } : null)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditYearDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveAcademicYear} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Department Dialog */}
      <Dialog open={isAddDeptDialogOpen} onOpenChange={setIsAddDeptDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
            <DialogDescription>Create a new department in the faculty.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="new-dept-code">Department Code</Label>
              <Input
                id="new-dept-code"
                placeholder="e.g., BST, ET, ICT"
                value={newDept.code}
                onChange={(e) => setNewDept((prev) => ({ ...prev, code: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-dept-name">Department Name</Label>
              <Input
                id="new-dept-name"
                placeholder="e.g., Bio-Systems Technology"
                value={newDept.name}
                onChange={(e) => setNewDept((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-dept-head">Department Head</Label>
              <Select
                value={newDept.head_id}
                onValueChange={(value) => setNewDept((prev) => ({ ...prev, head_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select head" />
                </SelectTrigger>
                <SelectContent>
                  {usersData.filter(u => ['admin', 'staff_admin', 'project_leader'].includes(u.role)).map((user) => (
                    <SelectItem key={user.id} value={user.id}>{user.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDeptDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateDepartment} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Academic Year Dialog */}
      <Dialog open={isAddYearDialogOpen} onOpenChange={setIsAddYearDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Academic Year</DialogTitle>
            <DialogDescription>Setup a new academic year period.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="new-year-label">Label</Label>
              <Input
                id="new-year-label"
                placeholder="e.g., 2024/2025"
                value={newYear.label}
                onChange={(e) => setNewYear((prev) => ({ ...prev, label: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="new-year-start">Start Year</Label>
                <Input
                  id="new-year-start"
                  type="number"
                  value={newYear.start_year}
                  onChange={(e) => setNewYear((prev) => ({ ...prev, start_year: parseInt(e.target.value) }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-year-end">End Year</Label>
                <Input
                  id="new-year-end"
                  type="number"
                  value={newYear.end_year}
                  onChange={(e) => setNewYear((prev) => ({ ...prev, end_year: parseInt(e.target.value) }))}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-year-status">Status</Label>
              <Select
                value={newYear.status}
                onValueChange={(value: AcademicYearStatus) => setNewYear((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddYearDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateAcademicYear} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Year
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
