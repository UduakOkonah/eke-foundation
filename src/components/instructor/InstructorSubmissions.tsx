
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Save,
  UserRound,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse } from './types'

interface Props {
  courses: InstructorCourse[]
}

interface Assessment {
  id: string
  title: string
  course_id: string
  total_marks: number
  assessment_type: string
}

interface Submission {
  id: string
  assessment_id: string
  learner_id: string
  status: string
  submitted_at: string | null
  total_awarded: number | null
  instructor_feedback: string | null
}

interface Question {
  id: string
  assessment_id: string
  question_text: string
  question_type: string
  marks: number
  position: number
}

interface Response {
  id: string
  submission_id: string
  question_id: string
  answer: unknown
  awarded_marks: number | null
  feedback: string | null
}

interface SubmissionFile {
  id: string
  submission_id: string
  file_name: string
  storage_path: string
  file_type: string | null
  uploaded_at: string
}

interface LearnerProfile {
  id: string
  full_name: string | null
}

interface SubmissionRecord extends Submission {
  assessment: Assessment
  learnerName: string
}

export default function InstructorSubmissions({ courses }: Props) {
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([])
  const [questions, setQuestions] = useState<Question[]>([])
  const [responses, setResponses] = useState<Response[]>([])
  const [files, setFiles] = useState<SubmissionFile[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [marks, setMarks] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [overallFeedback, setOverallFeedback] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const courseIds = useMemo(
    () => courses.map((course) => course.id),
    [courses],
  )

  const selectedSubmission = submissions.find(
    (submission) => submission.id === selectedId,
  )

  const selectedQuestions = useMemo(() => {
    if (!selectedSubmission) return []

    return questions
      .filter(
        (question) =>
          question.assessment_id === selectedSubmission.assessment_id,
      )
      .sort((a, b) => a.position - b.position)
  }, [questions, selectedSubmission])

  const selectedResponses = useMemo(
    () => responses.filter((response) => response.submission_id === selectedId),
    [responses, selectedId],
  )

  const selectedFiles = useMemo(
    () => files.filter((file) => file.submission_id === selectedId),
    [files, selectedId],
  )

  const loadSubmissions = useCallback(async () => {
    if (courseIds.length === 0) {
      setSubmissions([])
      setQuestions([])
      setResponses([])
      setFiles([])
      setSelectedId('')
      setLoading(false)
      return
    }

    try {
      setError('')

      const { data: assessmentData, error: assessmentError } =
        await supabase
          .from('course_assessments')
          .select('id, title, course_id, total_marks, assessment_type')
          .in('course_id', courseIds)

      if (assessmentError) throw assessmentError

      const assessmentRows = (assessmentData || []) as Assessment[]
      const assessmentIds = assessmentRows.map((item) => item.id)

      if (assessmentIds.length === 0) {
        setSubmissions([])
        setQuestions([])
        setResponses([])
        setFiles([])
        setSelectedId('')
        return
      }

      const [
        { data: submissionData, error: submissionError },
        { data: questionData, error: questionError },
      ] = await Promise.all([
        supabase
          .from('assessment_submissions')
          .select(
            'id, assessment_id, learner_id, status, submitted_at, total_awarded, instructor_feedback',
          )
          .in('assessment_id', assessmentIds)
          .in('status', ['submitted', 'graded'])
          .order('submitted_at', { ascending: false }),
        supabase
          .from('assessment_questions')
          .select(
            'id, assessment_id, question_text, question_type, marks, position',
          )
          .in('assessment_id', assessmentIds)
          .order('position', { ascending: true }),
      ])

      if (submissionError) throw submissionError
      if (questionError) throw questionError

      const submissionRows = (submissionData || []) as Submission[]
      const questionRows = (questionData || []) as Question[]

      setQuestions(questionRows)

      const submissionIds = submissionRows.map((item) => item.id)
      const learnerIds = [
        ...new Set(submissionRows.map((item) => item.learner_id)),
      ]

      if (submissionIds.length === 0) {
        setSubmissions([])
        setResponses([])
        setFiles([])
        setSelectedId('')
        return
      }

      const [
        { data: responseData, error: responseError },
        { data: fileData, error: fileError },
        { data: profileData, error: profileError },
      ] = await Promise.all([
        supabase
          .from('assessment_responses')
          .select(
            'id, submission_id, question_id, answer, awarded_marks, feedback',
          )
          .in('submission_id', submissionIds),
        supabase
          .from('assessment_submission_files')
          .select(
            'id, submission_id, file_name, storage_path, file_type, uploaded_at',
          )
          .in('submission_id', submissionIds),
        supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', learnerIds),
      ])

      if (responseError) throw responseError
      if (fileError) throw fileError
      if (profileError) throw profileError

      const responseRows = (responseData || []) as Response[]
      const fileRows = (fileData || []) as SubmissionFile[]
      const profileRows = (profileData || []) as LearnerProfile[]

      setResponses(responseRows)
      setFiles(fileRows)

      const profileMap = new Map(
        profileRows.map((profile) => [
          profile.id,
          profile.full_name || 'Learner',
        ]),
      )

      const assessmentMap = new Map(
        assessmentRows.map((assessment) => [assessment.id, assessment]),
      )

      const records: SubmissionRecord[] = submissionRows.flatMap(
        (submission) => {
          const assessment = assessmentMap.get(submission.assessment_id)

          if (!assessment) return []

          return [{
            ...submission,
            assessment,
            learnerName: profileMap.get(submission.learner_id) || 'Learner',
          }]
        },
      )

      setSubmissions(records)

      setSelectedId((current) =>
        records.some((record) => record.id === current)
          ? current
          : '',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load learner submissions.',
      )
    }
  }, [courseIds])

  useEffect(() => {
    let cancelled = false

    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadSubmissions().finally(() => {
          if (!cancelled) setLoading(false)
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [loadSubmissions])

  const handleSelectSubmission = (submission: SubmissionRecord) => {
    const submissionResponses = responses.filter(
      (response) => response.submission_id === submission.id,
    )

    const nextMarks: Record<string, string> = {}
    const nextFeedback: Record<string, string> = {}

    submissionResponses.forEach((response) => {
      nextMarks[response.question_id] =
        response.awarded_marks === null
          ? ''
          : String(response.awarded_marks)

      nextFeedback[response.question_id] = response.feedback || ''
    })

    setMarks(nextMarks)
    setFeedback(nextFeedback)
    setOverallFeedback(submission.instructor_feedback || '')
    setSelectedId(submission.id)
    setError('')
    setSuccess('')
  }

  const getAnswerText = (answer: unknown) => {
    if (answer === null || answer === undefined) {
      return 'No answer provided.'
    }

    if (typeof answer === 'string') return answer

    if (typeof answer === 'number' || typeof answer === 'boolean') {
      return String(answer)
    }

    try {
      return JSON.stringify(answer, null, 2)
    } catch {
      return 'Unable to display this answer.'
    }
  }

  const handleSaveGrades = async () => {
    if (!selectedSubmission) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (selectedQuestions.length === 0) {
        throw new Error('This assessment has no questions to grade.')
      }

      const responseRows = selectedQuestions.map((question) => {
        const response = selectedResponses.find(
          (item) => item.question_id === question.id,
        )

        const rawMark = marks[question.id] ?? ''
        const awardedMarks = Number(rawMark)

        if (
          rawMark.trim() === '' ||
          !Number.isFinite(awardedMarks) ||
          awardedMarks < 0 ||
          awardedMarks > Number(question.marks)
        ) {
          throw new Error(
            `Enter a valid mark between 0 and ${question.marks} for every question.`,
          )
        }

        return {
          submission_id: selectedSubmission.id,
          question_id: question.id,
          answer: response?.answer ?? null,
          awarded_marks: awardedMarks,
          feedback: feedback[question.id]?.trim() || null,
          graded_at: new Date().toISOString(),
        }
      })

      const totalAwarded = responseRows.reduce(
        (total, response) => total + response.awarded_marks,
        0,
      )

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      const { error: responseSaveError } = await supabase
        .from('assessment_responses')
        .upsert(responseRows, {
          onConflict: 'submission_id,question_id',
        })

      if (responseSaveError) throw responseSaveError

      const { error: submissionSaveError } = await supabase
        .from('assessment_submissions')
        .update({
          status: 'graded',
          total_awarded: totalAwarded,
          instructor_feedback: overallFeedback.trim() || null,
          graded_by: user.id,
          graded_at: new Date().toISOString(),
        })
        .eq('id', selectedSubmission.id)

      if (submissionSaveError) throw submissionSaveError

      setSuccess('Grades and feedback saved successfully.')
      await loadSubmissions()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save the grades.',
      )
    } finally {
      setSaving(false)
    }
  }

  const pendingCount = submissions.filter(
    (submission) => submission.status === 'submitted',
  ).length

  const gradedCount = submissions.filter(
    (submission) => submission.status === 'graded',
  ).length

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center gap-3 text-slate-400">
        <Loader2 className="animate-spin" size={20} />
        <span className="text-sm">Loading submissions...</span>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-teal-300">
            LEARNER ASSESSMENTS
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Submissions & Grading
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Review submitted work, award marks and provide feedback.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true)
            void loadSubmissions().finally(() => setLoading(false))
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5"
        >
          <RefreshCw size={16} />
          Refresh submissions
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111d30] p-5">
          <p className="text-sm text-slate-400">Total submissions</p>
          <p className="mt-3 text-3xl font-bold text-white">
            {submissions.length}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <p className="text-sm text-slate-400">Awaiting grading</p>
          <p className="mt-3 text-3xl font-bold text-amber-300">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5">
          <p className="text-sm text-slate-400">Graded</p>
          <p className="mt-3 text-3xl font-bold text-emerald-300">
            {gradedCount}
          </p>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111d30] px-6 py-16 text-center">
          <ClipboardCheck
            size={38}
            className="mx-auto text-slate-500"
          />
          <h2 className="mt-4 text-lg font-semibold text-white">
            No submissions yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Submitted assessments from learners in your assigned courses will
            appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111d30]">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">
                Learner submissions
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Select a submission to review.
              </p>
            </div>

            <div className="max-h-[680px] divide-y divide-white/5 overflow-y-auto">
              {submissions.map((submission) => {
                const active = selectedId === submission.id

                return (
                  <button
                    key={submission.id}
                    type="button"
                    onClick={() => handleSelectSubmission(submission)}
                    className={`w-full p-4 text-left transition ${
                      active
                        ? 'bg-teal-400/10'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {submission.learnerName}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {submission.assessment.title}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                          submission.status === 'graded'
                            ? 'bg-emerald-400/10 text-emerald-300'
                            : 'bg-amber-400/10 text-amber-300'
                        }`}
                      >
                        {submission.status === 'graded' ? 'Graded' : 'Pending'}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      {submission.submitted_at
                        ? new Date(submission.submitted_at).toLocaleString()
                        : 'Submission date unavailable'}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="min-w-0 rounded-2xl border border-white/10 bg-[#111d30]">
            {!selectedSubmission ? (
              <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
                <UserRound size={35} className="text-slate-500" />
                <h2 className="mt-4 font-semibold text-white">
                  Select a learner submission
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  The learner's answers and grading form will appear here.
                </p>
              </div>
            ) : (
              <>
                <div className="border-b border-white/10 p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                        {selectedSubmission.assessment.assessment_type}
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-white">
                        {selectedSubmission.assessment.title}
                      </h2>
                      <p className="mt-2 text-sm text-slate-400">
                        Submitted by {selectedSubmission.learnerName}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 px-4 py-3">
                      <p className="text-xs text-slate-400">
                        Assessment total
                      </p>
                      <p className="mt-1 text-xl font-bold text-white">
                        {selectedSubmission.assessment.total_marks} marks
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 p-5 sm:p-6">
                  {selectedQuestions.length === 0 ? (
                    <p className="rounded-xl bg-white/5 p-4 text-sm text-slate-400">
                      No questions were found for this assessment.
                    </p>
                  ) : (
                    selectedQuestions.map((question, index) => {
                      const response = selectedResponses.find(
                        (item) => item.question_id === question.id,
                      )

                      return (
                        <div
                          key={question.id}
                          className="rounded-xl border border-white/10 bg-[#0b1729] p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                              Question {index + 1}
                            </p>
                            <span className="text-xs text-slate-400">
                              {question.marks} marks available
                            </span>
                          </div>

                          <h3 className="mt-3 whitespace-pre-wrap text-sm font-medium leading-6 text-white">
                            {question.question_text}
                          </h3>

                          <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.03] p-4">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Learner's answer
                            </p>
                            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                              {getAnswerText(response?.answer)}
                            </p>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor={`marks-${question.id}`}
                                className="mb-2 block text-xs font-medium text-slate-300"
                              >
                                Marks awarded
                              </label>
                              <input
                                id={`marks-${question.id}`}
                                type="number"
                                min="0"
                                max={question.marks}
                                step="0.5"
                                value={marks[question.id] ?? ''}
                                onChange={(event) =>
                                  setMarks((current) => ({
                                    ...current,
                                    [question.id]: event.target.value,
                                  }))
                                }
                                placeholder={`Out of ${question.marks}`}
                                className="w-full rounded-xl border border-white/10 bg-[#101c30] px-4 py-3 text-sm text-white outline-none focus:border-teal-300"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`feedback-${question.id}`}
                                className="mb-2 block text-xs font-medium text-slate-300"
                              >
                                Feedback on this answer
                              </label>
                              <input
                                id={`feedback-${question.id}`}
                                type="text"
                                value={feedback[question.id] ?? ''}
                                onChange={(event) =>
                                  setFeedback((current) => ({
                                    ...current,
                                    [question.id]: event.target.value,
                                  }))
                                }
                                placeholder="Add feedback..."
                                className="w-full rounded-xl border border-white/10 bg-[#101c30] px-4 py-3 text-sm text-white outline-none focus:border-teal-300"
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}

                  <div>
                    <label
                      htmlFor="overall-feedback"
                      className="mb-2 block text-sm font-semibold text-white"
                    >
                      Overall instructor feedback
                    </label>
                    <textarea
                      id="overall-feedback"
                      rows={4}
                      value={overallFeedback}
                      onChange={(event) =>
                        setOverallFeedback(event.target.value)
                      }
                      placeholder="Write feedback for the learner..."
                      className="w-full resize-y rounded-xl border border-white/10 bg-[#0b1729] px-4 py-3 text-sm text-white outline-none focus:border-teal-300"
                    />
                  </div>

                  <div className="rounded-xl border border-white/10 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <FileText size={17} className="text-teal-300" />
                      <h3 className="text-sm font-semibold text-white">
                        Uploaded assignment files
                      </h3>
                    </div>

                    {selectedFiles.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No files were attached to this submission.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedFiles.map((file) => (
                          <div
                            key={file.id}
                            className="flex flex-col gap-2 rounded-lg bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <FileText
                                size={18}
                                className="shrink-0 text-slate-400"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm text-white">
                                  {file.file_name}
                                </p>
                                <p className="mt-1 break-all text-xs text-slate-500">
                                  {file.file_type || 'File'} · {file.storage_path}
                                </p>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                              <Download size={14} />
                              Download not configured
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="mt-3 text-xs text-slate-500">
                      File downloads will be enabled after confirming the
                      private Supabase Storage bucket used for learner uploads.
                    </p>
                  </div>

                  <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                    <p className="text-xs text-slate-500">
                      {selectedSubmission.status === 'graded'
                        ? 'This submission has already been graded. Saving will update the existing grade.'
                        : 'Review every question and enter a mark before saving.'}
                    </p>

                    <button
                      type="button"
                      onClick={() => void handleSaveGrades()}
                      disabled={saving || selectedQuestions.length === 0}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#071522] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Save size={17} />
                      )}
                      {saving ? 'Saving grades...' : 'Save grades & feedback'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
