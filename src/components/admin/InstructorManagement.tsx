
import { useEffect, useMemo, useState } from 'react'
import {
  UserRoundCheck,
  Search,
  Eye,
  X,
  BookOpen,
  RefreshCw,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Instructor = {
  id: string
  full_name: string
  phone: string | null
  role: string
  avatar_url: string | null
}

type CourseAssignment = {
  id: string
  instructor_id: string
  course_id: string
}

type Course = {
  id: string
  title: string
  status: string
}

export default function InstructorManagement() {
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [assignments, setAssignments] = useState<CourseAssignment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [search, setSearch] = useState('')
  const [selectedInstructor, setSelectedInstructor] =
    useState<Instructor | null>(null)

  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [removingId, setRemovingId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadInstructors = async () => {
      try {
        const [
          instructorResult,
          assignmentResult,
          courseResult,
        ] = await Promise.all([
          supabase
            .from('profiles')
            .select('id, full_name, phone, role, avatar_url')
            .eq('role', 'instructor')
            .order('full_name', { ascending: true }),

          supabase
            .from('course_instructors')
            .select('id, instructor_id, course_id'),

          supabase
            .from('courses')
            .select('id, title, status')
            .order('title', { ascending: true }),
        ])

        if (cancelled) return

        const loadError =
          instructorResult.error ??
          assignmentResult.error ??
          courseResult.error

        if (loadError) {
          setError(loadError.message)
          return
        }

        setInstructors(
          (instructorResult.data ?? []) as Instructor[]
        )

        setAssignments(
          (assignmentResult.data ?? []) as CourseAssignment[]
        )

        setCourses((courseResult.data ?? []) as Course[])
        setError('')
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load instructor information.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    const timer = window.setTimeout(() => {
      void loadInstructors()
    }, 0)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  const filteredInstructors = useMemo(() => {
    const term = search.trim().toLowerCase()

    return instructors.filter((instructor) => {
      return (
        instructor.full_name.toLowerCase().includes(term) ||
        (instructor.phone ?? '').toLowerCase().includes(term)
      )
    })
  }, [instructors, search])

  const getInstructorAssignments = (instructorId: string) => {
    return assignments.filter(
      (assignment) => assignment.instructor_id === instructorId
    )
  }

  const getCourseTitle = (courseId: string) => {
    return (
      courses.find((course) => course.id === courseId)?.title ??
      'Course unavailable'
    )
  }

  const availableCourses = courses.filter(
    (course) =>
      course.status === 'active' &&
      !assignments.some(
        (assignment) =>
          assignment.instructor_id === selectedInstructor?.id &&
          assignment.course_id === course.id
      )
  )

  const handleAssignCourse = async () => {
    if (!selectedInstructor || !selectedCourseId) {
      setError('Please select a course first.')
      return
    }

    const alreadyAssigned = assignments.some(
      (assignment) =>
        assignment.instructor_id === selectedInstructor.id &&
        assignment.course_id === selectedCourseId
    )

    if (alreadyAssigned) {
      setError('This course is already assigned to the instructor.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { data, error: insertError } = await supabase
        .from('course_instructors')
        .insert({
          instructor_id: selectedInstructor.id,
          course_id: selectedCourseId,
        })
        .select('id, instructor_id, course_id')
        .single()

      if (insertError) throw insertError

      setAssignments((current) => [...current, data as CourseAssignment])
      setSelectedCourseId('')
      setSuccess('Course assigned successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to assign this course.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveAssignment = async (assignment: CourseAssignment) => {
    const confirmed = window.confirm(
      `Remove ${getCourseTitle(assignment.course_id)} from this instructor?`
    )

    if (!confirmed) return

    setRemovingId(assignment.id)
    setError('')
    setSuccess('')

    try {
      const { error: deleteError } = await supabase
        .from('course_instructors')
        .delete()
        .eq('id', assignment.id)

      if (deleteError) throw deleteError

      setAssignments((current) =>
        current.filter((item) => item.id !== assignment.id)
      )

      setSuccess('Course assignment removed.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to remove this assignment.'
      )
    } finally {
      setRemovingId('')
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
            <UserRoundCheck size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#1B365D]">
              Instructor Management
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View instructors and manage their course assignments.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 p-4 text-sm text-teal-800">
            {success}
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
            placeholder="Search instructors by name or phone..."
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
              Loading instructors...
            </p>
          </div>
        ) : !error || instructors.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="pb-3">Instructor</th>
                  <th className="pb-3">Phone</th>
                  <th className="pb-3">Assigned Courses</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredInstructors.map((instructor) => (
                  <tr
                    key={instructor.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="py-4">
                      <p className="font-semibold text-[#1B365D]">
                        {instructor.full_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Instructor
                      </p>
                    </td>

                    <td className="py-4 text-slate-500">
                      {instructor.phone || 'Not provided'}
                    </td>

                    <td className="py-4">
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#008080]">
                        {getInstructorAssignments(instructor.id).length}
                      </span>
                    </td>

                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInstructor(instructor)
                          setSelectedCourseId('')
                          setError('')
                          setSuccess('')
                        }}
                        className="inline-flex items-center gap-2 font-semibold text-[#008080] hover:underline"
                      >
                        <Eye size={16} />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredInstructors.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-slate-400"
                    >
                      {search.trim()
                        ? 'No instructors match your search.'
                        : 'No instructor accounts have been created yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {selectedInstructor && (
        <div className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#008080]">
                Instructor Profile
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#1B365D]">
                {selectedInstructor.full_name}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedInstructor(null)
                setSelectedCourseId('')
                setError('')
                setSuccess('')
              }}
              aria-label="Close instructor profile"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Full Name</p>
              <p className="mt-1 font-semibold text-[#1B365D]">
                {selectedInstructor.full_name}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Phone Number</p>
              <p className="mt-1 font-semibold text-[#1B365D]">
                {selectedInstructor.phone || 'Not provided'}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Account Role</p>
              <p className="mt-1 font-semibold capitalize text-[#1B365D]">
                {selectedInstructor.role}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Assigned Courses</p>
              <p className="mt-1 font-semibold text-[#1B365D]">
                {getInstructorAssignments(selectedInstructor.id).length}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2">
              <BookOpen size={19} className="text-[#008080]" />
              <h4 className="font-bold text-[#1B365D]">
                Assigned Courses
              </h4>
            </div>

            <div className="mt-3 space-y-3">
              {getInstructorAssignments(selectedInstructor.id).map(
                (assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F4F6F9] p-4"
                  >
                    <p className="font-semibold text-[#1B365D]">
                      {getCourseTitle(assignment.course_id)}
                    </p>

                    <button
                      type="button"
                      onClick={() => void handleRemoveAssignment(assignment)}
                      disabled={removingId === assignment.id}
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removingId === assignment.id ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                      Remove
                    </button>
                  </div>
                )
              )}

              {getInstructorAssignments(selectedInstructor.id).length ===
                0 && (
                <p className="rounded-xl bg-[#F4F6F9] p-4 text-sm text-slate-500">
                  No courses have been assigned to this instructor yet.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h4 className="font-bold text-[#1B365D]">
              Assign a Course
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Select an active course to assign to this instructor.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <select
                value={selectedCourseId}
                onChange={(event) => setSelectedCourseId(event.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
              >
                <option value="">Select an active course</option>
                {availableCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => void handleAssignCourse()}
                disabled={!selectedCourseId || saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}
                Assign Course
              </button>
            </div>

            {availableCourses.length === 0 && (
              <p className="mt-3 text-xs text-slate-500">
                There are no additional active courses available to assign.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
