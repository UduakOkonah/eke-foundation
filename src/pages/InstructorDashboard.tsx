
import { useMemo, useState } from 'react'
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardCheck,
  FileText,
  CalendarDays,
  MessageSquare,
  Settings,
  Bell,
  GraduationCap,
  Clock,
  TrendingUp,
  CheckCircle2,
  Menu,
  X,
  Search,
  ChevronDown,
  Download,
} from 'lucide-react'

type AttendanceStatus = 'Present' | 'Absent' | 'Late'

type Learner = {
  id: number
  name: string
  email: string
  courseId: number
  attendance: string
  progress: number
}

const assignedCourses = [
  {
    id: 1,
    title: 'Graphic Design, AI Automation and Video Editing',
    category: 'Skills Training',
    learners: 12,
    progress: 72,
    nextClass: 'Today, 10:00 AM',
  },
  {
    id: 2,
    title: 'Career Readiness and Professional Development',
    category: 'Career Development',
    learners: 8,
    progress: 54,
    nextClass: 'Tomorrow, 1:00 PM',
  },
]

const learners: Learner[] = [
  {
    id: 1,
    name: 'Esther Johnson',
    email: 'esther@example.com',
    courseId: 1,
    attendance: '96%',
    progress: 85,
  },
  {
    id: 2,
    name: 'David Williams',
    email: 'david@example.com',
    courseId: 1,
    attendance: '92%',
    progress: 74,
  },
  {
    id: 3,
    name: 'Grace Emmanuel',
    email: 'grace@example.com',
    courseId: 1,
    attendance: '88%',
    progress: 68,
  },
  {
    id: 4,
    name: 'Michael James',
    email: 'michael@example.com',
    courseId: 2,
    attendance: '76%',
    progress: 59,
  },
  {
    id: 5,
    name: 'Sarah Peter',
    email: 'sarah@example.com',
    courseId: 2,
    attendance: '90%',
    progress: 82,
  },
  {
    id: 6,
    name: 'Daniel Okon',
    email: 'daniel@example.com',
    courseId: 2,
    attendance: '95%',
    progress: 91,
  },
]

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Courses', icon: BookOpen },
  { label: 'My Learners', icon: Users },
  { label: 'Attendance', icon: ClipboardCheck },
  { label: 'Assessments', icon: FileText },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'Messages', icon: MessageSquare },
]

export default function InstructorDashboard() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [selectedCourse, setSelectedCourse] = useState('1')
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [attendanceRecords, setAttendanceRecords] = useState<
    Record<string, AttendanceStatus>
  >({})
  const [savedMessage, setSavedMessage] = useState('')

  const currentCourse = assignedCourses.find(
    (course) => course.id === Number(selectedCourse)
  )!

  const courseLearners = useMemo(
    () =>
      learners.filter(
        (learner) => learner.courseId === Number(selectedCourse)
      ),
    [selectedCourse]
  )

  const filteredLearners = courseLearners.filter((learner) =>
    learner.name.toLowerCase().includes(search.toLowerCase())
  )

  const getAttendanceKey = (learnerId: number) =>
    `${selectedCourse}-${attendanceDate}-${learnerId}`

  const getStatus = (learnerId: number): AttendanceStatus =>
    attendanceRecords[getAttendanceKey(learnerId)] || 'Present'

  const updateAttendance = (
    learnerId: number,
    status: AttendanceStatus
  ) => {
    setAttendanceRecords((previous) => ({
      ...previous,
      [getAttendanceKey(learnerId)]: status,
    }))
    setSavedMessage('')
  }

  const saveAttendance = () => {
    setSavedMessage(
      `Attendance for ${currentCourse.title} on ${attendanceDate} has been recorded in this demo.`
    )
  }

  const presentCount = courseLearners.filter(
    (learner) => getStatus(learner.id) === 'Present'
  ).length

  const absentCount = courseLearners.filter(
    (learner) => getStatus(learner.id) === 'Absent'
  ).length

  const lateCount = courseLearners.filter(
    (learner) => getStatus(learner.id) === 'Late'
  ).length

  const activeNav = navItems.find((item) => item.label === activeTab)

  const changeTab = (tab: string) => {
    setActiveTab(tab)
    setMobileMenuOpen(false)
    setSearch('')
    setSavedMessage('')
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
                <h1 className="font-bold tracking-wide">
                  EKE FOUNDATION
                </h1>
                <p className="text-xs text-blue-200">
                  Instructor Portal
                </p>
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
              Teaching Workspace
            </p>

            <nav className="space-y-1">
              {navItems.map((item) => {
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
              <p className="text-sm font-semibold">
                Need assistance?
              </p>
              <p className="mt-1 text-xs leading-5 text-blue-100">
                Contact the EKE Academy administration team for support.
              </p>
              <button
                onClick={() => changeTab('Messages')}
                className="mt-3 text-sm font-semibold text-[#65D6C9] hover:underline"
              >
                Get support
              </button>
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

        {/* MAIN CONTENT */}
        <div className="min-w-0 flex-1">

          {/* TOP BAR */}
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
                  EKE Academy / Instructor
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
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-800">
                  JD
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1B365D]">
                    John Doe
                  </p>
                  <p className="text-xs text-slate-500">
                    Instructor
                  </p>
                </div>
                <ChevronDown size={16} className="text-slate-400" />
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">

            {/* PAGE INTRODUCTION */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-[#008080]">
                  Instructor Workspace
                </p>
                <h1 className="mt-2 text-2xl font-extrabold text-[#1B365D] sm:text-3xl">
                  Welcome back, John!
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Manage your assigned courses and support your learners.
                </p>
              </div>

              <div className="rounded-xl border border-teal-100 bg-teal-50 px-4 py-3">
                <p className="text-xs font-semibold text-teal-800">
                  YOUR ASSIGNED COURSES
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#1B365D]">
                  {assignedCourses.length}
                </p>
              </div>
            </section>

            {/* OVERVIEW */}
            {activeTab === 'Overview' && (
              <>
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: 'Assigned Courses',
                      value: assignedCourses.length,
                      note: 'Your teaching assignments',
                      icon: BookOpen,
                    },
                    {
                      label: 'My Learners',
                      value: learners.length,
                      note: 'Across your assigned courses',
                      icon: Users,
                    },
                    {
                      label: 'Average Progress',
                      value:
                        Math.round(
                          learners.reduce(
                            (sum, learner) => sum + learner.progress,
                            0
                          ) / learners.length
                        ) + '%',
                      note: 'Across assigned learners',
                      icon: TrendingUp,
                    },
                    {
                      label: 'Pending Assessments',
                      value: 4,
                      note: 'Demo assessment records',
                      icon: FileText,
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

                <section>
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-[#1B365D]">
                      My Assigned Courses
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Only courses assigned to your instructor account.
                    </p>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    {assignedCourses.map((course) => (
                      <article
                        key={course.id}
                        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                      >
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                          {course.category}
                        </span>

                        <h3 className="mt-4 font-bold leading-6 text-[#1B365D]">
                          {course.title}
                        </h3>

                        <div className="mt-5 flex justify-between text-sm">
                          <span className="text-slate-500">
                            Learning progress
                          </span>
                          <span className="font-bold text-[#1B365D]">
                            {course.progress}%
                          </span>
                        </div>

                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#008080]"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>

                        <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <Users size={15} />
                            {course.learners} learners
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock size={15} />
                            {course.nextClass}
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedCourse(String(course.id))
                            changeTab('My Learners')
                          }}
                          className="mt-5 w-full rounded-xl bg-[#1B365D] py-3 text-sm font-semibold text-white hover:bg-[#008080]"
                        >
                          Manage this course
                        </button>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl bg-[#1B365D] p-6 text-white">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-bold">
                        Take attendance for your class
                      </h2>
                      <p className="mt-1 text-sm text-blue-100">
                        Open your course register and record learner attendance.
                      </p>
                    </div>

                    <button
                      onClick={() => changeTab('Attendance')}
                      className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1B365D] hover:bg-teal-50"
                    >
                      Open Attendance
                    </button>
                  </div>
                </section>
              </>
            )}

            {/* MY COURSES */}
            {activeTab === 'My Courses' && (
              <section className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#1B365D]">
                    Your Teaching Assignments
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    These are the courses assigned to you by the Academy Admin.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {assignedCourses.map((course) => (
                    <article
                      key={course.id}
                      className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                    >
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        {course.category}
                      </span>
                      <h3 className="mt-4 text-lg font-bold text-[#1B365D]">
                        {course.title}
                      </h3>
                      <p className="mt-3 text-sm text-slate-500">
                        {course.learners} assigned learners
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        Next class: {course.nextClass}
                      </p>
                      <button
                        onClick={() => {
                          setSelectedCourse(String(course.id))
                          changeTab('My Learners')
                        }}
                        className="mt-5 w-full rounded-xl bg-[#008080] py-3 text-sm font-semibold text-white hover:bg-[#006b6b]"
                      >
                        View course learners
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* MY LEARNERS */}
            {activeTab === 'My Learners' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-bold text-[#1B365D]">
                      My Learners
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Only learners enrolled in your assigned courses.
                    </p>
                  </div>

                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                  >
                    {assignedCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative mt-5">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your learners..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
                  />
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                        <th className="pb-3">Learner</th>
                        <th className="pb-3">Email</th>
                        <th className="pb-3">Attendance</th>
                        <th className="pb-3">Progress</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLearners.map((learner) => (
                        <tr
                          key={learner.id}
                          className="border-b border-slate-50 last:border-0"
                        >
                          <td className="py-4 font-semibold text-[#1B365D]">
                            {learner.name}
                          </td>
                          <td className="py-4 text-slate-500">
                            {learner.email}
                          </td>
                          <td className="py-4 font-medium">
                            {learner.attendance}
                          </td>
                          <td className="py-4 font-medium text-[#008080]">
                            {learner.progress}%
                          </td>
                        </tr>
                      ))}
                      {filteredLearners.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-8 text-center text-slate-400"
                          >
                            No learners found in this course.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ATTENDANCE */}
            {activeTab === 'Attendance' && (
              <section className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#1B365D]">
                    Attendance Register
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Record attendance for learners in your assigned course.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#1B365D]">
                        Select assigned course
                      </label>
                      <select
                        value={selectedCourse}
                        onChange={(e) => {
                          setSelectedCourse(e.target.value)
                          setSavedMessage('')
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                      >
                        {assignedCourses.map((course) => (
                          <option key={course.id} value={course.id}>
                            {course.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#1B365D]">
                        Class date
                      </label>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => {
                          setAttendanceDate(e.target.value)
                          setSavedMessage('')
                        }}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#008080]"
                      />
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-emerald-50 p-4">
                      <p className="text-xs text-emerald-700">Present</p>
                      <p className="mt-1 text-2xl font-extrabold text-emerald-800">
                        {presentCount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-red-50 p-4">
                      <p className="text-xs text-red-700">Absent</p>
                      <p className="mt-1 text-2xl font-extrabold text-red-800">
                        {absentCount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-4">
                      <p className="text-xs text-amber-700">Late</p>
                      <p className="mt-1 text-2xl font-extrabold text-amber-800">
                        {lateCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <div className="mb-4">
                      <h3 className="font-bold text-[#1B365D]">
                        Learner Attendance
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Select the correct attendance status for each learner.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {courseLearners.map((learner) => (
                        <div
                          key={learner.id}
                          className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="font-semibold text-[#1B365D]">
                              {learner.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {learner.email}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {(
                              ['Present', 'Absent', 'Late'] as AttendanceStatus[]
                            ).map((status) => {
                              const selected = getStatus(learner.id) === status

                              const styles = {
                                Present: selected
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50',
                                Absent: selected
                                  ? 'bg-red-600 text-white'
                                  : 'border border-red-200 text-red-700 hover:bg-red-50',
                                Late: selected
                                  ? 'bg-amber-500 text-white'
                                  : 'border border-amber-200 text-amber-700 hover:bg-amber-50',
                              }

                              return (
                                <button
                                  key={status}
                                  onClick={() =>
                                    updateAttendance(learner.id, status)
                                  }
                                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${styles[status]}`}
                                >
                                  {status}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {courseLearners.length === 0 && (
                      <p className="py-8 text-center text-sm text-slate-400">
                        No learners are assigned to this course.
                      </p>
                    )}
                  </div>

                  {savedMessage && (
                    <div className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                      <CheckCircle2 size={19} className="shrink-0" />
                      {savedMessage}
                    </div>
                  )}

                  <div className="mt-6 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                    <p className="text-xs text-slate-500">
                      {courseLearners.length} learners in this course.
                    </p>
                    <button
                      onClick={saveAttendance}
                      className="rounded-xl bg-[#008080] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#006b6b]"
                    >
                      Save Attendance
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* ASSESSMENTS */}
            {activeTab === 'Assessments' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h2 className="font-bold text-[#1B365D]">
                  Course Assessments
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Manage assessments for your assigned courses only.
                </p>

                <div className="mt-6 space-y-4">
                  {assignedCourses.map((course) => (
                    <div
                      key={course.id}
                      className="rounded-xl border border-slate-100 p-5"
                    >
                      <p className="text-xs font-semibold text-[#008080]">
                        {course.category}
                      </p>
                      <h3 className="mt-2 font-bold text-[#1B365D]">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Assessment management for this course will be available
                        in the connected platform.
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SCHEDULE */}
            {activeTab === 'Schedule' && (
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h2 className="font-bold text-[#1B365D]">
                  My Teaching Schedule
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Your assigned teaching activities.
                </p>

                <div className="mt-6 space-y-4">
                  {assignedCourses.map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-bold text-[#1B365D]">
                          {course.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {course.category}
                        </p>
                      </div>
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#008080]">
                        <Clock size={17} />
                        {course.nextClass}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* MESSAGES AND SETTINGS */}
            {(activeTab === 'Messages' || activeTab === 'Settings') && (
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                {activeNav && (
                  <div className="flex items-center gap-3">
                    <activeNav.icon size={26} className="text-[#008080]" />
                    <h2 className="text-xl font-bold text-[#1B365D]">
                      {activeTab}
                    </h2>
                  </div>
                )}

                <div className="mt-6 rounded-xl bg-[#F4F6F9] p-6">
                  <p className="font-semibold text-[#1B365D]">
                    {activeTab} workspace
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    This feature will be completed as part of the EKE Academy
                    platform development.
                  </p>
                </div>
              </section>
            )}

            <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
              © 2026 EKE Foundation. Instructor Portal.
              <br />
              Frontend demonstration — sample information only.
            </footer>
          </main>
        </div>
      </div>
    </div>
  )
}
