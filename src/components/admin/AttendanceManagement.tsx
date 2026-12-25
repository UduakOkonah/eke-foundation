import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  Users,
  XCircle,
  ClipboardCheck,
  FileText,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Course = {
  id: string
  title: string
}

type ClassSession = {
  id: string
  course_id: string
  title: string
  starts_at: string
  ends_at: string | null
  location: string | null
  session_type: string | null
}

type AttendanceRecord = {
  id: string
  session_id: string
  learner_id: string
  status: string
  notes: string | null
  marked_at: string | null
}

type LearnerProfile = {
  id: string
  full_name: string | null
}

const statusStyles: Record<string, string> = {
  present: 'bg-green-100 text-green-700',
  absent: 'bg-red-100 text-red-700',
  late: 'bg-amber-100 text-amber-700',
  excused: 'bg-blue-100 text-blue-700',
}

function formatDate(value: string | null) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not specified'

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(value: string | null) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AttendanceManagement() {
  const [courses, setCourses] = useState<Course[]>([])
  const [sessions, setSessions] = useState<ClassSession[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [learners, setLearners] = useState<LearnerProfile[]>([])

  const [selectedCourse, setSelectedCourse] = useState('all')
  const [selectedSession, setSelectedSession] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadAttendance() {
      try {
        const [
          coursesResult,
          sessionsResult,
          attendanceResult,
          learnersResult,
        ] = await Promise.all([
          supabase
            .from('courses')
            .select('id, title'),

          supabase
            .from('class_sessions')
            .select(
              'id, course_id, title, starts_at, ends_at, location, session_type',
            )
            .order('starts_at', { ascending: false }),

          supabase
            .from('attendance')
            .select(
              'id, session_id, learner_id, status, notes, marked_at',
            ),

          supabase
            .from('profiles')
            .select('id, full_name')
            .eq('role', 'learner'),
        ])

        if (coursesResult.error) throw coursesResult.error
        if (sessionsResult.error) throw sessionsResult.error
        if (attendanceResult.error) throw attendanceResult.error
        if (learnersResult.error) throw learnersResult.error

        if (cancelled) return

        setCourses((coursesResult.data ?? []) as Course[])
        setSessions((sessionsResult.data ?? []) as ClassSession[])
        setAttendance(
          (attendanceResult.data ?? []) as AttendanceRecord[],
        )
        setLearners(
          (learnersResult.data ?? []) as LearnerProfile[],
        )
      } catch (err) {
        if (cancelled) return

        const message =
          err instanceof Error
            ? err.message
            : typeof err === 'object' &&
                err !== null &&
                'message' in err
              ? String(err.message)
              : 'Unable to load attendance records.'

        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadAttendance()

    return () => {
      cancelled = true
    }
  }, [])

  const courseNames = useMemo(
    () => new Map(courses.map((course) => [course.id, course.title])),
    [courses],
  )

  const learnerNames = useMemo(
    () =>
      new Map(
        learners.map((learner) => [
          learner.id,
          learner.full_name || 'Unnamed learner',
        ]),
      ),
    [learners],
  )

  const sessionNames = useMemo(
    () =>
      new Map(
        sessions.map((session) => [session.id, session.title]),
      ),
    [sessions],
  )

  const courseSessions = useMemo(
    () =>
      sessions.filter(
        (session) =>
          selectedCourse === 'all' ||
          session.course_id === selectedCourse,
      ),
    [sessions, selectedCourse],
  )

  const filteredSessions = useMemo(
    () =>
      courseSessions.filter(
        (session) =>
          selectedSession === 'all' ||
          session.id === selectedSession,
      ),
    [courseSessions, selectedSession],
  )

  const sessionIds = useMemo(
    () => new Set(filteredSessions.map((session) => session.id)),
    [filteredSessions],
  )

  const filteredAttendance = useMemo(
    () =>
      attendance.filter((record) =>
        sessionIds.has(record.session_id),
      ),
    [attendance, sessionIds],
  )

  const searchTerm = search.trim().toLowerCase()

  const visibleRecords = filteredAttendance.filter((record) => {
    const learner = learnerNames.get(record.learner_id) ?? ''
    const session = sessionNames.get(record.session_id) ?? ''

    return (
      learner.toLowerCase().includes(searchTerm) ||
      session.toLowerCase().includes(searchTerm)
    )
  })

  const visibleSessions = filteredSessions.filter((session) => {
    const course = courseNames.get(session.course_id) ?? ''

    return (
      session.title.toLowerCase().includes(searchTerm) ||
      course.toLowerCase().includes(searchTerm)
    )
  })

  const present = filteredAttendance.filter(
    (record) => record.status === 'present',
  ).length

  const absent = filteredAttendance.filter(
    (record) => record.status === 'absent',
  ).length

  const late = filteredAttendance.filter(
    (record) => record.status === 'late',
  ).length

  const excused = filteredAttendance.filter(
    (record) => record.status === 'excused',
  ).length

  const attendanceRate = filteredAttendance.length
    ? Math.round(
        ((present + late) / filteredAttendance.length) * 100,
      )
    : 0

  const stats = [
    {
      label: 'Class Sessions',
      value: filteredSessions.length,
      icon: CalendarDays,
      style: 'bg-blue-100 text-blue-700',
    },
    {
      label: 'Present',
      value: present,
      icon: CheckCircle2,
      style: 'bg-green-100 text-green-700',
    },
    {
      label: 'Absent',
      value: absent,
      icon: XCircle,
      style: 'bg-red-100 text-red-700',
    },
    {
      label: 'Late',
      value: late,
      icon: Clock3,
      style: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Excused',
      value: excused,
      icon: FileText,
      style: 'bg-purple-100 text-purple-700',
    },
    {
      label: 'Attendance Rate',
      value: filteredAttendance.length
        ? `${attendanceRate}%`
        : '—',
      icon: ClipboardCheck,
      style: 'bg-teal-100 text-teal-700',
    },
  ]

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          Loading attendance records...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load attendance
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#1B365D]">
          Attendance Management
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Monitor class sessions and learner attendance across
          the foundation.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div
                className={`mb-3 inline-flex rounded-xl p-2.5 ${stat.style}`}
              >
                <Icon size={20} />
              </div>

              <p className="text-2xl font-bold text-[#1B365D]">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {stat.label}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search learner or session..."
              className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-[#008080]"
            />
          </div>

          <select
            value={selectedCourse}
            onChange={(event) => {
              setSelectedCourse(event.target.value)
              setSelectedSession('all')
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#008080]"
          >
            <option value="all">All Courses</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>

          <select
            value={selectedSession}
            onChange={(event) =>
              setSelectedSession(event.target.value)
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#008080]"
          >
            <option value="all">All Sessions</option>

            {courseSessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.title} — {formatDate(session.starts_at)}
              </option>
            ))}
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Attendance rate includes present and late records.
          Statistics reflect the selected course and session.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={21} className="text-[#008080]" />

          <h3 className="text-lg font-semibold text-[#1B365D]">
            Class Sessions
          </h3>
        </div>

        {visibleSessions.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No class sessions found.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visibleSessions.map((session) => {
              const records = attendance.filter(
                (record) => record.session_id === session.id,
              )

              return (
                <div
                  key={session.id}
                  className="rounded-xl border border-gray-200 bg-[#F4F6F9] p-4"
                >
                  <p className="text-xs font-medium text-[#008080]">
                    {courseNames.get(session.course_id) ??
                      'Unknown course'}
                  </p>

                  <h4 className="mt-1 font-semibold text-[#1B365D]">
                    {session.title}
                  </h4>

                  <div className="mt-3 space-y-1 text-sm text-gray-600">
                    <p>
                      {formatDate(session.starts_at)} ·{' '}
                      {formatTime(session.starts_at)}
                    </p>

                    {session.ends_at && (
                      <p>Ends at {formatTime(session.ends_at)}</p>
                    )}

                    {session.location && (
                      <p>Location: {session.location}</p>
                    )}

                    {session.session_type && (
                      <p>Type: {session.session_type}</p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm text-gray-600">
                      <Users size={16} />
                      {records.length} records
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSession(session.id)
                        setSearch('')
                      }}
                      className="rounded-lg bg-[#1B365D] px-3 py-2 text-xs font-medium text-white hover:bg-[#254777]"
                    >
                      View Attendance
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ClipboardCheck size={21} className="text-[#008080]" />

          <h3 className="text-lg font-semibold text-[#1B365D]">
            Attendance Records
          </h3>
        </div>

        {visibleRecords.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No attendance records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F6F9] text-[#1B365D]">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3">
                    Learner
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Session
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Status
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Marked Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Notes
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-gray-100"
                  >
                    <td className="px-4 py-4 font-medium text-[#1B365D]">
                      {learnerNames.get(record.learner_id) ??
                        'Unknown learner'}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {sessionNames.get(record.session_id) ??
                        'Unknown session'}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          statusStyles[record.status] ??
                          'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                      {formatDate(record.marked_at)}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {record.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}