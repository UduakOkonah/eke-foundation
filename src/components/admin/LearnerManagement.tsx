import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  Eye,
  X,
  BookOpen,
  RefreshCw,
  AlertCircle,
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
}

const formatEnrollmentDate = (value: string | null) => {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default function LearnerManagement() {
  const [learners, setLearners] = useState<Learner[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [courses, setCourses] = useState<Course[]>([])

  const [search, setSearch] = useState('')
  const [selectedLearner, setSelectedLearner] =
    useState<Learner | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadLearners = async () => {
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
          .select('id, title'),
      ])

      if (cancelled) return

      const loadError =
        learnerResult.error ??
        enrollmentResult.error ??
        courseResult.error

      if (loadError) {
        setError(loadError.message)
        setLoading(false)
        return
      }

      setLearners((learnerResult.data ?? []) as Learner[])
      setEnrollments(
        (enrollmentResult.data ?? []) as Enrollment[]
      )
      setCourses((courseResult.data ?? []) as Course[])
      setLoading(false)
    }

    const timer = window.setTimeout(() => {
      void loadLearners()
    }, 0)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  const filteredLearners = useMemo(() => {
    const term = search.trim().toLowerCase()

    return learners.filter((learner) => {
      return (
        learner.full_name.toLowerCase().includes(term) ||
        (learner.phone ?? '').toLowerCase().includes(term)
      )
    })
  }, [learners, search])

  const getLearnerEnrollments = (learnerId: string) => {
    return enrollments.filter(
      (enrollment) => enrollment.learner_id === learnerId
    )
  }

  const getCourseTitle = (courseId: string) => {
    return (
      courses.find((course) => course.id === courseId)?.title ??
      'Course unavailable'
    )
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
            <Users size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#1B365D]">
              Learner Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View registered learners and their course
              enrolments.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle
              size={18}
              className="shrink-0"
            />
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
            placeholder="Search learners by name or phone..."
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
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="pb-3">Learner</th>
                  <th className="pb-3">Phone</th>
                  <th className="pb-3">Courses</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredLearners.map((learner) => (
                  <tr
                    key={learner.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="py-4">
                      <p className="font-semibold text-[#1B365D]">
                        {learner.full_name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Learner
                      </p>
                    </td>

                    <td className="py-4 text-slate-500">
                      {learner.phone || 'Not provided'}
                    </td>

                    <td className="py-4">
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#008080]">
                        {getLearnerEnrollments(learner.id).length}
                      </span>
                    </td>

                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedLearner(learner)}
                        className="inline-flex items-center gap-2 font-semibold text-[#008080] hover:underline"
                      >
                        <Eye size={16} />
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredLearners.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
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
        <div className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#008080]">
                Learner Profile
              </p>

              <h3 className="mt-2 text-xl font-bold text-[#1B365D]">
                {selectedLearner.full_name}
              </h3>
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

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">
                Full Name
              </p>

              <p className="mt-1 font-semibold text-[#1B365D]">
                {selectedLearner.full_name}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">
                Phone Number
              </p>

              <p className="mt-1 font-semibold text-[#1B365D]">
                {selectedLearner.phone || 'Not provided'}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">
                Account Role
              </p>

              <p className="mt-1 font-semibold capitalize text-[#1B365D]">
                {selectedLearner.role}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">
                Course Enrolments
              </p>

              <p className="mt-1 font-semibold text-[#1B365D]">
                {
                  getLearnerEnrollments(selectedLearner.id)
                    .length
                }
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2">
              <BookOpen
                size={19}
                className="text-[#008080]"
              />

              <h4 className="font-bold text-[#1B365D]">
                Enrolled Courses
              </h4>
            </div>

            <div className="mt-3 space-y-3">
              {getLearnerEnrollments(selectedLearner.id).map(
                (enrollment) => (
                  <div
                    key={enrollment.id}
                    className="rounded-xl border border-slate-100 bg-[#F4F6F9] p-4"
                  >
                    <p className="font-semibold text-[#1B365D]">
                      {getCourseTitle(enrollment.course_id)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Enrolled:{' '}
                      {formatEnrollmentDate(
                        enrollment.enrolled_at
                      )}
                    </p>
                  </div>
                )
              )}

              {getLearnerEnrollments(selectedLearner.id)
                .length === 0 && (
                <p className="rounded-xl bg-[#F4F6F9] p-4 text-sm text-slate-500">
                  This learner has no course enrolments yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}