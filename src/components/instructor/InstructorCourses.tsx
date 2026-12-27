
import { BookOpen, ChevronRight } from 'lucide-react'
import type { InstructorCourse } from './types'

interface InstructorCoursesProps {
  courses: InstructorCourse[]
  loading: boolean
  onSelectCourse: (courseId: string) => void
}

export default function InstructorCourses({
  courses,
  loading,
  onSelectCourse,
}: InstructorCoursesProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center text-slate-400">
        Loading assigned courses...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Courses</h1>
        <p className="mt-2 text-sm text-slate-400">
          Courses assigned to you by the EKE Foundation administrator.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111d30] p-10 text-center">
          <BookOpen className="mx-auto text-slate-500" size={35} />
          <h2 className="mt-4 font-semibold text-white">
            No assigned courses
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Your assigned courses will appear here when the administrator assigns them.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="group rounded-2xl border border-white/10 bg-[#111d30] p-6 text-left transition hover:border-teal-400/50 hover:bg-[#16243a]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="rounded-xl bg-teal-400/10 p-3 text-teal-300">
                  <BookOpen size={22} />
                </div>

                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                  {course.status || 'Status unavailable'}
                </span>
              </div>

              <h2 className="mt-5 text-lg font-semibold text-white">
                {course.title}
              </h2>

              {course.category && (
                <p className="mt-1 text-xs text-teal-300">
                  {course.category}
                </p>
              )}

              <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                {course.description || 'No course description available.'}
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-sm text-slate-400">
                  View enrolled learners
                </span>
                <ChevronRight
                  size={18}
                  className="text-teal-300 transition group-hover:translate-x-1"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
