import { BookOpen, Users, GraduationCap } from 'lucide-react'
import type { InstructorCourse } from './types'

interface InstructorOverviewProps {
  instructorName: string
  courses: InstructorCourse[]
  learnerCount: number
  loading: boolean
}

export default function InstructorOverview({
  instructorName,
  courses,
  learnerCount,
  loading,
}: InstructorOverviewProps) {
  const activeCourses = courses.filter(
    (course) => course.status?.toLowerCase() === 'active',
  ).length

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-slate-400">Instructor workspace</p>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Welcome, {instructorName}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage your assigned courses and enrolled learners.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Assigned courses</p>
              <p className="mt-3 text-3xl font-bold text-white">
                {loading ? '—' : courses.length}
              </p>
            </div>
            <div className="rounded-xl bg-teal-400/10 p-3 text-teal-300">
              <BookOpen size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Active courses</p>
              <p className="mt-3 text-3xl font-bold text-white">
                {loading ? '—' : activeCourses}
              </p>
            </div>
            <div className="rounded-xl bg-blue-400/10 p-3 text-blue-300">
              <GraduationCap size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Enrolled learners</p>
              <p className="mt-3 text-3xl font-bold text-white">
                {loading ? '—' : learnerCount}
              </p>
            </div>
            <div className="rounded-xl bg-purple-400/10 p-3 text-purple-300">
              <Users size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#111d30] p-6">
        <h2 className="text-lg font-semibold text-white">
          Your teaching workspace
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Your assigned courses and enrolled learners will appear here.
          Course materials, assessments, scheduling, attendance and messaging
          will be managed through their respective dashboard sections.
        </p>
      </div>
    </div>
  )
}