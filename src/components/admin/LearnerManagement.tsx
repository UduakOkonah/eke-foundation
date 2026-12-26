
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  Eye,
  X,
  BookOpen,
  RefreshCw,
  AlertCircle,
  History,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  CalendarDays,
  RefreshCcw,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Learner = {
  id: string
  full_name: string
  phone: string | null
  role: string
  avatar_url: string | null
}

type Enrollment = {
  id: string
  learner_id: string
  course_id: string
  enrolled_at: string | null
}

type Course = {
  id: string
  title: string
  category: string
  status: string
}

type Application = {
  id: string
  user_id: string | null
  application_number: string
  email: string
  status: string
  career_development_course: string | null
  skills_course: string | null
  submitted_at: string | null
  decision_note: string | null
}

type ChangeHistory = {
  id: string
  learner_id: string
  course_category: string
  old_course_id: string
  new_course_id: string
  changed_by: string
  reason: string
  changed_at: string
}

type AdminProfile = {
  id: string
  full_name: string
}

const formatDate = (value: string | null) => {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

const formatDateTime = (value: string) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export default function LearnerManagement() {
  const [learners, setLearners] = useState<Learner[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [history, setHistory] = useState<ChangeHistory[]>([])
  const [adminProfiles, setAdminProfiles] = useState<AdminProfile[]>([])

  const [search, setSearch] = useState('')
  const [selectedLearner, setSelectedLearner] =
    useState<Learner | null>(null)

  const [changeCategory, setChangeCategory] = useState<
    'Career Development' | 'Skills Training'
  >('Career Development')

  const [newCourseId, setNewCourseId] = useState('')
  const [changeReason, setChangeReason] = useState('')
  const [savingChange, setSavingChange] = useState(false)
  const [changeNotice, setChangeNotice] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [
        learnerResult,
        enrollmentResult,
        courseResult,
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, phone, role, avatar_url')
          .eq('role', 'learner')
          .order('full_name', { ascending: true }),

        supabase
          .from('course_enrollments')
          .select('id, learner_id, course_id, enrolled_at'),

        supabase
          .from('courses')
          .select('id, title, category, status'),
      ])

      const loadError =
        learnerResult.error ??
        enrollmentResult.error ??
        courseResult.error

      if (loadError) throw loadError

      const learnerData = (learnerResult.data ?? []) as Learner[]
      const enrollmentData =
        (enrollmentResult.data ?? []) as Enrollment[]
      const courseData = (courseResult.data ?? []) as Course[]

      setLearners(learnerData)
      setEnrollments(enrollmentData)
      setCourses(courseData)

      const learnerIds = learnerData.map((learner) => learner.id)

      if (learnerIds.length === 0) {
        setApplications([])
        setHistory([])
        setAdminProfiles([])
        return
      }

      const [applicationResult, historyResult] = await Promise.all([
        supabase
          .from('applications')
          .select(
            'id, user_id, application_number, email, status, career_development_course, skills_course, submitted_at, decision_note',
          )
          .in('user_id', learnerIds),

        supabase
          .from('learner_course_change_history')
          .select(
            'id, learner_id, course_category, old_course_id, new_course_id, changed_by, reason, changed_at',
          )
          .in('learner_id', learnerIds)
          .order('changed_at', { ascending: false }),
      ])

      if (applicationResult.error) throw applicationResult.error
      if (historyResult.error) throw historyResult.error

      const applicationData =
        (applicationResult.data ?? []) as Application[]

      const historyData =
        (historyResult.data ?? []) as ChangeHistory[]

      setApplications(applicationData)
      setHistory(historyData)

      const adminIds = [
        ...new Set(historyData.map((item) => item.changed_by)),
      ]

      if (adminIds.length > 0) {
        const { data: adminData, error: adminError } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', adminIds)

        if (adminError) throw adminError

        setAdminProfiles((adminData ?? []) as AdminProfile[])
      } else {
        setAdminProfiles([])
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load learner information.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      if (!cancelled) {
        await refreshData()
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [refreshData])

  const filteredLearners = useMemo(() => {
    const term = search.trim().toLowerCase()

    return learners.filter((learner) => {
      const application = applications.find(
        (item) => item.user_id === learner.id,
      )

      return (
        learner.full_name.toLowerCase().includes(term) ||
        (learner.phone ?? '').toLowerCase().includes(term) ||
        (application?.email ?? '').toLowerCase().includes(term) ||
        (application?.application_number ?? '')
          .toLowerCase()
          .includes(term)
      )
    })
  }, [learners, applications, search])

  const getLearnerEnrollments = (learnerId: string) =>
    enrollments.filter(
      (enrollment) => enrollment.learner_id === learnerId,
    )

  const getCourse = (courseId: string) =>
    courses.find((course) => course.id === courseId)

  const getCourseTitle = (courseId: string) =>
    getCourse(courseId)?.title ?? 'Course unavailable'

  const getLearnerApplication = (learnerId: string) =>
    applications.find((application) => application.user_id === learnerId)

  const getLearnerHistory = (learnerId: string) =>
    history.filter((item) => item.learner_id === learnerId)

  const getAdminName = (adminId: string) =>
    adminProfiles.find((profile) => profile.id === adminId)
      ?.full_name ?? 'Administrator'

  const availableCourses = courses.filter(
    (course) =>
      course.category === changeCategory &&
      course.status === 'active',
  )

  const selectedEnrollments = selectedLearner
    ? getLearnerEnrollments(selectedLearner.id)
    : []

  const selectedApplication = selectedLearner
    ? getLearnerApplication(selectedLearner.id)
    : undefined

  const selectedHistory = selectedLearner
    ? getLearnerHistory(selectedLearner.id)
    : []

  const currentCategoryEnrollment = selectedEnrollments.find(
    (enrollment) =>
      getCourse(enrollment.course_id)?.category === changeCategory,
  )

  const currentCategoryCourse = currentCategoryEnrollment
    ? getCourse(currentCategoryEnrollment.course_id)
    : undefined

  const handleSaveCourseChange = async () => {
    if (!selectedLearner || !newCourseId || !changeReason.trim()) {
      setError('Select a replacement course and provide a reason.')
      return
    }

    if (!currentCategoryEnrollment) {
      setError(
        `No existing ${changeCategory} enrolment was found for this learner.`,
      )
      return
    }

    if (currentCategoryEnrollment.course_id === newCourseId) {
      setError('The learner is already enrolled in this course.')
      return
    }

    setSavingChange(true)
    setError('')
    setChangeNotice('')

    try {
      const { data, error: changeError } = await supabase.rpc(
        'admin_change_learner_course',
        {
          p_learner_id: selectedLearner.id,
          p_course_category: changeCategory,
          p_new_course_id: newCourseId,
          p_reason: changeReason.trim(),
        },
      )

      if (changeError) throw changeError

      if (!data?.success) {
        throw new Error(
          data?.message ?? 'The course change could not be completed.',
        )
      }

      await refreshData()

      setChangeNotice(
        `${changeCategory} course updated successfully.`,
      )
      setChangeReason('')
      setNewCourseId('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update the learner course.',
      )
    } finally {
      setSavingChange(false)
    }
  }

  const openLearnerProfile = (learner: Learner) => {
    setSelectedLearner(learner)
    setChangeCategory('Career Development')
    setNewCourseId('')
    setChangeReason('')
    setChangeNotice('')
    setError('')
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
              <Users size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#1B365D]">
                Learner Management
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage learner profiles, admissions and course enrolments.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCcw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="relative mt-6">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, phone, email or application number..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#008080]"
          />
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-[#008080]"
            />
            <p className="mt-3 text-sm text-slate-500">
              Loading learners...
            </p>
          </div>
        ) : !error ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="pb-3">Learner</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Phone</th>
                  <th className="pb-3">Courses</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredLearners.map((learner) => {
                  const application = getLearnerApplication(learner.id)
                  const courseCount = getLearnerEnrollments(
                    learner.id,
                  ).length

                  return (
                    <tr
                      key={learner.id}
                      className="border-b border-slate-50 last:border-0"
                    >
                      <td className="py-4">
                        <p className="font-semibold text-[#1B365D]">
                          {learner.full_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {application?.application_number ?? 'No linked application'}
                        </p>
                      </td>

                      <td className="py-4 text-slate-500">
                        {application?.email ?? 'Not available'}
                      </td>

                      <td className="py-4 text-slate-500">
                        {learner.phone || 'Not provided'}
                      </td>

                      <td className="py-4">
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#008080]">
                          {courseCount} / 3
                        </span>
                      </td>

                      <td className="py-4">
                        <button
                          type="button"
                          onClick={() => openLearnerProfile(learner)}
                          className="inline-flex items-center gap-2 font-semibold text-[#008080] hover:underline"
                        >
                          <Eye size={16} />
                          View Profile
                        </button>
                      </td>
                    </tr>
                  )
                })}

                {filteredLearners.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-slate-400"
                    >
                      {search.trim()
                        ? 'No learners match your search.'
                        : 'No learner accounts have been created yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {selectedLearner && (
        <div className="space-y-5 rounded-2xl border border-teal-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#008080]">
                Learner Profile
              </p>

              <h3 className="mt-2 text-xl font-bold text-[#1B365D]">
                {selectedLearner.full_name}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Registered learner account
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedLearner(null)}
              aria-label="Close learner profile"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Users size={15} />
                <p className="text-xs">Full Name</p>
              </div>
              <p className="mt-2 font-semibold text-[#1B365D]">
                {selectedLearner.full_name}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Phone size={15} />
                <p className="text-xs">Phone Number</p>
              </div>
              <p className="mt-2 font-semibold text-[#1B365D]">
                {selectedLearner.phone || 'Not provided'}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Mail size={15} />
                <p className="text-xs">Email Address</p>
              </div>
              <p className="mt-2 break-all font-semibold text-[#1B365D]">
                {selectedApplication?.email ?? 'Not available'}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Account Role</p>
              <p className="mt-2 font-semibold capitalize text-[#1B365D]">
                {selectedLearner.role}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Course Enrolments</p>
              <p className="mt-2 font-semibold text-[#1B365D]">
                {selectedEnrollments.length} / 3
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Application Status</p>
              <p className="mt-2 font-semibold text-[#1B365D]">
                {selectedApplication?.status ?? 'No linked application'}
              </p>
            </div>
          </div>

          {selectedApplication && (
            <div className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center gap-2">
                <GraduationCap size={19} className="text-[#008080]" />
                <h4 className="font-bold text-[#1B365D]">
                  Admission Details
                </h4>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400">
                    Application Number
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                    {selectedApplication.application_number}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Application Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                    {formatDate(selectedApplication.submitted_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Selected Career Course
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                    {selectedApplication.career_development_course || 'Not specified'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Selected Skills Course
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                    {selectedApplication.skills_course || 'Not specified'}
                  </p>
                </div>
              </div>

              {selectedApplication.decision_note && (
                <div className="mt-4 rounded-lg bg-[#F4F6F9] p-3">
                  <p className="text-xs text-slate-400">
                    Admission Note
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedApplication.decision_note}
                  </p>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <BookOpen size={19} className="text-[#008080]" />
              <h4 className="font-bold text-[#1B365D]">
                Enrolled Courses
              </h4>
            </div>

            <div className="mt-3 space-y-3">
              {selectedEnrollments.map((enrollment) => {
                const course = getCourse(enrollment.course_id)
                const isBibleStudy =
                  course?.category === 'Bible Study'

                return (
                  <div
                    key={enrollment.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F4F6F9] p-4"
                  >
                    <div>
                      <p className="font-semibold text-[#1B365D]">
                        {getCourseTitle(enrollment.course_id)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {course?.category ?? 'Course'}
                        {' · '}
                        Enrolled {formatDate(enrollment.enrolled_at)}
                      </p>
                    </div>

                    {isBibleStudy ? (
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        Compulsory
                      </span>
                    ) : (
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#008080]">
                        Active enrolment
                      </span>
                    )}
                  </div>
                )
              })}

              {selectedEnrollments.length === 0 && (
                <p className="rounded-xl bg-[#F4F6F9] p-4 text-sm text-slate-500">
                  This learner has no course enrolments yet.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-teal-100 p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <RefreshCcw size={19} className="text-[#008080]" />
              <h4 className="font-bold text-[#1B365D]">
                Change Learner Course
              </h4>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Replace a learner's career or skills course. Bible Study
              cannot be changed here.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Course Category
                </label>

                <select
                  value={changeCategory}
                  onChange={(event) => {
                    setChangeCategory(
                      event.target.value as
                        | 'Career Development'
                        | 'Skills Training',
                    )
                    setNewCourseId('')
                    setError('')
                    setChangeNotice('')
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#008080]"
                >
                  <option value="Career Development">
                    Career Development
                  </option>
                  <option value="Skills Training">
                    Skills Training
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Replacement Course
                </label>

                <select
                  value={newCourseId}
                  onChange={(event) => setNewCourseId(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#008080]"
                >
                  <option value="">Select a course</option>
                  {availableCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs font-semibold uppercase text-slate-400">
                Current {changeCategory} Course
              </p>
              <p className="mt-1 font-semibold text-[#1B365D]">
                {currentCategoryCourse?.title ?? 'No course enrolled'}
              </p>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold text-slate-600">
                Reason for Change
              </label>

              <textarea
                value={changeReason}
                onChange={(event) => setChangeReason(event.target.value)}
                rows={3}
                placeholder="Explain why this learner's course is being changed..."
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleSaveCourseChange()}
              disabled={
                savingChange ||
                !newCourseId ||
                !changeReason.trim() ||
                !currentCategoryEnrollment
              }
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#006b6b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingChange ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <ArrowRight size={16} />
              )}
              {savingChange ? 'Updating Course...' : 'Save Course Change'}
            </button>

            {changeNotice && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-green-100 bg-green-50 p-3 text-sm text-green-800">
                <CheckCircle2 size={18} className="shrink-0" />
                <p>{changeNotice}</p>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <History size={19} className="text-[#008080]" />
              <h4 className="font-bold text-[#1B365D]">
                Course Change History
              </h4>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Permanent records of course changes made by administrators.
            </p>

            <div className="mt-3 space-y-3">
              {selectedHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#008080]">
                      {item.course_category}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays size={13} />
                      {formatDateTime(item.changed_at)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium text-slate-500">
                      {getCourseTitle(item.old_course_id)}
                    </span>
                    <ArrowRight size={15} className="text-[#008080]" />
                    <span className="font-semibold text-[#1B365D]">
                      {getCourseTitle(item.new_course_id)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    <span className="font-semibold">Reason: </span>
                    {item.reason}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Changed by {getAdminName(item.changed_by)}
                  </p>
                </div>
              ))}

              {selectedHistory.length === 0 && (
                <p className="rounded-xl bg-[#F4F6F9] p-4 text-sm text-slate-500">
                  No course changes have been recorded for this learner.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
