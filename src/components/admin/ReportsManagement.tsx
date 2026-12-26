
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Download,
  FileText,
  GraduationCap,
  RefreshCw,
  Users,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Application = {
  id: string
  status: string | null
  submitted_at: string | null
  created_at: string | null
}

type Course = {
  id: string
  title: string
}

type Enrollment = {
  course_id: string
  learner_id: string
  enrolled_at: string | null
}

type Attendance = {
  status: string
  session_id: string
  marked_at: string | null
}

type ClassSession = {
  id: string
  course_id: string
  starts_at: string
}

type ReportData = {
  applications: Application[]
  courses: Course[]
  enrollments: Enrollment[]
  attendance: Attendance[]
  sessions: ClassSession[]
  learners: number
  instructors: number
}

type ReportPeriod = 'all' | '7' | '30' | '90'

const initialData: ReportData = {
  applications: [],
  courses: [],
  enrollments: [],
  attendance: [],
  sessions: [],
  learners: 0,
  instructors: 0,
}

const attendanceOptions = [
  {
    label: 'Present',
    value: 'present',
    style: 'bg-green-500',
  },
  {
    label: 'Absent',
    value: 'absent',
    style: 'bg-red-500',
  },
  {
    label: 'Late',
    value: 'late',
    style: 'bg-amber-500',
  },
  {
    label: 'Excused',
    value: 'excused',
    style: 'bg-blue-500',
  },
]

function getErrorMessage(error: unknown) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error
  ) {
    return String(error.message)
  }

  return 'Unable to load reports. Please try again.'
}

function escapeCsv(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`
}

export default function ReportsManagement() {
  const [data, setData] = useState<ReportData>(initialData)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState<ReportPeriod>('all')
  const [selectedCourse, setSelectedCourse] = useState('all')

  const loadReports = useCallback(async () => {
    setError('')

    try {
      const [
        applicationsResult,
        coursesResult,
        enrollmentsResult,
        attendanceResult,
        sessionsResult,
        learnersResult,
        instructorsResult,
      ] = await Promise.all([
        supabase
          .from('applications')
          .select('id, status, submitted_at, created_at'),

        supabase
          .from('courses')
          .select('id, title')
          .order('title'),

        supabase
          .from('course_enrollments')
          .select('course_id, learner_id, enrolled_at'),

        supabase
          .from('attendance')
          .select('status, session_id, marked_at'),

        supabase
          .from('class_sessions')
          .select('id, course_id, starts_at'),

        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'learner'),

        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'instructor'),
      ])

      const results = [
        applicationsResult,
        coursesResult,
        enrollmentsResult,
        attendanceResult,
        sessionsResult,
        learnersResult,
        instructorsResult,
      ]

      const failedResult = results.find((result) => result.error)

      if (failedResult?.error) {
        throw failedResult.error
      }

      setData({
        applications:
          (applicationsResult.data ?? []) as Application[],
        courses: (coursesResult.data ?? []) as Course[],
        enrollments:
          (enrollmentsResult.data ?? []) as Enrollment[],
        attendance:
          (attendanceResult.data ?? []) as Attendance[],
        sessions: (sessionsResult.data ?? []) as ClassSession[],
        learners: learnersResult.count ?? 0,
        instructors: instructorsResult.count ?? 0,
      })
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function initialize() {
      await loadReports()

      if (!cancelled) {
        setLoading(false)
      }
    }

    void initialize()

    return () => {
      cancelled = true
    }
  }, [loadReports])

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadReports()
    setRefreshing(false)
  }

  const isWithinPeriod = useCallback(
    (date: string | null) => {
      if (period === 'all') return true
      if (!date) return false

      const dateValue = new Date(date).getTime()

      if (Number.isNaN(dateValue)) return false

      const days = Number(period)
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - days)

      return dateValue >= cutoff.getTime()
    },
    [period],
  )

  const filteredApplications = useMemo(
    () =>
      data.applications.filter((application) =>
        isWithinPeriod(
          application.submitted_at ?? application.created_at,
        ),
      ),
    [data.applications, isWithinPeriod],
  )

  const filteredEnrollments = useMemo(
    () =>
      data.enrollments.filter(
        (enrollment) =>
          isWithinPeriod(enrollment.enrolled_at) &&
          (selectedCourse === 'all' ||
            enrollment.course_id === selectedCourse),
      ),
    [data.enrollments, isWithinPeriod, selectedCourse],
  )

  const filteredAttendance = useMemo(() => {
    const sessionMap = new Map(
      data.sessions.map((session) => [session.id, session]),
    )

    return data.attendance.filter((record) => {
      const session = sessionMap.get(record.session_id)

      if (!session) return false

      const sessionDate = session.starts_at ?? record.marked_at

      const matchesPeriod = isWithinPeriod(
        sessionDate || record.marked_at,
      )

      const matchesCourse =
        selectedCourse === 'all' ||
        session.course_id === selectedCourse

      return matchesPeriod && matchesCourse
    })
  }, [
    data.attendance,
    data.sessions,
    isWithinPeriod,
    selectedCourse,
  ])

  const applicationStatuses = useMemo(() => {
    const statuses = new Map<string, number>()

    filteredApplications.forEach((application) => {
      const status = application.status?.trim() || 'Unknown'
      const normalized = status.toLowerCase()

      statuses.set(
        normalized,
        (statuses.get(normalized) ?? 0) + 1,
      )
    })

    return Array.from(statuses.entries()).sort(
      ([a], [b]) => a.localeCompare(b),
    )
  }, [filteredApplications])

  const attendanceStatuses = useMemo(
    () =>
      attendanceOptions.map((status) => ({
        ...status,
        count: filteredAttendance.filter(
          (record) =>
            record.status?.toLowerCase() === status.value,
        ).length,
      })),
    [filteredAttendance],
  )

  const presentCount =
    attendanceStatuses.find(
      (status) => status.value === 'present',
    )?.count ?? 0

  const lateCount =
    attendanceStatuses.find(
      (status) => status.value === 'late',
    )?.count ?? 0

  const attendanceRate = filteredAttendance.length
    ? Math.round(
        ((presentCount + lateCount) /
          filteredAttendance.length) *
          100,
      )
    : null

  const courseEnrollment = useMemo(
    () =>
      data.courses
        .filter(
          (course) =>
            selectedCourse === 'all' ||
            course.id === selectedCourse,
        )
        .map((course) => ({
          ...course,
          count: filteredEnrollments.filter(
            (enrollment) =>
              enrollment.course_id === course.id,
          ).length,
        })),
    [data.courses, filteredEnrollments, selectedCourse],
  )

  const maxEnrollment = Math.max(
    1,
    ...courseEnrollment.map((course) => course.count),
  )

  const summaryCards = [
    {
      label: 'Applications',
      value: filteredApplications.length,
      icon: FileText,
      style: 'bg-blue-100 text-blue-700',
    },
    {
      label: 'Learners',
      value: data.learners,
      icon: GraduationCap,
      style: 'bg-teal-100 text-teal-700',
    },
    {
      label: 'Instructors',
      value: data.instructors,
      icon: Users,
      style: 'bg-purple-100 text-purple-700',
    },
    {
      label: 'Courses',
      value: courseEnrollment.length,
      icon: BookOpen,
      style: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Attendance Rate',
      value:
        attendanceRate === null ? '—' : `${attendanceRate}%`,
      icon: ClipboardCheck,
      style: 'bg-green-100 text-green-700',
    },
  ]

  const handleExport = () => {
    const rows: (string | number)[][] = [
      ['EKE Foundation - Reports & Analytics'],
      [
        'Reporting period',
        period === 'all' ? 'All time' : `Last ${period} days`,
      ],
      [
        'Selected course',
        selectedCourse === 'all'
          ? 'All courses'
          : data.courses.find(
              (course) => course.id === selectedCourse,
            )?.title ?? 'Selected course',
      ],
      [],
      ['Summary'],
      ['Metric', 'Value'],
      ['Applications', filteredApplications.length],
      ['Learners', data.learners],
      ['Instructors', data.instructors],
      ['Courses', courseEnrollment.length],
      ['Attendance records', filteredAttendance.length],
      [
        'Attendance rate',
        attendanceRate === null ? 'N/A' : `${attendanceRate}%`,
      ],
      [],
      ['Application Breakdown'],
      ['Status', 'Count'],
      ...applicationStatuses.map(([status, count]) => [
        status,
        count,
      ]),
      [],
      ['Attendance Breakdown'],
      ['Status', 'Count'],
      ...attendanceStatuses.map((status) => [
        status.label,
        status.count,
      ]),
      [],
      ['Enrollment by Course'],
      ['Course', 'Enrollments'],
      ...courseEnrollment.map((course) => [
        course.title,
        course.count,
      ]),
    ]

    const csv = rows
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n')

    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `eke-foundation-reports-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          Loading reports...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load reports
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={refreshing}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-medium text-white hover:bg-[#142947] disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Try again
        </button>
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#1B365D]">
            Reports & Analytics
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor applications, learner enrollment and attendance
            across EKE Foundation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#142947]"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-period"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Reporting period
          </label>

          <select
            id="report-period"
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value as ReportPeriod)
            }
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#008080] focus:ring-2 focus:ring-[#008080]/10"
          >
            <option value="all">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="report-course"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Course
          </label>

          <select
            id="report-course"
            value={selectedCourse}
            onChange={(event) =>
              setSelectedCourse(event.target.value)
            }
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#008080] focus:ring-2 focus:ring-[#008080]/10"
          >
            <option value="all">All courses</option>
            {data.courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`mb-3 inline-flex rounded-xl p-3 ${card.style}`}
              >
                <Icon size={22} />
              </div>

              <p className="text-2xl font-bold text-[#1B365D]">
                {card.value}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {card.label}
              </p>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <FileText size={22} className="text-[#008080]" />
            <h3 className="text-lg font-semibold text-[#1B365D]">
              Application Breakdown
            </h3>
          </div>

          {applicationStatuses.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              No applications available for this period.
            </p>
          ) : (
            <div className="space-y-4">
              {applicationStatuses.map(([status, count]) => {
                const percentage = Math.round(
                  (count / filteredApplications.length) * 100,
                )

                return (
                  <div key={status}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium capitalize text-gray-700">
                        {status}
                      </span>
                      <span className="text-gray-500">
                        {count} ({percentage}%)
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#008080]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <ClipboardCheck
              size={22}
              className="text-[#008080]"
            />
            <h3 className="text-lg font-semibold text-[#1B365D]">
              Attendance Breakdown
            </h3>
          </div>

          {filteredAttendance.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              No attendance records available for this selection.
            </p>
          ) : (
            <div className="space-y-4">
              {attendanceStatuses.map((status) => {
                const percentage = Math.round(
                  (status.count / filteredAttendance.length) * 100,
                )

                return (
                  <div key={status.value}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-gray-700">
                        {status.label}
                      </span>
                      <span className="text-gray-500">
                        {status.count} ({percentage}%)
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${status.style}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <p className="mt-5 text-xs text-gray-500">
            Attendance rate counts present and late records against
            all attendance records in the selected period and course.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <BarChart3 size={22} className="text-[#008080]" />
          <h3 className="text-lg font-semibold text-[#1B365D]">
            Enrollment by Course
          </h3>
        </div>

        {courseEnrollment.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No courses available.
          </p>
        ) : (
          <div className="space-y-5">
            {courseEnrollment.map((course) => (
              <div key={course.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#1B365D]">
                    {course.title}
                  </span>
                  <span className="whitespace-nowrap text-sm text-gray-500">
                    {course.count} enrolled
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#1B365D]"
                    style={{
                      width: `${(course.count / maxEnrollment) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-5 text-xs text-gray-500">
          Total course enrollments: {filteredEnrollments.length}.
          A learner enrolled in multiple courses is counted once
          for each enrollment.
        </p>
      </div>
    </section>
  )
}
