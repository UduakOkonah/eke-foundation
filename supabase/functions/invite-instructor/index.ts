
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const jsonResponse = (
  body: Record<string, unknown>,
  status = 200,
) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

const generateToken = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32))

  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

const hashToken = async (token: string) => {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(token),
  )

  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return entities[char]
  })

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  let adminClient: ReturnType<typeof createClient> | null = null
  let invitationId: string | null = null
  let createdUserId: string | null = null
  let invitationCompleted = false

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey =
      Deno.env.get('SUPABASE_ANON_KEY') ??
      Deno.env.get('SUPABASE_PUBLISHABLE_KEY')
    const resendApiKey = Deno.env.get('RESEND_API_KEY')
    const siteUrl = (
      Deno.env.get('SITE_URL') || 'https://www.ekefoundation.org'
    ).replace(/\/+$/, '')
    const fromEmail = Deno.env.get('INVITE_FROM_EMAIL')

    if (
      !supabaseUrl ||
      !serviceRoleKey ||
      !anonKey ||
      !resendApiKey ||
      !fromEmail
    ) {
      return jsonResponse(
        { error: 'Server configuration is incomplete.' },
        500,
      )
    }

    const authorization = req.headers.get('Authorization')

    if (!authorization?.startsWith('Bearer ')) {
      return jsonResponse(
        { error: 'Authentication is required.' },
        401,
      )
    }

    const accessToken = authorization.slice(7)

    const userClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser(accessToken)

    if (authError || !user) {
      return jsonResponse(
        { error: 'Invalid or expired session.' },
        401,
      )
    }

    const { data: adminProfile, error: profileError } =
      await adminClient
        .from('profiles')
        .select('id, role')
        .eq('id', user.id)
        .maybeSingle()

    if (
      profileError ||
      !adminProfile ||
      adminProfile.role !== 'admin'
    ) {
      return jsonResponse(
        { error: 'Only administrators can invite instructors.' },
        403,
      )
    }

    let body: Record<string, unknown>

    try {
      body = await req.json()
    } catch {
      return jsonResponse(
        { error: 'Invalid request body.' },
        400,
      )
    }

    const fullName =
      typeof body.full_name === 'string'
        ? body.full_name.trim()
        : ''

    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase()
        : ''

    const phone =
      typeof body.phone === 'string'
        ? body.phone.trim()
        : ''

    if (fullName.length < 2 || fullName.length > 120) {
      return jsonResponse(
        { error: 'Enter a valid instructor full name.' },
        400,
      )
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return jsonResponse(
        { error: 'Enter a valid email address.' },
        400,
      )
    }

    if (phone.length > 30) {
      return jsonResponse(
        { error: 'Phone number is too long.' },
        400,
      )
    }

    // Validate the optional course selection.
    const rawCourseIds = body.course_ids ?? []

    if (
      !Array.isArray(rawCourseIds) ||
      rawCourseIds.length > 50 ||
      !rawCourseIds.every(
        (id) =>
          typeof id === 'string' &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            id,
          ),
      )
    ) {
      return jsonResponse(
        { error: 'Invalid course selection.' },
        400,
      )
    }

    const courseIds = [...new Set(rawCourseIds as string[])]

    if (courseIds.length !== rawCourseIds.length) {
      return jsonResponse(
        { error: 'A course cannot be selected more than once.' },
        400,
      )
    }

    if (courseIds.length > 0) {
      const { data: selectedCourses, error: coursesError } =
        await adminClient
          .from('courses')
          .select('id')
          .in('id', courseIds)
          .eq('status', 'active')

      if (coursesError) throw coursesError

      if (!selectedCourses || selectedCourses.length !== courseIds.length) {
        return jsonResponse(
          {
            error:
              'One or more selected courses are unavailable. Refresh the course list and try again.',
          },
          400,
        )
      }
    }

    const { data: existingInvitations, error: existingError } =
      await adminClient
        .from('instructor_invitations')
        .select('id')
        .eq('status', 'Pending')
        .ilike('email', email)
        .limit(1)

    if (existingError) throw existingError

    if (existingInvitations?.length) {
      return jsonResponse(
        {
          error:
            'A pending instructor invitation already exists for this email.',
        },
        409,
      )
    }

    let existingUser = null

    for (let page = 1; page <= 20; page++) {
      const { data, error } =
        await adminClient.auth.admin.listUsers({
          page,
          perPage: 1000,
        })

      if (error) throw error

      existingUser = data.users.find(
        (item) => item.email?.toLowerCase() === email,
      )

      if (existingUser || data.users.length < 1000) break
    }

    if (existingUser) {
      return jsonResponse(
        {
          error:
            'An account already exists with this email. Existing accounts cannot be automatically promoted to instructor.',
        },
        409,
      )
    }

    const rawToken = generateToken()
    const tokenHash = await hashToken(rawToken)

    const expiresAt = new Date(
      Date.now() + 72 * 60 * 60 * 1000,
    ).toISOString()

    const { data: invitation, error: invitationError } =
      await adminClient
        .from('instructor_invitations')
        .insert({
          email,
          full_name: fullName,
          phone: phone || null,
          invited_by: user.id,
          status: 'Pending',
          token_hash: tokenHash,
          expires_at: expiresAt,
        })
        .select('id, email, full_name, expires_at')
        .single()

    if (invitationError) throw invitationError

    invitationId = invitation.id

    // Create the Auth account. The database trigger should
    // create the instructor profile and link it to this invitation.
    const { data: createdUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        email_confirm: false,
        password: crypto.randomUUID() + crypto.randomUUID(),
        user_metadata: {
          full_name: fullName,
          phone: phone || null,
          instructor_invitation_id: invitation.id,
        },
      })

    if (createError || !createdUser.user) {
      throw new Error(
        createError?.message ??
          'The instructor account could not be created.',
      )
    }

    createdUserId = createdUser.user.id

    // Verify that the database trigger linked the account.
    const { data: linkedInvitation, error: linkedError } =
      await adminClient
        .from('instructor_invitations')
        .select('id, invited_user_id')
        .eq('id', invitation.id)
        .maybeSingle()

    if (linkedError) throw linkedError

    if (linkedInvitation?.invited_user_id !== createdUserId) {
      throw new Error(
        'The instructor account was created, but the invitation could not be linked. Please check the database trigger.',
      )
    }

    // Verify the instructor profile.
    const { data: instructorProfile, error: instructorError } =
      await adminClient
        .from('profiles')
        .select('id, role, is_activated')
        .eq('id', createdUserId)
        .maybeSingle()

    if (
      instructorError ||
      !instructorProfile ||
      instructorProfile.role !== 'instructor' ||
      instructorProfile.is_activated
    ) {
      throw new Error(
        'Instructor profile verification failed.',
      )
    }

    // Assign the selected courses before sending the invitation email.
    if (courseIds.length > 0) {
      const assignments = courseIds.map((courseId) => ({
        instructor_id: createdUserId,
        course_id: courseId,
      }))

      const { error: assignmentError } =
        await adminClient
          .from('course_instructors')
          .insert(assignments)

      if (assignmentError) {
        throw new Error(
          `Course assignment failed: ${assignmentError.message}`,
        )
      }
    }

    const invitationUrl =
      `${siteUrl}/set-password?token=${encodeURIComponent(rawToken)}`

    const safeName = escapeHtml(fullName)

    const emailResponse = await fetch(
      'https://api.resend.com/emails',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          subject: 'Your EKE Foundation Instructor Invitation',
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172b45;line-height:1.7">
              <h2 style="color:#102a43">Welcome to EKE Foundation</h2>
              <p>Hello ${safeName},</p>
              <p>You have been invited to join the EKE Foundation team as an instructor.</p>
              <p>Use the button below to create your password and activate your account.</p>
              <p style="margin:30px 0">
                <a href="${invitationUrl}" style="background:#102a43;color:#ffffff;padding:14px 24px;text-decoration:none;border-radius:8px;font-weight:bold">
                  Set Up Your Account
                </a>
              </p>
              <p>This invitation expires in <strong>72 hours</strong> and can only be used once.</p>
              <p>If you were not expecting this invitation, you can ignore this email.</p>
              <p>Regards,<br><strong>EKE Foundation Team</strong></p>
            </div>
          `,
        }),
      },
    )

    if (!emailResponse.ok) {
      const emailError = await emailResponse.text()

      console.error('Resend error:', emailError)

      throw new Error(
        'The invitation email could not be sent. Please try again.',
      )
    }

    invitationCompleted = true
    invitationId = null
    createdUserId = null

    return jsonResponse({
      success: true,
      message: 'Instructor invitation sent successfully.',
      invitation: {
        id: invitation.id,
        email: invitation.email,
        full_name: invitation.full_name,
        status: 'Pending',
        expires_at: expiresAt,
      },
      assigned_course_count: courseIds.length,
    })
  } catch (error) {
    console.error('Instructor invitation error:', error)

    if (adminClient && createdUserId && !invitationCompleted) {
      const { error: deleteError } =
        await adminClient.auth.admin.deleteUser(createdUserId)

      if (deleteError) {
        console.error(
          'Failed to delete newly created instructor account:',
          deleteError,
        )
      }
    }

    if (adminClient && invitationId && !invitationCompleted) {
      const { error: cancelError } = await adminClient
        .from('instructor_invitations')
        .update({
          status: 'Cancelled',
          token_hash: null,
        })
        .eq('id', invitationId)

      if (cancelError) {
        console.error(
          'Failed to cancel instructor invitation:',
          cancelError,
        )
      }
    }

    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.',
      },
      500,
    )
  }
})
