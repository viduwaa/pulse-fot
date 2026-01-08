"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
import {
  Check,
  X,
  Mail,
  Globe,
  Database,
  Users,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Bell,
  Smartphone,
  Server,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"

export default function CostAnalysisPage() {
  const [staffCount, setStaffCount] = useState(40)
  const [emailsPerDay, setEmailsPerDay] = useState(100)
  const [concurrentUsers, setConcurrentUsers] = useState(15)
  const [notificationsPerDay, setNotificationsPerDay] = useState(200)

  // Calculate usage metrics
  const monthlyEmails = emailsPerDay * 30
  const estimatedDBSize = staffCount * 2
  const estimatedBandwidth = staffCount * 0.5
  const dailyPageViews = staffCount * 20
  const monthlyPageViews = dailyPageViews * 22
  const monthlyNotifications = notificationsPerDay * 30

  // Deployment scenarios
  const scenarios = [
    {
      name: "Completely Free",
      description: "Best for testing & small teams",
      monthly: 0,
      yearly: 0,
      backend: "Supabase Free",
      frontend: "Vercel Free",
      email: "Brevo Free (300/day)",
      pros: ["Zero cost", "Quick setup", "Good for POC"],
      cons: ["Project pauses after inactivity", "Limited support", "Not for production"],
      recommended: staffCount <= 20,
    },
    {
      name: "Budget Production",
      description: "Minimum viable production setup",
      monthly: 25,
      yearly: 300,
      backend: "Supabase Pro ($25)",
      frontend: "Vercel Free",
      email: "Brevo Free (300/day)",
      pros: ["No pause", "8GB database", "Daily backups", "Production ready"],
      cons: ["Free tier frontend limits", "Basic email quota"],
      recommended: staffCount >= 20 && staffCount <= 40,
    },
    {
      name: "Professional",
      description: "Full production with all features",
      monthly: 45,
      yearly: 540,
      backend: "Supabase Pro ($25)",
      frontend: "Vercel Pro ($20)",
      email: "Brevo Free (300/day)",
      pros: ["Full features", "Commercial license", "Team collaboration", "Priority support"],
      cons: ["Higher cost"],
      recommended: staffCount >= 40,
    },
    {
      name: "Self-Hosted VPS",
      description: "Full control with AWS EC2",
      monthly: 17,
      yearly: 204,
      backend: "AWS EC2 t3.micro ($8) + PostgreSQL",
      frontend: "Same server (Next.js)",
      email: "Brevo Free",
      pros: ["Full control", "No vendor lock-in", "Predictable costs"],
      cons: ["Requires DevOps skills", "Manual updates", "No managed backups"],
      recommended: false,
    },
  ]

  const costComparisonData = scenarios.map((s) => ({
    name: s.name,
    monthly: s.monthly,
    yearly: s.yearly,
  }))

  const radarData = [
    { subject: "Cost", A: 5, B: 3, C: 2, D: 4, fullMark: 5 },
    { subject: "Reliability", A: 2, B: 4, C: 5, D: 3, fullMark: 5 },
    { subject: "Scalability", A: 2, B: 4, C: 5, D: 3, fullMark: 5 },
    { subject: "Ease of Use", A: 5, B: 4, C: 4, D: 2, fullMark: 5 },
    { subject: "Support", A: 1, B: 3, C: 4, D: 1, fullMark: 5 },
    { subject: "Control", A: 1, B: 2, C: 2, D: 5, fullMark: 5 },
  ]

  const getRecommendation = () => {
    if (staffCount <= 20 && emailsPerDay <= 100) return scenarios[0]
    if (staffCount <= 40) return scenarios[1]
    return scenarios[2]
  }

  const recommendation = getRecommendation()

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">PULSE Deployment Cost Analysis</h1>
              <p className="text-sm text-muted-foreground">Comprehensive cost breakdown for 30-50 staff members</p>
            </div>
            <Badge variant="outline" className="gap-1">
              <Clock className="h-3 w-3" />
              Updated: December 2024
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Configuration Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Configure Your Deployment
            </CardTitle>
            <CardDescription>Adjust parameters to see personalized cost estimates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Staff Members</Label>
                  <span className="text-lg font-semibold text-primary">{staffCount}</span>
                </div>
                <Slider value={[staffCount]} onValueChange={(v) => setStaffCount(v[0])} max={100} min={10} step={5} />
                <p className="text-xs text-muted-foreground">Total users in the system</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Emails per Day</Label>
                  <span className="text-lg font-semibold text-primary">{emailsPerDay}</span>
                </div>
                <Slider
                  value={[emailsPerDay]}
                  onValueChange={(v) => setEmailsPerDay(v[0])}
                  max={500}
                  min={10}
                  step={10}
                />
                <p className="text-xs text-muted-foreground">Task notifications, reminders</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Concurrent Users</Label>
                  <span className="text-lg font-semibold text-primary">{concurrentUsers}</span>
                </div>
                <Slider
                  value={[concurrentUsers]}
                  onValueChange={(v) => setConcurrentUsers(v[0])}
                  max={50}
                  min={5}
                  step={1}
                />
                <p className="text-xs text-muted-foreground">Users online at same time</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Notifications/Day</Label>
                  <span className="text-lg font-semibold text-primary">{notificationsPerDay}</span>
                </div>
                <Slider
                  value={[notificationsPerDay]}
                  onValueChange={(v) => setNotificationsPerDay(v[0])}
                  max={1000}
                  min={50}
                  step={50}
                />
                <p className="text-xs text-muted-foreground">Push & in-app notifications</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-5 pt-4 border-t">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-foreground">{monthlyEmails.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Monthly Emails</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-foreground">{estimatedDBSize} MB</p>
                <p className="text-xs text-muted-foreground">Est. Database Size</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-foreground">{estimatedBandwidth} GB</p>
                <p className="text-xs text-muted-foreground">Monthly Bandwidth</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-foreground">{monthlyPageViews.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Monthly Page Views</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-foreground">{monthlyNotifications.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Monthly Notifications</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendation Banner */}
        <Card className="border-2 border-primary bg-primary/5">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Recommended: {recommendation.name}</h3>
                  <p className="text-muted-foreground">{recommendation.description}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-3xl font-bold text-primary">${recommendation.monthly}/mo</span>
                    <span className="text-muted-foreground">(${recommendation.yearly}/year + ~$10 domain)</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Badge className="bg-primary text-primary-foreground">Best Value</Badge>
                <p className="text-xs text-muted-foreground text-center">For {staffCount} staff members</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full max-w-5xl grid-cols-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="backend">Backend</TabsTrigger>
            <TabsTrigger value="frontend">Frontend</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="domain">Domain</TabsTrigger>
            <TabsTrigger value="vps">VPS</TabsTrigger>
            <TabsTrigger value="pros-cons">Pros & Cons</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Cost Comparison</CardTitle>
                  <CardDescription>All deployment scenarios side by side</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={costComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="monthly" fill="hsl(174, 62%, 47%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Feature Comparison Radar</CardTitle>
                  <CardDescription>Comparing key attributes across options</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 5]} />
                        <Radar
                          name="Free"
                          dataKey="A"
                          stroke="hsl(142, 76%, 36%)"
                          fill="hsl(142, 76%, 36%)"
                          fillOpacity={0.3}
                        />
                        <Radar
                          name="Budget"
                          dataKey="B"
                          stroke="hsl(174, 62%, 47%)"
                          fill="hsl(174, 62%, 47%)"
                          fillOpacity={0.3}
                        />
                        <Radar
                          name="Professional"
                          dataKey="C"
                          stroke="hsl(38, 92%, 50%)"
                          fill="hsl(38, 92%, 50%)"
                          fillOpacity={0.3}
                        />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Scenarios Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {scenarios.map((scenario) => (
                <Card
                  key={scenario.name}
                  className={`relative overflow-hidden transition-all hover:shadow-lg ${scenario.recommended ? "ring-2 ring-primary" : ""}`}
                >
                  {scenario.recommended && (
                    <div className="absolute top-0 right-0">
                      <Badge className="rounded-none rounded-bl-lg bg-primary text-primary-foreground">
                        Recommended
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{scenario.name}</CardTitle>
                    <CardDescription className="text-xs">{scenario.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-3xl font-bold text-foreground">${scenario.monthly}</p>
                      <p className="text-xs text-muted-foreground">per month</p>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Database className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{scenario.backend}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{scenario.frontend}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{scenario.email}</span>
                      </div>
                    </div>
                    <div className="pt-2 border-t space-y-1">
                      {scenario.pros.slice(0, 2).map((pro) => (
                        <div key={pro} className="flex items-center gap-1 text-xs text-success">
                          <Check className="h-3 w-3" />
                          <span>{pro}</span>
                        </div>
                      ))}
                      {scenario.cons.slice(0, 1).map((con) => (
                        <div key={con} className="flex items-center gap-1 text-xs text-destructive">
                          <X className="h-3 w-3" />
                          <span>{con}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Yearly Cost Projection */}
            <Card>
              <CardHeader>
                <CardTitle>Yearly Cost Projection (Including Domain)</CardTitle>
                <CardDescription>12-month cost analysis including pulse-rusl.com domain</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { month: "Jan", free: 10, budget: 35, pro: 55, vps: 27 },
                        { month: "Feb", free: 10, budget: 60, pro: 100, vps: 44 },
                        { month: "Mar", free: 10, budget: 85, pro: 145, vps: 61 },
                        { month: "Apr", free: 10, budget: 110, pro: 190, vps: 78 },
                        { month: "May", free: 10, budget: 135, pro: 235, vps: 95 },
                        { month: "Jun", free: 10, budget: 160, pro: 280, vps: 112 },
                        { month: "Jul", free: 10, budget: 185, pro: 325, vps: 129 },
                        { month: "Aug", free: 10, budget: 210, pro: 370, vps: 146 },
                        { month: "Sep", free: 10, budget: 235, pro: 415, vps: 163 },
                        { month: "Oct", free: 10, budget: 260, pro: 460, vps: 180 },
                        { month: "Nov", free: 10, budget: 285, pro: 505, vps: 197 },
                        { month: "Dec", free: 10, budget: 310, pro: 550, vps: 214 },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                        formatter={(value) => [`$${value}`, ""]}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="free" stroke="hsl(142, 76%, 36%)" name="Free" strokeWidth={2} />
                      <Line
                        type="monotone"
                        dataKey="budget"
                        stroke="hsl(174, 62%, 47%)"
                        name="Budget"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="pro"
                        stroke="hsl(38, 92%, 50%)"
                        name="Professional"
                        strokeWidth={2}
                      />
                      <Line type="monotone" dataKey="vps" stroke="hsl(210, 40%, 60%)" name="VPS" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* First Year Cost Summary Table */}
            <Card className="bg-muted/30">
              <CardHeader>
                <CardTitle>First Year Total Cost Summary</CardTitle>
                <CardDescription>Including domain registration (pulse-rusl.com via Cloudflare)</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Plan</TableHead>
                      <TableHead className="text-right">Hosting/Year</TableHead>
                      <TableHead className="text-right">Domain</TableHead>
                      <TableHead className="text-right">Email</TableHead>
                      <TableHead className="text-right">Total Year 1</TableHead>
                      <TableHead className="text-right">Renewal/Year</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Free Tier</TableCell>
                      <TableCell className="text-right">$0</TableCell>
                      <TableCell className="text-right">$9.77</TableCell>
                      <TableCell className="text-right">$0 (Brevo)</TableCell>
                      <TableCell className="text-right font-bold text-success">$9.77</TableCell>
                      <TableCell className="text-right">$9.77</TableCell>
                    </TableRow>
                    <TableRow className="bg-primary/5">
                      <TableCell className="font-medium">Budget Production</TableCell>
                      <TableCell className="text-right">$300</TableCell>
                      <TableCell className="text-right">$9.77</TableCell>
                      <TableCell className="text-right">$0 (Brevo)</TableCell>
                      <TableCell className="text-right font-bold text-primary">$309.77</TableCell>
                      <TableCell className="text-right">$309.77</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Professional</TableCell>
                      <TableCell className="text-right">$540</TableCell>
                      <TableCell className="text-right">$9.77</TableCell>
                      <TableCell className="text-right">$0 (Brevo)</TableCell>
                      <TableCell className="text-right font-bold">$549.77</TableCell>
                      <TableCell className="text-right">$549.77</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Self-Hosted VPS</TableCell>
                      <TableCell className="text-right">$204</TableCell>
                      <TableCell className="text-right">$9.77</TableCell>
                      <TableCell className="text-right">$0</TableCell>
                      <TableCell className="text-right font-bold">$213.77</TableCell>
                      <TableCell className="text-right">$213.77</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Backend Tab */}
          <TabsContent value="backend" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-primary" />
                    Supabase Free Tier
                  </CardTitle>
                  <CardDescription>Perfect for development and small teams</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-success">$0/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Database Size</span>
                      <span className="font-medium">500 MB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Monthly Active Users</span>
                      <span className="font-medium">50,000</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Edge Functions</span>
                      <span className="font-medium">500K invocations</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Storage</span>
                      <span className="font-medium">1 GB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Realtime</span>
                      <span className="font-medium">200 concurrent</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-warning">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Pauses after 1 week inactivity</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-warning">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Limited to 2 active projects</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="ring-2 ring-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5 text-primary" />
                      Supabase Pro
                    </CardTitle>
                    <Badge>Recommended</Badge>
                  </div>
                  <CardDescription>Production-ready with guaranteed uptime</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-primary">$25/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Database Size</span>
                      <span className="font-medium">8 GB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Monthly Active Users</span>
                      <span className="font-medium">100,000</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Edge Functions</span>
                      <span className="font-medium">2M invocations</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Storage</span>
                      <span className="font-medium">100 GB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Realtime</span>
                      <span className="font-medium">500 concurrent</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>No project pausing</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Daily backups</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Email support</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Usage Estimate for PULSE System</CardTitle>
                <CardDescription>Based on {staffCount} staff members</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Resource</TableHead>
                      <TableHead className="text-right">Estimated Usage</TableHead>
                      <TableHead className="text-right">Free Limit</TableHead>
                      <TableHead className="text-right">Pro Limit</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Database Size</TableCell>
                      <TableCell className="text-right">~50-100 MB</TableCell>
                      <TableCell className="text-right">500 MB</TableCell>
                      <TableCell className="text-right">8 GB</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-success/10 text-success">
                          OK
                        </Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Monthly Active Users</TableCell>
                      <TableCell className="text-right">{staffCount}</TableCell>
                      <TableCell className="text-right">50,000</TableCell>
                      <TableCell className="text-right">100,000</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-success/10 text-success">
                          OK
                        </Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Edge Function Calls</TableCell>
                      <TableCell className="text-right">~{(notificationsPerDay * 30).toLocaleString()}/mo</TableCell>
                      <TableCell className="text-right">500,000</TableCell>
                      <TableCell className="text-right">2,000,000</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-success/10 text-success">
                          OK
                        </Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Frontend Tab */}
          <TabsContent value="frontend" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Vercel Hobby (Free)
                  </CardTitle>
                  <CardDescription>For personal projects and small teams</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-success">$0/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Bandwidth</span>
                      <span className="font-medium">100 GB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Serverless Functions</span>
                      <span className="font-medium">1M invocations</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Build Minutes</span>
                      <span className="font-medium">6,000/mo</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Team Members</span>
                      <span className="font-medium">1</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-warning">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Non-commercial use only</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Vercel Pro
                  </CardTitle>
                  <CardDescription>For professional teams</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-primary">$20/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Bandwidth</span>
                      <span className="font-medium">1 TB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Serverless Functions</span>
                      <span className="font-medium">10M invocations</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Build Minutes</span>
                      <span className="font-medium">24,000/mo</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Team Members</span>
                      <span className="font-medium">10</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Commercial use allowed</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Priority support</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Vercel Usage Estimate</CardTitle>
                <CardDescription>Based on {staffCount} staff members</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Resource</TableHead>
                      <TableHead className="text-right">Estimated</TableHead>
                      <TableHead className="text-right">Hobby Limit</TableHead>
                      <TableHead className="text-right">Pro Limit</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Bandwidth</TableCell>
                      <TableCell className="text-right">~5-10 GB/mo</TableCell>
                      <TableCell className="text-right">100 GB</TableCell>
                      <TableCell className="text-right">1 TB</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-success/10 text-success">
                          OK
                        </Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Function Invocations</TableCell>
                      <TableCell className="text-right">~50K/mo</TableCell>
                      <TableCell className="text-right">1M</TableCell>
                      <TableCell className="text-right">10M</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-success/10 text-success">
                          OK
                        </Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <div className="mt-4 p-4 bg-success/10 rounded-lg">
                  <p className="text-sm text-success font-medium">
                    Verdict: Vercel Free tier is sufficient for {staffCount} users
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Tab */}
          <TabsContent value="email" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="ring-2 ring-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5 text-primary" />
                      Brevo
                    </CardTitle>
                    <Badge>Recommended</Badge>
                  </div>
                  <CardDescription>Best free tier for your needs</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-success">$0/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Daily Limit</span>
                      <span className="font-medium text-success">300 emails</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Monthly Limit</span>
                      <span className="font-medium">~9,000 emails</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Custom Domain</span>
                      <span className="font-medium">Yes</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Covers your {emailsPerDay} emails/day</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>200 email buffer</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    Resend
                  </CardTitle>
                  <CardDescription>Developer-friendly email API</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-success">$0/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Daily Limit</span>
                      <span className="font-medium text-warning">100 emails</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Monthly Limit</span>
                      <span className="font-medium">3,000 emails</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Custom Domain</span>
                      <span className="font-medium">1 domain</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-warning">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Exactly at your limit</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    SendGrid
                  </CardTitle>
                  <CardDescription>Enterprise-grade email</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-success">$0/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Daily Limit</span>
                      <span className="font-medium text-warning">100 emails</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Trial Period</span>
                      <span className="font-medium text-destructive">60 days</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">After Trial</span>
                      <span className="font-medium">$19.95/mo</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-destructive">
                      <X className="h-4 w-4" />
                      <span>Free only for 60 days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Custom SMTP vs Managed Services</CardTitle>
                <CardDescription>Understanding your email infrastructure options</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Feature</TableHead>
                      <TableHead>Custom SMTP (Self-Hosted)</TableHead>
                      <TableHead>Managed (Brevo/Resend)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Setup Complexity</TableCell>
                      <TableCell className="text-destructive">High - DNS, SPF, DKIM, DMARC</TableCell>
                      <TableCell className="text-success">Low - API key only</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Maintenance</TableCell>
                      <TableCell className="text-destructive">Ongoing server management</TableCell>
                      <TableCell className="text-success">Zero maintenance</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Deliverability</TableCell>
                      <TableCell className="text-warning">Depends on IP reputation</TableCell>
                      <TableCell className="text-success">High - managed reputation</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cost</TableCell>
                      <TableCell className="text-warning">$10-80/mo VPS</TableCell>
                      <TableCell className="text-success">$0 (free tier)</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Recommendation</TableCell>
                      <TableCell>
                        <Badge variant="outline">Avoid</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-success text-success-foreground">Use This</Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="bg-destructive/10 border-destructive">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  Critical: Supabase Default Email Limits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Supabase default SMTP server is NOT suitable for production:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <X className="h-4 w-4 text-destructive" />
                    <span>Only 2 emails per hour limit</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <X className="h-4 w-4 text-destructive" />
                    <span>Only sends to project team members</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span>Solution: Configure custom SMTP with Brevo</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Supabase Edge Functions
                  </CardTitle>
                  <CardDescription>For triggering notifications and background tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Plan</TableHead>
                        <TableHead className="text-right">Invocations</TableHead>
                        <TableHead className="text-right">Overage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Free</TableCell>
                        <TableCell className="text-right">500,000/mo</TableCell>
                        <TableCell className="text-right">N/A</TableCell>
                      </TableRow>
                      <TableRow className="bg-primary/5">
                        <TableCell className="font-medium">Pro ($25/mo)</TableCell>
                        <TableCell className="text-right">2,000,000/mo</TableCell>
                        <TableCell className="text-right">$2/million</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-2">Your Usage Estimate</p>
                    <p className="text-2xl font-bold">{(notificationsPerDay * 30).toLocaleString()} calls/mo</p>
                    <p className="text-xs text-muted-foreground">Based on {notificationsPerDay} notifications/day</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-primary" />
                    Push Notification Services
                  </CardTitle>
                  <CardDescription>For real-time push notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Firebase Cloud Messaging</span>
                        <Badge className="bg-success text-success-foreground">Free</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Unlimited push notifications, pay only for storage/bandwidth
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">OneSignal</span>
                        <Badge className="bg-success text-success-foreground">Free</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        10,000 web push subscribers, unlimited mobile push
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Supabase Realtime</span>
                        <Badge className="bg-success text-success-foreground">Included</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">200 concurrent connections (Free), 500 (Pro)</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-primary/5">
              <CardHeader>
                <CardTitle>Recommended Notification Architecture</CardTitle>
                <CardDescription>Combining services for optimal cost and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 bg-card rounded-lg border">
                    <h4 className="font-medium mb-2">In-App Notifications</h4>
                    <p className="text-sm text-muted-foreground mb-2">Use Supabase Realtime</p>
                    <Badge variant="outline" className="bg-success/10 text-success">
                      $0/month
                    </Badge>
                  </div>
                  <div className="p-4 bg-card rounded-lg border">
                    <h4 className="font-medium mb-2">Email Notifications</h4>
                    <p className="text-sm text-muted-foreground mb-2">Brevo via Edge Functions</p>
                    <Badge variant="outline" className="bg-success/10 text-success">
                      $0/month
                    </Badge>
                  </div>
                  <div className="p-4 bg-card rounded-lg border">
                    <h4 className="font-medium mb-2">Push Notifications</h4>
                    <p className="text-sm text-muted-foreground mb-2">Firebase Cloud Messaging</p>
                    <Badge variant="outline" className="bg-success/10 text-success">
                      $0/month
                    </Badge>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-success/10 rounded-lg">
                  <p className="text-sm text-success font-medium">Total Notification Cost: $0/month using free tiers</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Domain Tab */}
          <TabsContent value="domain" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Domain Registration: pulse-rusl.com</CardTitle>
                <CardDescription>Comparing domain registrars for your project</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Registrar</TableHead>
                      <TableHead className="text-right">First Year</TableHead>
                      <TableHead className="text-right">Renewal</TableHead>
                      <TableHead className="text-right">Features</TableHead>
                      <TableHead className="text-right">Recommendation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="bg-primary/5">
                      <TableCell className="font-medium">Cloudflare</TableCell>
                      <TableCell className="text-right font-bold text-success">$9.77</TableCell>
                      <TableCell className="text-right text-success">$9.77</TableCell>
                      <TableCell className="text-right">Free DNS, DDoS, SSL</TableCell>
                      <TableCell className="text-right">
                        <Badge>Best Value</Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Namecheap</TableCell>
                      <TableCell className="text-right">$9.98</TableCell>
                      <TableCell className="text-right">$16.88</TableCell>
                      <TableCell className="text-right">Free WhoisGuard</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline">Good</Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">GoDaddy</TableCell>
                      <TableCell className="text-right">$12.99</TableCell>
                      <TableCell className="text-right">$21.99</TableCell>
                      <TableCell className="text-right">Basic DNS</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="text-warning">
                          Expensive
                        </Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-success" />
                  Cloudflare Recommendation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Cloudflare offers at-cost domain registration with no markup on renewals, plus free:
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success" />
                    <span>DNS management</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success" />
                    <span>DDoS protection</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success" />
                    <span>SSL certificates</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success" />
                    <span>CDN caching</span>
                  </div>
                </div>
                <div className="p-4 bg-card rounded-lg border mt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">5-Year Total Cost</span>
                    <span className="text-2xl font-bold text-success">$48.85</span>
                  </div>
                  <p className="text-xs text-muted-foreground">vs $96.50 at GoDaddy</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* VPS Tab */}
          <TabsContent value="vps" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Server className="h-5 w-5 text-primary" />
                    AWS EC2 t3.micro
                  </CardTitle>
                  <CardDescription>1 GB RAM, 2 vCPU (burstable)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold">$7.59/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Memory</span>
                      <span className="font-medium">1 GB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">vCPU</span>
                      <span className="font-medium">2 (burstable)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Storage</span>
                      <span className="font-medium">8 GB EBS</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Concurrent Users</span>
                      <span className="font-medium text-warning">~15</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Free tier eligible (1 year)</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-warning">
                      <AlertTriangle className="h-4 w-4" />
                      <span>May struggle with {staffCount} users</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="ring-2 ring-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Server className="h-5 w-5 text-primary" />
                      AWS EC2 t3.small
                    </CardTitle>
                    <Badge>Recommended</Badge>
                  </div>
                  <CardDescription>2 GB RAM, 2 vCPU (burstable)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-primary">$15.18/month</div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Memory</span>
                      <span className="font-medium">2 GB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">vCPU</span>
                      <span className="font-medium">2 (burstable)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Storage</span>
                      <span className="font-medium">20 GB EBS</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Concurrent Users</span>
                      <span className="font-medium text-success">~30-40</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Handles {staffCount} users comfortably</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-success">
                      <Check className="h-4 w-4" />
                      <span>Room for growth</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>VPS vs Managed Services Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Factor</TableHead>
                      <TableHead>VPS (Self-Hosted)</TableHead>
                      <TableHead>Managed (Vercel + Supabase)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Setup Time</TableCell>
                      <TableCell className="text-warning">Hours/Days</TableCell>
                      <TableCell className="text-success">Minutes</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Maintenance</TableCell>
                      <TableCell className="text-destructive">High - updates, security, backups</TableCell>
                      <TableCell className="text-success">Zero</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Scaling</TableCell>
                      <TableCell className="text-warning">Manual server upgrades</TableCell>
                      <TableCell className="text-success">Automatic</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">SSL/Security</TableCell>
                      <TableCell className="text-warning">Manual configuration</TableCell>
                      <TableCell className="text-success">Automatic</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Monthly Cost</TableCell>
                      <TableCell className="text-success">$15-20</TableCell>
                      <TableCell className="text-primary">$0-25</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Verdict</TableCell>
                      <TableCell>
                        <Badge variant="outline">Technical expertise required</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-success text-success-foreground">Recommended</Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pros & Cons Tab */}
          <TabsContent value="pros-cons" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-primary" />
                    Supabase Free Tier
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-success mb-2">Benefits</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Zero cost to start</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Full PostgreSQL database</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Built-in authentication</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Real-time subscriptions</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Edge Functions included</span>
                      </li>
                    </ul>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-medium text-destructive mb-2">Drawbacks</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>Project pauses after 1 week inactivity</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>Limited to 2 projects</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>500 MB database limit</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>No daily backups</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>Community support only</span>
                      </li>
                    </ul>
                  </div>
                  <div className="p-4 bg-warning/10 rounded-lg">
                    <p className="text-sm font-medium text-warning">Risk Level: Medium</p>
                    <p className="text-xs text-muted-foreground">Project pausing can disrupt production use</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Vercel Free Tier
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-success mb-2">Benefits</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Zero cost to start</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>100 GB bandwidth (plenty)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Automatic HTTPS/SSL</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Global CDN</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-success" />
                        <span>Easy Git deployments</span>
                      </li>
                    </ul>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-medium text-destructive mb-2">Drawbacks</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>Non-commercial use only</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>Single team member</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>Limited analytics</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <X className="h-4 w-4 text-destructive" />
                        <span>No priority support</span>
                      </li>
                    </ul>
                  </div>
                  <div className="p-4 bg-warning/10 rounded-lg">
                    <p className="text-sm font-medium text-warning">Risk Level: Low-Medium</p>
                    <p className="text-xs text-muted-foreground">University use may violate non-commercial terms</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-primary/5">
              <CardHeader>
                <CardTitle>Final Recommendation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 bg-card rounded-lg border">
                    <h4 className="font-medium mb-2">Development/Testing</h4>
                    <p className="text-sm text-muted-foreground mb-2">Use free tiers</p>
                    <p className="text-2xl font-bold text-success">$0/month</p>
                  </div>
                  <div className="p-4 bg-card rounded-lg border ring-2 ring-primary">
                    <h4 className="font-medium mb-2">Production (Recommended)</h4>
                    <p className="text-sm text-muted-foreground mb-2">Supabase Pro + Vercel Free</p>
                    <p className="text-2xl font-bold text-primary">$25/month</p>
                  </div>
                  <div className="p-4 bg-card rounded-lg border">
                    <h4 className="font-medium mb-2">Full Professional</h4>
                    <p className="text-sm text-muted-foreground mb-2">Both Pro plans</p>
                    <p className="text-2xl font-bold">$45/month</p>
                  </div>
                </div>
                <div className="p-4 bg-success/10 rounded-lg">
                  <p className="text-sm font-medium text-success">
                    For {staffCount} staff members at RUSL, the Budget Production plan at $25/month + $9.77/year domain
                    = ~$310/year is the optimal choice, providing reliability without overspending.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
