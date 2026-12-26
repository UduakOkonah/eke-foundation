
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

type UserRole = 'admin' | 'instructor' | 'learner' | 'mentor'

type ProtectedRouteProps = {
  allowedRole: UserRole
}

const roleRoutes: Record<UserRole, string> = {
  admin: '/admin-dashboard',
  instructor: '/instructor-dashboard',
  learner: '/student-dashboard',
  mentor: '/mentor-dashboard',
}

const validRoles: UserRole[] = [
  'admin',
  'instructor',
  'learner',
  'mentor',
]

function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState<UserRole | null>(null)

  useEffect(() => {
    let active = true

    const loadProfile = async (userId: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle()

      if (!active) return

      if (error) {
        console.error('Unable to load user profile:', error)
        setRole(null)
      } else {
        const fetchedRole = data?.role

        setRole(
          fetchedRole && validRoles.includes(fetchedRole as UserRole)
            ? (fetchedRole as UserRole)
            : null
        )
      }

      setLoading(false)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Only handle events that actually affect the user's identity.
      // Token refreshes must not unmount the dashboard.
      if (event === 'SIGNED_OUT' || !session) {
        setRole(null)
        setLoading(false)
        return
      }

      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        void loadProfile(session.user.id)
      }
    })

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!active) return

      if (error) {
        console.error('Unable to check authentication:', error)
        setRole(null)
        setLoading(false)
        return
      }

      if (!data.session) {
        setRole(null)
        setLoading(false)
        return
      }

      await loadProfile(data.session.user.id)
    }

    void checkSession()

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F6F9]">
        <p className="text-sm font-medium text-[#1B365D]">
          Checking your account...
        </p>
      </div>
    )
  }

  if (!role) {
    return <Navigate to="/apply" replace />
  }

  if (role !== allowedRole) {
    return <Navigate to={roleRoutes[role]} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
