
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

function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState<UserRole | null>(null)

  useEffect(() => {
    let active = true

    const loadProfile = async (session: {
      user: { id: string }
    } | null) => {
      if (!active) return

      if (!session) {
        setRole(null)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle()

      if (!active) return

      if (error) {
        console.error('Unable to load user profile:', error)
        setRole(null)
      } else {
        const validRoles: UserRole[] = [
          'admin',
          'instructor',
          'learner',
          'mentor',
        ]

        const fetchedRole = data?.role

        setRole(
        fetchedRole && validRoles.includes(fetchedRole as UserRole)
            ? (fetchedRole as UserRole)
            : null,
        )
      }

      setLoading(false)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoading(true)
      void loadProfile(session)
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Unable to check authentication:', error)
        if (active) {
          setRole(null)
          setLoading(false)
        }
        return
      }

      void loadProfile(data.session)
    })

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
    return (
      <Navigate
        to={roleRoutes[role]}
        replace
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute
