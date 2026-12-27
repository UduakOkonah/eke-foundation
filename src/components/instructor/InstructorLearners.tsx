
import { useEffect, useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse, InstructorLearner } from './types'

interface InstructorLearnersProps {
  courses: InstructorCourse[]
}

interface EnrollmentRow {
  course_id: string
  learner_id: string
  enrolled_at: string
}

interface ProfileRow {
  id: string
  full_name: string | null
  avatar_url: string | null
}

export default function InstructorLearners({
  courses,
}: InstructorLearnersProps) {
  const [learners, setLearners] = useState<InstructorLearner[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('all')

  const courseIds = useMemo(
    () => courses.map((course) => course.id),
    [courses],
  )

  useEffect(() => {
    let cancelled = false
    let loadingRequest = false

    const loadLearners = async () => {
      if (loadingRequest || cancelled) return

      loadingRequest = true

      try {
        if (courseIds.length === 0) {
          if (!cancelled) {
            setLearners([])
            setError('')
            setLoading(false)
          }
          return
        }

        const { data: enrollmentData, error: enrollmentError } =
          await supabase
            .from('course_enrollments')
            .select('course_id, learner_id, enrolled_at')
            .in('course_id', courseIds)

        if (enrollmentError) throw enrollmentError

        const enrollments = (enrollmentData || []) as EnrollmentRow[]

        const learnerIds = [
          ...new Set(enrollments.map((item) => item.learner_id)),
        ]

        if (learnerIds.length === 0) {
          if (!cancelled) {
            setLearners([])
            setError('')
          }
          return
        }

        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .in('id', learnerIds)

        if (profileError) throw profileError

        const profiles = (profileData || []) as ProfileRow[]

        const profileMap = new Map(
          profiles.map((profile) => [profile.id, profile]),
        )

        const results = enrollments
          .map((enrollment) => {
            const profile = profileMap.get(enrollment.learner_id)

            if (!profile) return null

            return {
              id: profile.id,
              full_name: profile.full_name || 'Name unavailable',
              avatar_url: profile.avatar_url,
              enrolled_at: enrollment.enrolled_at,
              course_id: enrollment.course_id,
            }
          })
          .filter(
            (learner): learner is InstructorLearner => learner !== null,
          )

        if (!cancelled) {
          setLearners(results)
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load enrolled learners.',
          )
        }
      } finally {
        loadingRequest = false

        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadLearners()

    const channel = supabase
      .channel('instructor-learners-enrollments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'course_enrollments',
        },
        () => {
          void loadLearners()
        },
      )
      .subscribe()

    return () => {
      cancelled = true
      void supabase.removeChannel(channel)
    }
  }, [courseIds])

  const uniqueLearners = Array.from(
    new Map(learners.map((learner) => [learner.id, learner])).values(),
  )

  const filteredLearners = learners.filter((learner) => {
    const matchesSearch = learner.full_name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCourse =
      selectedCourse === 'all' || learner.course_id === selectedCourse

    return matchesSearch && matchesCourse
  })

  const getCourseName = (courseId: string) =>
    courses.find((course) => course.id === courseId)?.title ||
    'Course unavailable'

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center text-slate-400">
        Loading enrolled learners...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Learners</h1>
        <p className="mt-2 text-sm text-slate-400">
          Learners enrolled in your assigned courses. New enrolments appear automatically.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <p className="text-sm text-slate-400">Unique learners</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {uniqueLearners.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <p className="text-sm text-slate-400">Course enrolments</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {learners.length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search learners..."
            className="w-full rounded-xl border border-white/10 bg-[#111d30] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-400"
          />
        </div>

        <select
          value={selectedCourse}
          onChange={(event) => setSelectedCourse(event.target.value)}
          className="rounded-xl border border-white/10 bg-[#111d30] px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
        >
          <option value="all">All assigned courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </div>

      {filteredLearners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111d30] p-10 text-center">
          <Users className="mx-auto text-slate-500" size={35} />

          <h2 className="mt-4 font-semibold text-white">
            No learners found
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {learners.length === 0
              ? 'No learners are currently enrolled in your assigned courses.'
              : 'Try changing your search or course filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111d30]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="border-b border-white/10 bg-white/[0.03]">
                <tr className="text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4 font-medium">Learner</th>
                  <th className="px-5 py-4 font-medium">Course</th>
                  <th className="px-5 py-4 font-medium">Enrolled</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {filteredLearners.map((learner) => (
                  <tr key={`${learner.id}-${learner.course_id}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {learner.avatar_url ? (
                          <img
                            src={learner.avatar_url}
                            alt=""
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-400/10 font-semibold text-teal-300">
                            {learner.full_name.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <span className="text-sm font-medium text-white">
                          {learner.full_name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {getCourseName(learner.course_id)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {learner.enrolled_at
                        ? new Date(
                            learner.enrolled_at,
                          ).toLocaleDateString()
                        : 'Unavailable'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
