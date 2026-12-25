import { useEffect, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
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

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function SettingsManagement() {
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [account, setAccount] = useState<AccountInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadSettings() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError

        if (!user) {
          throw new Error('Please sign in to view settings.')
        }

        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, phone, role, avatar_url')
          .eq('id', user.id)
          .single()

        if (profileError) throw profileError

        if (data.role !== 'admin') {
          throw new Error('Administrator access is required.')
        }

        if (cancelled) return

        setProfile(data as AdminProfile)

        setAccount({
          email: user.email ?? '',
          createdAt: user.created_at,
          emailConfirmed: Boolean(user.email_confirmed_at),
        })
      } catch (err) {
        if (cancelled) return

        const message =
          typeof err === 'object' &&
          err !== null &&
          'message' in err
            ? String(err.message)
            : 'Unable to load account settings.'

        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadSettings()

    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          Loading account settings...
        </p>
      </div>
    )
  }

  if (error || !profile || !account) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load settings
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error || 'Account information is unavailable.'}
        </p>
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#1B365D]">
          Settings
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          View your administrator account and foundation
          information.
        </p>
      </div>

      {/* Administrator Profile */}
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
            <p className="text-xs text-gray-500">
              Full Name
            </p>

            <p className="mt-1 font-medium text-[#1B365D]">
              {profile.full_name || 'Not provided'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Email Address
            </p>

            <p className="mt-1 break-all font-medium text-[#1B365D]">
              {account.email || 'Not provided'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Phone Number
            </p>

            <p className="mt-1 font-medium text-[#1B365D]">
              {profile.phone || 'Not provided'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Account Role
            </p>

            <p className="mt-1 font-medium capitalize text-[#1B365D]">
              {profile.role}
            </p>
          </div>
        </div>
      </div>

      {/* Account Information */}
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
              {account.emailConfirmed
                ? 'Verified'
                : 'Not verified'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="text-sm text-gray-700">
              Account Created
            </span>

            <span className="text-sm font-medium text-[#1B365D]">
              {formatDate(account.createdAt)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="text-sm text-gray-700">
              Dashboard Access
            </span>

            <span className="text-sm font-medium text-[#008080]">
              Administrator
            </span>
          </div>
        </div>
      </div>

      {/* Foundation Information */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <Building2 size={22} className="text-[#008080]" />

          <h3 className="text-lg font-semibold text-[#1B365D]">
            Foundation Information
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Organisation
            </p>

            <p className="mt-1 font-medium text-[#1B365D]">
              EKE Foundation
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Foundation Motto
            </p>

            <p className="mt-1 font-medium text-[#1B365D]">
              Faith. Skills. Purpose.
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Location
            </p>

            <p className="mt-1 font-medium text-[#1B365D]">
              Diamond Hill, Calabar, Cross River State
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F9] p-4">
            <p className="text-xs text-gray-500">
              Current Workspace
            </p>

            <p className="mt-1 font-medium text-[#1B365D]">
              Admin Dashboard
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}