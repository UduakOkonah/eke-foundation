
import { createClient } from 'npm:@supabase/supabase-js@2'

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json(
      { error: 'Method not allowed.' },
      { status: 405 },
    )
  }

  const cronSecret = Deno.env.get('CRON_SECRET')
  const authorization = req.headers.get('Authorization')

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return Response.json(
      { error: 'Unauthorized.' },
      { status: 401 },
    )
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json(
      { error: 'Server configuration is incomplete.' },
      { status: 500 },
    )
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  try {
    const now = new Date().toISOString()

    const { data: sessions, error: fetchError } = await supabase
      .from('bible_class_session_controls')
      .select('session_id')
      .eq('is_closed', false)
      .lte('attendance_closes_at', now)

    if (fetchError) {
      throw fetchError
    }

    if (!sessions || sessions.length === 0) {
      return Response.json({
        success: true,
        message: 'No overdue Bible Class sessions.',
        processed: 0,
        results: [],
      })
    }

    const results = []

    for (const session of sessions) {
      const { data, error } = await supabase.rpc(
        'close_bible_class_attendance',
        {
          p_session_id: session.session_id,
        },
      )

      if (error) {
        results.push({
          session_id: session.session_id,
          success: false,
          error: error.message,
        })

        continue
      }

      results.push({
        session_id: session.session_id,
        success: true,
        data,
      })
    }

    const failed = results.filter((result) => !result.success).length

    return Response.json({
      success: failed === 0,
      processed: results.length,
      failed,
      results,
    })
  } catch (error) {
    console.error('Bible Class attendance closure failed:', error)

    return Response.json(
      {
        success: false,
        error: error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      },
      { status: 500 },
    )
  }
})
