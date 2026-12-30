import BibleClassScanner from '../components/student/BibleClassScanner'
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity, ArrowRight, BookOpen, BookMarked, CalendarDays, Check,
  ClipboardCheck, Clock3, Download, FileText, LayoutDashboard, LogOut,
  MapPin, Menu, MessageSquare, Plus, Settings, ShieldCheck, Trash2,
  UserRound, X, Send, ListTodo, StickyNote, ImagePlus
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import './StudentDashboard.css'

type Section =
  | 'Overview' | 'My Courses' | 'Schedule' | 'Attendance'
  | 'Learning Progress' | 'Inbox' | 'Resources'
  | 'Notes' | 'To-do List' | 'My Profile' | 'Settings'

type Profile = {
  id: string
  full_name: string
  phone: string | null
  role: string
  avatar_url: string | null
}

type Course = {
  id: string
  title: string
  description: string | null
  category: string | null
}

type Session = {
  id: string
  title: string
  starts_at: string
  ends_at: string | null
  location: string | null
  session_type: string | null
  course_id: string
  courses: { title: string }[] | null
}

type Attendance = {
  id: string
  status: string
  marked_at: string | null
  session_id: string
  class_sessions: {
    title: string
    starts_at: string
    courses: { title: string }[] | null
  }[] | null
}

type Instructor = {
  id: string
  full_name: string
}

type StudentMessage = {
  id: string
  sender_id: string
  recipient_id: string
  subject: string | null
  body: string
  read_at: string | null
  created_at: string
}

type Resource = {
  id: string
  course_id: string
  title: string
  description: string | null
  file_name: string | null
  storage_path: string
  file_type: string | null
  created_at: string
}

type Note = {
  id: string
  title: string
  body: string
  course_id: string | null
  created_at: string
}

type Task = {
  id: string
  title: string
  due_date: string | null
  completed: boolean
  course_id: string | null
  created_at: string
}

type Preferences = {
  email_updates: boolean
  class_reminders: boolean
}

type EnrollmentRow = {
  courses: Course[] | null
}

const navigation: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Courses', icon: BookOpen },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'Attendance', icon: ClipboardCheck },
  { label: 'Learning Progress', icon: Activity },
  { label: 'Inbox', icon: MessageSquare },
  { label: 'Resources', icon: FileText },
  { label: 'Notes', icon: StickyNote },
  { label: 'To-do List', icon: ListTodo },
  { label: 'My Profile', icon: UserRound },
  { label: 'Settings', icon: Settings },
]

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-NG', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    timeZone: 'Africa/Lagos',
  }).format(new Date(value))

const formatTime = (value: string) =>
  new Intl.DateTimeFormat('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Africa/Lagos',
  }).format(new Date(value))

function StudentDashboard() {
  const navigate = useNavigate()

  const [activeSection, setActiveSection] = useState<Section>('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [userId, setUserId] = useState('')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [messages, setMessages] = useState<StudentMessage[]>([])
  const [resources, setResources] = useState<Resource[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [preferences, setPreferences] = useState<Preferences>({
    email_updates: true,
    class_reminders: true,
  })
  const [avatarUrl, setAvatarUrl] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [currentTime] = useState(() => new Date().getTime())

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError) throw authError
      if (!authData.user) {
        navigate('/apply')
        return
      }

      const user = authData.user
      setUserId(user.id)

      const [
        profileResult,
        enrollmentResult,
        sessionResult,
        attendanceResult,
        preferenceResult,
        messageResult,
        noteResult,
        taskResult,
      ] = await Promise.all([
        supabase.from('profiles')
          .select('id, full_name, phone, role, avatar_url')
          .eq('id', user.id).single(),

        supabase.from('course_enrollments')
          .select('course_id, courses(id, title, description, category)')
          .eq('learner_id', user.id),

        supabase.from('class_sessions')
          .select('id, title, starts_at, ends_at, location, session_type, course_id, courses(title)')
          .order('starts_at', { ascending: true }),

        supabase.from('attendance')
          .select('id, status, marked_at, session_id, class_sessions(title, starts_at, courses(title))')
          .eq('learner_id', user.id)
          .order('marked_at', { ascending: false }),

        supabase.from('student_preferences')
          .select('email_updates, class_reminders')
          .eq('learner_id', user.id).maybeSingle(),

        supabase.from('student_messages')
          .select('id, sender_id, recipient_id, subject, body, read_at, created_at')
          .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
          .order('created_at', { ascending: true }),

        supabase.from('student_notes')
          .select('id, title, body, course_id, created_at')
          .eq('learner_id', user.id)
          .order('created_at', { ascending: false }),

        supabase.from('student_tasks')
          .select('id, title, due_date, completed, course_id, created_at')
          .eq('learner_id', user.id)
          .order('created_at', { ascending: false }),
      ])

      if (profileResult.error) throw profileResult.error
      if (enrollmentResult.error) throw enrollmentResult.error
      if (sessionResult.error) throw sessionResult.error
      if (attendanceResult.error) throw attendanceResult.error
      if (preferenceResult.error) throw preferenceResult.error
      if (messageResult.error) throw messageResult.error
      if (noteResult.error) throw noteResult.error
      if (taskResult.error) throw taskResult.error

      setProfile(profileResult.data)

      const enrollmentRows =
        (enrollmentResult.data ?? []) as unknown as EnrollmentRow[]

      const enrolledCourses = enrollmentRows.flatMap(
        (item) => item.courses ?? []
      )

      setCourses(enrolledCourses)
      setSessions((sessionResult.data ?? []) as unknown as Session[])
      setAttendance((attendanceResult.data ?? []) as unknown as Attendance[])
      setMessages((messageResult.data ?? []) as StudentMessage[])
      setNotes((noteResult.data ?? []) as Note[])
      setTasks((taskResult.data ?? []) as Task[])

      if (preferenceResult.data) setPreferences(preferenceResult.data)

      // Load instructors assigned to the learner's enrolled courses.
      const courseIds = enrolledCourses.map((course) => course.id)

      if (courseIds.length) {
        const { data: assignments, error: assignmentError } =
          await supabase.from('course_instructors')
            .select('instructor_id')
            .in('course_id', courseIds)

        if (assignmentError) throw assignmentError

        const instructorIds = [
          ...new Set((assignments ?? []).map((item) => item.instructor_id)),
        ]

        if (instructorIds.length) {
          const { data: instructorProfiles, error: instructorError } =
            await supabase.from('profiles')
              .select('id, full_name')
              .in('id', instructorIds)

          if (instructorError) throw instructorError
          setInstructors(instructorProfiles ?? [])
        } else {
          setInstructors([])
        }

        const { data: resourceData, error: resourceError } =
          await supabase.from('learning_resources')
            .select('id, course_id, title, description, file_name, storage_path, file_type, created_at')
            .in('course_id', courseIds)
            .order('created_at', { ascending: false })

        if (resourceError) throw resourceError
        setResources((resourceData ?? []) as Resource[])
      } else {
        setInstructors([])
        setResources([])
      }

      if (profileResult.data.avatar_url) {
        const { data: signedImage } = await supabase.storage
          .from('student-avatars')
          .createSignedUrl(profileResult.data.avatar_url, 3600)

        setAvatarUrl(signedImage?.signedUrl ?? '')
      } else {
        setAvatarUrl('')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your dashboard.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadDashboard])

  const chooseSection = (section: Section) => {
    setActiveSection(section)
    setSidebarOpen(false)
    setError('')
    setSuccess('')
  }

  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      setError(signOutError.message)
      return
    }
    navigate('/apply')
  }

  const uploadAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !userId || !profile) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Your profile photo must be 2 MB or smaller.')
      return
    }

    setUploadingAvatar(true)
    setError('')
    setSuccess('')

    try {
      const filePath = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`

      const { error: uploadError } = await supabase.storage
        .from('student-avatars').upload(filePath, file)

      if (uploadError) throw uploadError

      const { error: updateError } = await supabase.from('profiles')
        .update({ avatar_url: filePath }).eq('id', userId)

      if (updateError) throw updateError

      const { data } = await supabase.storage
        .from('student-avatars').createSignedUrl(filePath, 3600)

      setAvatarUrl(data?.signedUrl ?? '')
      setProfile({ ...profile, avatar_url: filePath })
      setSuccess('Profile photo updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload your photo.')
    } finally {
      setUploadingAvatar(false)
      event.target.value = ''
    }
  }

  const savePreferences = async () => {
    if (!userId) return
    setSaving(true)
    setError('')
    setSuccess('')

    const { error: saveError } = await supabase.from('student_preferences')
      .upsert({
        learner_id: userId,
        ...preferences,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'learner_id' })

    if (saveError) setError(saveError.message)
    else setSuccess('Your preferences have been saved.')

    setSaving(false)
  }

  const presentCount = attendance.filter((item) =>
    ['present', 'late'].includes(item.status.toLowerCase())
  ).length

  const attendanceRate = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : null

  const upcomingSessions = sessions.filter(
    (session) => new Date(session.starts_at).getTime() >= currentTime
  )

  return (
    <div className="eke-dashboard min-h-screen bg-[#F4F6F9] text-[#1B365D]">
      <aside className={`eke-sidebar ${sidebarOpen ? 'eke-sidebar-open' : ''}`}>
        <div className="flex h-[82px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 font-heading text-lg font-extrabold text-[#E8C779]">
            EKE
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-heading text-[11px] font-extrabold tracking-wide text-white">EMPOWERING KINGDOM</p>
            <p className="font-heading text-[11px] font-extrabold tracking-wide text-[#D5A84C]">ENTREPRENEURS</p>
            <p className="mt-1 text-[8px] font-semibold uppercase tracking-[.18em] text-white/45">Learner portal</p>
          </div>
          <button className="ml-auto rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={19} />
          </button>
        </div>

        <div className="px-5 pt-7">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/35">Learning space</p>
          <nav className="mt-3 space-y-1" aria-label="Student dashboard">
            {navigation.map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => chooseSection(label)} className={`eke-side-link ${activeSection === label ? 'eke-side-link-active' : ''}`}>
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {label === 'Inbox' && messages.some((m) => m.recipient_id === userId && !m.read_at) && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-[#E8C779]" />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto px-5 pb-6">
          <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
            <p className="text-sm font-bold text-white">Need a hand?</p>
            <p className="mt-1 text-xs leading-5 text-white/50">Reach out if you need help with your learning journey.</p>
            <button onClick={() => chooseSection('Inbox')} className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#E8C779]">
              Contact an instructor <ArrowRight size={13} />
            </button>
          </div>
          <button onClick={() => void signOut()} className="mt-5 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/55 transition hover:bg-white/10 hover:text-white">
            <LogOut size={17} /> Sign out
          </button>
          <p className="px-3 pt-2 text-[10px] text-white/25">EKE Academy · Student portal</p>
        </div>
      </aside>

      {sidebarOpen && (
        <button className="eke-sidebar-scrim lg:hidden" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="min-h-screen lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 xl:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-xl border border-slate-200 p-2.5 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={19} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#008080]">Student portal</p>
              <h1 className="truncate font-heading text-lg font-extrabold sm:text-xl">{activeSection}</h1>
            </div>
          </div>
          <button onClick={() => chooseSection('My Profile')} className="flex items-center gap-2.5 rounded-full text-left">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Profile" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDECEB] font-heading text-sm font-extrabold text-[#008080]">
                {profile?.full_name?.charAt(0)?.toUpperCase() ?? 'L'}
              </span>
            )}
            <span className="hidden sm:block">
              <span className="block text-xs font-bold">{profile?.full_name ?? 'Learner'}</span>
              <span className="block text-[10px] text-slate-400">Learner</span>
            </span>
          </button>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 xl:px-10">
          {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
          {success && <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-700">{success}</div>}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading your learning dashboard...</div>
          ) : (
            <>
              {activeSection === 'Overview' && <Overview profile={profile} courses={courses} sessions={upcomingSessions} attendanceRate={attendanceRate} onNavigate={chooseSection} tasks={tasks} messages={messages} userId={userId} />}
              {activeSection === 'My Courses' && <CoursesSection courses={courses} />}
              {activeSection === 'Schedule' && <ScheduleSection sessions={sessions} />}
              {activeSection === 'Attendance' && <AttendanceSection attendance={attendance} />}
              {activeSection === 'Learning Progress' && <ProgressSection courses={courses} />}
              {activeSection === 'Inbox' && <InboxSection userId={userId} instructors={instructors} messages={messages} onMessagesChange={setMessages} />}
              {activeSection === 'Resources' && <ResourcesSection resources={resources} courses={courses} />}
              {activeSection === 'Notes' && <NotesSection userId={userId} notes={notes} courses={courses} onChange={setNotes} />}
              {activeSection === 'To-do List' && <TasksSection userId={userId} tasks={tasks} courses={courses} onChange={setTasks} />}
              {activeSection === 'My Profile' && <ProfileSection profile={profile} avatarUrl={avatarUrl} uploading={uploadingAvatar} onUpload={uploadAvatar} />}
              {activeSection === 'Settings' && <SettingsSection preferences={preferences} onChange={setPreferences} onSave={() => void savePreferences()} saving={saving} />}
            </>
          )}
        </main>

        <footer className="border-t border-slate-200/80 px-4 py-5 text-center text-[11px] text-slate-400 sm:px-7 lg:text-left xl:px-10">
          © EKE Foundation · Student portal
        </footer>
      </div>
    </div>
  )
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-7">
      <p className="text-[10px] font-extrabold uppercase tracking-[.17em] text-[#008080]">{eyebrow}</p>
      <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight sm:text-[30px]">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, detail }: { icon: typeof BookOpen; label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2F1] text-[#008080]"><Icon size={19} /></span>
      <p className="mt-4 text-xs font-semibold text-slate-400">{label}</p>
      <p className="mt-1 font-heading text-2xl font-extrabold">{value}</p>
      <p className="mt-1 text-[10px] text-slate-400">{detail}</p>
    </div>
  )
}

function Overview({ profile, courses, sessions, attendanceRate, onNavigate, tasks, messages, userId }: {
  profile: Profile | null
  courses: Course[]
  sessions: Session[]
  attendanceRate: number | null
  onNavigate: (section: Section) => void
  tasks: Task[]
  messages: StudentMessage[]
  userId: string
}) {
  const unread = messages.filter((m) => m.recipient_id === userId && !m.read_at).length
  const pending = tasks.filter((task) => !task.completed).length

  return (
    <>
      <div className="mb-7 overflow-hidden rounded-[26px] bg-[#1B365D] text-white shadow-lg">
        <div className="grid gap-7 px-6 py-7 sm:px-9 sm:py-9 lg:grid-cols-[1.4fr_.6fr] lg:items-center">
          <div>
            <span className="rounded-full border border-white/15 bg-white/[.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E8C779]">Your learning journey</span>
            <h2 className="mt-5 font-heading text-3xl font-extrabold sm:text-[38px]">
              Welcome, {profile?.full_name?.split(' ')[0] ?? 'Learner'}.<br />
              <span className="text-[#E8C779]">Keep moving forward.</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">Your learning journey starts with every class you attend and every skill you build.</p>
            <button onClick={() => onNavigate('My Courses')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D5A84C] px-5 py-3 text-xs font-extrabold text-[#10243F]">View my courses <ArrowRight size={15} /></button>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[.07] p-5">
            <p className="text-xs font-bold text-white/70">Learning progress</p>
            <p className="mt-5 font-heading text-2xl font-extrabold">Not yet tracked</p>
            <p className="mt-2 text-xs leading-5 text-white/50">Lesson completion tracking has not been enabled yet.</p>
          </div>
        </div>
      </div>

      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BookOpen} label="Enrolled courses" value={String(courses.length)} detail="Confirmed enrolments" />
        <StatCard icon={ClipboardCheck} label="Attendance rate" value={attendanceRate === null ? 'No records' : `${attendanceRate}%`} detail="Recorded attendance" />
        <StatCard icon={CalendarDays} label="Upcoming sessions" value={String(sessions.length)} detail="Scheduled classes" />
        <StatCard icon={MessageSquare} label="Unread messages" value={String(unread)} detail="Instructor messages" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div><h3 className="font-heading text-lg font-extrabold">Your courses</h3><p className="mt-1 text-xs text-slate-400">Confirmed enrolments</p></div>
            <button onClick={() => onNavigate('My Courses')} className="text-xs font-bold text-[#008080]">View all</button>
          </div>
          {courses.length ? courses.map((course) => <CourseCard key={course.id} course={course} compact />) : <EmptyState message="You do not have any confirmed course enrolments yet." />}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div><h3 className="font-heading text-lg font-extrabold">Upcoming sessions</h3><p className="mt-1 text-xs text-slate-400">Your scheduled classes</p></div>
            <button onClick={() => onNavigate('Schedule')} className="text-xs font-bold text-[#008080]">Full schedule</button>
          </div>
          {sessions.length ? sessions.slice(0, 4).map((session) => <SessionRow key={session.id} session={session} />) : <EmptyState message="No upcoming sessions have been scheduled." />}
        </section>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <button onClick={() => onNavigate('To-do List')} className="rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-[#008080]">
          <ListTodo className="text-[#008080]" size={22} />
          <p className="mt-3 text-sm font-bold">My tasks</p>
          <p className="mt-1 text-xs text-slate-500">{pending} tasks remaining</p>
        </button>
        <button onClick={() => onNavigate('Inbox')} className="rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-[#008080]">
          <MessageSquare className="text-[#008080]" size={22} />
          <p className="mt-3 text-sm font-bold">Instructor messages</p>
          <p className="mt-1 text-xs text-slate-500">{unread} unread messages</p>
        </button>
      </div>
    </>
  )
}

function CourseCard({ course, compact = false }: { course: Course; compact?: boolean }) {
  return (
    <article className="mb-3 rounded-2xl border border-slate-200/80 bg-white p-5 last:mb-0">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F2F1] text-[#008080]"><BookMarked size={20} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#008080]">{course.category ?? 'ENROLLED COURSE'}</p>
          <h4 className="mt-1 font-heading text-sm font-extrabold">{course.title}</h4>
          <p className="mt-1 text-[11px] text-slate-400">{course.description ?? 'Course description not available.'}</p>
        </div>
      </div>
      {!compact && <p className="mt-4 rounded-xl bg-[#F7F9FB] p-3 text-[10px] text-slate-500">Lesson progress has not yet been configured for this course.</p>}
    </article>
  )
}

function CoursesSection({ courses }: { courses: Course[] }) {
  return (
    <>
      <PageHeading eyebrow="Your learning plan" title="My Courses" description="These are the courses you have been officially enrolled in." />
      <div className="mb-6 rounded-2xl bg-[#1B365D] p-5 text-white">
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">Confirmed enrolments</p>
        <p className="mt-2 font-heading text-2xl font-extrabold">{courses.length}</p>
        <p className="mt-1 text-xs text-white/55">Courses assigned to your account</p>
      </div>
      {courses.length ? <div className="grid gap-4 xl:grid-cols-2">{courses.map((course) => <CourseCard key={course.id} course={course} />)}</div> : <EmptyState message="No courses have been assigned to your account yet. Please contact the academy administrator." />}
    </>
  )
}

function ScheduleSection({ sessions }: { sessions: Session[] }) {
  return (
    <>
      <PageHeading eyebrow="Plan your week" title="Class Schedule" description="Your scheduled learning sessions and their locations." />
      <p className="mb-5 text-[11px] text-slate-400">All times are local (WAT).</p>
      {sessions.length ? <div className="space-y-3">{sessions.map((session) => (
        <div key={session.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center">
          <div className="flex h-[62px] w-[65px] shrink-0 flex-col items-center justify-center rounded-xl bg-[#F4F6F9]">
            <span className="text-[9px] font-extrabold text-slate-400">{formatDate(session.starts_at).split(',')[0]}</span>
            <span className="font-heading text-xl font-extrabold">{new Date(session.starts_at).toLocaleDateString('en-NG', { day: '2-digit', timeZone: 'Africa/Lagos' })}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-heading text-base font-extrabold">{session.title}</p>
            <p className="mt-1 text-xs text-slate-500">{session.courses?.[0]?.title ?? 'Course'}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={13} />{session.location ?? 'Location not specified'}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold">{formatTime(session.starts_at)}{session.ends_at ? ` – ${formatTime(session.ends_at)}` : ''}</p>
            <p className="mt-1 text-[10px] text-slate-400">{session.session_type ?? 'Class session'}</p>
          </div>
        </div>
      ))}</div> : <EmptyState message="There are no class sessions scheduled for your enrolled courses yet." />}
    </>
  )
}

function SessionRow({ session }: { session: Session }) {
  return (
    <div className="flex gap-3 border-b border-slate-100 py-4 last:border-0">
      <div className="flex h-[58px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl bg-[#F4F6F9]">
        <span className="text-[9px] font-extrabold text-slate-400">{new Date(session.starts_at).toLocaleDateString('en-NG', { weekday: 'short', timeZone: 'Africa/Lagos' })}</span>
        <span className="font-heading text-xl font-extrabold">{new Date(session.starts_at).toLocaleDateString('en-NG', { day: '2-digit', timeZone: 'Africa/Lagos' })}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-extrabold">{session.title}</p>
        <p className="mt-1 text-[10px] text-slate-400">{formatTime(session.starts_at)}</p>
        <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400"><MapPin size={11} />{session.location ?? 'Location not specified'}</p>
      </div>
    </div>
  )
}

function AttendanceSection({ attendance }: { attendance: Attendance[] }) {
  const present = attendance.filter((item) => ['present', 'late'].includes(item.status.toLowerCase())).length
  const missed = attendance.filter((item) => ['absent', 'missed'].includes(item.status.toLowerCase())).length
  const rate = attendance.length ? Math.round((present / attendance.length) * 100) : null

  return (
    <>
      <PageHeading eyebrow="Your commitment" title="Attendance" description="Review your recorded attendance and stay consistent with your scheduled sessions." />
      <div className="mt-6">
        <BibleClassScanner />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={ClipboardCheck} label="Attendance rate" value={rate === null ? 'No records' : `${rate}%`} detail="Recorded sessions" />
        <StatCard icon={Check} label="Attended" value={String(present)} detail="Present or late" />
        <StatCard icon={Clock3} label="Absent" value={String(missed)} detail="Recorded absences" />
      </div>
      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5">
        <h3 className="font-heading text-base font-extrabold">Recent attendance</h3>
        {attendance.length ? <div className="mt-5 divide-y divide-slate-100">{attendance.map((item) => {
          const session = item.class_sessions?.[0]
          const attended = ['present', 'late'].includes(item.status.toLowerCase())
          return (
            <div key={item.id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold">{session?.courses?.[0]?.title ?? session?.title ?? 'Class session'}</p>
                <p className="mt-1 text-[11px] text-slate-400">{session?.starts_at ? formatDate(session.starts_at) : 'Date not available'}</p>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-[10px] font-bold ${attended ? 'bg-[#EAF4EC] text-[#2E7D32]' : 'bg-[#FFF1E9] text-[#B65B2A]'}`}>{item.status}</span>
            </div>
          )
        })}</div> : <EmptyState message="Your attendance records will appear here after an instructor records your attendance." />}
      </section>
    </>
  )
}

function ProgressSection({ courses }: { courses: Course[] }) {
  return (
    <>
      <PageHeading eyebrow="Measure your growth" title="Learning Progress" description="Your course enrolments are shown below. Lesson completion tracking is not yet available." />
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <Activity size={22} className="text-[#008080]" />
        <p className="mt-3 text-sm font-bold">Progress tracking is not yet configured</p>
        <p className="mt-3 text-sm leading-6 text-slate-500">Your enrolled courses are available, but the academy has not yet enabled lesson or assessment completion tracking. Your progress percentage will appear here when that feature is implemented.</p>
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">{courses.map((course) => <CourseCard key={course.id} course={course} />)}</div>
    </>
  )
}

function InboxSection({ userId, instructors, messages, onMessagesChange }: {
  userId: string
  instructors: Instructor[]
  messages: StudentMessage[]
  onMessagesChange: (messages: StudentMessage[]) => void
}) {
  const [selectedId, setSelectedId] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const selected = instructors.find((item) => item.id === selectedId) ?? instructors[0]
  const conversation = selected ? messages.filter((m) =>
    (m.sender_id === userId && m.recipient_id === selected.id) ||
    (m.sender_id === selected.id && m.recipient_id === userId)
  ) : []

  const markRead = async (instructorId: string) => {
    const unread = messages.filter((m) => m.sender_id === instructorId && m.recipient_id === userId && !m.read_at)
    if (!unread.length) return

    const ids = unread.map((m) => m.id)
    const readAt = new Date().toISOString()
    const { error: updateError } = await supabase.from('student_messages').update({ read_at: readAt }).in('id', ids)

    if (!updateError) {
      onMessagesChange(messages.map((m) => ids.includes(m.id) ? { ...m, read_at: readAt } : m))
    } else {
      setError(updateError.message)
    }
  }

  const send = async (event: FormEvent) => {
    event.preventDefault()
    if (!selected || !body.trim() || sending) return

    setSending(true)
    setError('')
    const { data, error: sendError } = await supabase.from('student_messages').insert({
      sender_id: userId,
      recipient_id: selected.id,
      subject: 'Student enquiry',
      body: body.trim(),
    }).select('id, sender_id, recipient_id, subject, body, read_at, created_at').single()

    if (sendError) setError(sendError.message)
    else if (data) {
      onMessagesChange([...messages, data as StudentMessage])
      setBody('')
    }
    setSending(false)
  }

  return (
    <>
      <PageHeading eyebrow="Stay connected" title="Student Inbox" description="Communicate directly with instructors assigned to your courses." />
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
      <div className="grid min-h-[550px] overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-100 p-5"><h3 className="text-sm font-extrabold">Instructors</h3><p className="mt-1 text-[11px] text-slate-400">Your assigned learning contacts</p></div>
          {instructors.length ? instructors.map((instructor) => {
            const unread = messages.filter((m) => m.sender_id === instructor.id && m.recipient_id === userId && !m.read_at).length
            return (
              <button key={instructor.id} onClick={() => { setSelectedId(instructor.id); void markRead(instructor.id) }} className={`flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left ${selected?.id === instructor.id ? 'bg-[#EAF4F3]' : 'hover:bg-slate-50'}`}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F2F1] font-bold text-[#008080]">{instructor.full_name.charAt(0).toUpperCase()}</span>
                <span className="min-w-0 flex-1 truncate text-xs font-bold">{instructor.full_name}</span>
                {unread > 0 && <span className="rounded-full bg-[#008080] px-2 py-1 text-[10px] text-white">{unread}</span>}
              </button>
            )
          }) : <p className="p-5 text-xs leading-5 text-slate-500">No instructors have been assigned to your enrolled courses yet.</p>}
        </aside>

        <section className="flex min-w-0 flex-col">
          {selected ? (
            <>
              <div className="border-b border-slate-100 p-5">
                <h3 className="text-sm font-extrabold">{selected.full_name}</h3>
                <p className="mt-1 text-[10px] text-slate-400">Your course instructor</p>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFC] p-5">
                {conversation.length ? conversation.map((message) => {
                  const mine = message.sender_id === userId
                  return (
                    <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${mine ? 'rounded-br-sm bg-[#1B365D] text-white' : 'rounded-bl-sm border border-slate-200 bg-white'}`}>
                        <p className="whitespace-pre-wrap break-words text-xs leading-6">{message.body}</p>
                        <p className={`mt-2 text-[9px] ${mine ? 'text-white/50' : 'text-slate-400'}`}>
                          {new Date(message.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' })}
                          {mine && message.read_at ? ' · Read' : ''}
                        </p>
                      </div>
                    </div>
                  )
                }) : <div className="flex min-h-[250px] flex-col items-center justify-center text-center"><MessageSquare size={30} className="text-slate-300" /><p className="mt-3 text-sm font-bold">Start a conversation</p><p className="mt-1 text-xs text-slate-400">Send a message to your instructor.</p></div>}
              </div>
              <form onSubmit={(event) => void send(event)} className="flex items-end gap-3 border-t border-slate-100 p-4">
                <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write your message..." rows={2} maxLength={3000} className="min-w-0 flex-1 resize-y rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#008080]" />
                <button disabled={!body.trim() || sending} className="rounded-xl bg-[#1B365D] px-5 py-3 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-50"><Send size={15} className="inline" /> {sending ? 'Sending...' : 'Send'}</button>
              </form>
            </>
          ) : <div className="flex flex-1 flex-col items-center justify-center p-8 text-center"><MessageSquare size={32} className="text-slate-300" /><h3 className="mt-4 text-base font-extrabold">Your inbox is ready</h3><p className="mt-2 max-w-sm text-xs leading-5 text-slate-400">Your assigned instructors will appear here when they are connected to your courses.</p></div>}
        </section>
      </div>
    </>
  )
}

function ResourcesSection({ resources, courses }: { resources: Resource[]; courses: Course[] }) {
  const [downloading, setDownloading] = useState('')
  const [error, setError] = useState('')

  const download = async (resource: Resource) => {
    setDownloading(resource.id)
    setError('')
    const { data, error: urlError } = await supabase.storage.from('course-resources').createSignedUrl(resource.storage_path, 300)

    if (urlError) setError(urlError.message)
    else if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener,noreferrer')

    setDownloading('')
  }

  return (
    <>
      <PageHeading eyebrow="Your learning materials" title="Resources" description="Access and download learning materials shared with your enrolled courses." />
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
      {resources.length ? <div className="grid gap-4 xl:grid-cols-2">{resources.map((resource) => (
        <article key={resource.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F2F1] text-[#008080]"><FileText size={20} /></span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-extrabold">{resource.title}</h3>
              <p className="mt-1 text-[10px] text-[#008080]">{courses.find((c) => c.id === resource.course_id)?.title ?? 'Course resource'}</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">{resource.description ?? resource.file_name ?? 'Learning material'}</p>
              <p className="mt-2 text-[10px] text-slate-400">{resource.file_type ?? 'File'} · {formatDate(resource.created_at)}</p>
            </div>
          </div>
          <button onClick={() => void download(resource)} disabled={downloading === resource.id} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-50">
            <Download size={14} /> {downloading === resource.id ? 'Preparing...' : 'Download resource'}
          </button>
        </article>
      ))}</div> : <EmptyState message="Your instructors have not uploaded any resources for your courses yet." />}
    </>
  )
}

function NotesSection({ userId, notes, courses, onChange }: {
  userId: string
  notes: Note[]
  courses: Course[]
  onChange: (notes: Note[]) => void
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [courseId, setCourseId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const addNote = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !body.trim() || saving) return
    setSaving(true)
    setError('')

    const { data, error: insertError } = await supabase.from('student_notes').insert({
      learner_id: userId,
      title: title.trim(),
      body: body.trim(),
      course_id: courseId || null,
    }).select('id, title, body, course_id, created_at').single()

    if (insertError) setError(insertError.message)
    else if (data) {
      onChange([data as Note, ...notes])
      setTitle('')
      setBody('')
      setCourseId('')
    }
    setSaving(false)
  }

  const deleteNote = async (id: string) => {
    const { error: deleteError } = await supabase.from('student_notes').delete().eq('id', id).eq('learner_id', userId)
    if (deleteError) setError(deleteError.message)
    else onChange(notes.filter((note) => note.id !== id))
  }

  return (
    <>
      <PageHeading eyebrow="Your personal study space" title="My Notes" description="Write and save your own learning notes." />
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
      <form onSubmit={(event) => void addNote(event)} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="mb-4 text-sm font-extrabold">Create a note</h3>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Note title" maxLength={150} className="mb-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#008080]" />
        <select value={courseId} onChange={(event) => setCourseId(event.target.value)} className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
          <option value="">Personal note (no course)</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write your notes here..." rows={5} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#008080]" />
        <button disabled={!title.trim() || !body.trim() || saving} className="mt-3 rounded-full bg-[#1B365D] px-5 py-3 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-50"><Plus size={14} className="mr-1 inline" />{saving ? 'Saving...' : 'Save note'}</button>
      </form>
      <div className="grid gap-4 xl:grid-cols-2">
        {notes.map((note) => (
          <article key={note.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div><h3 className="text-sm font-extrabold">{note.title}</h3><p className="mt-1 text-[10px] text-[#008080]">{courses.find((c) => c.id === note.course_id)?.title ?? 'Personal note'}</p></div>
              <button onClick={() => void deleteNote(note.id)} aria-label="Delete note" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-xs leading-6 text-slate-600">{note.body}</p>
            <p className="mt-4 text-[10px] text-slate-400">{formatDate(note.created_at)}</p>
          </article>
        ))}
      </div>
      {!notes.length && <EmptyState message="You have not saved any notes yet." />}
    </>
  )
}

function TasksSection({ userId, tasks, courses, onChange }: {
  userId: string
  tasks: Task[]
  courses: Course[]
  onChange: (tasks: Task[]) => void
}) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [courseId, setCourseId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const addTask = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || saving) return
    setSaving(true)
    setError('')

    const { data, error: insertError } = await supabase.from('student_tasks').insert({
      learner_id: userId,
      title: title.trim(),
      due_date: dueDate || null,
      course_id: courseId || null,
      completed: false,
    }).select('id, title, due_date, completed, course_id, created_at').single()

    if (insertError) setError(insertError.message)
    else if (data) {
      onChange([data as Task, ...tasks])
      setTitle('')
      setDueDate('')
      setCourseId('')
    }
    setSaving(false)
  }

  const toggleTask = async (task: Task) => {
    const { error: updateError } = await supabase.from('student_tasks')
      .update({ completed: !task.completed })
      .eq('id', task.id).eq('learner_id', userId)

    if (updateError) setError(updateError.message)
    else onChange(tasks.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))
  }

  const deleteTask = async (id: string) => {
    const { error: deleteError } = await supabase.from('student_tasks').delete().eq('id', id).eq('learner_id', userId)
    if (deleteError) setError(deleteError.message)
    else onChange(tasks.filter((task) => task.id !== id))
  }

  return (
    <>
      <PageHeading eyebrow="Stay organised" title="My To-do List" description="Keep track of assignments, study goals and personal learning tasks." />
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
      <form onSubmit={(event) => void addTask(event)} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="mb-4 text-sm font-extrabold">Add a task</h3>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What do you need to do?" maxLength={200} className="mb-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#008080]" />
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-xs" />
          <select value={courseId} onChange={(event) => setCourseId(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
            <option value="">Personal task (no course)</option>
            {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </div>
        <button disabled={!title.trim() || saving} className="mt-3 rounded-full bg-[#1B365D] px-5 py-3 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-50"><Plus size={14} className="mr-1 inline" />{saving ? 'Adding...' : 'Add task'}</button>
      </form>

      <div className="space-y-3">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <input type="checkbox" checked={task.completed} onChange={() => void toggleTask(task)} aria-label={`Mark ${task.title} complete`} className="h-4 w-4 accent-[#008080]" />
            <div className="min-w-0 flex-1">
              <p className={`text-xs font-bold ${task.completed ? 'text-slate-400 line-through' : ''}`}>{task.title}</p>
              <p className="mt-1 text-[10px] text-slate-400">
                {courses.find((c) => c.id === task.course_id)?.title ?? 'Personal task'}
                {task.due_date ? ` · Due ${task.due_date}` : ''}
              </p>
            </div>
            <button onClick={() => void deleteTask(task.id)} aria-label="Delete task" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      {!tasks.length && <EmptyState message="You have no tasks yet. Add your first task above." />}
    </>
  )
}

function ProfileSection({ profile, avatarUrl, uploading, onUpload }: {
  profile: Profile | null
  avatarUrl: string
  uploading: boolean
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void
}) {
  const initials = profile?.full_name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() ?? 'L'

  return (
    <>
      <PageHeading eyebrow="Your information" title="My Profile" description="Your learner account information." />
      <div className="grid gap-6 xl:grid-cols-[.7fr_1.3fr]">
        <div className="rounded-2xl bg-[#1B365D] p-7 text-white">
          {avatarUrl ? <img src={avatarUrl} alt="Profile" className="h-16 w-16 rounded-2xl object-cover" /> : <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-xl font-extrabold text-[#E8C779]">{initials}</div>}
          <h3 className="mt-5 font-heading text-xl font-extrabold">{profile?.full_name ?? 'Learner'}</h3>
          <p className="mt-1 text-xs text-white/50">EKE Academy learner</p>
          <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[10px] font-bold text-[#E8C779]">
            <ImagePlus size={14} />{uploading ? 'Uploading...' : 'Change profile photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={onUpload} />
          </label>
          <div className="mt-7 border-t border-white/10 pt-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Account role</p><p className="mt-1 text-sm font-bold">{profile?.role ?? 'Learner'}</p></div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-heading text-base font-extrabold">Personal information</h3>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {[
              ['Full name', profile?.full_name ?? 'Not provided'],
              ['Phone number', profile?.phone ?? 'Not provided'],
              ['Account role', profile?.role ?? 'Not available'],
              ['Account ID', profile?.id ?? 'Not available'],
            ].map(([label, value]) => <div key={label}><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1.5 break-all text-sm font-semibold">{value}</p></div>)}
          </div>
          <p className="mt-7 rounded-xl bg-[#F4F6F9] p-4 text-xs leading-5 text-slate-500">Your profile information is loaded from your EKE learner account.</p>
        </div>
      </div>
    </>
  )
}

function SettingsSection({ preferences, onChange, onSave, saving }: {
  preferences: Preferences
  onChange: (value: Preferences) => void
  onSave: () => void
  saving: boolean
}) {
  return (
    <>
      <PageHeading eyebrow="Personalise your space" title="Settings" description="Manage your learner notification preferences." />
      <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-heading text-base font-extrabold">Notifications</h3>
        <p className="mt-1 text-xs text-slate-400">Choose the updates you would like to receive.</p>
        <ToggleRow title="Email updates" description="Receive important academy announcements." checked={preferences.email_updates} onChange={(checked) => onChange({ ...preferences, email_updates: checked })} />
        <ToggleRow title="Class reminders" description="Receive reminders before scheduled sessions." checked={preferences.class_reminders} onChange={(checked) => onChange({ ...preferences, class_reminders: checked })} />
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#008080]"><ShieldCheck size={16} /> Account security enabled</div>
          <p className="mt-2 text-xs leading-5 text-slate-500">Your account is protected by EKE Academy authentication and database access policies.</p>
        </div>
        <button onClick={onSave} disabled={saving} className="mt-6 rounded-full bg-[#1B365D] px-5 py-3 text-xs font-bold text-white hover:bg-[#008080] disabled:opacity-50">{saving ? 'Saving...' : 'Save preferences'}</button>
      </div>
    </>
  )
}

function ToggleRow({ title, description, checked, onChange }: {
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
      <div><p className="text-xs font-bold">{title}</p><p className="mt-1 text-[11px] text-slate-400">{description}</p></div>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-[#008080]' : 'bg-slate-300'}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <BookOpen size={25} className="mx-auto text-slate-300" />
      <p className="mt-3 text-xs leading-5 text-slate-500">{message}</p>
    </div>
  )
}

export default StudentDashboard
