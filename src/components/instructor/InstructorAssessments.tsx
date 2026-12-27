
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  X,
  ClipboardList,
  CircleHelp,
  GraduationCap,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse } from './types'

interface InstructorAssessmentsProps {
  courses: InstructorCourse[]
}

type AssessmentType = 'quiz' | 'test' | 'assignment'
type AssessmentStatus = 'draft' | 'published' | 'closed'
type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'short_answer'
  | 'essay'

interface Assessment {
  id: string
  course_id: string
  created_by: string
  title: string
  description: string | null
  instructions: string | null
  assessment_type: AssessmentType
  status: AssessmentStatus
  opens_at: string | null
  due_at: string | null
  duration_minutes: number | null
  total_marks: number
  created_at: string
}

interface AssessmentQuestion {
  id: string
  assessment_id: string
  question_text: string
  question_type: QuestionType
  options: string[] | null
  marks: number
  position: number
}

const emptyAssessmentForm = {
  title: '',
  description: '',
  instructions: '',
  assessmentType: 'assignment' as AssessmentType,
  opensAt: '',
  dueAt: '',
  duration: '',
}

const questionTypes: { value: QuestionType; label: string }[] = [
  { value: 'multiple_choice', label: 'Multiple choice' },
  { value: 'true_false', label: 'True or false' },
  { value: 'short_answer', label: 'Short answer' },
  { value: 'essay', label: 'Essay' },
]

const formatDate = (value: string | null) => {
  if (!value) return 'Not set'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not set'

  return date.toLocaleString()
}

const statusStyles: Record<AssessmentStatus, string> = {
  draft: 'bg-amber-400/10 text-amber-300',
  published: 'bg-teal-400/10 text-teal-300',
  closed: 'bg-red-400/10 text-red-300',
}

export default function InstructorAssessments({
  courses,
}: InstructorAssessmentsProps) {
  const [selectedCourseId, setSelectedCourseId] = useState(
    courses[0]?.id ?? '',
  )
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('')
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([])

  const [assessmentForm, setAssessmentForm] = useState(emptyAssessmentForm)
  const [questionText, setQuestionText] = useState('')
  const [questionType, setQuestionType] =
    useState<QuestionType>('multiple_choice')
  const [questionOptions, setQuestionOptions] = useState('')
  const [correctAnswer, setCorrectAnswer] = useState('')
  const [questionMarks, setQuestionMarks] = useState('1')

  const [loading, setLoading] = useState(true)
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [addingQuestion, setAddingQuestion] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const assessmentRequest = useRef(0)

  const selectedAssessment = assessments.find(
    (assessment) => assessment.id === selectedAssessmentId,
  )

  const selectedCourse = courses.find(
    (course) => course.id === selectedCourseId,
  )

  const draftCount = assessments.filter(
    (assessment) => assessment.status === 'draft',
  ).length

  const publishedCount = assessments.filter(
    (assessment) => assessment.status === 'published',
  ).length

  const closedCount = assessments.filter(
    (assessment) => assessment.status === 'closed',
  ).length

  const loadAssessments = useCallback(async () => {
    const requestId = ++assessmentRequest.current

    if (!selectedCourseId) {
      setAssessments([])
      setSelectedAssessmentId('')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const { data, error: fetchError } = await supabase
        .from('course_assessments')
        .select(
          'id, course_id, created_by, title, description, instructions, assessment_type, status, opens_at, due_at, duration_minutes, total_marks, created_at',
        )
        .eq('course_id', selectedCourseId)
        .order('created_at', { ascending: false })

      if (requestId !== assessmentRequest.current) return

      if (fetchError) throw fetchError

      const records = (data || []) as Assessment[]

      setAssessments(records)

      setSelectedAssessmentId((current) =>
        current && records.some((item) => item.id === current)
          ? current
          : '',
      )
    } catch (err) {
      if (requestId !== assessmentRequest.current) return

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load assessments.',
      )
      setAssessments([])
    } finally {
      if (requestId === assessmentRequest.current) {
        setLoading(false)
      }
    }
  }, [selectedCourseId])

  useEffect(() => {
    void Promise.resolve().then(loadAssessments)

    return () => {
      assessmentRequest.current += 1
    }
  }, [loadAssessments])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      if (!selectedAssessmentId) {
        setQuestions([])
        setQuestionsLoading(false)
        return
      }

      setQuestions([])
      setQuestionsLoading(true)

      const { data, error: fetchError } = await supabase
        .from('assessment_questions')
        .select(
          'id, assessment_id, question_text, question_type, options, marks, position',
        )
        .eq('assessment_id', selectedAssessmentId)
        .order('position', { ascending: true })

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setQuestions([])
      } else {
        setQuestions((data || []) as AssessmentQuestion[])
      }

      setQuestionsLoading(false)
    }

    void Promise.resolve().then(load)

    return () => {
      cancelled = true
    }
  }, [selectedAssessmentId])

  const handleCreateAssessment = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedCourseId) {
      setError('Please select a course.')
      return
    }

    if (!assessmentForm.title.trim()) {
      setError('Please enter an assessment title.')
      return
    }

    if (
      assessmentForm.opensAt &&
      assessmentForm.dueAt &&
      new Date(assessmentForm.dueAt) <=
        new Date(assessmentForm.opensAt)
    ) {
      setError('The deadline must be later than the opening date.')
      return
    }

    const duration = assessmentForm.duration
      ? Number(assessmentForm.duration)
      : null

    if (
      duration !== null &&
      (!Number.isInteger(duration) || duration < 1)
    ) {
      setError('Enter a valid time limit in minutes.')
      return
    }

    setCreating(true)

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      const { data, error: insertError } = await supabase
        .from('course_assessments')
        .insert({
          course_id: selectedCourseId,
          created_by: user.id,
          title: assessmentForm.title.trim(),
          description: assessmentForm.description.trim() || null,
          instructions: assessmentForm.instructions.trim() || null,
          assessment_type: assessmentForm.assessmentType,
          status: 'draft',
          opens_at: assessmentForm.opensAt
            ? new Date(assessmentForm.opensAt).toISOString()
            : null,
          due_at: assessmentForm.dueAt
            ? new Date(assessmentForm.dueAt).toISOString()
            : null,
          duration_minutes: duration,
          total_marks: 0,
        })
        .select(
          'id, course_id, created_by, title, description, instructions, assessment_type, status, opens_at, due_at, duration_minutes, total_marks, created_at',
        )
        .single()

      if (insertError) throw insertError

      setAssessments((current) => [
        data as Assessment,
        ...current,
      ])

      setSelectedAssessmentId(data.id)
      setAssessmentForm(emptyAssessmentForm)
      setSuccess('Assessment created. You can now add questions.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create the assessment.',
      )
    } finally {
      setCreating(false)
    }
  }

  const handleAddQuestion = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedAssessment) {
      setError('Select an assessment first.')
      return
    }

    if (selectedAssessment.status !== 'draft') {
      setError('Only draft assessments can be edited.')
      return
    }

    if (!questionText.trim()) {
      setError('Enter the question text.')
      return
    }

    const marks = Number(questionMarks)

    if (!Number.isFinite(marks) || marks <= 0) {
      setError('Enter a valid mark value greater than zero.')
      return
    }

    let options: string[] | null = null

    if (questionType === 'multiple_choice') {
      options = questionOptions
        .split('\n')
        .map((option) => option.trim())
        .filter(Boolean)

      if (options.length < 2) {
        setError('Add at least two answer options, one per line.')
        return
      }

      if (new Set(options).size !== options.length) {
        setError('Remove duplicate answer options.')
        return
      }

      if (!correctAnswer.trim() || !options.includes(correctAnswer.trim())) {
        setError('Select a correct answer from the options provided.')
        return
      }
    }

    if (
      questionType === 'true_false' &&
      !['true', 'false'].includes(correctAnswer)
    ) {
      setError('Select the correct true or false answer.')
      return
    }

    setAddingQuestion(true)

    try {
      const nextPosition = questions.length

      const { data: question, error: questionError } = await supabase
        .from('assessment_questions')
        .insert({
          assessment_id: selectedAssessment.id,
          question_text: questionText.trim(),
          question_type: questionType,
          options,
          marks,
          position: nextPosition,
        })
        .select(
          'id, assessment_id, question_text, question_type, options, marks, position',
        )
        .single()

      if (questionError) throw questionError

      let answer: string | boolean | null = null

      if (questionType === 'multiple_choice') {
        answer = correctAnswer.trim()
      } else if (questionType === 'true_false') {
        answer = correctAnswer === 'true'
      } else if (questionType === 'short_answer' && correctAnswer.trim()) {
        answer = correctAnswer.trim()
      }

      const { error: answerKeyError } = await supabase
        .from('assessment_answer_keys')
        .insert({
          question_id: question.id,
          correct_answer: answer,
        })

      if (answerKeyError) {
        await supabase
          .from('assessment_questions')
          .delete()
          .eq('id', question.id)

        throw answerKeyError
      }

      const updatedTotal =
        Number(selectedAssessment.total_marks) + marks

      const { error: totalError } = await supabase
        .from('course_assessments')
        .update({ total_marks: updatedTotal })
        .eq('id', selectedAssessment.id)

      if (totalError) {
        await supabase
          .from('assessment_questions')
          .delete()
          .eq('id', question.id)

        throw totalError
      }

      setQuestions((current) => [
        ...current,
        question as AssessmentQuestion,
      ])

      setAssessments((current) =>
        current.map((item) =>
          item.id === selectedAssessment.id
            ? { ...item, total_marks: updatedTotal }
            : item,
        ),
      )

      setQuestionText('')
      setQuestionOptions('')
      setCorrectAnswer('')
      setQuestionMarks('1')

      setSuccess('Question added successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to add this question.',
      )
    } finally {
      setAddingQuestion(false)
    }
  }

  const handleDeleteQuestion = async (question: AssessmentQuestion) => {
    if (!selectedAssessment || selectedAssessment.status !== 'draft') {
      return
    }

    const confirmed = window.confirm(
      'Delete this question and its answer key?',
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    const { error: deleteError } = await supabase
      .from('assessment_questions')
      .delete()
      .eq('id', question.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    const updatedTotal = Math.max(
      0,
      Number(selectedAssessment.total_marks) - Number(question.marks),
    )

    const { error: totalError } = await supabase
      .from('course_assessments')
      .update({ total_marks: updatedTotal })
      .eq('id', selectedAssessment.id)

    if (totalError) {
      setError(
        `The question was deleted, but the total marks could not be updated: ${totalError.message}`,
      )
      return
    }

    setQuestions((current) =>
      current.filter((item) => item.id !== question.id),
    )

    setAssessments((current) =>
      current.map((item) =>
        item.id === selectedAssessment.id
          ? { ...item, total_marks: updatedTotal }
          : item,
      ),
    )

    setSuccess('Question deleted.')
  }

  const handlePublish = async (assessment: Assessment) => {
    if (assessment.status !== 'draft') return

    if (questions.length === 0) {
      setError('Add at least one question before publishing.')
      return
    }

    if (assessment.opens_at && assessment.due_at) {
      if (new Date(assessment.due_at) <= new Date(assessment.opens_at)) {
        setError('The deadline must be later than the opening date.')
        return
      }
    }

    const confirmed = window.confirm(
      `Publish "${assessment.title}"? Enrolled learners will be able to see it when it opens.`,
    )

    if (!confirmed) return

    setPublishing(true)
    setError('')
    setSuccess('')

    const { error: updateError } = await supabase
      .from('course_assessments')
      .update({ status: 'published' })
      .eq('id', assessment.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setAssessments((current) =>
        current.map((item) =>
          item.id === assessment.id
            ? { ...item, status: 'published' }
            : item,
        ),
      )
      setSuccess('Assessment published successfully.')
    }

    setPublishing(false)
  }

  const handleCloseAssessment = async (assessment: Assessment) => {
    const confirmed = window.confirm(
      `Close "${assessment.title}"? Learners will no longer be able to start new submissions.`,
    )

    if (!confirmed) return

    setPublishing(true)
    setError('')
    setSuccess('')

    const { error: updateError } = await supabase
      .from('course_assessments')
      .update({ status: 'closed' })
      .eq('id', assessment.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setAssessments((current) =>
        current.map((item) =>
          item.id === assessment.id
            ? { ...item, status: 'closed' }
            : item,
        ),
      )
      setSuccess('Assessment closed.')
    }

    setPublishing(false)
  }

  const handleDeleteAssessment = async (assessment: Assessment) => {
    if (assessment.status !== 'draft') {
      setError('Only draft assessments can be deleted here.')
      return
    }

    const confirmed = window.confirm(
      `Delete "${assessment.title}" and all its questions?`,
    )

    if (!confirmed) return

    setDeletingId(assessment.id)
    setError('')
    setSuccess('')

    const { error: deleteError } = await supabase
      .from('course_assessments')
      .delete()
      .eq('id', assessment.id)

    if (deleteError) {
      setError(deleteError.message)
    } else {
      setAssessments((current) =>
        current.filter((item) => item.id !== assessment.id),
      )

      if (selectedAssessmentId === assessment.id) {
        setSelectedAssessmentId('')
      }

      setSuccess('Draft assessment deleted.')
    }

    setDeletingId(null)
  }

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center">
        <FileText size={36} className="mx-auto text-slate-500" />
        <h2 className="mt-4 font-semibold text-white">
          No assigned courses
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          You need an assigned course before you can create assessments.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-300">
            Learning and evaluation
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Assessments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Create quizzes, tests and assignments, manage deadlines and
            prepare assessments for your assigned learners.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111d30] px-4 py-3">
          <BookOpen size={17} className="text-teal-300" />
          <span className="text-sm text-slate-300">
            {selectedCourse?.title || 'Select a course'}
          </span>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <X size={17} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-teal-400/20 bg-teal-400/10 p-4 text-sm text-teal-300">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Total assessments</p>
            <ClipboardList size={19} className="text-teal-300" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {assessments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">For this course</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Drafts</p>
            <FileText size={19} className="text-amber-300" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{draftCount}</p>
          <p className="mt-1 text-xs text-slate-500">Not yet published</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Published</p>
            <CheckCircle2 size={19} className="text-teal-300" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {publishedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Visible to learners</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Closed</p>
            <X size={19} className="text-red-300" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{closedCount}</p>
          <p className="mt-1 text-xs text-slate-500">No new submissions</p>
        </div>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#111d30] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-teal-400/10 p-3 text-teal-300">
            <Plus size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-white">
              Create an assessment
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Set up the assessment details before adding questions.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateAssessment} className="space-y-5">
          <div>
            <label
              htmlFor="assessment-course"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Course
            </label>
            <select
              id="assessment-course"
              value={selectedCourseId}
              onChange={(event) => {
                setSelectedCourseId(event.target.value)
                setSelectedAssessmentId('')
                setError('')
                setSuccess('')
              }}
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="assessment-title"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Assessment title
            </label>
            <input
              id="assessment-title"
              value={assessmentForm.title}
              onChange={(event) =>
                setAssessmentForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="e.g. Introduction to Web Development Test"
              maxLength={150}
              required
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assessment-type"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Assessment type
              </label>
              <select
                id="assessment-type"
                value={assessmentForm.assessmentType}
                onChange={(event) =>
                  setAssessmentForm((current) => ({
                    ...current,
                    assessmentType: event.target.value as AssessmentType,
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
              >
                <option value="assignment">Assignment</option>
                <option value="quiz">Quiz</option>
                <option value="test">Test</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="assessment-duration"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Time limit in minutes
              </label>
              <input
                id="assessment-duration"
                type="number"
                min="1"
                step="1"
                value={assessmentForm.duration}
                onChange={(event) =>
                  setAssessmentForm((current) => ({
                    ...current,
                    duration: event.target.value,
                  }))
                }
                placeholder="Optional"
                className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="assessment-description"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Description
            </label>
            <textarea
              id="assessment-description"
              value={assessmentForm.description}
              onChange={(event) =>
                setAssessmentForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={2}
              maxLength={1000}
              placeholder="Briefly describe this assessment."
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
            />
          </div>

          <div>
            <label
              htmlFor="assessment-instructions"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Instructions for learners
            </label>
            <textarea
              id="assessment-instructions"
              value={assessmentForm.instructions}
              onChange={(event) =>
                setAssessmentForm((current) => ({
                  ...current,
                  instructions: event.target.value,
                }))
              }
              rows={3}
              maxLength={3000}
              placeholder="Explain what learners should do before submitting."
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assessment-opens"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                <CalendarDays size={14} className="mr-1 inline" />
                Opening date and time
              </label>
              <input
                id="assessment-opens"
                type="datetime-local"
                value={assessmentForm.opensAt}
                onChange={(event) =>
                  setAssessmentForm((current) => ({
                    ...current,
                    opensAt: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label
                htmlFor="assessment-due"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                <Clock size={14} className="mr-1 inline" />
                Submission deadline
              </label>
              <input
                id="assessment-due"
                type="datetime-local"
                value={assessmentForm.dueAt}
                onChange={(event) =>
                  setAssessmentForm((current) => ({
                    ...current,
                    dueAt: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-4">
            <p className="flex items-center gap-2 text-xs text-slate-400">
              <CircleHelp size={15} className="text-teal-300" />
              New assessments are saved as drafts. Add questions and publish
              when you are ready for learners to access them.
            </p>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {creating ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus size={17} />
                Create assessment
              </>
            )}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111d30] p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-white">
              Course assessments
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {selectedCourse?.title || 'Selected course'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadAssessments()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-400">
            <Loader2 size={19} className="animate-spin" />
            Loading assessments...
          </div>
        ) : assessments.length === 0 ? (
          <div className="py-10 text-center">
            <GraduationCap size={36} className="mx-auto text-slate-500" />
            <p className="mt-3 text-sm font-medium text-white">
              No assessments yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Create an assessment for this course to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {assessments.map((assessment) => (
              <div
                key={assessment.id}
                className={`rounded-xl border p-4 ${
                  selectedAssessmentId === assessment.id
                    ? 'border-teal-400/40 bg-teal-400/5'
                    : 'border-white/10 bg-[#0b1424]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAssessmentId(assessment.id)
                      setError('')
                      setSuccess('')
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {assessment.title}
                      </h3>
                      <span className="rounded-full bg-white/5 px-2 py-1 text-[10px] capitalize text-slate-300">
                        {assessment.assessment_type}
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] capitalize ${statusStyles[assessment.status]}`}
                      >
                        {assessment.status}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                      <span>{Number(assessment.total_marks)} marks</span>
                      <span>
                        {assessment.duration_minutes
                          ? `${assessment.duration_minutes} minutes`
                          : 'No time limit'}
                      </span>
                      <span>
                        {assessment.due_at
                          ? `Due ${formatDate(assessment.due_at)}`
                          : 'No deadline'}
                      </span>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    {assessment.status === 'draft' && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteAssessment(assessment)}
                        disabled={deletingId === assessment.id}
                        title="Delete draft"
                        className="rounded-lg border border-white/10 p-2.5 text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                      >
                        {deletingId === assessment.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    )}

                    {assessment.status === 'published' && (
                      <button
                        type="button"
                        onClick={() => void handleCloseAssessment(assessment)}
                        disabled={publishing}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                      >
                        Close assessment
                      </button>
                    )}
                  </div>
                </div>

                {selectedAssessmentId === assessment.id && (
                  <div className="mt-5 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          Assessment questions
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {questions.length} question
                          {questions.length === 1 ? '' : 's'} ·{' '}
                          {Number(assessment.total_marks)} total marks
                        </p>
                      </div>

                      {assessment.status === 'draft' && (
                        <span className="text-[11px] text-amber-300">
                          Draft — editing enabled
                        </span>
                      )}
                    </div>

                    {questionsLoading ? (
                      <div className="flex items-center gap-2 py-6 text-xs text-slate-400">
                        <Loader2 size={15} className="animate-spin" />
                        Loading questions...
                      </div>
                    ) : questions.length === 0 ? (
                      <div className="my-4 rounded-xl border border-dashed border-white/10 py-7 text-center">
                        <FileText
                          size={25}
                          className="mx-auto text-slate-500"
                        />
                        <p className="mt-2 text-xs text-slate-400">
                          No questions have been added yet.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {questions.map((question, index) => (
                          <div
                            key={question.id}
                            className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0b1424] p-4"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white">
                                {index + 1}. {question.question_text}
                              </p>
                              <p className="mt-2 text-[11px] capitalize text-slate-400">
                                {question.question_type.replace('_', ' ')}
                                {' · '}
                                {question.marks} marks
                              </p>

                              {question.options?.map((option, optionIndex) => (
                                <p
                                  key={`${question.id}-${optionIndex}`}
                                  className="mt-1 text-xs text-slate-500"
                                >
                                  {String.fromCharCode(65 + optionIndex)}.{' '}
                                  {option}
                                </p>
                              ))}
                            </div>

                            {assessment.status === 'draft' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleDeleteQuestion(question)
                                }
                                title="Delete question"
                                className="shrink-0 rounded-lg p-2 text-red-300 hover:bg-red-400/10"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {assessment.status === 'draft' && (
                      <form
                        onSubmit={handleAddQuestion}
                        className="mt-5 space-y-4 rounded-xl border border-white/10 bg-[#0b1424] p-4 sm:p-5"
                      >
                        <div>
                          <h3 className="text-sm font-semibold text-white">
                            Add a question
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            Choose the question format and assign marks.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="question-type"
                            className="mb-2 block text-xs font-medium text-slate-300"
                          >
                            Question type
                          </label>
                          <select
                            id="question-type"
                            value={questionType}
                            onChange={(event) => {
                              setQuestionType(
                                event.target.value as QuestionType,
                              )
                              setCorrectAnswer('')
                              setQuestionOptions('')
                            }}
                            className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                          >
                            {questionTypes.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="question-text"
                            className="mb-2 block text-xs font-medium text-slate-300"
                          >
                            Question
                          </label>
                          <textarea
                            id="question-text"
                            value={questionText}
                            onChange={(event) =>
                              setQuestionText(event.target.value)
                            }
                            rows={3}
                            required
                            maxLength={3000}
                            placeholder="Enter your question here."
                            className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
                          />
                        </div>

                        {questionType === 'multiple_choice' && (
                          <div>
                            <label
                              htmlFor="question-options"
                              className="mb-2 block text-xs font-medium text-slate-300"
                            >
                              Answer options (one per line)
                            </label>
                            <textarea
                              id="question-options"
                              value={questionOptions}
                              onChange={(event) =>
                                setQuestionOptions(event.target.value)
                              }
                              rows={4}
                              required
                              placeholder={'Option A\nOption B\nOption C\nOption D'}
                              className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
                            />
                          </div>
                        )}

                        {questionType === 'true_false' && (
                          <div>
                            <label
                              htmlFor="question-true-false"
                              className="mb-2 block text-xs font-medium text-slate-300"
                            >
                              Correct answer
                            </label>
                            <select
                              id="question-true-false"
                              value={correctAnswer}
                              onChange={(event) =>
                                setCorrectAnswer(event.target.value)
                              }
                              required
                              className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                            >
                              <option value="">Select answer</option>
                              <option value="true">True</option>
                              <option value="false">False</option>
                            </select>
                          </div>
                        )}

                        {questionType === 'multiple_choice' && (
                          <div>
                            <label
                              htmlFor="question-answer"
                              className="mb-2 block text-xs font-medium text-slate-300"
                            >
                              Correct answer
                            </label>
                            <select
                              id="question-answer"
                              value={correctAnswer}
                              onChange={(event) =>
                                setCorrectAnswer(event.target.value)
                              }
                              required
                              className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                            >
                              <option value="">Select the correct option</option>
                              {questionOptions
                                .split('\n')
                                .map((option) => option.trim())
                                .filter(Boolean)
                                .map((option, index) => (
                                  <option key={`${option}-${index}`} value={option}>
                                    {option}
                                  </option>
                                ))}
                            </select>
                          </div>
                        )}

                        {questionType === 'short_answer' && (
                          <div>
                            <label
                              htmlFor="question-answer"
                              className="mb-2 block text-xs font-medium text-slate-300"
                            >
                              Expected answer (optional)
                            </label>
                            <input
                              id="question-answer"
                              value={correctAnswer}
                              onChange={(event) =>
                                setCorrectAnswer(event.target.value)
                              }
                              placeholder="Enter an expected answer for reference"
                              className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
                            />
                          </div>
                        )}

                        {questionType === 'essay' && (
                          <div className="rounded-lg border border-amber-400/10 bg-amber-400/5 p-3">
                            <p className="text-xs text-amber-200">
                              Essay responses will need to be reviewed and
                              graded manually by the instructor.
                            </p>
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor="question-marks"
                            className="mb-2 block text-xs font-medium text-slate-300"
                          >
                            Marks for this question
                          </label>
                          <input
                            id="question-marks"
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={questionMarks}
                            onChange={(event) =>
                              setQuestionMarks(event.target.value)
                            }
                            required
                            className="w-full rounded-lg border border-white/10 bg-[#111d30] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-400 sm:max-w-40"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={addingQuestion}
                          className="flex items-center justify-center gap-2 rounded-lg bg-teal-400 px-4 py-2.5 text-xs font-semibold text-[#0b1424] hover:bg-teal-300 disabled:opacity-50"
                        >
                          {addingQuestion ? (
                            <>
                              <Loader2 size={15} className="animate-spin" />
                              Adding question...
                            </>
                          ) : (
                            <>
                              <Plus size={15} />
                              Add question
                            </>
                          )}
                        </button>
                      </form>
                    )}

                    {assessment.status === 'draft' && (
                      <button
                        type="button"
                        onClick={() => void handlePublish(assessment)}
                        disabled={
                          publishing ||
                          questions.length === 0 ||
                          questionsLoading
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {publishing ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Publishing...
                          </>
                        ) : (
                          <>
                            <Send size={16} />
                            Publish assessment
                          </>
                        )}
                      </button>
                    )}

                    {assessment.status === 'published' && (
                      <p className="mt-5 flex items-center gap-2 text-xs text-teal-300">
                        <CheckCircle2 size={15} />
                        This assessment has been published.
                      </p>
                    )}

                    {assessment.status === 'closed' && (
                      <p className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                        <X size={15} />
                        This assessment is closed.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
