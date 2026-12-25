
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  BookOpen,
  Search,
  Eye,
  X,
  Users,
  UserRoundCheck,
  RefreshCw,
  AlertCircle,
  Plus,
  Pencil,
  Archive,
  Save,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type CourseStatus = 'active' | 'inactive' | 'archived'

type Course = {
  id: string
  title: string
  description: string | null
  category: string | null
  status: CourseStatus
}

type CourseAssignment = {
  id: string
  course_id: string
  instructor_id: string
}

type Enrollment = {
  id: string
  course_id: string
  learner_id: string
}

type Profile = {
  id: string
  full_name: string | null
}

type CourseForm = {
  title: string
  description: string
  category: string
  status: CourseStatus
}

const emptyForm: CourseForm = {
  title: '',
  description: '',
  category: '',
  status: 'active',
}

const statusStyles: Record<CourseStatus, string> = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-amber-100 text-amber-700',
  archived: 'bg-slate-100 text-slate-600',
}

export default function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([])
  const [assignments, setAssignments] = useState<CourseAssignment[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])

  const [search, setSearch] = useState('')
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [form, setForm] = useState<CourseForm>(emptyForm)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  // Initial data loading.
  useEffect(() => {
    let isMounted = true

    const fetchData = async () => {
      try {
        const [
          courseResult,
          assignmentResult,
          enrollmentResult,
          profileResult,
        ] = await Promise.all([
          supabase
            .from('courses')
            .select('id, title, description, category, status')
            .order('title', { ascending: true }),

          supabase
            .from('course_instructors')
            .select('id, course_id, instructor_id'),

          supabase
            .from('course_enrollments')
            .select('id, course_id, learner_id'),

          supabase
            .from('profiles')
            .select('id, full_name')
            .eq('role', 'instructor'),
        ])

        const loadError =
          courseResult.error ??
          assignmentResult.error ??
          enrollmentResult.error ??
          profileResult.error

        if (loadError) throw loadError

        if (!isMounted) return

        setCourses((courseResult.data ?? []) as Course[])
        setAssignments(
          (assignmentResult.data ?? []) as CourseAssignment[],
        )
        setEnrollments(
          (enrollmentResult.data ?? []) as Enrollment[],
        )
        setProfiles((profileResult.data ?? []) as Profile[])
        setError('')
      } catch (err) {
        if (!isMounted) return

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load course information.',
        )
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    void fetchData()

    return () => {
      isMounted = false
    }
  }, [])

  // Reusable data refresh after creating or updating a course.
  const loadData = useCallback(async () => {
    try {
      const [
        courseResult,
        assignmentResult,
        enrollmentResult,
        profileResult,
      ] = await Promise.all([
        supabase
          .from('courses')
          .select('id, title, description, category, status')
          .order('title', { ascending: true }),

        supabase
          .from('course_instructors')
          .select('id, course_id, instructor_id'),

        supabase
          .from('course_enrollments')
          .select('id, course_id, learner_id'),

        supabase
          .from('profiles')
          .select('id, full_name')
          .eq('role', 'instructor'),
      ])

      const loadError =
        courseResult.error ??
        assignmentResult.error ??
        enrollmentResult.error ??
        profileResult.error

      if (loadError) throw loadError

      const loadedCourses = (courseResult.data ?? []) as Course[]

      setCourses(loadedCourses)
      setAssignments(
        (assignmentResult.data ?? []) as CourseAssignment[],
      )
      setEnrollments(
        (enrollmentResult.data ?? []) as Enrollment[],
      )
      setProfiles((profileResult.data ?? []) as Profile[])

      setSelectedCourse((current) =>
        current
          ? loadedCourses.find((course) => course.id === current.id) ?? null
          : null,
      )

      setError('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to refresh course information.',
      )
    }
  }, [])

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase()

    return courses.filter(
      (course) =>
        course.title.toLowerCase().includes(term) ||
        (course.category ?? '').toLowerCase().includes(term),
    )
  }, [courses, search])

  const getAssignments = (courseId: string) =>
    assignments.filter((item) => item.course_id === courseId)

  const getEnrollments = (courseId: string) =>
    enrollments.filter((item) => item.course_id === courseId)

  const getInstructorName = (instructorId: string) =>
    profiles.find((profile) => profile.id === instructorId)
      ?.full_name ?? 'Instructor unavailable'

  const openCreateForm = () => {
    setEditingCourse(null)
    setForm(emptyForm)
    setFormError('')
    setSuccess('')
    setFormOpen(true)
  }

  const openEditForm = (course: Course) => {
    setEditingCourse(course)
    setForm({
      title: course.title,
      description: course.description ?? '',
      category: course.category ?? '',
      status: course.status,
    })
    setFormError('')
    setSuccess('')
    setFormOpen(true)
  }

  const closeForm = () => {
    if (saving) return

    setFormOpen(false)
    setEditingCourse(null)
    setForm(emptyForm)
    setFormError('')
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setSuccess('')

    const title = form.title.trim()

    if (!title) {
      setFormError('Please enter a course title.')
      return
    }

    setSaving(true)

    try {
      if (editingCourse) {
        const { error: updateError } = await supabase
          .from('courses')
          .update({
            title,
            description: form.description.trim() || null,
            category: form.category.trim() || null,
            status: form.status,
          })
          .eq('id', editingCourse.id)

        if (updateError) throw updateError

        setSuccess('Course updated successfully.')
      } else {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError

        if (!user) {
          throw new Error('Your session has expired. Please sign in again.')
        }

        const { error: insertError } = await supabase
          .from('courses')
          .insert({
            title,
            description: form.description.trim() || null,
            category: form.category.trim() || null,
            status: form.status,
            created_by: user.id,
          })

        if (insertError) throw insertError

        setSuccess('Course created successfully.')
      }

      setFormOpen(false)
      setEditingCourse(null)
      setForm(emptyForm)

      await loadData()
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to save the course.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (
    course: Course,
    status: CourseStatus,
  ) => {
    const action =
      status === 'archived'
        ? 'archive'
        : status === 'active'
          ? 'activate'
          : 'deactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${course.title}"?`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const { error: updateError } = await supabase
        .from('courses')
        .update({ status })
        .eq('id', course.id)

      if (updateError) throw updateError

      const successMessage =
        status === 'archived'
          ? 'Course archived successfully.'
          : status === 'active'
            ? 'Course activated successfully.'
            : 'Course deactivated successfully.'

      setSuccess(successMessage)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update course status.',
      )
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
              <BookOpen size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#1B365D]">
                Course Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Create, update and manage foundation courses.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B365D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#254777]"
          >
            <Plus size={18} />
            Add Course
          </button>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSave}
            className="mt-6 space-y-4 rounded-2xl border border-teal-100 bg-[#F8FAFC] p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-[#1B365D]">
                {editingCourse ? 'Edit Course' : 'Create New Course'}
              </h3>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close course form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={17} className="shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <div>
              <label
                htmlFor="course-title"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Course Title *
              </label>

              <input
                id="course-title"
                required
                maxLength={150}
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="Enter course title"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="course-category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Category
                </label>

                <input
                  id="course-category"
                  maxLength={100}
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                  placeholder="e.g. Technology"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                />
              </div>

              <div>
                <label
                  htmlFor="course-status"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Course Status
                </label>

                <select
                  id="course-status"
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value as CourseStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="course-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="course-description"
                rows={4}
                maxLength={2000}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Describe what learners will study..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving
                  ? 'Saving...'
                  : editingCourse
                    ? 'Save Changes'
                    : 'Create Course'}
              </button>
            </div>
          </form>
        )}

        <div className="relative mt-6">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by course title or category..."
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
              Loading courses...
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="pb-3">Course</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Learners</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCourses.map((course) => (
                  <tr
                    key={course.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="py-4 pr-3 font-semibold text-[#1B365D]">
                      {course.title}
                    </td>

                    <td className="py-4 pr-3 text-slate-500">
                      {course.category || 'Not specified'}
                    </td>

                    <td className="py-4 pr-3 text-slate-500">
                      {getEnrollments(course.id).length}
                    </td>

                    <td className="py-4 pr-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[course.status] ??
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>

                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedCourse(course)}
                          title="View course"
                          className="text-[#008080] hover:text-teal-700"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditForm(course)}
                          title="Edit course"
                          className="text-[#1B365D] hover:text-blue-700"
                        >
                          <Pencil size={17} />
                        </button>

                        {course.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleStatusChange(course, 'archived')
                            }
                            title="Archive course"
                            className="text-amber-600 hover:text-amber-800"
                          >
                            <Archive size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCourses.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-slate-400"
                    >
                      {search.trim()
                        ? 'No courses match your search.'
                        : 'No courses have been created yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCourse && (
        <div className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#008080]">
                Course Details
              </p>

              <h3 className="mt-2 text-xl font-bold text-[#1B365D]">
                {selectedCourse.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCourse(null)}
              aria-label="Close course details"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ['Category', selectedCourse.category],
              ['Status', selectedCourse.status],
              [
                'Enrolled Learners',
                String(getEnrollments(selectedCourse.id).length),
              ],
              [
                'Assigned Instructors',
                String(getAssignments(selectedCourse.id).length),
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl bg-[#F4F6F9] p-4"
              >
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-1 font-semibold capitalize text-[#1B365D]">
                  {value || 'Not specified'}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-slate-400">Description</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {selectedCourse.description || 'No description provided.'}
            </p>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2">
              <UserRoundCheck size={19} className="text-[#008080]" />
              <h4 className="font-bold text-[#1B365D]">
                Assigned Instructors
              </h4>
            </div>

            <div className="mt-3 space-y-2">
              {getAssignments(selectedCourse.id).map((assignment) => (
                <div
                  key={assignment.id}
                  className="rounded-xl bg-[#F4F6F9] p-4 text-sm font-semibold text-[#1B365D]"
                >
                  {getInstructorName(assignment.instructor_id)}
                </div>
              ))}

              {getAssignments(selectedCourse.id).length === 0 && (
                <p className="rounded-xl bg-[#F4F6F9] p-4 text-sm text-slate-500">
                  No instructors have been assigned to this course yet.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users size={18} className="text-[#008080]" />
              {getEnrollments(selectedCourse.id).length} learner enrolments
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedCourse.status === 'inactive' && (
                <button
                  type="button"
                  onClick={() =>
                    void handleStatusChange(selectedCourse, 'active')
                  }
                  className="rounded-lg bg-green-100 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-200"
                >
                  Activate
                </button>
              )}

              {selectedCourse.status === 'active' && (
                <button
                  type="button"
                  onClick={() =>
                    void handleStatusChange(selectedCourse, 'inactive')
                  }
                  className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-200"
                >
                  Deactivate
                </button>
              )}

              {selectedCourse.status !== 'archived' && (
                <button
                  type="button"
                  onClick={() => openEditForm(selectedCourse)}
                  className="rounded-lg bg-[#1B365D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#254777]"
                >
                  Edit Course
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
