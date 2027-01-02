
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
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
  Mail,
  Clock,
  Send,
  UserPlus,
  CheckCircle2,
  RotateCcw,
  Wallet,
  Save,
  History,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Instructor = {
  id: string
  full_name: string
  phone: string | null
  role: string
  is_activated: boolean
}

type CourseAssignment = {
  id: string
  instructor_id: string
  course_id: string
  rate_per_student: number | null
  rate_currency: string
}

type Course = {
  id: string
  title: string
  status: string
  category: string
}

type Invitation = {
  id: string
  email: string
  full_name: string
  phone: string | null
  status: string
  invited_at: string
  expires_at: string
  invited_user_id: string | null
}

type PaymentPeriod = {
  id: string
  assignment_id: string
  instructor_id: string
  course_id: string
  period_start: string
  period_end: string
  active_student_count: number
  rate_per_student: number
  rate_currency: string
  amount_due: number
  status: 'pending' | 'partially_paid' | 'paid'
  notes: string | null
  created_at: string
}

type PaymentTransaction = {
  id: string
  payment_period_id: string
  amount: number
  payment_date: string
  payment_reference: string | null
  notes: string | null
  created_at: string
}

type Enrollment = {
  course_id: string
  status: string
}

const isSkillsTraining = (category: string | null | undefined) =>
  (category ?? '').trim().toLowerCase() === 'skills training'

const formatMoney = (amount: number, currency = 'NGN') =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)

const today = () => {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 10)
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
  }

  return fallback
}

const PROTECTED_INSTRUCTOR_IDS = new Set([
  '25e10190-c3eb-437a-8036-14c39b31f327',
  'aeef2e24-1399-44b9-be71-b97fb445607d',
])

export default function InstructorManagement() {
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [assignments, setAssignments] = useState<CourseAssignment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [paymentPeriods, setPaymentPeriods] = useState<PaymentPeriod[]>([])
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])

  const [search, setSearch] = useState('')
  const [selectedInstructor, setSelectedInstructor] =
    useState<Instructor | null>(null)

  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [invitePhone, setInvitePhone] = useState('')
  const [selectedInviteCourseIds, setSelectedInviteCourseIds] =
    useState<string[]>([])

  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [inviteSaving, setInviteSaving] = useState(false)
  const [removingId, setRemovingId] = useState('')
  const [cancellingId, setCancellingId] = useState('')
  const [restoringId, setRestoringId] = useState('')
  const [deletingInstructorId, setDeletingInstructorId] = useState('')
  const [savingRateId, setSavingRateId] = useState('')
  const [generatingPaymentId, setGeneratingPaymentId] = useState('')
  const [recordingPaymentId, setRecordingPaymentId] = useState('')
  const [openPaymentId, setOpenPaymentId] = useState('')

  const [rateInputs, setRateInputs] = useState<Record<string, string>>({})
  const [periodStarts, setPeriodStarts] = useState<Record<string, string>>({})
  const [periodEnds, setPeriodEnds] = useState<Record<string, string>>({})

  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState(today())
  const [paymentReference, setPaymentReference] = useState('')
  const [paymentNotes, setPaymentNotes] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const refreshData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [
        instructorResult,
        assignmentResult,
        courseResult,
        invitationResult,
        periodResult,
        enrollmentResult,
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, phone, role, is_activated')
          .eq('role', 'instructor')
          .order('full_name', { ascending: true }),

        supabase
          .from('course_instructors')
          .select(
            'id, instructor_id, course_id, rate_per_student, rate_currency'
          ),

        supabase
          .from('courses')
          .select('id, title, status, category')
          .order('title', { ascending: true }),

        supabase
          .from('instructor_invitations')
          .select(
            'id, email, full_name, phone, status, invited_at, expires_at, invited_user_id'
          )
          .order('invited_at', { ascending: false }),

        supabase
          .from('instructor_payment_periods')
          .select('*')
          .order('created_at', { ascending: false }),

        supabase
          .from('course_enrollments')
          .select('course_id, status'),
      ])

      const loadError =
        instructorResult.error ??
        assignmentResult.error ??
        courseResult.error ??
        invitationResult.error ??
        periodResult.error ??
        enrollmentResult.error

      if (loadError) throw loadError

      const loadedPeriods = (periodResult.data ?? []) as PaymentPeriod[]

      let loadedTransactions: PaymentTransaction[] = []

      if (loadedPeriods.length > 0) {
        const transactionResult = await supabase
          .from('instructor_payment_transactions')
          .select(
            'id, payment_period_id, amount, payment_date, payment_reference, notes, created_at'
          )
          .in(
            'payment_period_id',
            loadedPeriods.map((period) => period.id)
          )
          .order('payment_date', { ascending: false })

        if (transactionResult.error) throw transactionResult.error

        loadedTransactions = (transactionResult.data ??
          []) as PaymentTransaction[]
      }

      setInstructors((instructorResult.data ?? []) as Instructor[])
      setAssignments((assignmentResult.data ?? []) as CourseAssignment[])
      setCourses((courseResult.data ?? []) as Course[])
      setInvitations((invitationResult.data ?? []) as Invitation[])
      setPaymentPeriods(loadedPeriods)
      setTransactions(loadedTransactions)
      setEnrollments((enrollmentResult.data ?? []) as Enrollment[])
    } catch (err) {
      setError(
        `Unable to load instructor information: ${getErrorMessage(
          err,
          'Unknown Supabase error. Check the browser console.'
        )}`
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const task = Promise.resolve().then(() => {
      if (!cancelled) void refreshData()
    })

    return () => {
      cancelled = true
      void task
    }
  }, [refreshData])

  const filteredInstructors = useMemo(() => {
    const term = search.trim().toLowerCase()

    return instructors.filter(
      (instructor) =>
        instructor.full_name.toLowerCase().includes(term) ||
        (instructor.phone ?? '').toLowerCase().includes(term)
    )
  }, [instructors, search])

  const filteredInvitations = useMemo(() => {
    const term = search.trim().toLowerCase()

    return invitations.filter(
      (invitation) =>
        invitation.full_name.toLowerCase().includes(term) ||
        invitation.email.toLowerCase().includes(term) ||
        (invitation.phone ?? '').toLowerCase().includes(term)
    )
  }, [invitations, search])

  const activeInstructors = instructors.filter(
    (instructor) => instructor.is_activated
  )

  const inactiveInstructors = instructors.filter(
    (instructor) => !instructor.is_activated
  )

  const pendingInvitations = invitations.filter(
    (invitation) => invitation.status === 'Pending'
  )

  const getInstructorAssignments = (instructorId: string) =>
    assignments.filter(
      (assignment) => assignment.instructor_id === instructorId
    )

  const getCourse = (courseId: string) =>
    courses.find((course) => course.id === courseId)

  const getCourseTitle = (courseId: string) =>
    getCourse(courseId)?.title ?? 'Course unavailable'

  const getAssignmentCategory = (assignment: CourseAssignment) =>
    getCourse(assignment.course_id)?.category ?? ''

  const getInstructorEngagement = (instructorId: string) => {
    const hasSkillsAssignment = getInstructorAssignments(instructorId).some(
      (assignment) => isSkillsTraining(getAssignmentCategory(assignment))
    )

    return hasSkillsAssignment ? 'Paid' : 'Volunteer'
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

  const getActiveStudentCount = (courseId: string) =>
    enrollments.filter(
      (enrollment) =>
        enrollment.course_id === courseId &&
        enrollment.status === 'active'
    ).length

  const getAssignmentPeriods = (assignmentId: string) =>
    paymentPeriods.filter(
      (period) => period.assignment_id === assignmentId
    )

  const getPeriodTransactions = (periodId: string) =>
    transactions.filter(
      (transaction) => transaction.payment_period_id === periodId
    )

  const getTotalPaid = (periodId: string) =>
    getPeriodTransactions(periodId).reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    )

  const getOutstanding = (period: PaymentPeriod) =>
    Math.max(0, Number(period.amount_due) - getTotalPaid(period.id))

  const handleInviteInstructor = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    const fullName = inviteName.trim()
    const email = inviteEmail.trim().toLowerCase()
    const phone = invitePhone.trim()

    if (fullName.length < 2) {
      setError('Please enter the instructor’s full name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    setInviteSaving(true)
    setError('')
    setSuccess('')

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('invite-instructor', {
          body: {
            full_name: fullName,
            email,
            phone,
            course_ids: selectedInviteCourseIds,
          },
        })

      if (functionError) {
        throw new Error(
          data?.error ?? functionError.message ?? 'Unable to send invitation.'
        )
      }

      if (!data?.success) {
        throw new Error(data?.error ?? 'The invitation could not be created.')
      }

      setSuccess(`Invitation created for ${fullName} (${email}).`)
      setInviteName('')
      setInviteEmail('')
      setInvitePhone('')
      setSelectedInviteCourseIds([])
      setShowInviteForm(false)

      await refreshData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to invite this instructor.'
      )
    } finally {
      setInviteSaving(false)
    }
  }

  const handleCancelInvitation = async (invitation: Invitation) => {
    const confirmed = window.confirm(
      `Cancel the pending invitation for ${invitation.email}?\n\nThe invitation record will be preserved in your history.`
    )

    if (!confirmed) return

    setCancellingId(invitation.id)
    setError('')
    setSuccess('')

    try {
      const { data, error: updateError } = await supabase
        .from('instructor_invitations')
        .update({ status: 'Cancelled' })
        .eq('id', invitation.id)
        .eq('status', 'Pending')
        .select('id')
        .maybeSingle()

      if (updateError) throw updateError

      if (!data) {
        throw new Error(
          'This invitation could not be cancelled. It may no longer be pending.'
        )
      }

      setSuccess(`Invitation for ${invitation.email} cancelled.`)
      await refreshData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to cancel this invitation.'
      )
    } finally {
      setCancellingId('')
    }
  }

  const handleRestoreInstructor = async (instructor: Instructor) => {
    const confirmed = window.confirm(
      `Restore ${instructor.full_name}'s instructor account?\n\nTheir existing account will be reactivated. Existing course assignments will be preserved.`
    )

    if (!confirmed) return

    setRestoringId(instructor.id)
    setError('')
    setSuccess('')

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('restore-instructor', {
          body: { instructor_id: instructor.id },
        })

      if (functionError) {
        throw new Error(
          data?.error ??
            functionError.message ??
            'Unable to restore this instructor.'
        )
      }

      if (!data?.success) {
        throw new Error(
          data?.error ?? 'The instructor account could not be restored.'
        )
      }

      setSelectedInstructor((current) =>
        current?.id === instructor.id
          ? { ...current, is_activated: true }
          : current
      )

      setSuccess(
        data.message ?? `${instructor.full_name}'s account has been restored.`
      )

      await refreshData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to restore this instructor.'
      )
    } finally {
      setRestoringId('')
    }
  }



const handleDeleteInstructor = async (instructor: Instructor) => {
  if (PROTECTED_INSTRUCTOR_IDS.has(instructor.id)) {
    setError('This instructor account is protected and cannot be deleted.')
    return
  }

  const confirmed = window.confirm(
    `PERMANENTLY DELETE INSTRUCTOR ACCOUNT?\n\n` +
    `Name: ${instructor.full_name}\n` +
    `Account ID: ${instructor.id}\n\n` +
    `This permanently deletes the instructor's Auth account and profile. ` +
    `This action cannot be undone.\n\n` +
    `Only proceed if this is the correct account.`
  )

  if (!confirmed) return

  setDeletingInstructorId(instructor.id)
  setError('')
  setSuccess('')

  try {
    const { data, error: functionError } =
      await supabase.functions.invoke('delete-instructor', {
        body: {
          instructor_id: instructor.id,
          confirm_delete: true,
        },
      })

    if (functionError) {
      throw new Error(
        data?.error ??
          functionError.message ??
          'Unable to delete this instructor.'
      )
    }

    if (!data?.success || data?.instructor_id !== instructor.id) {
      throw new Error(
        data?.error ?? 'The instructor could not be deleted.'
      )
    }

    setSelectedInstructor(null)
    setSelectedCourseId('')
    setSuccess(
      `${data.instructor_name} (${data.email}) was permanently deleted.`
    )

    await refreshData()
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Unable to delete this instructor.'
    )
  } finally {
    setDeletingInstructorId('')
  }
}



  const handleAssignCourse = async () => {
    if (!selectedInstructor || !selectedCourseId) {
      setError('Please select a course first.')
      return
    }

    if (!selectedInstructor.is_activated) {
      setError('Restore this instructor before assigning new courses.')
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
        .select(
          'id, instructor_id, course_id, rate_per_student, rate_currency'
        )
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

  const handleRemoveAssignment = async (
    assignment: CourseAssignment
  ) => {
    const confirmed = window.confirm(
      `Remove ${getCourseTitle(assignment.course_id)} from this instructor?\n\nAny payment history linked to this assignment will also be deleted according to the database relationship.`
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

      await refreshData()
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

  const handleSaveRate = async (assignment: CourseAssignment) => {
    const rawRate = rateInputs[assignment.id] ??
      (assignment.rate_per_student?.toString() ?? '')

    const rate = Number(rawRate)

    if (!Number.isFinite(rate) || rate <= 0) {
      setError('Enter the agreed per-student rate as an amount greater than zero.')
      return
    }

    if (!isSkillsTraining(getAssignmentCategory(assignment))) {
      setError('Payment rates are only available for Skills Training.')
      return
    }

    setSavingRateId(assignment.id)
    setError('')
    setSuccess('')

    try {
      const { error: updateError } = await supabase
        .from('course_instructors')
        .update({
          rate_per_student: rate,
          rate_currency: 'NGN',
        })
        .eq('id', assignment.id)

      if (updateError) throw updateError

      setAssignments((current) =>
        current.map((item) =>
          item.id === assignment.id
            ? { ...item, rate_per_student: rate, rate_currency: 'NGN' }
            : item
        )
      )

      setRateInputs((current) => ({
        ...current,
        [assignment.id]: rate.toString(),
      }))

      setSuccess('Agreed instructor payment rate saved.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save the rate.'
      )
    } finally {
      setSavingRateId('')
    }
  }

  const handleGeneratePayment = async (assignment: CourseAssignment) => {
    const periodStart = periodStarts[assignment.id] ?? ''
    const periodEnd = periodEnds[assignment.id] ?? ''

    if (!periodStart || !periodEnd) {
      setError('Select both the payment period start and end dates.')
      return
    }

    if (periodStart > periodEnd) {
      setError('The payment period end date must be after its start date.')
      return
    }

    if (
      !assignment.rate_per_student ||
      Number(assignment.rate_per_student) <= 0
    ) {
      setError('Set a valid per-student rate before generating payment.')
      return
    }

    setGeneratingPaymentId(assignment.id)
    setError('')
    setSuccess('')

    try {
      const { data, error: rpcError } = await supabase.rpc(
        'generate_instructor_payment',
        {
          p_assignment_id: assignment.id,
          p_period_start: periodStart,
          p_period_end: periodEnd,
        }
      )

      if (rpcError) throw rpcError

      setSuccess(
        `Payment period generated for ${getCourseTitle(assignment.course_id)}.`
      )

      await refreshData()

      if (typeof data === 'string') setOpenPaymentId(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate the instructor payment.'
      )
    } finally {
      setGeneratingPaymentId('')
    }
  }

  const handleRecordPayment = async (period: PaymentPeriod) => {
    const amount = Number(paymentAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid payment amount greater than zero.')
      return
    }

    const outstanding = getOutstanding(period)

    if (amount > outstanding) {
      setError(
        `This payment exceeds the outstanding balance of ${formatMoney(outstanding, period.rate_currency)}.`
      )
      return
    }

    if (!paymentDate) {
      setError('Select the date the payment was made.')
      return
    }

    setRecordingPaymentId(period.id)
    setError('')
    setSuccess('')

    try {
      const { error: insertError } = await supabase
        .from('instructor_payment_transactions')
        .insert({
          payment_period_id: period.id,
          amount,
          payment_date: paymentDate,
          payment_reference: paymentReference.trim() || null,
          notes: paymentNotes.trim() || null,
        })

      if (insertError) throw insertError

      setPaymentAmount('')
      setPaymentReference('')
      setPaymentNotes('')
      setPaymentDate(today())
      setOpenPaymentId('')

      await refreshData()
      setSuccess('Payment transaction recorded successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to record this payment.'
      )
    } finally {
      setRecordingPaymentId('')
    }
  }

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  const getInvitationStatusStyle = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'bg-teal-50 text-teal-700'
      case 'Cancelled':
        return 'bg-red-50 text-red-700'
      case 'Pending':
        return 'bg-amber-50 text-amber-700'
      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  const getPaymentStatusStyle = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-teal-50 text-teal-700'
      case 'partially_paid':
        return 'bg-amber-50 text-amber-700'
      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#008080]">
              <UserRoundCheck size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#1B365D]">
                Instructor Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage instructor accounts, course assignments and payments.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowInviteForm((current) => !current)
              setError('')
              setSuccess('')
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            {showInviteForm ? <X size={17} /> : <UserPlus size={17} />}
            {showInviteForm ? 'Close Form' : 'Invite Instructor'}
          </button>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-teal-100 bg-teal-50 p-4 text-sm text-teal-800">
            <CheckCircle2 size={18} className="shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {showInviteForm && (
          <form
            onSubmit={handleInviteInstructor}
            className="mt-6 rounded-xl border border-teal-100 bg-teal-50/40 p-5"
          >
            <div className="flex items-center gap-2">
              <Mail size={19} className="text-[#008080]" />
              <h3 className="font-bold text-[#1B365D]">
                Invite a New Instructor
              </h3>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Enter the instructor’s details. An account invitation will be
              sent to their email address.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="instructor-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="instructor-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={inviteName}
                  onChange={(event) => setInviteName(event.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                />
              </div>

              <div>
                <label
                  htmlFor="instructor-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>
                <input
                  id="instructor-email"
                  type="email"
                  required
                  maxLength={254}
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="instructor@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="instructor-phone"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Phone Number{' '}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="instructor-phone"
                  type="tel"
                  maxLength={30}
                  value={invitePhone}
                  onChange={(event) => setInvitePhone(event.target.value)}
                  placeholder="Enter phone number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="mb-3">
                  <label className="block text-sm font-semibold text-slate-700">
                    Assign Courses
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    Select one or more active courses for this instructor. You can also
                    invite without assigning courses.
                  </p>
                </div>

                <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                  {courses
                    .filter((course) => course.status === 'active')
                    .map((course) => (
                      <label
                        key={course.id}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-100 p-3 transition hover:border-teal-200 hover:bg-teal-50/50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedInviteCourseIds.includes(course.id)}
                          onChange={(event) => {
                            setSelectedInviteCourseIds((current) =>
                              event.target.checked
                                ? [...current, course.id]
                                : current.filter((id) => id !== course.id)
                            )
                          }}
                          disabled={inviteSaving}
                          className="h-4 w-4 rounded border-slate-300 text-[#008080] focus:ring-[#008080]"
                        />

                        <span className="text-sm font-medium text-slate-700">
                          {course.title}
                        </span>
                      </label>
                    ))}

                  {courses.filter((course) => course.status === 'active').length === 0 && (
                    <p className="text-sm text-slate-500">
                      No active courses are currently available.
                    </p>
                  )}
                </div>

                <p className="mt-2 text-xs font-medium text-[#008080]">
                  {selectedInviteCourseIds.length} course(s) selected
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col justify-end gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowInviteForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={inviteSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008080] px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {inviteSaving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}
                {inviteSaving ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-slate-500">Total Instructors</p>
            <p className="mt-1 text-2xl font-bold text-[#1B365D]">
              {instructors.length}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-slate-500">Active Instructors</p>
            <p className="mt-1 text-2xl font-bold text-teal-700">
              {activeInstructors.length}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-slate-500">Inactive Instructors</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">
              {inactiveInstructors.length}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-slate-500">Pending Invitations</p>
            <p className="mt-1 text-2xl font-bold text-[#1B365D]">
              {pendingInvitations.length}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4 sm:col-span-2 lg:col-span-4">
            <p className="text-xs text-slate-500">Course Assignments</p>
            <p className="mt-1 text-2xl font-bold text-[#1B365D]">
              {assignments.length}
            </p>
          </div>
        </div>

        <div className="relative mt-6">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search instructors or invitations..."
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
              Loading instructor information...
            </p>
          </div>
        ) : (
          <>
            <div className="mt-7">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h3 className="font-bold text-[#1B365D]">
                  Instructor Accounts
                </h3>
                <p className="text-xs text-slate-400">
                  Active and inactive instructor profiles
                </p>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                      <th className="pb-3">Instructor</th>
                      <th className="pb-3">Phone</th>
                      <th className="pb-3">Assigned Courses</th>
                      <th className="pb-3">Account Status</th>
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
                            {instructor.is_activated
                              ? 'Instructor account'
                              : 'Inactive instructor account'}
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
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              instructor.is_activated
                                ? 'bg-teal-50 text-teal-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {instructor.is_activated ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="py-4">
                          <div className="flex items-center gap-3">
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

                            {!instructor.is_activated && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleRestoreInstructor(instructor)
                                }
                                disabled={restoringId === instructor.id}
                                className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {restoringId === instructor.id ? (
                                  <RefreshCw
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <RotateCcw size={14} />
                                )}
                                Restore
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredInstructors.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-400"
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
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2">
                <Mail size={19} className="text-[#008080]" />
                <h3 className="font-bold text-[#1B365D]">
                  Instructor Invitations
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                View pending, accepted and cancelled invitation records.
              </p>

              <div className="mt-4 space-y-3">
                {filteredInvitations.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-[#F4F6F9] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1B365D]">
                        {invitation.full_name}
                      </p>

                      <p className="mt-1 flex items-center gap-2 break-all text-sm text-slate-500">
                        <Mail size={14} />
                        {invitation.email}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} />
                          Invited {formatDate(invitation.invited_at)}
                        </span>
                        <span>Expires {formatDate(invitation.expires_at)}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getInvitationStatusStyle(invitation.status)}`}
                      >
                        {invitation.status}
                      </span>

                      {invitation.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleCancelInvitation(invitation)
                          }
                          disabled={cancellingId === invitation.id}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {cancellingId === invitation.id ? (
                            <RefreshCw
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <X size={14} />
                          )}
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {filteredInvitations.length === 0 && (
                  <p className="rounded-xl bg-[#F4F6F9] p-5 text-center text-sm text-slate-500">
                    No instructor invitations found.
                  </p>
                )}
              </div>
            </div>
          </>
        )}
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

          {!selectedInstructor.is_activated && (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-amber-800">
                  This instructor account is inactive.
                </p>
                <p className="mt-1 text-sm text-amber-700">
                  Restore the existing account to reactivate instructor portal access.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  void handleRestoreInstructor(selectedInstructor)
                }
                disabled={restoringId === selectedInstructor.id}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {restoringId === selectedInstructor.id ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <RotateCcw size={16} />
                )}
                {restoringId === selectedInstructor.id
                  ? 'Restoring...'
                  : 'Restore Account'}
              </button>
            </div>
          )}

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
              <p className="text-xs text-slate-400">Account Status</p>
              <p
                className={`mt-1 font-semibold ${
                  selectedInstructor.is_activated
                    ? 'text-teal-700'
                    : 'text-amber-700'
                }`}
              >
                {selectedInstructor.is_activated ? 'Active' : 'Inactive'}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F9] p-4">
              <p className="text-xs text-slate-400">Engagement Type</p>
              <p className="mt-1 font-semibold text-[#1B365D]">
                {getInstructorEngagement(selectedInstructor.id)}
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
              <h4 className="font-bold text-[#1B365D]">Assigned Courses</h4>
            </div>

            <div className="mt-3 space-y-3">
              {getInstructorAssignments(selectedInstructor.id).map(
                (assignment) => {
                  const course = getCourse(assignment.course_id)
                  const skillsCourse = isSkillsTraining(course?.category)
                  const activeStudents = getActiveStudentCount(
                    assignment.course_id
                  )
                  const periods = getAssignmentPeriods(assignment.id)

                  return (
                    <div
                      key={assignment.id}
                      className="rounded-xl border border-slate-100 bg-[#F4F6F9] p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="font-semibold text-[#1B365D]">
                            {course?.title ?? 'Course unavailable'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {course?.category ?? 'Category unavailable'}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                skillsCourse
                                  ? 'bg-teal-50 text-teal-700'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {skillsCourse ? 'Paid assignment' : 'Volunteer assignment'}
                            </span>

                            {skillsCourse && (
                              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                                {activeStudents} active students
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void handleRemoveAssignment(assignment)
                          }
                          disabled={removingId === assignment.id}
                          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {removingId === assignment.id ? (
                            <RefreshCw size={15} className="animate-spin" />
                          ) : (
                            <Trash2 size={15} />
                          )}
                          Remove
                        </button>
                      </div>

                      {skillsCourse && (
                        <div className="mt-4 border-t border-slate-200 pt-4">
                          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                            <div>
                              <label
                                htmlFor={`rate-${assignment.id}`}
                                className="mb-2 block text-xs font-semibold text-slate-600"
                              >
                                Agreed rate per active student (NGN)
                              </label>
                              <input
                                id={`rate-${assignment.id}`}
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={
                                  rateInputs[assignment.id] ??
                                  (assignment.rate_per_student?.toString() ?? '')
                                }
                                onChange={(event) =>
                                  setRateInputs((current) => ({
                                    ...current,
                                    [assignment.id]: event.target.value,
                                  }))
                                }
                                placeholder="Enter the agreed amount in NGN"
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#008080]"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => void handleSaveRate(assignment)}
                              disabled={savingRateId === assignment.id}
                              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B365D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#122847] disabled:opacity-50"
                            >
                              {savingRateId === assignment.id ? (
                                <RefreshCw size={16} className="animate-spin" />
                              ) : (
                                <Save size={16} />
                              )}
                              Save Rate
                            </button>
                          </div>

                          <div className="mt-4 rounded-xl bg-white p-4">
                            <p className="text-xs font-semibold text-slate-600">
                              Generate Payment Period
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              EKE pays the amount agreed with the instructor. Admin can update the agreed rate here; payment uses the active enrollment count for this period.
                            </p>

                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor={`start-${assignment.id}`}
                                  className="mb-1 block text-xs text-slate-500"
                                >
                                  Period Start
                                </label>
                                <input
                                  id={`start-${assignment.id}`}
                                  type="date"
                                  value={periodStarts[assignment.id] ?? ''}
                                  onChange={(event) =>
                                    setPeriodStarts((current) => ({
                                      ...current,
                                      [assignment.id]: event.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor={`end-${assignment.id}`}
                                  className="mb-1 block text-xs text-slate-500"
                                >
                                  Period End
                                </label>
                                <input
                                  id={`end-${assignment.id}`}
                                  type="date"
                                  value={periodEnds[assignment.id] ?? ''}
                                  onChange={(event) =>
                                    setPeriodEnds((current) => ({
                                      ...current,
                                      [assignment.id]: event.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                void handleGeneratePayment(assignment)
                              }
                              disabled={
                                generatingPaymentId === assignment.id ||
                                !assignment.rate_per_student
                              }
                              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#008080] px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {generatingPaymentId === assignment.id ? (
                                <RefreshCw size={16} className="animate-spin" />
                              ) : (
                                <Wallet size={16} />
                              )}
                              Generate Payment
                            </button>
                          </div>

                          <div className="mt-4">
                            <div className="mb-3 flex items-center gap-2">
                              <History size={17} className="text-[#008080]" />
                              <h5 className="text-sm font-bold text-[#1B365D]">
                                Payment History
                              </h5>
                            </div>

                            {periods.length === 0 ? (
                              <p className="rounded-xl bg-white p-4 text-sm text-slate-500">
                                No payment periods generated for this assignment yet.
                              </p>
                            ) : (
                              <div className="space-y-3">
                                {periods.map((period) => {
                                  const paid = getTotalPaid(period.id)
                                  const outstanding = getOutstanding(period)
                                  const periodTransactions =
                                    getPeriodTransactions(period.id)

                                  return (
                                    <div
                                      key={period.id}
                                      className="rounded-xl border border-slate-200 bg-white p-4"
                                    >
                                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                          <p className="font-semibold text-[#1B365D]">
                                            {formatDate(period.period_start)} –{' '}
                                            {formatDate(period.period_end)}
                                          </p>
                                          <p className="mt-1 text-xs text-slate-500">
                                            {period.active_student_count} active students ×{' '}
                                            {formatMoney(
                                              Number(period.rate_per_student),
                                              period.rate_currency
                                            )}
                                          </p>
                                        </div>

                                        <span
                                          className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusStyle(period.status)}`}
                                        >
                                          {period.status.replace('_', ' ')}
                                        </span>
                                      </div>

                                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div className="rounded-lg bg-[#F4F6F9] p-3">
                                          <p className="text-xs text-slate-500">
                                            Amount Due
                                          </p>
                                          <p className="mt-1 font-bold text-[#1B365D]">
                                            {formatMoney(
                                              Number(period.amount_due),
                                              period.rate_currency
                                            )}
                                          </p>
                                        </div>

                                        <div className="rounded-lg bg-teal-50 p-3">
                                          <p className="text-xs text-teal-700">
                                            Total Paid
                                          </p>
                                          <p className="mt-1 font-bold text-teal-800">
                                            {formatMoney(
                                              paid,
                                              period.rate_currency
                                            )}
                                          </p>
                                        </div>

                                        <div className="rounded-lg bg-amber-50 p-3">
                                          <p className="text-xs text-amber-700">
                                            Outstanding
                                          </p>
                                          <p className="mt-1 font-bold text-amber-800">
                                            {formatMoney(
                                              outstanding,
                                              period.rate_currency
                                            )}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-xs text-slate-500">
                                          {periodTransactions.length} payment transaction(s)
                                        </p>

                                        {outstanding > 0 && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setOpenPaymentId(
                                                openPaymentId === period.id
                                                  ? ''
                                                  : period.id
                                              )
                                              setPaymentAmount('')
                                              setPaymentReference('')
                                              setPaymentNotes('')
                                              setPaymentDate(today())
                                            }}
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#008080] px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                                          >
                                            <Plus size={14} />
                                            Record Payment
                                          </button>
                                        )}
                                      </div>

                                      {openPaymentId === period.id && (
                                        <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                                          <h6 className="font-semibold text-[#1B365D]">
                                            Record Instructor Payment
                                          </h6>

                                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                            <div>
                                              <label
                                                htmlFor={`amount-${period.id}`}
                                                className="mb-1 block text-xs font-semibold text-slate-600"
                                              >
                                                Amount ({period.rate_currency})
                                              </label>
                                              <input
                                                id={`amount-${period.id}`}
                                                type="number"
                                                min="0.01"
                                                max={outstanding}
                                                step="0.01"
                                                value={paymentAmount}
                                                onChange={(event) =>
                                                  setPaymentAmount(event.target.value)
                                                }
                                                placeholder="Enter amount"
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                                              />
                                            </div>

                                            <div>
                                              <label
                                                htmlFor={`date-${period.id}`}
                                                className="mb-1 block text-xs font-semibold text-slate-600"
                                              >
                                                Payment Date
                                              </label>
                                              <input
                                                id={`date-${period.id}`}
                                                type="date"
                                                value={paymentDate}
                                                onChange={(event) =>
                                                  setPaymentDate(event.target.value)
                                                }
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                                              />
                                            </div>

                                            <div>
                                              <label
                                                htmlFor={`reference-${period.id}`}
                                                className="mb-1 block text-xs font-semibold text-slate-600"
                                              >
                                                Payment Reference
                                              </label>
                                              <input
                                                id={`reference-${period.id}`}
                                                type="text"
                                                maxLength={120}
                                                value={paymentReference}
                                                onChange={(event) =>
                                                  setPaymentReference(event.target.value)
                                                }
                                                placeholder="Transfer reference (optional)"
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                                              />
                                            </div>

                                            <div>
                                              <label
                                                htmlFor={`notes-${period.id}`}
                                                className="mb-1 block text-xs font-semibold text-slate-600"
                                              >
                                                Notes
                                              </label>
                                              <input
                                                id={`notes-${period.id}`}
                                                type="text"
                                                maxLength={500}
                                                value={paymentNotes}
                                                onChange={(event) =>
                                                  setPaymentNotes(event.target.value)
                                                }
                                                placeholder="Optional notes"
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                                              />
                                            </div>
                                          </div>

                                          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
                                            <button
                                              type="button"
                                              onClick={() => setOpenPaymentId('')}
                                              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600"
                                            >
                                              Cancel
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                void handleRecordPayment(period)
                                              }
                                              disabled={
                                                recordingPaymentId === period.id
                                              }
                                              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#008080] px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                                            >
                                              {recordingPaymentId === period.id ? (
                                                <RefreshCw
                                                  size={15}
                                                  className="animate-spin"
                                                />
                                              ) : (
                                                <CheckCircle2 size={15} />
                                              )}
                                              Save Payment
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {periodTransactions.length > 0 && (
                                        <div className="mt-4 border-t border-slate-100 pt-3">
                                          <p className="mb-2 text-xs font-semibold text-slate-600">
                                            Recorded Transactions
                                          </p>

                                          <div className="space-y-2">
                                            {periodTransactions.map((transaction) => (
                                              <div
                                                key={transaction.id}
                                                className="flex flex-col justify-between gap-1 text-xs sm:flex-row"
                                              >
                                                <span className="text-slate-500">
                                                  {formatDate(transaction.payment_date)}
                                                  {transaction.payment_reference
                                                    ? ` · ${transaction.payment_reference}`
                                                    : ''}
                                                </span>
                                                <span className="font-semibold text-[#1B365D]">
                                                  {formatMoney(
                                                    Number(transaction.amount),
                                                    period.rate_currency
                                                  )}
                                                </span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                }
              )}

              {getInstructorAssignments(selectedInstructor.id).length === 0 && (
                <p className="rounded-xl bg-[#F4F6F9] p-4 text-sm text-slate-500">
                  No courses have been assigned to this instructor yet.
                </p>
              )}
            </div>
          </div>

          {selectedInstructor.is_activated && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <h4 className="font-bold text-[#1B365D]">Assign a Course</h4>
              <p className="mt-1 text-sm text-slate-500">
                Select an active course to assign to this instructor.
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <select
                  value={selectedCourseId}
                  onChange={(event) =>
                    setSelectedCourseId(event.target.value)
                  }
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
          )}

          <div className="mt-7 border-t border-red-100 pt-6">
            <h4 className="font-bold text-red-700">Danger Zone</h4>
            <p className="mt-1 text-sm text-slate-500">
              Permanently remove this instructor account and their access to
              the instructor portal.
            </p>

            <button
              type="button"
              onClick={() => void handleDeleteInstructor(selectedInstructor)}
              disabled={
                deletingInstructorId === selectedInstructor.id ||
                PROTECTED_INSTRUCTOR_IDS.has(selectedInstructor.id)
              }
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deletingInstructorId === selectedInstructor.id ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
              {deletingInstructorId === selectedInstructor.id
                ? 'Deleting Instructor...'
                : 'Delete Instructor'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
