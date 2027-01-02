
import { useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

interface InstructorAgreementPageProps {
  instructorName: string
  courseTitles: string[]
  engagementType: 'paid' | 'volunteer' | null
  isSkillsTrainingInstructor: boolean
  onAccepted: () => void
}

interface SectionProps {
  number: string
  title: string
  children: ReactNode
}

const AGREEMENT_VERSION = 'EKE-INSTRUCTOR-2027-01-02-V2'

function Section({ number, title, children }: SectionProps) {
  return (
    <section className="border-b border-slate-200 py-6 last:border-0">
      <h2 className="mb-4 text-lg font-bold text-slate-900">
        {number}. {title}
      </h2>
      <div className="space-y-3 text-sm leading-7 text-slate-700">
        {children}
      </div>
    </section>
  )
}

export default function InstructorAgreementPage({
  instructorName,
  courseTitles,
  engagementType,
  isSkillsTrainingInstructor,
  onAccepted,
}: InstructorAgreementPageProps) {
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Skills Training instructors must always have paid engagement.
  const effectiveEngagementType = isSkillsTrainingInstructor
    ? 'paid'
    : engagementType

  const canAccept =
    Boolean(effectiveEngagementType) && courseTitles.length > 0

  const handleAccept = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!canAccept) {
      setError(
        'Your course assignment or instructor engagement type is missing. Please contact EKE administration.',
      )
      return
    }

    if (!accepted) {
      setError('Please confirm that you agree to the instructor agreement.')
      return
    }

    setSubmitting(true)

    try {
      const { error: acceptanceError } = await supabase.rpc(
        'accept_instructor_agreement',
      )

      if (acceptanceError) throw acceptanceError

      onAccepted()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not save your agreement acceptance. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-teal-700" />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                Required before dashboard access
              </p>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Instructor Agreement
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Please read this agreement carefully. You must accept it
                before accessing your instructor workspace.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
                <FileText className="h-5 w-5 text-teal-700" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Empowering Kingdom Entrepreneurs Academy and Foundation
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  EKE Foundation · Instructor Agreement
                </p>
              </div>
            </div>

            <p className="mt-6 text-sm leading-7 text-slate-700">
              This agreement is between Empowering Kingdom Entrepreneurs
              Academy and Foundation, called EKE in this document, and the
              instructor named in Schedule 1.
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-700">
              EKE is a charitable organisation. EKE is faith motivated and
              legally independent. Learners pay no fees to EKE.
            </p>
          </div>

          <div className="px-6 sm:px-8">
            <Section number="1" title="Role">
              <p>1.1 EKE appoints the instructor to teach the course named in Schedule 1.</p>
              <p>1.2 The instructor will teach at Diamond Hill, Calabar, or at another place EKE confirms in writing.</p>
              <p>1.3 The course runs for 12 weeks. Bible Class and Career Development hold 1 class each week. Skills Training holds 2 classes each week.</p>
              <p>1.4 Each class lasts at least 2 hours unless EKE confirms a change in writing.</p>
              <p>1.5 EKE uses both paid instructors and volunteer instructors. Schedule 1 states which one this instructor is. A paid instructor signs as an independent contractor unless EKE confirms employee status in writing. The chosen status must match how EKE pays, directs, and manages the instructor in practice.</p>
            </Section>

            <Section number="2" title="Teaching Duties">
              <p>The instructor will:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>Teach the approved EKE module for the course.</li>
                <li>Attend each class.</li>
                <li>Prepare each class before the class day.</li>
                <li>Keep an attendance record for every class.</li>
                <li>Mark practical work and give learners clear feedback.</li>
                <li>Keep assessment records and hand them to EKE within 7 days of the final class.</li>
                <li>Tell EKE at once if a class cannot hold.</li>
                <li>Give at least 14 days notice for a planned absence, except in an emergency.</li>
                <li>Help EKE find a suitable cover instructor for any absence.</li>
              </ul>
            </Section>

            <Section number="3" title="Conduct with Learners">
              <p>3.1 The instructor will treat every learner with respect.</p>
              <p>3.2 EKE covers tuition only. The instructor will not charge any learner money for teaching, assessment, certificates, or access to EKE. Learners pay for their own extra practical materials and any start-up money for a demo business or real small business used in training. The instructor will give a materials list with expected prices at least 7 days before items are needed, will add no profit mark-up, and will not force learners to buy from the instructor or from a shop the instructor chooses.</p>
              <p>3.3 The instructor will not ask learners for loans, gifts, or private payments.</p>
              <p>3.4 The instructor will not enter a romantic or sexual relationship with a learner during the course.</p>
              <p>3.5 The instructor will keep communication with learners on channels EKE can see where possible, such as the class WhatsApp group.</p>
              <p>3.6 The instructor will not meet a learner alone behind a closed door. Meetings will hold in an open place or with another adult present.</p>
              <p>3.7 The instructor will report any safeguarding concern to Ekeng Ewa Ekeng, safeguarding lead, on 07036648339 on the same day. If the concern is about the safeguarding lead, the instructor will report it to the named backup person and phone number officially provided by EKE.</p>
              <p>3.8 EKE is open to learners from all faith backgrounds. The instructor will not require any learner to join worship or change faith.</p>
            </Section>

            <Section number="4" title="Faith and Character">
              <p>4.1 EKE is faith motivated. The instructor will support the values of integrity, compassion, responsibility, and service in class.</p>
              <p>4.2 The instructor will not use class time to promote a personal business, political party, or church recruitment drive unless EKE approves it in writing first.</p>
            </Section>

            <Section number="5" title="Pay and Expenses">
              {effectiveEngagementType === 'paid' ? (
                <>
                  <p className="font-semibold text-teal-800">Option A — Paid Instructor</p>
                  <p>5.1 EKE will pay the instructor for the approved teaching services at the amount agreed between EKE and the instructor in writing. No fixed fee or rate is promised by this agreement.</p>
                  <p>5.2 EKE administration will record and may update the agreed payment rate in the instructor management system. Where payment is calculated per active student, the applicable rate and the active enrolment count for the payment period will determine the amount due.</p>
                  <p>5.3 The agreed amount, payment basis, and payment schedule must be confirmed in writing by EKE. The instructor is eligible for payment only for approved work performed during the relevant period.</p>
                  <p>5.4 Unless otherwise agreed in writing, EKE will pay approved amounts by bank transfer after the relevant payment period has been reviewed and approved by EKE administration.</p>
                  <p>5.5 The instructor is responsible for personal tax on payments received, unless the law requires EKE to deduct tax.</p>
                </>
              ) : effectiveEngagementType === 'volunteer' ? (
                <>
                  <p className="font-semibold text-teal-800">Option B — Volunteer Instructor</p>
                  <p>5.1 The instructor serves as a volunteer and will receive no salary or teaching fee.</p>
                  <p>5.2 EKE will repay agreed transport and material costs when the instructor provides receipts and EKE approved the cost before it was spent.</p>
                </>
              ) : (
                <p>Your engagement type has not been assigned. Contact EKE administration before accepting this agreement.</p>
              )}
            </Section>

            <Section number="6" title="Materials and Ownership">
              <p>6.1 EKE modules, class packs, slides, worksheets, and assessment tools belong to EKE.</p>
              <p>6.2 The instructor may use EKE materials only to teach EKE learners.</p>
              <p>6.3 The instructor will not copy, sell, publish, or share EKE materials outside EKE without written approval from EKE.</p>
              <p>6.4 Materials the instructor creates for an EKE course during this agreement belong to EKE, unless both sides agree otherwise in writing before the material is created.</p>
              <p>6.5 Materials the instructor owned before this agreement stay with the instructor. EKE may use them for the course named in Schedule 1.</p>
              <p>6.6 Learner work belongs to the learner. EKE may show learner work in reports and publicity only with learner consent.</p>
            </Section>

            <Section number="7" title="Confidentiality and Non-Disclosure">
              <p>7.1 Confidential information means learner names, phone numbers, addresses, assessment records, health or family details, sponsor and donor details, EKE finances, passwords, unpublished plans, and any document marked confidential.</p>
              <p>7.2 The instructor will use confidential information only to do EKE work.</p>
              <p>7.3 The instructor will not share confidential information with any person outside EKE, except where the law requires it or EKE approves it in writing.</p>
              <p>7.4 The instructor will store learner records safely. Paper records will stay in a locked place. Digital records will stay behind a password.</p>
              <p>7.5 The instructor will not copy learner contact lists for personal business use.</p>
              <p>7.6 The instructor will not record learners, take photos of learners, or post learner images online without learner consent and EKE approval.</p>
              <p>7.7 This section continues for 3 years after this agreement ends. Learner personal data must never be shared, even after 3 years, unless the learner consents or the law requires it.</p>
              <p>7.8 When this agreement ends, the instructor will return or delete all EKE records, materials, keys, and access details within 7 days.</p>
            </Section>

            <Section number="8" title="Data Protection">
              <p>8.1 The instructor will handle personal data in line with the Nigeria Data Protection Act 2023.</p>
              <p>8.2 The instructor will collect only data EKE asks for.</p>
              <p>8.3 The instructor will tell EKE at once if learner data is lost, stolen, or shared by mistake.</p>
            </Section>

            <Section number="9" title="Conflicts of Interest">
              <p>9.1 The instructor will tell EKE about any other work that could affect teaching at EKE.</p>
              <p>9.2 The instructor will not recruit EKE learners into a private paid class using EKE time, EKE materials, or learner contact details gained through EKE.</p>
              <p>9.3 The instructor may teach elsewhere, as long as it does not clash with EKE class times or break section 7 or section 9.2.</p>
            </Section>

            <Section number="10" title="Health and Safety">
              <p>10.1 The instructor will keep the class space safe and report hazards to EKE at once.</p>
              <p>10.2 For practical classes, the instructor will check tools, machines, heat, sharp items, and food safety before learners start work.</p>
              <p>10.3 The instructor will stop any activity that puts a learner at risk of harm.</p>
            </Section>

            <Section number="11" title="Ending this Agreement">
              <p>11.1 Either side may end this agreement with 14 days written notice.</p>
              <p>11.2 EKE may end this agreement at once if the instructor charges learners money, breaks section 3, shares confidential information, misses 2 classes without notice, or acts in a way that puts learners at risk.</p>
              <p>11.3 When this agreement ends, the instructor will hand over attendance records, assessment records, and learner work within 7 days.</p>
              <p>11.4 Sections 6, 7, and 8 continue after this agreement ends.</p>
            </Section>

            <Section number="12" title="General">
              <p>12.1 Changes to this agreement must be in writing and signed by both sides.</p>
              <p>12.2 If one part of this agreement cannot be enforced, the rest still applies.</p>
              <p>12.3 Nigerian law applies to this agreement.</p>
              <p>12.4 Both sides will try to settle any dispute by discussion first. If discussion fails within 14 days, either side may take the matter to a court in Cross River State.</p>
            </Section>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Schedule 1 — Instructor Details
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Instructor
                </p>
                <p className="mt-2 font-semibold text-slate-900">
                  {instructorName}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Engagement type
                </p>
                <p className="mt-2 font-semibold capitalize text-slate-900">
                  {effectiveEngagementType || 'Not assigned'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Assigned course(s)
                </p>
                {courseTitles.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-slate-900">
                    {courseTitles.map((course) => (
                      <li key={course}>{course}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-red-600">
                    No course has been assigned.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Teaching location
                </p>
                <p className="mt-2 text-sm font-medium text-slate-900">
                  Diamond Hill, Calabar, or another location confirmed by EKE
                  in writing.
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:col-span-2">
                <p className="text-sm font-semibold text-amber-900">
                  Safeguarding contact information still required
                </p>
                <p className="mt-2 text-sm leading-6 text-amber-800">
                  EKE must provide the named backup safeguarding contact and
                  phone number for situations involving the safeguarding
                  lead. This information should be completed before the
                  agreement is issued for signing.
                </p>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-slate-200 bg-white p-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-teal-700"
                />
                <span className="text-sm leading-6 text-slate-700">
                  I confirm that I have read and understood this Instructor
                  Agreement, including the applicable paid or volunteer
                  terms in Schedule 1. I agree to comply with its provisions
                  as an instructor of EKE Foundation.
                </span>
              </label>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleAccept} className="mt-6">
              <button
                type="submit"
                disabled={!accepted || !canAccept || submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-4 text-sm font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="h-5 w-5 animate-spin" />
                    Saving your acceptance...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    Accept Agreement and Continue
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                Agreement version: {AGREEMENT_VERSION}. Your acceptance will
                be recorded against your instructor account.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
