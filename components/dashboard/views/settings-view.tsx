"use client"

import type React from "react"

import { useState, useCallback } from "react"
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
  semester: string
  credits: number
  type: "Compulsory" | "Optional"
  lecturerId: string
  lecturerName: string
  isActive: boolean
  enrollmentCount: number
}

// Initial subjects data from updates
const initialSubjects: Subject[] = [
  {
    id: "1",
    code: "IT3010",
    name: "Software Engineering",
    department: "IT",
    year: "3",
    semester: "1",
    credits: 3,
    type: "Compulsory",
    lecturerId: "1",
    lecturerName: "Dr. Perera",
    isActive: true,
    enrollmentCount: 45,
  },
  // ... more subjects ...
]

export function SettingsView({ currentUserRole, currentUserDepartment }: SettingsViewProps) {
  const { toast } = useToast()
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects) // Use Subject[]
  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState<string>("all")
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [importMethod, setImportMethod] = useState<ImportMethod>("excel")
  const [clipboardData, setClipboardData] = useState("")
  const [parsedSubjects, setParsedSubjects] = useState<ParsedSubject[]>([])
  const [importError, setImportError] = useState<string | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<string>("IT")
  const [selectedYear, setSelectedYear] = useState<number>(3)
  const [selectedSemester, setSelectedSemester] = useState<number>(1)
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null) // Use Subject | null
  const [deleteSubjectId, setDeleteSubjectId] = useState<string | null>(null)

  const [templates, setTemplates] = useState<TaskTemplate[]>(initialTemplates)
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

  // From updates: Initialize subject search and filter states
  const [subjectSearch, setSubjectSearch] = useState("")
  const [subjectDeptFilter, setSubjectDeptFilter] = useState<string>("all")
  const [isSubjectDialogOpen, setIsSubjectDialogOpen] = useState(false)
  const [newSubject, setNewSubject] = useState<{
    code: string
    name: string
    department: Department
    year: string
    semester: string
    credits: number
    type: "Compulsory" | "Optional"
    lecturerId: string
    lecturerName: string
  }>({
    code: "",
    name: "",
    department: currentUserDepartment, // Initialize with current user's department
    year: "1",
    semester: "1",
    credits: 3,
    type: "Compulsory",
    lecturerId: "",
    lecturerName: "",
  })

  const roleInfo = ROLE_INFO[currentUserRole]
  const canManageDepartments = roleInfo.isSuperAdmin
  const canManageAllSettings = roleInfo.isSuperAdmin || roleInfo.isStaffAdmin
  const canManageSubjects = roleInfo.isSuperAdmin || roleInfo.isAdmin || roleInfo.isStaffAdmin

  // Filter subjects
  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch =
      subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subject.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDepartment = departmentFilter === "all" || subject.department === departmentFilter
    const matchesYear = yearFilter === "all" || subject.year.toString() === yearFilter
    return matchesSearch && matchesDepartment && matchesYear
  })

  // Filter subjects from updates
  const filteredSubjectsUpdates = subjects.filter((subject) => {
    const matchesSearch =
      subject.code.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      subject.name.toLowerCase().includes(subjectSearch.toLowerCase())
    const matchesDept = subjectDeptFilter === "all" || subject.department === subjectDeptFilter
    const matchesUserDept = canManageDepartments || subject.department === currentUserDepartment
    return matchesSearch && matchesDept && matchesUserDept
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

  // Import subjects
  const handleImport = () => {
    const newSubjects: Subject[] = parsedSubjects.map((subject, index) => ({
      id: `imported-${Date.now()}-${index}`,
      code: subject.code,
      name: subject.name,
      credits: subject.credits,
      type: (subject.type === "Optional" ? "Optional" : "Compulsory") as "Compulsory" | "Optional",
      department: selectedDepartment as Department,
      year: selectedYear.toString(),
      semester: selectedSemester.toString(),
      lecturerId: "",
      lecturerName: "",
      isActive: true,
      enrollmentCount: 0,
    }))

    setSubjects((prev) => [...prev, ...newSubjects])
    setIsImportDialogOpen(false)
    setParsedSubjects([])
    setClipboardData("")

    toast({
      title: "Subjects Imported",
      description: `Successfully imported ${newSubjects.length} subjects.`,
    })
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

  const handleSaveTemplate = () => {
    if (editingTemplate) {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === editingTemplate.id
            ? {
              ...t,
              name: newTemplate.name,
              description: newTemplate.description,
              category: newTemplate.category,
              subtasks: newTemplate.subtasks,
            }
            : t,
        ),
      )
      toast({ title: "Template Updated", description: "Template has been updated successfully." })
    } else {
      const template: TaskTemplate = {
        id: `template-${Date.now()}`,
        name: newTemplate.name,
        description: newTemplate.description,
        category: newTemplate.category,
        subtasks: newTemplate.subtasks,
        createdAt: new Date().toISOString().split("T")[0],
        createdBy: "Current User",
      }
      setTemplates((prev) => [...prev, template])
      toast({ title: "Template Created", description: "New template has been created successfully." })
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

  const handleDeleteTemplate = () => {
    if (deleteTemplateId) {
      setTemplates((prev) => prev.filter((t) => t.id !== deleteTemplateId))
      setDeleteTemplateId(null)
      toast({ title: "Template Deleted", description: "Template has been deleted successfully." })
    }
  }

  // Handler from updates
  const handleSaveSubject = () => {
    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === editingSubject.id
            ? {
              ...s,
              ...newSubject,
              // Ensure all required fields from Subject interface are present
              isActive: s.isActive, // Keep existing status
              enrollmentCount: s.enrollmentCount, // Keep existing count
            }
            : s,
        ),
      )
      toast({ title: "Subject Updated", description: "Subject has been updated successfully." })
    } else {
      const subject: Subject = {
        id: `subject-${Date.now()}`,
        ...newSubject,
        isActive: true, // Default to active for new subjects
        enrollmentCount: 0, // Default to 0 enrollment
      }
      setSubjects((prev) => [...prev, subject])
      toast({ title: "Subject Created", description: "New subject has been created successfully." })
    }
    setIsSubjectDialogOpen(false)
    setEditingSubject(null)
    setNewSubject({
      code: "",
      name: "",
      department: currentUserDepartment,
      year: "1",
      semester: "1",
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
      semester: subject.semester,
      credits: subject.credits,
      type: subject.type,
      lecturerId: subject.lecturerId,
      lecturerName: subject.lecturerName,
    })
    setIsSubjectDialogOpen(true)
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
            <TabsTrigger value="semesters" className="gap-2" disabled={!canManageAllSettings}>
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Semesters</span>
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
                  <Button disabled={!canManageDepartments}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Department
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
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
                    {departmentsData.map((dept) => (
                      <TableRow key={dept.id}>
                        <TableCell className="font-medium">{dept.name}</TableCell>
                        <TableCell>
                          <Badge className={getDepartmentBadgeColor(dept.code)}>{dept.code}</Badge>
                        </TableCell>
                        <TableCell>{dept.head}</TableCell>
                        <TableCell>{dept.staff}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" disabled={!canManageDepartments}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
                  <Button disabled={!canManageAllSettings}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Academic Year
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Academic Year</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {academicYears.map((year) => (
                      <TableRow key={year.id}>
                        <TableCell className="font-medium">{year.year}</TableCell>
                        <TableCell>
                          <Badge variant={year.status === "active" ? "default" : "secondary"}>{year.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" disabled={!canManageAllSettings}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Semesters Tab */}
          <TabsContent value="semesters" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Semesters</CardTitle>
                    <CardDescription>Manage semester periods and dates</CardDescription>
                  </div>
                  <Button disabled={!canManageAllSettings}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Semester
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Semester</TableHead>
                      <TableHead>Academic Year</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {semesters.map((semester) => (
                      <TableRow key={semester.id}>
                        <TableCell className="font-medium">{semester.name}</TableCell>
                        <TableCell>{semester.year}</TableCell>
                        <TableCell>{semester.startDate}</TableCell>
                        <TableCell>{semester.endDate}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              semester.status === "active"
                                ? "default"
                                : semester.status === "upcoming"
                                  ? "outline"
                                  : "secondary"
                            }
                          >
                            {semester.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" disabled={!canManageAllSettings}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
                                value={selectedSemester.toString()}
                                onValueChange={(v) => setSelectedSemester(Number.parseInt(v))}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1">Semester 1</SelectItem>
                                  <SelectItem value="2">Semester 2</SelectItem>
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
                            <div className="space-y-2">
                              <Label>Semester</Label>
                              <Select
                                value={newSubject.semester}
                                onValueChange={(val) => setNewSubject({ ...newSubject, semester: val })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select semester" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1">Semester 1</SelectItem>
                                  <SelectItem value="2">Semester 2</SelectItem>
                                </SelectContent>
                              </Select>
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
                    {filteredSubjectsUpdates.map((subject) => (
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
                        <TableCell>
                          Y{subject.year}/S{subject.semester}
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

                {filteredSubjectsUpdates.length === 0 && (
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
            <div className="space-y-2">
              <Label>Semester</Label>
              <Select
                value={newSubject.semester}
                onValueChange={(val) => setNewSubject((prev) => ({ ...prev, semester: val }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Semester 1</SelectItem>
                  <SelectItem value="2">Semester 2</SelectItem>
                </SelectContent>
              </Select>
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
    </div>
  )
}
