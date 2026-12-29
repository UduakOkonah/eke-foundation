
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Users,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

import InstructorOverview from '../components/instructor/InstructorOverview'
import InstructorCourses from '../components/instructor/InstructorCourses'
import InstructorLearners from '../components/instructor/InstructorLearners'
import InstructorContent from '../components/instructor/InstructorContent'
import InstructorAssessments from '../components/instructor/InstructorAssessments'
import InstructorSubmissions from '../components/instructor/InstructorSubmissions'
import InstructorSchedule from '../components/instructor/InstructorSchedule'
import InstructorAgreementPage from '../components/instructor/InstructorAgreementPage'
import InstructorAttendance from '../components/instructor/CourseAttendance'
import BibleClassAttendance from '../components/instructor/BibleClassAttendance'

import type { InstructorCourse } from '../components/instructor/types'

const AGREEMENT_VERSION = 'EKE-INSTRUCTOR-2026-12-29-V1'

type EngagementType = 'paid' | 'volunteer'

type DashboardSection =
  | 'overview'
  | 'courses'
  | 'learners'
  | 'content'
  | 'assessments'
  | 'submissions'
  | 'schedule'
  | 'attendance'

interface InstructorProfile {
  id: string
  full_name: string | null
  avatar_url: string | null
}

interface CourseAssignment {
  course_id: string
}

const navigation: {
  id: DashboardSection
  label: string
  icon: typeof LayoutDashboard
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'learners', label: 'My Learners', icon: Users },
  { id: 'content', label: 'Course Content', icon: FileText },
  { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
  { id: 'submissions', label: 'Submissions & Grading', icon: GraduationCap },
  { id: 'schedule', label: 'Schedule & Tasks', icon: CalendarDays },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
]

export default function InstructorDashboard() {
  const [profile, setProfile] = useState<InstructorProfile | null>(null)
  const [courses, setCourses] = useState<InstructorCourse[]>([])
  const [learnerCount, setLearnerCount] = useState(0)
  const [engagementType, setEngagementType] =
    useState<EngagementType | null>(null)

  const [agreementAccepted, setAgreementAccepted] = useState(false)
  const [activeSection, setActiveSection] =
    useState<DashboardSection>('overview')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        window.location.replace('/login')
        return
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(
          'id, full_name, avatar_url, role, instructor_engagement_type',
        )
        .eq('id', user.id)
        .single()

      if (profileError) throw profileError

      if (profileData.role?.toLowerCase() !== 'instructor') {
        throw new Error('This account does not have an instructor role.')
      }

      setProfile({
        id: profileData.id,
        full_name: profileData.full_name,
        avatar_url: profileData.avatar_url,
      })

      const assignedEngagement = profileData.instructor_engagement_type

      if (
        assignedEngagement === 'paid' ||
        assignedEngagement === 'volunteer'
      ) {
        setEngagementType(assignedEngagement)
      } else {
        setEngagementType(null)
      }

      const { data: acceptanceData, error: acceptanceError } =
        await supabase
          .from('instructor_agreement_acceptances')
          .select('id')
          .eq('instructor_id', user.id)
          .eq('agreement_version', AGREEMENT_VERSION)
          .maybeSingle()

      if (acceptanceError) throw acceptanceError

      setAgreementAccepted(Boolean(acceptanceData))

      const { data: assignmentData, error: assignmentError } =
        await supabase
          .from('course_instructors')
          .select('course_id')
          .eq('instructor_id', user.id)

      if (assignmentError) throw assignmentError

      const assignments = (assignmentData || []) as CourseAssignment[]

      const courseIds = [
        ...new Set(assignments.map(assignment => assignment.course_id)),
      ]

      if (courseIds.length === 0) {
        setCourses([])
        setLearnerCount(0)
        return
      }

      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('id, title, description, category, status')
        .in('id', courseIds)
        .order('title', { ascending: true })

      if (courseError) throw courseError

      const assignedCourses = (courseData || []) as InstructorCourse[]

      setCourses(assignedCourses)

      const { data: enrollmentData, error: enrollmentError } =
        await supabase
          .from('course_enrollments')
          .select('learner_id')
          .in('course_id', courseIds)

      if (enrollmentError) throw enrollmentError

      const uniqueLearnerIds = new Set(
        (enrollmentData || []).map(enrollment => enrollment.learner_id),
      )

      setLearnerCount(uniqueLearnerIds.size)
    } catch (err) {
      setProfile(null)
      setCourses([])
      setLearnerCount(0)
      setAgreementAccepted(false)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load the instructor dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const initializeDashboard = async () => {
      await Promise.resolve()

      if (!cancelled) {
        await loadDashboard()
      }
    }

    void initializeDashboard()

    return () => {
      cancelled = true
    }
  }, [loadDashboard])

  const handleRefresh = async () => {
    await loadDashboard()
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    setError('')

    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      setError(signOutError.message)
      setSigningOut(false)
      return
    }

    window.location.replace('/login')
  }

  const navigate = (section: DashboardSection) => {
    setActiveSection(section)
    setMobileMenuOpen(false)
  }

  const instructorName = profile?.full_name || 'Instructor'

  const isSkillsTrainingInstructor = courses.some(
    course =>
      String(course.category || '').trim().toLowerCase() ===
      'skills training',
  )

  const effectiveEngagementType = isSkillsTrainingInstructor
    ? 'paid'
    : engagementType

  const regularCourses = useMemo(
    () =>
      courses.filter(
        course =>
          String(course.category || '').trim().toLowerCase() !==
          'bible study',
      ),
    [courses],
  )

  const bibleCourses = useMemo(
    () =>
      courses.filter(
        course =>
          String(course.category || '').trim().toLowerCase() ===
          'bible study',
      ),
    [courses],
  )

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 overflow-hidden bg-[#0b1424] text-white">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-teal-300/20 border-t-teal-300" />
        <p className="text-sm text-slate-400">
          Loading your instructor workspace...
        </p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1424] p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center">
          <GraduationCap size={35} className="mx-auto text-slate-500" />

          <h2 className="mt-4 font-semibold">
            Instructor workspace unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {error ||
              'Sign in with an authorised instructor account to continue.'}
          </p>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className="mt-6 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-50"
          >
            {signingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </div>
    )
  }

  if (!agreementAccepted) {
    return (
      <InstructorAgreementPage
        instructorName={instructorName}
        courseTitles={courses.map(course => course.title)}
        engagementType={effectiveEngagementType}
        isSkillsTrainingInstructor={isSkillsTrainingInstructor}
        onAccepted={() => {
          setAgreementAccepted(true)
          setError('')
        }}
      />
    )
  }

  return (
    <div className="h-screen overflow-hidden bg-[#0b1424] text-white">
      <div className="flex h-full overflow-hidden">
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col border-r border-white/10 bg-[#101c30] transition-transform duration-300 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
            <div>
              <h2 className="text-xl font-bold tracking-wide text-white">
                EKE <span className="text-teal-300">FOUNDATION</span>
              </h2>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Instructor Portal
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
          </div>

          <div className="shrink-0 border-b border-white/10 p-5">
            <div className="flex items-center gap-3">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Instructor profile"
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-400/10 text-lg font-bold text-teal-300">
                  {instructorName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {instructorName}
                </p>
                <p className="mt-1 text-xs text-slate-400">Instructor</p>
              </div>
            </div>
          </div>

          <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Workspace
            </p>

            {navigation.map(item => {
              const Icon = item.icon
              const active = activeSection === item.id

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    active
                      ? 'bg-teal-400/10 text-teal-300'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="shrink-0 border-t border-white/10 p-4">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
            >
              <LogOut size={19} />
              {signingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-30 flex h-20 shrink-0 items-center justify-between border-b border-white/10 bg-[#0b1424]/95 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-sm font-semibold text-white">
                  Instructor Dashboard
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  EKE Foundation Learning Platform
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              <RefreshCw
                size={15}
                className={loading ? 'animate-spin' : ''}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-7xl p-4 sm:p-7 lg:p-9">
              {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                  <Activity size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Dashboard error</p>
                    <p className="mt-1">{error}</p>
                  </div>
                </div>
              )}

              {activeSection === 'overview' && (
                <InstructorOverview
                  instructorName={instructorName}
                  courses={courses}
                  learnerCount={learnerCount}
                  loading={loading}
                />
              )}

              {activeSection === 'courses' && (
                <InstructorCourses
                  courses={courses}
                  loading={loading}
                  onSelectCourse={() => navigate('learners')}
                />
              )}

              {activeSection === 'learners' && (
                <InstructorLearners courses={courses} />
              )}

              {activeSection === 'content' && (
                <InstructorContent courses={courses} />
              )}

              {activeSection === 'assessments' && (
                <InstructorAssessments courses={courses} />
              )}

              {activeSection === 'submissions' && (
                <InstructorSubmissions courses={courses} />
              )}

              {activeSection === 'schedule' && (
                <InstructorSchedule courses={courses} />
              )}

              {activeSection === 'attendance' && (
                <div className="space-y-8">
                  <div>
                    <h1 className="text-2xl font-bold text-white">
                      Attendance Management
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                      Manage attendance for your scheduled courses and the
                      shared weekly Bible Class.
                    </p>
                  </div>

                  {regularCourses.length > 0 && (
                    <div className="rounded-2xl border border-white/10 bg-[#111d30] p-4 sm:p-6">
                      <InstructorAttendance courses={regularCourses} />
                    </div>
                  )}

                  {bibleCourses.length > 0 && (
                    <div className="rounded-2xl border border-white/10 bg-[#111d30] p-4 sm:p-6">
                      <BibleClassAttendance courses={bibleCourses} />
                    </div>
                  )}

                  {regularCourses.length === 0 && bibleCourses.length === 0 && (
                    <div className="rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center">
                      <ClipboardCheck className="mx-auto h-9 w-9 text-slate-500" />
                      <h2 className="mt-3 font-semibold text-white">
                        No assigned courses
                      </h2>
                      <p className="mt-2 text-sm text-slate-400">
                        Attendance interfaces will appear when courses are
                        assigned to you.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
