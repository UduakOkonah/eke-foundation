
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  QrCode,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse } from './types'

interface Props {
  courses: InstructorCourse[]
}

interface BibleClassSession {
  id: string
  course_id: string
  title: string
  starts_at: string
  ends_at: string | null
  location: string | null
}

interface BibleClassControl {
  id: string
  session_id: string
  week_start: string
  attendance_opens_at: string
  attendance_closes_at: string
  is_closed: boolean
  reopened_at: string | null
  reopen_reason: string | null
}

interface GeneratedQR {
  session_id: string
  qr_token: string
  expires_at: string
}

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  })

const fieldClass =
  'w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-400/10'

export default function BibleClassAttendance({ courses }: Props) {
  const [sessions, setSessions] = useState<BibleClassSession[]>([])
  const [controls, setControls] = useState<BibleClassControl[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState('')
  const [generatedQR, setGeneratedQR] = useState<GeneratedQR | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [reopening, setReopening] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [reopenReason, setReopenReason] = useState('')
  const [newClosingTime, setNewClosingTime] = useState('')
  const [currentTime, setCurrentTime] = useState(() => new Date().getTime())

  const bibleCourses = useMemo(
    () =>
      courses.filter(
        course =>
          String(course.category || '').trim().toLowerCase() ===
          'bible study',
      ),
    [courses],
  )

  const loadSessions = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const courseIds = bibleCourses.map(course => course.id)

      if (!courseIds.length) {
        setSessions([])
        setControls([])
        setSelectedSessionId('')
        setGeneratedQR(null)
        return
      }

      const { data: sessionData, error: sessionError } = await supabase
        .from('class_sessions')
        .select('id, course_id, title, starts_at, ends_at, location')
        .in('course_id', courseIds)
        .order('starts_at', { ascending: false })

      if (sessionError) throw sessionError

      const sessionRows = (sessionData ?? []) as BibleClassSession[]
      setSessions(sessionRows)

      const sessionIds = sessionRows.map(session => session.id)

      if (!sessionIds.length) {
        setControls([])
        setSelectedSessionId('')
        setGeneratedQR(null)
        return
      }

      const { data: controlData, error: controlError } = await supabase
        .from('bible_class_session_controls')
        .select(
          'id, session_id, week_start, attendance_opens_at, attendance_closes_at, is_closed, reopened_at, reopen_reason',
        )
        .in('session_id', sessionIds)

      if (controlError) throw controlError

      setControls((controlData ?? []) as BibleClassControl[])

      setSelectedSessionId(current =>
        sessionRows.some(session => session.id === current)
          ? current
          : sessionRows[0].id,
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Bible Class sessions.',
      )
    } finally {
      setLoading(false)
    }
  }, [bibleCourses])

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadSessions()
    })
  }, [loadSessions])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(new Date().getTime())
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  const selectedSession = useMemo(
    () => sessions.find(session => session.id === selectedSessionId) ?? null,
    [sessions, selectedSessionId],
  )

  const selectedControl = useMemo(
    () =>
      controls.find(control => control.session_id === selectedSessionId) ??
      null,
    [controls, selectedSessionId],
  )

  const attendanceOpen = Boolean(
    selectedControl &&
      !selectedControl.is_closed &&
      currentTime >=
        new Date(selectedControl.attendance_opens_at).getTime() &&
      currentTime <
        new Date(selectedControl.attendance_closes_at).getTime(),
  )

  const generateQR = async () => {
    if (!selectedSession) return

    setGenerating(true)
    setError('')
    setSuccess('')
    setGeneratedQR(null)

    try {
      const { data, error: rpcError } = await supabase.rpc(
        'generate_bible_class_qr',
        { p_session_id: selectedSession.id },
      )

      if (rpcError) throw rpcError

      const result = Array.isArray(data) ? data[0] : data

      if (!result?.qr_token) {
        throw new Error('The QR code could not be generated.')
      }

      setGeneratedQR(result as GeneratedQR)
      setSuccess('Bible Class QR code generated successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate the QR code.',
      )
    } finally {
      setGenerating(false)
    }
  }

  const reopenAttendance = async () => {
    if (
      !selectedSession ||
      !newClosingTime ||
      reopenReason.trim().length < 10
    ) {
      setError(
        'Provide a new closing time and a reason of at least 10 characters.',
      )
      return
    }

    const closingDate = new Date(newClosingTime)

    if (
      Number.isNaN(closingDate.getTime()) ||
      closingDate.getTime() <= currentTime
    ) {
      setError('The new closing time must be in the future.')
      return
    }

    setReopening(true)
    setError('')
    setSuccess('')
    setGeneratedQR(null)

    try {
      const { error: rpcError } = await supabase.rpc(
        'reopen_bible_class_attendance',
        {
          p_session_id: selectedSession.id,
          p_new_closes_at: closingDate.toISOString(),
          p_reason: reopenReason.trim(),
        },
      )

      if (rpcError) throw rpcError

      setSuccess('Attendance has been reopened successfully.')
      setReopenReason('')
      setNewClosingTime('')
      await loadSessions()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reopen attendance.',
      )
    } finally {
      setReopening(false)
    }
  }

  const handleSessionChange = (sessionId: string) => {
    setSelectedSessionId(sessionId)
    setGeneratedQR(null)
    setError('')
    setSuccess('')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin text-teal-300" />
        <span>Loading Bible Class sessions...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-teal-300/10 bg-teal-400/10 p-3">
            <QrCode className="h-6 w-6 text-teal-300" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              Bible Class Attendance
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Manage Wednesday attendance using a secure QR code.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadSessions()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-green-400/20 bg-green-400/10 p-4 text-sm text-green-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111d30] p-8 text-center">
          <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <h3 className="font-semibold text-white">
            No Bible Class sessions scheduled
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Create the Wednesday Bible Class schedule in Instructor Schedule.
            Once a session has a start and end time, its attendance controls
            will be created automatically.
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
            <label
              htmlFor="bible-session"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Select Bible Class session
            </label>

            <select
              id="bible-session"
              value={selectedSessionId}
              onChange={event => handleSessionChange(event.target.value)}
              className={fieldClass}
            >
              {sessions.map(session => (
                <option key={session.id} value={session.id}>
                  {session.title} — {formatDateTime(session.starts_at)}
                </option>
              ))}
            </select>

            {selectedSession && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-1 h-5 w-5 text-teal-300" />
                  <div>
                    <p className="text-xs text-slate-400">Class starts</p>
                    <p className="text-sm font-medium text-white">
                      {formatDateTime(selectedSession.starts_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock3 className="mt-1 h-5 w-5 text-teal-300" />
                  <div>
                    <p className="text-xs text-slate-400">Class ends</p>
                    <p className="text-sm font-medium text-white">
                      {selectedSession.ends_at
                        ? formatDateTime(selectedSession.ends_at)
                        : 'End time not configured'}
                    </p>
                  </div>
                </div>

                {selectedSession.location && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-slate-400">Location</p>
                    <p className="text-sm font-medium text-white">
                      {selectedSession.location}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {!selectedControl ? (
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200">
              Attendance controls have not been created for this session.
              Check that the session has valid start and end times and refresh.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">
                      Attendance window
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Week commencing{' '}
                      {new Date(
                        `${selectedControl.week_start}T00:00:00`,
                      ).toLocaleDateString('en-NG', {
                        dateStyle: 'long',
                        timeZone: 'Africa/Lagos',
                      })}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      selectedControl.is_closed
                        ? 'border border-slate-400/20 bg-slate-400/10 text-slate-300'
                        : attendanceOpen
                          ? 'border border-green-400/20 bg-green-400/10 text-green-300'
                          : 'border border-amber-400/20 bg-amber-400/10 text-amber-200'
                    }`}
                  >
                    {selectedControl.is_closed
                      ? 'Closed'
                      : attendanceOpen
                        ? 'Open'
                        : 'Not currently open'}
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-400">Opens</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {formatDateTime(selectedControl.attendance_opens_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Closes</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {formatDateTime(selectedControl.attendance_closes_at)}
                    </p>
                  </div>
                </div>

                {selectedControl.reopened_at && (
                  <div className="mt-4 rounded-lg border border-blue-400/20 bg-blue-400/10 p-3 text-sm text-blue-200">
                    Attendance was reopened. Reason:{' '}
                    {selectedControl.reopen_reason || 'Not provided'}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111d30] p-6">
                <div className="text-center">
                  <QrCode className="mx-auto h-8 w-8 text-teal-300" />
                  <h3 className="mt-2 font-semibold text-white">
                    Attendance QR Code
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Learners can scan this code to record their attendance.
                  </p>

                  {generatedQR ? (
                    <div className="mt-6">
                      <div className="mx-auto flex w-fit justify-center rounded-xl border border-white/10 bg-white p-4">
                        <QRCodeSVG
                          value={generatedQR.qr_token}
                          size={240}
                          level="H"
                          includeMargin
                        />
                      </div>

                      <p className="mt-4 text-sm font-medium text-green-300">
                        QR code generated
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Token expires: {formatDateTime(generatedQR.expires_at)}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-white/5 bg-[#0b1424] py-10">
                      <QrCode className="mx-auto h-16 w-16 text-slate-600" />
                      <p className="mt-2 text-sm text-slate-400">
                        No active QR code generated.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void generateQR()}
                    disabled={
                      generating ||
                      !attendanceOpen ||
                      !selectedSession?.ends_at
                    }
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <QrCode className="h-4 w-4" />
                    )}
                    {generatedQR ? 'Generate New QR Code' : 'Generate QR Code'}
                  </button>

                  {!attendanceOpen && (
                    <p className="mt-3 text-xs text-slate-400">
                      QR generation is available only during the scheduled
                      attendance window.
                    </p>
                  )}
                </div>
              </div>

              {selectedControl.is_closed && (
                <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5 text-teal-300" />
                    <h3 className="font-semibold text-white">
                      Reopen attendance
                    </h3>
                  </div>

                  <p className="mt-2 text-sm text-slate-400">
                    Reopening requires a valid reason and a new closing time.
                    This action is recorded in the reopening log.
                  </p>

                  <div className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="reopen-closing-time"
                        className="mb-1 block text-sm font-medium text-slate-300"
                      >
                        New closing date and time
                      </label>
                      <input
                        id="reopen-closing-time"
                        type="datetime-local"
                        value={newClosingTime}
                        onChange={event => setNewClosingTime(event.target.value)}
                        className={fieldClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reopen-reason"
                        className="mb-1 block text-sm font-medium text-slate-300"
                      >
                        Reason for reopening
                      </label>
                      <textarea
                        id="reopen-reason"
                        value={reopenReason}
                        onChange={event => setReopenReason(event.target.value)}
                        rows={3}
                        minLength={10}
                        placeholder="Explain why attendance needs to be reopened..."
                        className={fieldClass}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => void reopenAttendance()}
                      disabled={reopening}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:opacity-50"
                    >
                      {reopening && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      Reopen Attendance
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
