
import { useEffect, useState, type FormEvent } from 'react'
import {
  Building2,
  CheckCircle2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  Save,
  LoaderCircle,
  Globe,
  MapPin,
  CalendarDays,
  Users,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type AdminProfile = {
  full_name: string | null
  phone: string | null
  role: string
  avatar_url: string | null
}

type AccountInfo = {
  email: string
  createdAt: string
  emailConfirmed: boolean
}

type FoundationSettings = {
  foundation_name: string
  motto: string
  location: string
  contact_email: string
  contact_phone: string
  website_url: string
  application_open: boolean
  application_start_date: string
  application_end_date: string
  training_start_date: string
  training_end_date: string
  minimum_age: number
  maximum_age: number
  maximum_learners: string
  application_instructions: string
}

const defaultSettings: FoundationSettings = {
  foundation_name: 'EKE Foundation',
  motto: 'Faith. Skills. Purpose.',
  location: 'Diamond Hill, Calabar, Cross River State',
  contact_email: '',
  contact_phone: '',
  website_url: '',
  application_open: false,
  application_start_date: '2027-01-06',
  application_end_date: '2027-01-27',
  training_start_date: '2027-02-01',
  training_end_date: '2027-04-30',
  minimum_age: 18,
  maximum_age: 30,
  maximum_learners: '',
  application_instructions: '',
}

function formatDate(value: string) {
  if (!value) return 'Not available'

  const date = new Date(`${value.slice(0, 10)}T12:00:00`)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error
  ) {
    return String(error.message)
  }

  return 'Something went wrong. Please try again.'
}

function mapSettings(data: Record<string, unknown>): FoundationSettings {
  return {
    foundation_name: String(data.foundation_name ?? ''),
    motto: String(data.motto ?? ''),
    location: String(data.location ?? ''),
    contact_email: String(data.contact_email ?? ''),
    contact_phone: String(data.contact_phone ?? ''),
    website_url: String(data.website_url ?? ''),
    application_open: data.application_open === true,
    application_start_date: String(data.application_start_date ?? ''),
    application_end_date: String(data.application_end_date ?? ''),
    training_start_date: String(data.training_start_date ?? ''),
    training_end_date: String(data.training_end_date ?? ''),
    minimum_age: Number(data.minimum_age ?? 18),
    maximum_age: Number(data.maximum_age ?? 30),
    maximum_learners:
      data.maximum_learners == null ? '' : String(data.maximum_learners),
    application_instructions: String(data.application_instructions ?? ''),
  }
}

export default function SettingsManagement() {
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [account, setAccount] = useState<AccountInfo | null>(null)
  const [settings, setSettings] =
    useState<FoundationSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadSettings() {
      try {
        setError('')

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError
        if (!user) {
          throw new Error('Please sign in to view settings.')
        }

        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, phone, role, avatar_url')
          .eq('id', user.id)
          .single()

        if (profileError) throw profileError

        if (profileData.role !== 'admin') {
          throw new Error('Administrator access is required.')
        }

        const { data: foundationData, error: foundationError } =
          await supabase
            .from('foundation_settings')
            .select('*')
            .eq('id', true)
            .single()

        if (foundationError) throw foundationError
        if (!foundationData) {
          throw new Error('Foundation settings could not be found.')
        }

        if (cancelled) return

        setProfile(profileData as AdminProfile)
        setAccount({
          email: user.email ?? '',
          createdAt: user.created_at,
          emailConfirmed: Boolean(user.email_confirmed_at),
        })
        setSettings(mapSettings(foundationData))
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadSettings()

    return () => {
      cancelled = true
    }
  }, [])

  function updateSetting<K extends keyof FoundationSettings>(
    field: K,
    value: FoundationSettings[K],
  ) {
    setSettings(previous => ({ ...previous, [field]: value }))
    setSuccess('')
    setError('')
  }

  async function saveApplicationStatus(requestedValue: boolean) {
    const { data, error: rpcError } = await supabase.rpc(
      'admin_set_application_status',
      {
        p_application_open: requestedValue,
      },
    )

    if (rpcError) {
      throw new Error(
        `Application status could not be saved: ${rpcError.message}`,
      )
    }

    if (data !== requestedValue) {
      throw new Error(
        'Supabase did not confirm the requested application status.',
      )
    }

    const { data: verified, error: verifyError } = await supabase
      .from('foundation_settings')
      .select('application_open')
      .eq('id', true)
      .single()

    if (verifyError) {
      throw new Error(
        `The application status was saved, but verification failed: ${verifyError.message}`,
      )
    }

    if (verified.application_open !== requestedValue) {
      throw new Error(
        'The application status does not match the requested value.',
      )
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !Number.isInteger(settings.minimum_age) ||
      !Number.isInteger(settings.maximum_age) ||
      settings.minimum_age < 1 ||
      settings.maximum_age < 1
    ) {
      setError('Please enter valid whole-number ages.')
      return
    }

    if (settings.minimum_age > settings.maximum_age) {
      setError('Minimum age cannot be greater than maximum age.')
      return
    }

    if (
      settings.application_start_date &&
      settings.application_end_date &&
      settings.application_start_date > settings.application_end_date
    ) {
      setError('Application end date cannot be before the start date.')
      return
    }

    if (
      settings.training_start_date &&
      settings.training_end_date &&
      settings.training_start_date > settings.training_end_date
    ) {
      setError('Training end date cannot be before the start date.')
      return
    }

    if (
      settings.maximum_learners.trim() &&
      (!Number.isInteger(Number(settings.maximum_learners)) ||
        Number(settings.maximum_learners) < 1)
    ) {
      setError('Maximum learners must be a positive whole number.')
      return
    }

    setSaving(true)

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      // Save the application status through the secure database function.
      await saveApplicationStatus(settings.application_open)

      // Save the remaining settings separately.
      const updatePayload = {
        foundation_name: settings.foundation_name.trim(),
        motto: settings.motto.trim(),
        location: settings.location.trim(),
        contact_email: settings.contact_email.trim() || null,
        contact_phone: settings.contact_phone.trim() || null,
        website_url: settings.website_url.trim() || null,
        application_start_date: settings.application_start_date || null,
        application_end_date: settings.application_end_date || null,
        training_start_date: settings.training_start_date || null,
        training_end_date: settings.training_end_date || null,
        minimum_age: settings.minimum_age,
        maximum_age: settings.maximum_age,
        maximum_learners: settings.maximum_learners.trim()
          ? Number(settings.maximum_learners)
          : null,
        application_instructions:
          settings.application_instructions.trim() || null,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      }

      const { data: savedData, error: saveError } = await supabase
        .from('foundation_settings')
        .update(updatePayload)
        .eq('id', true)
        .select('*')
        .single()

      if (saveError) {
        throw new Error(
          `Application status was saved, but the other settings failed: ${saveError.message}`,
        )
      }

      if (!savedData) {
        throw new Error('Foundation settings could not be verified.')
      }

      const savedSettings = mapSettings(savedData)

      if (savedSettings.application_open !== settings.application_open) {
        throw new Error(
          'The saved application status does not match your selection.',
        )
      }

      setSettings(savedSettings)

      setSuccess(
        savedSettings.application_open
          ? 'Settings saved. Applications are enabled, subject to the configured application dates.'
          : 'Settings saved. Applications are disabled.',
      )
    } catch (err) {
      setSuccess('')
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <LoaderCircle size={18} className="animate-spin" />
          Loading account settings...
        </div>
      </div>
    )
  }

  if (error && (!profile || !account)) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load settings
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    )
  }

  if (!profile || !account) return null

  const inputClass =
    'mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1B365D] outline-none transition focus:border-[#008080] focus:ring-2 focus:ring-[#008080]/10'

  const labelClass = 'text-sm font-medium text-gray-700'

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <UserRound size={22} className="text-[#008080]" />
          <h3 className="text-lg font-semibold text-[#1B365D]">
            Administrator Profile
          </h3>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-4">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt="Administrator profile"
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1B365D] text-white">
              <UserRound size={30} />
            </div>
          )}

          <div>
            <h4 className="text-lg font-semibold text-[#1B365D]">
              {profile.full_name || 'Administrator'}
            </h4>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-700">
              <ShieldCheck size={14} />
              Administrator
            </span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">Full Name</p>
            <p className="mt-1 font-medium text-[#1B365D]">
              {profile.full_name || 'Not provided'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">Email Address</p>
            <p className="mt-1 break-all font-medium text-[#1B365D]">
              {account.email || 'Not provided'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">Phone Number</p>
            <p className="mt-1 font-medium text-[#1B365D]">
              {profile.phone || 'Not provided'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">Account Role</p>
            <p className="mt-1 font-medium capitalize text-[#1B365D]">
              {profile.role}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <LockKeyhole size={22} className="text-[#008080]" />
          <h3 className="text-lg font-semibold text-[#1B365D]">
            Account Information
          </h3>
        </div>

        <div className="divide-y divide-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <Mail size={19} className="text-gray-500" />
              <span className="text-sm text-gray-700">
                Email Verification
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                account.emailConfirmed
                  ? 'bg-green-100 text-green-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              <CheckCircle2 size={14} />
              {account.emailConfirmed ? 'Verified' : 'Not verified'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="text-sm text-gray-700">Account Created</span>
            <span className="text-sm font-medium text-[#1B365D]">
              {formatDate(account.createdAt)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="text-sm text-gray-700">Dashboard Access</span>
            <span className="text-sm font-medium text-[#008080]">
              Administrator
            </span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <Building2 size={22} className="text-[#008080]" />
          <div>
            <h3 className="text-lg font-semibold text-[#1B365D]">
              Foundation Settings
            </h3>
            <p className="text-sm text-gray-500">
              Update the organisation's public information and programme
              settings.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className={labelClass}>
            Foundation Name
            <input
              required
              value={settings.foundation_name}
              onChange={e =>
                updateSetting('foundation_name', e.target.value)
              }
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Foundation Motto
            <input
              value={settings.motto}
              onChange={e => updateSetting('motto', e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span className="flex items-center gap-2">
              <MapPin size={15} />
              Location
            </span>
            <input
              value={settings.location}
              onChange={e => updateSetting('location', e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span className="flex items-center gap-2">
              <Mail size={15} />
              Contact Email
            </span>
            <input
              type="email"
              value={settings.contact_email}
              onChange={e =>
                updateSetting('contact_email', e.target.value)
              }
              className={inputClass}
              placeholder="contact@example.com"
            />
          </label>

          <label className={labelClass}>
            Contact Phone
            <input
              type="tel"
              value={settings.contact_phone}
              onChange={e =>
                updateSetting('contact_phone', e.target.value)
              }
              className={inputClass}
              placeholder="+234..."
            />
          </label>

          <label className={labelClass}>
            <span className="flex items-center gap-2">
              <Globe size={15} />
              Website URL
            </span>
            <input
              type="url"
              value={settings.website_url}
              onChange={e =>
                updateSetting('website_url', e.target.value)
              }
              className={inputClass}
              placeholder="https://example.com"
            />
          </label>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <div className="mb-4 flex items-center gap-3">
            <CalendarDays size={20} className="text-[#008080]" />
            <h4 className="font-semibold text-[#1B365D]">
              Programme Dates
            </h4>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {([
              ['application_start_date', 'Application Start Date'],
              ['application_end_date', 'Application End Date'],
              ['training_start_date', 'Training Start Date'],
              ['training_end_date', 'Training End Date'],
            ] as const).map(([field, label]) => (
              <label key={field} className={labelClass}>
                {label}
                <input
                  type="date"
                  value={settings[field]}
                  onChange={e => updateSetting(field, e.target.value)}
                  className={inputClass}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <div className="mb-4 flex items-center gap-3">
            <Users size={20} className="text-[#008080]" />
            <h4 className="font-semibold text-[#1B365D]">
              Eligibility and Capacity
            </h4>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <label className={labelClass}>
              Minimum Age
              <input
                type="number"
                min="1"
                value={settings.minimum_age}
                onChange={e =>
                  updateSetting('minimum_age', Number(e.target.value))
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Maximum Age
              <input
                type="number"
                min="1"
                value={settings.maximum_age}
                onChange={e =>
                  updateSetting('maximum_age', Number(e.target.value))
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Maximum Learners
              <input
                type="number"
                min="1"
                value={settings.maximum_learners}
                onChange={e =>
                  updateSetting('maximum_learners', e.target.value)
                }
                className={inputClass}
                placeholder="No limit set"
              />
            </label>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4">
            <input
              type="checkbox"
              checked={settings.application_open}
              onChange={e =>
                updateSetting('application_open', e.target.checked)
              }
              className="mt-1 h-4 w-4 accent-[#008080]"
            />

            <span>
              <span className="block font-semibold text-[#1B365D]">
                Accept Applications
              </span>

              <span className="mt-1 block text-sm text-gray-500">
                {settings.application_open
                  ? 'Enabled. Applicants can submit only within the configured application dates.'
                  : 'Disabled. New applications are blocked.'}
              </span>

              <span className="mt-2 block text-xs text-gray-500">
                Application period: {formatDate(settings.application_start_date)} –{' '}
                {formatDate(settings.application_end_date)}
              </span>
            </span>
          </label>
        </div>

        <label className={labelClass}>
          Application Instructions
          <textarea
            rows={4}
            value={settings.application_instructions}
            onChange={e =>
              updateSetting('application_instructions', e.target.value)
            }
            className={inputClass}
            placeholder="Enter any instructions applicants should read..."
          />
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Changes are applied after you select Save Settings.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B365D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#008080] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  )
}
