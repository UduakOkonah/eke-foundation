import { useEffect, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Users,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Application = {
  id: string
  status: string | null
}

type Course = {
  id: string
  title: string
}

type Enrollment = {
  course_id: string
  learner_id: string
}

type Attendance = {
  status: string
}

type ReportData = {
  applications: Application[]
  courses: Course[]
  enrollments: Enrollment[]
  attendance: Attendance[]
  learners: number
  instructors: number
}

const initialData: ReportData = {
  applications: [],
  courses: [],
  enrollments: [],
  attendance: [],
  learners: 0,
  instructors: 0,
}

export default function ReportsManagement() {
  const [data, setData] = useState<ReportData>(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadReports() {
      try {
        const [
          applicationsResult,
          coursesResult,
          enrollmentsResult,
          attendanceResult,
          learnersResult,
          instructorsResult,
        ] = await Promise.all([
          supabase
            .from('applications')
            .select('id, status'),

          supabase
            .from('courses')
            .select('id, title')
            .order('title'),

          supabase
            .from('course_enrollments')
            .select('course_id, learner_id'),

          supabase
            .from('attendance')
            .select('status'),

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
          learnersResult,
          instructorsResult,
        ]

        const failedResult = results.find(
          (result) => result.error,
        )

        if (failedResult?.error) {
          throw failedResult.error
        }

        if (cancelled) return

        setData({
          applications:
            (applicationsResult.data ?? []) as Application[],
          courses: (coursesResult.data ?? []) as Course[],
          enrollments:
            (enrollmentsResult.data ?? []) as Enrollment[],
          attendance:
            (attendanceResult.data ?? []) as Attendance[],
          learners: learnersResult.count ?? 0,
          instructors: instructorsResult.count ?? 0,
        })
      } catch (err) {
        if (cancelled) return

        const message =
          typeof err === 'object' &&
          err !== null &&
          'message' in err
            ? String(err.message)
            : 'Unable to load reports.'

        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadReports()

    return () => {
      cancelled = true
    }
  }, [])

  const applicationStatuses = new Map<string, number>()

  data.applications.forEach((application) => {
    const status = application.status?.trim() || 'Unknown'
    const normalized = status.toLowerCase()

    applicationStatuses.set(
      normalized,
      (applicationStatuses.get(normalized) ?? 0) + 1,
    )
  })

  const attendanceStatuses = [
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
  ].map((status) => ({
    ...status,
    count: data.attendance.filter(
      (record) => record.status === status.value,
    ).length,
  }))

  const presentCount = attendanceStatuses[0].count
  const lateCount = attendanceStatuses[2].count

  const attendanceRate = data.attendance.length
    ? Math.round(
        ((presentCount + lateCount) / data.attendance.length) * 100,
      )
    : null

  const courseEnrollment = data.courses.map((course) => ({
    ...course,
    count: data.enrollments.filter(
      (enrollment) => enrollment.course_id === course.id,
    ).length,
  }))

  const maxEnrollment = Math.max(
    1,
    ...courseEnrollment.map((course) => course.count),
  )

  const summaryCards = [
    {
      label: 'Applications',
      value: data.applications.length,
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
      value: data.courses.length,
      icon: BookOpen,
      style: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Attendance Rate',
      value: attendanceRate === null ? '—' : `${attendanceRate}%`,
      icon: ClipboardCheck,
      style: 'bg-green-100 text-green-700',
    },
  ]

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
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#1B365D]">
          Reports & Analytics
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Monitor applications, learner enrollment and attendance
          across EKE Foundation.
        </p>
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

          {applicationStatuses.size === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              No applications available.
            </p>
          ) : (
            <div className="space-y-4">
              {Array.from(applicationStatuses.entries()).map(
                ([status, count]) => {
                  const percentage = Math.round(
                    (count / data.applications.length) * 100,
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
                },
              )}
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

          {data.attendance.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              No attendance records available.
            </p>
          ) : (
            <div className="space-y-4">
              {attendanceStatuses.map((status) => {
                const percentage = Math.round(
                  (status.count / data.attendance.length) * 100,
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
            Attendance rate counts present and late records
            against all marked attendance records.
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
          Total course enrollments: {data.enrollments.length}.
          A learner enrolled in multiple courses is counted
          once for each enrollment.
        </p>
      </div>
    </section>
  )
}