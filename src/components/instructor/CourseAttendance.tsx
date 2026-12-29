
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RefreshCw,
  Save,
  Users,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse } from './types'

interface Props {
  courses: InstructorCourse[]
}

interface ClassSession {
  id: string
  course_id: string
  title: string
  starts_at: string
  ends_at: string
  location: string | null
  session_type: string | null
}

interface Learner {
  id: string
  full_name: string
  avatar_url: string | null
}

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

interface AttendanceRecord {
  id: string
  learner_id: string
  status: AttendanceStatus
  marked_at: string
}

const statuses: { value: AttendanceStatus; label: string }[] = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
]

const fieldClass =
  'w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-400/10 disabled:cursor-not-allowed disabled:opacity-50'

const formatDate = (value: string) =>
  new Date(value).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  })

export default function InstructorAttendance({ courses }: Props) {
  const [sessions, setSessions] = useState<ClassSession[]>([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedSession, setSelectedSession] = useState('')
  const [learners, setLearners] = useState<Learner[]>([])
  const [attendance, setAttendance] = useState<
    Record<string, AttendanceStatus | ''>
  >({})
  const [loadingSessions, setLoadingSessions] = useState(true)
  const [loadingLearners, setLoadingLearners] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const courseIds = useMemo(
    () => courses.map(course => course.id),
    [courses],
  )

  const selectedSessionData = useMemo(
    () => sessions.find(session => session.id === selectedSession) ?? null,
    [sessions, selectedSession],
  )

  const loadSessions = useCallback(async () => {
    setLoadingSessions(true)
    setError('')

    if (!courseIds.length) {
      setSessions([])
      setSelectedCourse('')
      setSelectedSession('')
      setLoadingSessions(false)
      return
    }

    const { data, error: queryError } = await supabase
      .from('class_sessions')
      .select('id, course_id, title, starts_at, ends_at, location, session_type')
      .in('course_id', courseIds)
      .order('starts_at', { ascending: false })

    if (queryError) {
      setError(queryError.message)
      setSessions([])
    } else {
      setSessions((data ?? []) as ClassSession[])
    }

    setLoadingSessions(false)
  }, [courseIds])

  const loadSessionAttendance = useCallback(async () => {
    if (!selectedSessionData) {
      setLearners([])
      setAttendance({})
      return
    }

    setLoadingLearners(true)
    setError('')
    setSuccess('')

    const { data: enrollmentData, error: enrollmentError } = await supabase
      .from('course_enrollments')
      .select('learner_id')
      .eq('course_id', selectedSessionData.course_id)

    if (enrollmentError) {
      setError(enrollmentError.message)
      setLoadingLearners(false)
      return
    }

    const learnerIds = (enrollmentData ?? []).map(item => item.learner_id)

    if (!learnerIds.length) {
      setLearners([])
      setAttendance({})
      setLoadingLearners(false)
      return
    }

    const [profilesResult, attendanceResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', learnerIds)
        .order('full_name', { ascending: true }),

      supabase
        .from('attendance')
        .select('id, learner_id, status, marked_at')
        .eq('session_id', selectedSessionData.id),
    ])

    if (profilesResult.error) {
      setError(profilesResult.error.message)
      setLoadingLearners(false)
      return
    }

    if (attendanceResult.error) {
      setError(attendanceResult.error.message)
      setLoadingLearners(false)
      return
    }

    setLearners((profilesResult.data ?? []) as Learner[])

    const savedAttendance: Record<string, AttendanceStatus | ''> = {}

    ;((attendanceResult.data ?? []) as AttendanceRecord[]).forEach(record => {
      savedAttendance[record.learner_id] = record.status
    })

    setAttendance(savedAttendance)
    setLoadingLearners(false)
  }, [selectedSessionData])

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadSessions()
    })
  }, [loadSessions])

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadSessionAttendance()
    })
  }, [loadSessionAttendance])

  const handleCourseChange = (courseId: string) => {
    setSelectedCourse(courseId)
    setSelectedSession('')
    setLearners([])
    setAttendance({})
    setError('')
    setSuccess('')
  }

  const handleSessionChange = (sessionId: string) => {
    setSelectedSession(sessionId)
    setSuccess('')
    setError('')
  }

  const handleStatusChange = (
    learnerId: string,
    status: AttendanceStatus | '',
  ) => {
    setAttendance(current => ({
      ...current,
      [learnerId]: status,
    }))
    setSuccess('')
  }

  const saveAttendance = async () => {
    if (!selectedSessionData) return

    const records = learners
      .filter(learner => attendance[learner.id])
      .map(learner => ({
        session_id: selectedSessionData.id,
        learner_id: learner.id,
        status: attendance[learner.id] as AttendanceStatus,
        marked_by: null as string | null,
        notes: null as string | null,
        marked_at: new Date().toISOString(),
      }))

    if (!records.length) {
      setError('Select an attendance status for at least one learner.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const { data: userData, error: userError } = await supabase.auth.getUser()

    if (userError || !userData.user) {
      setError('Your session has expired. Please sign in again.')
      setSaving(false)
      return
    }

    const recordsWithInstructor = records.map(record => ({
      ...record,
      marked_by: userData.user.id,
    }))

    const { error: saveError } = await supabase
      .from('attendance')
      .upsert(recordsWithInstructor, {
        onConflict: 'session_id,learner_id',
      })

    if (saveError) {
      setError(saveError.message)
    } else {
      setSuccess(`Attendance saved for ${records.length} learner(s).`)
      await loadSessionAttendance()
    }

    setSaving(false)
  }

  const presentCount = learners.filter(
    learner => attendance[learner.id] === 'present',
  ).length

  const absentCount = learners.filter(
    learner => attendance[learner.id] === 'absent',
  ).length

  const lateCount = learners.filter(
    learner => attendance[learner.id] === 'late',
  ).length

  if (!courses.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center">
        <Users className="mx-auto mb-3 h-8 w-8 text-slate-500" />
        <h3 className="font-semibold text-white">No assigned courses</h3>
        <p className="mt-1 text-sm text-slate-400">
          Your assigned courses will appear here when the administrator assigns them.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-white">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-teal-300/10 bg-teal-400/10 p-3">
          <ClipboardCheck className="h-6 w-6 text-teal-300" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Course Attendance</h2>
          <p className="text-sm text-slate-400">
            Record and manage attendance for your assigned classes.
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#111d30] p-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="attendance-course"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Select course
          </label>
          <select
            id="attendance-course"
            value={selectedCourse}
            onChange={event => handleCourseChange(event.target.value)}
            className={fieldClass}
          >
            <option value="">Choose a course</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="attendance-session"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Select class session
          </label>
          <select
            id="attendance-session"
            value={selectedSession}
            onChange={event => handleSessionChange(event.target.value)}
            disabled={!selectedCourse || loadingSessions}
            className={fieldClass}
          >
            <option value="">
              {loadingSessions ? 'Loading sessions...' : 'Choose a session'}
            </option>
            {sessions
              .filter(session => session.course_id === selectedCourse)
              .map(session => (
                <option key={session.id} value={session.id}>
                  {session.title} — {formatDate(session.starts_at)}
                </option>
              ))}
          </select>
        </div>
      </div>

      {selectedSessionData && (
        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                {selectedSessionData.title}
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                {formatDate(selectedSessionData.starts_at)}
              </p>
              {selectedSessionData.location && (
                <p className="mt-1 text-sm text-slate-400">
                  {selectedSessionData.location}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void loadSessionAttendance()}
              disabled={loadingLearners}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingLearners ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/5 bg-[#0b1424] p-3">
              <p className="text-xs text-slate-400">Enrolled</p>
              <p className="mt-1 text-xl font-bold text-white">
                {learners.length}
              </p>
            </div>
            <div className="rounded-xl border border-green-400/10 bg-green-400/10 p-3">
              <p className="text-xs text-green-300">Present</p>
              <p className="mt-1 text-xl font-bold text-green-200">
                {presentCount}
              </p>
            </div>
            <div className="rounded-xl border border-red-400/10 bg-red-400/10 p-3">
              <p className="text-xs text-red-300">Absent</p>
              <p className="mt-1 text-xl font-bold text-red-200">
                {absentCount}
              </p>
            </div>
            <div className="rounded-xl border border-amber-400/10 bg-amber-400/10 p-3">
              <p className="text-xs text-amber-300">Late</p>
              <p className="mt-1 text-xl font-bold text-amber-200">
                {lateCount}
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-400/20 bg-green-400/10 p-4 text-sm text-green-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      {!selectedCourse && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111d30] p-10 text-center">
          <ClipboardCheck className="mx-auto mb-3 h-8 w-8 text-slate-500" />
          <p className="font-medium text-slate-200">Choose a course to begin</p>
          <p className="mt-1 text-sm text-slate-400">
            Select a course and one of its scheduled sessions.
          </p>
        </div>
      )}

      {selectedCourse &&
        !loadingSessions &&
        sessions.filter(session => session.course_id === selectedCourse)
          .length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#111d30] p-8 text-center">
            <p className="font-medium text-slate-200">No sessions found</p>
            <p className="mt-1 text-sm text-slate-400">
              Create a class session in your Schedule section first.
            </p>
          </div>
        )}

      {selectedSession && (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111d30]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
            <div>
              <h3 className="font-semibold text-white">Enrolled learners</h3>
              <p className="mt-1 text-sm text-slate-400">
                Select an attendance status for each learner.
              </p>
            </div>
            <span className="rounded-full border border-teal-300/10 bg-teal-400/10 px-3 py-1 text-sm font-medium text-teal-300">
              {learners.length} learners
            </span>
          </div>

          {loadingLearners ? (
            <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading learners...
            </div>
          ) : learners.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No learners are enrolled in this course yet.
            </div>
          ) : (
            <>
              <div className="divide-y divide-white/5">
                {learners.map(learner => (
                  <div
                    key={learner.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {learner.avatar_url ? (
                        <img
                          src={learner.avatar_url}
                          alt=""
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-400/10 font-semibold text-teal-300">
                          {learner.full_name?.charAt(0).toUpperCase() || '?'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">
                          {learner.full_name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {attendance[learner.id]
                            ? 'Attendance status selected'
                            : 'Not marked yet'}
                        </p>
                      </div>
                    </div>

                    <select
                      aria-label={`Attendance status for ${learner.full_name}`}
                      value={attendance[learner.id] ?? ''}
                      onChange={event =>
                        handleStatusChange(
                          learner.id,
                          event.target.value as AttendanceStatus | '',
                        )
                      }
                      className={`${fieldClass} sm:w-40`}
                    >
                      <option value="">Not marked</option>
                      {statuses.map(status => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0b1424] p-4 sm:px-5">
                <p className="text-xs text-slate-400">
                  Only selected statuses will be saved.
                </p>
                <button
                  type="button"
                  onClick={() => void saveAttendance()}
                  disabled={saving || loadingLearners}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving ? 'Saving...' : 'Save attendance'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
