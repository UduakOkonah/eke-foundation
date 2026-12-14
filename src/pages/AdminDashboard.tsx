
import { useMemo, useState } from 'react'
import {
  LayoutDashboard,
  Users,
  UserRoundCheck,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  FileText,
  BarChart3,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
  Download,
  Eye,
  ShieldCheck,
  Plus,
  Filter,
  CalendarDays,
} from 'lucide-react'

type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Accepted'
  | 'Rejected'

type Application = {
  id: number
  number: string
  name: string
  email: string
  date: string
  career: string
  skills: string
  status: ApplicationStatus
}

const initialApplications: Application[] = [
  {
    id: 1,
    number: 'EKE-2027-001',
    name: 'Esther Johnson',
    email: 'esther@example.com',
    date: 'Dec 10, 2026',
    career: 'Entrepreneurship and Business Development',
    skills: 'Graphic Design, AI Automation and Video Editing',
    status: 'Submitted',
  },
  {
    id: 2,
    number: 'EKE-2027-002',
    name: 'David Williams',
    email: 'david@example.com',
    date: 'Dec 11, 2026',
    career: 'Career Readiness and Professional Development',
    skills: 'Web Development',
    status: 'Under Review',
  },
  {
    id: 3,
    number: 'EKE-2027-003',
    name: 'Grace Emmanuel',
    email: 'grace@example.com',
    date: 'Dec 12, 2026',
    career: 'Financial Literacy and Personal Money Management',
    skills: 'Baking and Pastry',
    status: 'Shortlisted',
  },
  {
    id: 4,
    number: 'EKE-2027-004',
    name: 'Michael James',
    email: 'michael@example.com',
    date: 'Dec 13, 2026',
    career: 'Communication, Leadership and Workplace Skills',
    skills: 'Fashion Design and Tailoring',
    status: 'Accepted',
  },
  {
    id: 5,
    number: 'EKE-2027-005',
    name: 'Sarah Peter',
    email: 'sarah@example.com',
    date: 'Dec 14, 2026',
    career: 'Entrepreneurship and Business Development',
    skills: 'Web Development',
    status: 'Submitted',
  },
]

const learners = [
  { id: 1, name: 'Esther Johnson', email: 'esther@example.com', course: 'Graphic Design', status: 'Active' },
  { id: 2, name: 'David Williams', email: 'david@example.com', course: 'Web Development', status: 'Active' },
  { id: 3, name: 'Grace Emmanuel', email: 'grace@example.com', course: 'Baking and Pastry', status: 'Active' },
  { id: 4, name: 'Michael James', email: 'michael@example.com', course: 'Fashion Design', status: 'Pending' },
  { id: 5, name: 'Sarah Peter', email: 'sarah@example.com', course: 'Web Development', status: 'Active' },
]

const instructors = [
  { id: 1, name: 'John Doe', email: 'john@example.com', courses: 2, learners: 20, status: 'Active' },
  { id: 2, name: 'Mary James', email: 'mary@example.com', courses: 1, learners: 12, status: 'Active' },
  { id: 3, name: 'Peter Emmanuel', email: 'peter@example.com', courses: 1, learners: 15, status: 'Pending' },
]

const careerCourses = [
  'Entrepreneurship and Business Development',
  'Career Readiness and Professional Development',
  'Financial Literacy and Personal Money Management',
  'Communication, Leadership and Workplace Skills',
]

const skillsCourses = [
  'Graphic Design, AI Automation and Video Editing',
  'Baking and Pastry',
  'Web Development',
  'Fashion Design and Tailoring',
]

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Applications', icon: FileText },
  { label: 'Learners', icon: Users },
  { label: 'Instructors', icon: UserRoundCheck },
  { label: 'Courses', icon: BookOpen },
  { label: 'Attendance', icon: ClipboardCheck },
  { label: 'Reports', icon: BarChart3 },
]

const statusStyles: Record<ApplicationStatus, string> = {
  Submitted: 'bg-blue-50 text-blue-700',
  'Under Review': 'bg-amber-50 text-amber-700',
  Shortlisted: 'bg-purple-50 text-purple-700',
  Accepted: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [applications, setApplications] = useState(initialApplications)
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null)
  const [applicationFilter, setApplicationFilter] = useState('All')
  const [courseCategory, setCourseCategory] = useState('All')
  const [showAddInstructor, setShowAddInstructor] = useState(false)
  const [newInstructorName, setNewInstructorName] = useState('')
  const [newInstructorEmail, setNewInstructorEmail] = useState('')
  const [notice, setNotice] = useState('')

  const [instructorList, setInstructorList] = useState(instructors)

  const currentDate = new Intl.DateTimeFormat('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch =
        application.name.toLowerCase().includes(search.toLowerCase()) ||
        application.number.toLowerCase().includes(search.toLowerCase()) ||
        application.email.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        applicationFilter === 'All' ||
        application.status === applicationFilter

      return matchesSearch && matchesFilter
    })
  }, [applications, search, applicationFilter])

  const filteredLearners = learners.filter(
    (learner) =>
      learner.name.toLowerCase().includes(search.toLowerCase()) ||
      learner.email.toLowerCase().includes(search.toLowerCase())
  )

  const filteredInstructors = instructorList.filter(
    (instructor) =>
      instructor.name.toLowerCase().includes(search.toLowerCase()) ||
      instructor.email.toLowerCase().includes(search.toLowerCase())
  )

  const courses = [
    {
      name: 'Bible Class',
      category: 'Compulsory',
      location: 'Church',
      availability: 'Core programme',
    },
    ...careerCourses.map((name) => ({
      name,
      category: 'Career Development',
      location: 'Diamond Hill, Calabar',
      availability: 'Elective',
    })),
    ...skillsCourses.map((name) => ({
      name,
      category: 'Skills Training',
      location: 'Diamond Hill, Calabar',
      availability: 'Proposed catalogue',
    })),
  ]

  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      courseCategory === 'All' || course.category === courseCategory

    const matchesSearch = course.name
      .toLowerCase()
      .includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  const changeTab = (tab: string) => {
    setActiveTab(tab)
    setSearch('')
    setNotice('')
    setMobileMenuOpen(false)
    setSelectedApplication(null)
  }

  const updateApplicationStatus = (
    id: number,
    status: ApplicationStatus
  ) => {
    setApplications((previous) =>
      previous.map((application) =>
        application.id === id
          ? { ...application, status }
          : application
      )
    )

    setSelectedApplication((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    )

    setNotice(`Application status updated to ${status} in this demo.`)
  }

  const addInstructor = () => {
    if (!newInstructorName.trim() || !newInstructorEmail.trim()) {
      setNotice('Please enter the instructor name and email.')
      return
    }

    setInstructorList((previous) => [
      ...previous,
      {
        id: Date.now(),
        name: newInstructorName.trim(),
        email: newInstructorEmail.trim(),
        courses: 0,
        learners: 0,
        status: 'Pending',
      },
    ])

    setNewInstructorName('')
    setNewInstructorEmail('')
    setShowAddInstructor(false)
    setNotice('Demo instructor added to the local preview.')
  }

  const activeNav = navigation.find((item) => item.label === activeTab)

  const applicationCounts = {
    Submitted: applications.filter((a) => a.status === 'Submitted').length,
    'Under Review': applications.filter((a) => a.status === 'Under Review').length,
    Shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    Accepted: applications.filter((a) => a.status === 'Accepted').length,
    Rejected: applications.filter((a) => a.status === 'Rejected').length,
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#1B365D] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1B365D]">
                <GraduationCap size={25} />
              </div>
              <div>
                <h1 className="font-bold tracking-wide">EKE FOUNDATION</h1>
                <p className="text-xs text-blue-200">Administration Portal</p>
              </div>
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden"
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>

          <div className="px-5 py-7">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-blue-200">
              Administration
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const selected = activeTab === item.label

                return (
                  <button
                    key={item.label}
                    onClick={() => changeTab(item.label)}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? 'bg-[#008080] text-white shadow-lg'
                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="rounded-2xl bg-white/10 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#65D6C9]" />
                <p className="text-sm font-semibold">Administrator Access</p>
              </div>
              <p className="mt-2 text-xs leading-5 text-blue-100">
                Academy-wide management workspace.
              </p>
            </div>

            <button
              onClick={() => changeTab('Settings')}
              className="mt-5 flex w-full items-center gap-3 px-3 py-2 text-sm text-blue-100 hover:text-white"
            >
              <Settings size={18} />
              Settings
            </button>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          />
        )}

        {/* MAIN AREA */}
        <div className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-xs text-slate-500">
                  EKE Foundation / Administration
                </p>
                <h2 className="font-semibold text-[#1B365D]">
                  {activeTab}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <button
                className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell size={20} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>

              <div className="hidden items-center gap-3 border-l border-slate-200 pl-5 sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-800">
                  AD
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1B365D]">
                    Academy Admin
                  </p>
                  <p className="text-xs text-slate-500">Administrator</p>
                </div>
                <ChevronDown size={16} className="text-slate-400" />
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">

            {/* WELCOME */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-[#008080]">
                  {currentDate}
                </p>
                <h1 className="mt-2 text-2xl font-extrabold text-[#1B365D] sm:text-3xl">
                  Academy Overview
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Manage EKE Academy operations from one workspace.
                </p>
              </div>

              <button
                onClick={() => changeTab('Applications')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white hover:bg-[#006b6b]"
              >
                <FileText size={18} />
                Review Applications
              </button>
            </section>

            {notice && (
              <div className="flex items-start gap-2 rounded-xl border border-teal-100 bg-teal-50 p-4 text-sm text-teal-800">
                <CheckCircle2 size={18} className="shrink-0" />
                {notice}
                <button
                  onClick={() => setNotice('')}
                  className="ml-auto text-teal-700"
                  aria-label="Dismiss notification"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {/* OVERVIEW */}
            {activeTab === 'Overview' && (
              <>
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: 'Total Applications',
                      value: applications.length,
                      note: 'Applications in this demo',
                      icon: FileText,
                    },
                    {
                      label: 'Enrolled Learners',
                      value: learners.length,
                      note: 'Sample learner records',
                      icon: Users,
                    },
                    {
                      label: 'Instructors',
                      value: instructorList.length,
                      note: 'Sample instructor records',
                      icon: UserRoundCheck,
                    },
                    {
                      label: 'Available Courses',
                      value: courses.length,
                      note: 'Including proposed skills catalogue',
                      icon: BookOpen,
                    },
                  ].map((stat) => {
                    const Icon = stat.icon

                    return (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
                          <Icon size={21} />
                        </div>
                        <p className="mt-5 text-sm text-slate-500">
                          {stat.label}
                        </p>
                        <h3 className="mt-1 text-3xl font-extrabold text-[#1B365D]">
                          {stat.value}
                        </h3>
                        <p className="mt-2 text-xs text-slate-400">
                          {stat.note}
                        </p>
                      </div>
                    )
                  })}
                </section>

                <section className="grid gap-6 xl:grid-cols-3">
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-bold text-[#1B365D]">
                          Application Pipeline
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          Track the current application review stages.
                        </p>
                      </div>
                      <FileText className="text-[#008080]" size={22} />
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                      {Object.entries(applicationCounts).map(([status, count]) => (
                        <div
                          key={status}
                          className="rounded-xl bg-[#F4F6F9] p-3"
                        >
                          <p className="text-xs leading-5 text-slate-500">
                            {status}
                          </p>
                          <p className="mt-2 text-2xl font-extrabold text-[#1B365D]">
                            {count}
                          </p>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => changeTab('Applications')}
                      className="mt-5 text-sm font-semibold text-[#008080] hover:underline"
                    >
                      Manage applications →
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <h2 className="font-bold text-[#1B365D]">
                      Quick Actions
                    </h2>
                    <div className="mt-5 space-y-3">
                      {[
                        { label: 'Review applications', tab: 'Applications', icon: FileText },
                        { label: 'Manage learners', tab: 'Learners', icon: Users },
                        { label: 'Manage instructors', tab: 'Instructors', icon: UserRoundCheck },
                        { label: 'View courses', tab: 'Courses', icon: BookOpen },
                      ].map((action) => {
                        const Icon = action.icon
                        return (
                          <button
                            key={action.tab}
                            onClick={() => changeTab(action.tab)}
                            className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left text-sm font-medium text-[#1B365D] transition hover:border-teal-200 hover:bg-teal-50"
                          >
                            <Icon size={18} className="text-[#008080]" />
                            {action.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-[#1B365D]">
                        Recent Applications
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Latest sample application records.
                      </p>
                    </div>
                    <button
                      onClick={() => changeTab('Applications')}
                      className="text-sm font-semibold text-[#008080] hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                          <th className="pb-3">Applicant</th>
                          <th className="pb-3">Application No.</th>
                          <th className="pb-3">Date</th>
                          <th className="pb-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.slice(0, 4).map((application) => (
                          <tr
                            key={application.id}
                            className="border-b border-slate-50 last:border-0"
                          >
                            <td className="py-4 font-semibold text-[#1B365D]">
                              {application.name}
                            </td>
                            <td className="py-4 text-slate-500">
                              {application.number}
                            </td>
                            <td className="py-4 text-slate-500">
                              {application.date}
                            </td>
                            <td className="py-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status]}`}>
                                {application.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="rounded-2xl bg-[#1B365D] p-6 text-white">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-bold">Academy administration</h2>
                      <p className="mt-1 text-sm leading-6 text-blue-100">
                        Manage applications, learner records, instructors and
                        the Academy's course catalogue.
                      </p>
                    </div>
                    <ShieldCheck size={36} className="text-[#65D6C9]" />
                  </div>
                </section>
              </>
            )}

            {/* APPLICATIONS */}
            {activeTab === 'Applications' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-bold text-[#1B365D]">
                      Application Management
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Review and manage EKE Academy applications.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={applicationFilter}
                      onChange={(e) => setApplicationFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#008080]"
                    >
                      <option value="All">All statuses</option>
                      {Object.keys(applicationCounts).map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative mt-5">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name, email or application number..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
                  />
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                        <th className="pb-3">Applicant</th>
                        <th className="pb-3">Application No.</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredApplications.map((application) => (
                        <tr
                          key={application.id}
                          className="border-b border-slate-50 last:border-0"
                        >
                          <td className="py-4">
                            <p className="font-semibold text-[#1B365D]">
                              {application.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {application.email}
                            </p>
                          </td>
                          <td className="py-4 text-slate-500">
                            {application.number}
                          </td>
                          <td className="py-4 text-slate-500">
                            {application.date}
                          </td>
                          <td className="py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status]}`}>
                              {application.status}
                            </span>
                          </td>
                          <td className="py-4">
                            <button
                              onClick={() => setSelectedApplication(application)}
                              className="flex items-center gap-1 font-semibold text-[#008080] hover:underline"
                            >
                              <Eye size={16} /> Review
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredApplications.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-slate-400">
                            No applications found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {selectedApplication && (
                  <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/50 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#008080]">
                          Application review
                        </p>
                        <h3 className="mt-2 text-lg font-bold text-[#1B365D]">
                          {selectedApplication.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {selectedApplication.number} · {selectedApplication.email}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedApplication(null)}
                        aria-label="Close application review"
                        className="rounded-lg p-2 hover:bg-white"
                      >
                        <X size={19} />
                      </button>
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl bg-white p-4">
                        <p className="text-xs text-slate-400">Bible Class</p>
                        <p className="mt-1 font-semibold text-[#1B365D]">
                          Compulsory
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-4">
                        <p className="text-xs text-slate-400">Career Development</p>
                        <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                          {selectedApplication.career}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-4 md:col-span-2">
                        <p className="text-xs text-slate-400">Skills Training</p>
                        <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                          {selectedApplication.skills}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <label className="mb-2 block text-sm font-semibold text-[#1B365D]">
                        Update application status
                      </label>
                      <select
                        value={selectedApplication.status}
                        onChange={(e) =>
                          updateApplicationStatus(
                            selectedApplication.id,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080] sm:max-w-xs"
                      >
                        {Object.keys(applicationCounts).map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* LEARNERS */}
            {activeTab === 'Learners' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div>
                  <h2 className="font-bold text-[#1B365D]">Learner Directory</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Academy-wide learner records.
                  </p>
                </div>

                <div className="relative mt-5">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search learners..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
                  />
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                        <th className="pb-3">Learner</th>
                        <th className="pb-3">Email</th>
                        <th className="pb-3">Course</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLearners.map((learner) => (
                        <tr key={learner.id} className="border-b border-slate-50 last:border-0">
                          <td className="py-4 font-semibold text-[#1B365D]">{learner.name}</td>
                          <td className="py-4 text-slate-500">{learner.email}</td>
                          <td className="py-4 text-slate-500">{learner.course}</td>
                          <td className="py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${learner.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                              {learner.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* INSTRUCTORS */}
            {activeTab === 'Instructors' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-bold text-[#1B365D]">
                      Instructor Management
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage instructor records and course assignments.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowAddInstructor(!showAddInstructor)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-4 py-3 text-sm font-semibold text-white hover:bg-[#006b6b]"
                  >
                    <Plus size={18} /> Add Instructor
                  </button>
                </div>

                {showAddInstructor && (
                  <div className="mt-5 grid gap-3 rounded-xl bg-[#F4F6F9] p-5 md:grid-cols-2">
                    <input
                      value={newInstructorName}
                      onChange={(e) => setNewInstructorName(e.target.value)}
                      placeholder="Instructor full name"
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                    />
                    <input
                      type="email"
                      value={newInstructorEmail}
                      onChange={(e) => setNewInstructorEmail(e.target.value)}
                      placeholder="Instructor email"
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                    />
                    <button
                      onClick={addInstructor}
                      className="rounded-xl bg-[#1B365D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#008080] md:col-span-2"
                    >
                      Add to demo directory
                    </button>
                  </div>
                )}

                <div className="relative mt-5">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search instructors..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
                  />
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                        <th className="pb-3">Instructor</th>
                        <th className="pb-3">Assigned Courses</th>
                        <th className="pb-3">Learners</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInstructors.map((instructor) => (
                        <tr key={instructor.id} className="border-b border-slate-50 last:border-0">
                          <td className="py-4">
                            <p className="font-semibold text-[#1B365D]">{instructor.name}</p>
                            <p className="mt-1 text-xs text-slate-400">{instructor.email}</p>
                          </td>
                          <td className="py-4">{instructor.courses}</td>
                          <td className="py-4">{instructor.learners}</td>
                          <td className="py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${instructor.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                              {instructor.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* COURSES */}
            {activeTab === 'Courses' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div>
                  <h2 className="font-bold text-[#1B365D]">Course Catalogue</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review the three-course structure and available course options.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {['All', 'Compulsory', 'Career Development', 'Skills Training'].map((category) => (
                    <button
                      key={category}
                      onClick={() => setCourseCategory(category)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        courseCategory === category
                          ? 'bg-[#008080] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-teal-50'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="relative mt-5">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search courses..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
                  />
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {filteredCourses.map((course) => (
                    <article key={course.name} className="rounded-xl border border-slate-100 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                          {course.category}
                        </span>
                        {course.availability === 'Proposed catalogue' && (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            Subject to approval
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 font-bold leading-6 text-[#1B365D]">
                        {course.name}
                      </h3>
                      <p className="mt-3 text-xs text-slate-500">
                        Delivery: {course.location}
                      </p>
                    </article>
                  ))}
                </div>

                <p className="mt-6 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                  The Skills Training catalogue is a proposed/testing catalogue
                  subject to EKE review and approval. Its listing does not
                  confirm final approval or delivery.
                </p>
              </section>
            )}

            {/* ATTENDANCE */}
            {activeTab === 'Attendance' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h2 className="font-bold text-[#1B365D]">
                  Academy Attendance Overview
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Review attendance summaries across the academy.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    { label: 'Present', value: '88%', color: 'text-emerald-700 bg-emerald-50' },
                    { label: 'Absent', value: '8%', color: 'text-red-700 bg-red-50' },
                    { label: 'Late', value: '4%', color: 'text-amber-700 bg-amber-50' },
                  ].map((item) => (
                    <div key={item.label} className={`rounded-xl p-5 ${item.color}`}>
                      <p className="text-sm">{item.label}</p>
                      <p className="mt-2 text-3xl font-extrabold">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-xl bg-[#F4F6F9] p-5">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={19} className="text-amber-600" />
                    <p className="font-semibold text-[#1B365D]">
                      Attendance monitoring
                    </p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Instructors record attendance only for their assigned
                    courses. Administrators can review academy-wide attendance
                    summaries and records.
                  </p>
                </div>
              </section>
            )}

            {/* REPORTS */}
            {activeTab === 'Reports' && (
              <section className="space-y-5">
                <div>
                  <h2 className="font-bold text-[#1B365D]">Academy Reports</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Monitor programme activity and administrative performance.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    { title: 'Application Report', description: 'Application submissions and review statuses.', icon: FileText },
                    { title: 'Learner Report', description: 'Learner enrolment and course participation.', icon: Users },
                    { title: 'Instructor Report', description: 'Instructor assignments and course coverage.', icon: UserRoundCheck },
                    { title: 'Attendance Report', description: 'Attendance summaries across assigned courses.', icon: ClipboardCheck },
                  ].map((report) => {
                    const Icon = report.icon
                    return (
                      <div key={report.title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
                          <Icon size={21} />
                        </div>
                        <h3 className="mt-4 font-bold text-[#1B365D]">{report.title}</h3>
                        <p className="mt-2 text-sm text-slate-500">{report.description}</p>
                        <button
                          onClick={() => setNotice(`${report.title} will be available when reporting is connected to the backend.`)}
                          className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#008080] hover:underline"
                        >
                          <Download size={16} /> Prepare report
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* SETTINGS */}
            {activeTab === 'Settings' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <Settings size={25} className="text-[#008080]" />
                  <div>
                    <h2 className="font-bold text-[#1B365D]">Platform Settings</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Administrative configuration and preferences.
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {[
                    ['Academy Profile', 'Manage academy information and contact details.'],
                    ['User Roles and Permissions', 'Manage administrator, instructor, learner and mentor access.'],
                    ['Course Configuration', 'Review programme courses and delivery arrangements.'],
                    ['Security and Access', 'Configure authentication and platform security.'],
                    ['Notifications', 'Manage platform notification preferences.'],
                  ].map(([title, description]) => (
                    <div key={title} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="font-semibold text-[#1B365D]">{title}</h3>
                        <p className="mt-1 text-sm text-slate-500">{description}</p>
                      </div>
                      <button
                        onClick={() => setNotice(`${title} settings will be configured during backend development.`)}
                        className="shrink-0 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-[#008080] hover:bg-teal-50"
                      >
                        Configure
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
              © 2026 EKE Foundation. Administration Portal.
              <br />
              Frontend demonstration — sample information only.
            </footer>
          </main>
        </div>
      </div>
    </div>
  )
}
