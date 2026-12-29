
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
  Pencil,
  ClipboardList,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse, InstructorLearner } from './types'

interface InstructorScheduleProps {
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
  created_by: string
}

interface StudentTask {
  id: string
  learner_id: string
  course_id: string | null
  title: string
  due_date: string | null
  completed: boolean
  created_at: string
  learner_name?: string
  course_title?: string
}

type ScheduleTab = 'classes' | 'tasks'

interface ClassForm {
  course_id: string
  title: string
  date: string
  start_time: string
  end_time: string
  location: string
  session_type: string
}

interface TaskForm {
  course_id: string
  learner_id: string
  title: string
  due_date: string
}

const emptyClassForm: ClassForm = {
  course_id: '',
  title: '',
  date: '',
  start_time: '',
  end_time: '',
  location: '',
  session_type: 'class',
}

const emptyTaskForm: TaskForm = {
  course_id: '',
  learner_id: '',
  title: '',
  due_date: '',
}

const inputClass =
  'w-full rounded-xl border border-white/10 bg-[#0b1424] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20'

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300'

const cardClass =
  'rounded-2xl border border-white/10 bg-[#111d30] p-5'

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Invalid date'

  return date.toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  })
}

function formatTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Africa/Lagos',
  })
}

function getLocalDateTime(value: string) {
  const date = new Date(value)

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? ''

  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)

  return {
    date: `${getPart('year')}-${getPart('month')}-${getPart('day')}`,
    time,
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function InstructorSchedule({
  courses,
}: InstructorScheduleProps) {
  const [activeTab, setActiveTab] = useState<ScheduleTab>('classes')
  const [sessions, setSessions] = useState<ClassSession[]>([])
  const [tasks, setTasks] = useState<StudentTask[]>([])
  const [learners, setLearners] = useState<InstructorLearner[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showClassForm, setShowClassForm] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState(false)

  const [editingSession, setEditingSession] =
    useState<ClassSession | null>(null)

  const [classForm, setClassForm] =
    useState<ClassForm>(emptyClassForm)

  const [taskForm, setTaskForm] =
    useState<TaskForm>(emptyTaskForm)

  const [currentTime, setCurrentTime] = useState(
    () => new Date().getTime(),
  )

  const courseIds = useMemo(
    () => courses.map((course) => course.id),
    [courses],
  )

  const courseMap = useMemo(
    () => new Map(courses.map((course) => [course.id, course.title])),
    [courses],
  )

  const loadData = useCallback(async () => {
    if (courseIds.length === 0) {
      setSessions([])
      setTasks([])
      setLearners([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const [sessionsResult, enrollmentsResult, tasksResult] =
        await Promise.all([
          supabase
            .from('class_sessions')
            .select(
              'id, course_id, title, starts_at, ends_at, location, session_type, created_by',
            )
            .in('course_id', courseIds)
            .order('starts_at', { ascending: true }),

          supabase
            .from('course_enrollments')
            .select('id, course_id, learner_id, enrolled_at')
            .in('course_id', courseIds),

          supabase
            .from('student_tasks')
            .select(
              'id, learner_id, course_id, title, due_date, completed, created_at',
            )
            .in('course_id', courseIds)
            .order('created_at', { ascending: false }),
        ])

      if (sessionsResult.error) throw sessionsResult.error
      if (enrollmentsResult.error) throw enrollmentsResult.error
      if (tasksResult.error) throw tasksResult.error

      const enrollmentRows = enrollmentsResult.data ?? []

      const learnerIds = [
        ...new Set(enrollmentRows.map((row) => row.learner_id)),
      ]

      let profiles: {
        id: string
        full_name: string
        avatar_url: string | null
      }[] = []

      if (learnerIds.length > 0) {
        const profilesResult = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .in('id', learnerIds)

        if (profilesResult.error) throw profilesResult.error

        profiles = profilesResult.data ?? []
      }

      const profileMap = new Map(
        profiles.map((profile) => [profile.id, profile]),
      )

      setSessions(sessionsResult.data ?? [])

      setLearners(
        enrollmentRows.map((row) => {
          const profile = profileMap.get(row.learner_id)

          return {
            id: row.learner_id,
            full_name: profile?.full_name ?? 'Learner',
            avatar_url: profile?.avatar_url ?? null,
            enrolled_at: row.enrolled_at,
            course_id: row.course_id,
          }
        }),
      )

      setTasks(
        (tasksResult.data ?? []).map((task) => ({
          ...task,
          learner_name:
            profileMap.get(task.learner_id)?.full_name ?? 'Learner',
          course_title: task.course_id
            ? courseMap.get(task.course_id) ?? 'Course'
            : 'General',
        })),
      )
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to load scheduling information.'),
      )
    } finally {
      setLoading(false)
    }
  }, [courseIds, courseMap])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadData])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date().getTime())
    }, 60000)

    return () => window.clearInterval(timer)
  }, [])

  const selectedCourseLearners = useMemo(
    () =>
      learners.filter(
        (learner) => learner.course_id === taskForm.course_id,
      ),
    [learners, taskForm.course_id],
  )

  const upcomingSessions = sessions.filter(
    (session) =>
      new Date(session.starts_at).getTime() >= currentTime,
  )

  const resetClassForm = () => {
    setClassForm(emptyClassForm)
    setEditingSession(null)
    setShowClassForm(false)
  }

  const resetTaskForm = () => {
    setTaskForm(emptyTaskForm)
    setShowTaskForm(false)
  }

  const handleSaveClass = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!classForm.course_id || !classForm.title.trim()) {
      setError('Select a course and enter a class title.')
      return
    }

    if (
      !classForm.date ||
      !classForm.start_time ||
      !classForm.end_time
    ) {
      setError('Complete the date, start time and end time fields.')
      return
    }

    const startsAt = new Date(
      `${classForm.date}T${classForm.start_time}:00+01:00`,
    )

    const endsAt = new Date(
      `${classForm.date}T${classForm.end_time}:00+01:00`,
    )

    if (
      Number.isNaN(startsAt.getTime()) ||
      Number.isNaN(endsAt.getTime()) ||
      endsAt <= startsAt
    ) {
      setError('The end time must be later than the start time.')
      return
    }

    setSaving(true)

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      const payload = {
        course_id: classForm.course_id,
        title: classForm.title.trim(),
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        location: classForm.location.trim() || null,
        session_type: classForm.session_type,
        created_by: user.id,
      }

      if (editingSession) {
        const { error: updateError } = await supabase
          .from('class_sessions')
          .update({
            course_id: payload.course_id,
            title: payload.title,
            starts_at: payload.starts_at,
            ends_at: payload.ends_at,
            location: payload.location,
            session_type: payload.session_type,
          })
          .eq('id', editingSession.id)

        if (updateError) throw updateError

        setSuccess('Class session updated successfully.')
      } else {
        const { error: insertError } = await supabase
          .from('class_sessions')
          .insert(payload)

        if (insertError) throw insertError

        setSuccess('Class session scheduled successfully.')
      }

      resetClassForm()
      await loadData()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save class session.'))
    } finally {
      setSaving(false)
    }
  }

  const handleEditClass = (session: ClassSession) => {
    const start = getLocalDateTime(session.starts_at)
    const end = getLocalDateTime(session.ends_at)

    setClassForm({
      course_id: session.course_id,
      title: session.title,
      date: start.date,
      start_time: start.time,
      end_time: end.time,
      location: session.location ?? '',
      session_type: session.session_type ?? 'class',
    })

    setEditingSession(session)
    setShowClassForm(true)
    setError('')
    setSuccess('')
  }

  const handleDeleteClass = async (session: ClassSession) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${session.title}"?`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')
    setDeletingId(session.id)

    try {
      const { error: deleteError } = await supabase
        .from('class_sessions')
        .delete()
        .eq('id', session.id)

      if (deleteError) throw deleteError

      setSuccess('Class session cancelled successfully.')
      await loadData()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to cancel class session.'))
    } finally {
      setDeletingId(null)
    }
  }

  const handleCreateTask = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (
      !taskForm.course_id ||
      !taskForm.learner_id ||
      !taskForm.title.trim()
    ) {
      setError('Select a course, learner and enter a task title.')
      return
    }

    setSaving(true)

    try {
      const { error: insertError } = await supabase
        .from('student_tasks')
        .insert({
          course_id: taskForm.course_id,
          learner_id: taskForm.learner_id,
          title: taskForm.title.trim(),
          due_date: taskForm.due_date || null,
          completed: false,
        })

      if (insertError) throw insertError

      setSuccess('Task assigned successfully.')

      resetTaskForm()
      await loadData()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to assign task.'))
    } finally {
      setSaving(false)
    }
  }

  const openNewClassForm = () => {
    setClassForm(emptyClassForm)
    setEditingSession(null)
    setError('')
    setSuccess('')
    setShowClassForm(true)
  }

  const openNewTaskForm = () => {
    setTaskForm(emptyTaskForm)
    setError('')
    setSuccess('')
    setShowTaskForm(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-400" />
        Loading schedule...
      </div>
    )
  }

  if (courses.length === 0) {
    return (
      <div className={`${cardClass} p-8 text-center`}>
        <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-500" />
        <h3 className="font-semibold text-white">No assigned courses</h3>
        <p className="mt-1 text-sm text-slate-400">
          Your assigned courses will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-slate-200">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">
            Schedule &amp; Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Organise class sessions and assign tasks to your learners.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111d30] px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-teal-400/40 hover:bg-[#17263c] disabled:opacity-60"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-400/10 p-3 text-teal-300">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-400">All class sessions</p>
              <p className="text-2xl font-bold text-white">
                {sessions.length}
              </p>
            </div>
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Upcoming sessions</p>
              <p className="text-2xl font-bold text-white">
                {upcomingSessions.length}
              </p>
            </div>
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-400/10 p-3 text-sky-300">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Assigned tasks</p>
              <p className="text-2xl font-bold text-white">
                {tasks.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {(error || success) && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-4 text-sm ${
            error
              ? 'border-red-400/20 bg-red-400/10 text-red-300'
              : 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
          }`}
        >
          {error ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{error || success}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0b1424] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('classes')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === 'classes'
                ? 'bg-teal-400 text-[#0b1424]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Class sessions
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === 'tasks'
                ? 'bg-teal-400 text-[#0b1424]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Student tasks
          </button>
        </div>

        {activeTab === 'classes' ? (
          <button
            type="button"
            onClick={openNewClassForm}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300"
          >
            <Plus className="h-4 w-4" />
            Schedule class
          </button>
        ) : (
          <button
            type="button"
            onClick={openNewTaskForm}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300"
          >
            <Plus className="h-4 w-4" />
            Assign task
          </button>
        )}
      </div>

      {activeTab === 'classes' && (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className={`${cardClass} border-dashed p-10 text-center`}>
              <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-500" />
              <h3 className="font-semibold text-white">
                No class sessions yet
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Schedule your first class session.
              </p>
            </div>
          ) : (
            sessions.map((session) => (
              <div key={session.id} className={cardClass}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white">
                        {session.title}
                      </h3>

                      <span className="rounded-full border border-teal-400/20 bg-teal-400/10 px-2.5 py-1 text-xs font-medium capitalize text-teal-300">
                        {(session.session_type ?? 'class').replaceAll('_', ' ')}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-400">
                      {courseMap.get(session.course_id) ?? 'Course'}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-teal-400" />
                        {formatDate(session.starts_at)}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-teal-400" />
                        {formatTime(session.starts_at)} – {formatTime(session.ends_at)}
                      </span>

                      {session.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-teal-400" />
                          {session.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditClass(session)}
                      className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:border-teal-400/40 hover:bg-teal-400/10 hover:text-teal-300"
                      title="Edit session"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDeleteClass(session)}
                      disabled={deletingId === session.id}
                      className="rounded-lg border border-red-400/20 p-2 text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                      title="Cancel session"
                    >
                      {deletingId === session.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className={`${cardClass} border-dashed p-10 text-center`}>
              <ClipboardList className="mx-auto mb-3 h-9 w-9 text-slate-500" />
              <h3 className="font-semibold text-white">
                No tasks assigned yet
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Assign a task to one of your enrolled learners.
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`${cardClass} flex flex-col justify-between gap-3 sm:flex-row sm:items-center`}
              >
                <div>
                  <h3 className="font-semibold text-white">
                    {task.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    {task.learner_name} · {task.course_title}
                  </p>

                  {task.due_date && (
                    <p className="mt-2 text-xs text-slate-500">
                      Due: {formatDate(task.due_date)}
                    </p>
                  )}
                </div>

                <span
                  className={`w-fit rounded-full border px-3 py-1 text-xs font-medium ${
                    task.completed
                      ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                      : 'border-amber-400/20 bg-amber-400/10 text-amber-300'
                  }`}
                >
                  {task.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {showClassForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#111d30] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingSession ? 'Edit class session' : 'Schedule a class'}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Enter the class details below.
                </p>
              </div>

              <button
                type="button"
                onClick={resetClassForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="space-y-4">
              <div>
                <label className={labelClass}>Course</label>
                <select
                  required
                  value={classForm.course_id}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      course_id: event.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Class title</label>
                <input
                  required
                  value={classForm.title}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      title: event.target.value,
                    })
                  }
                  placeholder="e.g. Introduction to Web Development"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Date</label>
                  <input
                    type="date"
                    required
                    value={classForm.date}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        date: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Session type</label>
                  <select
                    value={classForm.session_type}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        session_type: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="class">Regular class</option>
                    <option value="lecture">Lecture</option>
                    <option value="practical">Practical</option>
                    <option value="workshop">Workshop</option>
                    <option value="revision">Revision</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Start time</label>
                  <input
                    type="time"
                    required
                    value={classForm.start_time}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        start_time: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>End time</label>
                  <input
                    type="time"
                    required
                    value={classForm.end_time}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        end_time: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Location or meeting link
                </label>
                <input
                  value={classForm.location}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      location: event.target.value,
                    })
                  }
                  placeholder="Training room or online meeting link"
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={resetClassForm}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editingSession ? 'Save changes' : 'Schedule class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#111d30] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Assign a student task
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Select an enrolled learner and set a due date.
                </p>
              </div>

              <button
                type="button"
                onClick={resetTaskForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className={labelClass}>Course</label>
                <select
                  required
                  value={taskForm.course_id}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      course_id: event.target.value,
                      learner_id: '',
                    })
                  }
                  className={inputClass}
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Learner</label>
                <select
                  required
                  value={taskForm.learner_id}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      learner_id: event.target.value,
                    })
                  }
                  disabled={!taskForm.course_id}
                  className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <option value="">Select learner</option>
                  {selectedCourseLearners.map((learner) => (
                    <option key={learner.id} value={learner.id}>
                      {learner.full_name}
                    </option>
                  ))}
                </select>

                {taskForm.course_id &&
                  selectedCourseLearners.length === 0 && (
                    <p className="mt-1 text-xs text-amber-300">
                      No enrolled learners were found for this course.
                    </p>
                  )}
              </div>

              <div>
                <label className={labelClass}>Task title</label>
                <input
                  required
                  value={taskForm.title}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      title: event.target.value,
                    })
                  }
                  placeholder="e.g. Complete the HTML practice exercise"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Due date (optional)
                </label>
                <input
                  type="date"
                  value={taskForm.due_date}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      due_date: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={resetTaskForm}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    selectedCourseLearners.length === 0
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Assign task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
