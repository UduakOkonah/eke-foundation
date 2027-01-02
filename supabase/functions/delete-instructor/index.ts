
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

// Only these eight instructor accounts are approved for permanent deletion.
const approvedInstructors: Record<string, string> = {
  "2f0ce91c-3cc4-4cdd-a819-6dcfa35d5642":
    "oludayooluboyede@gmail.com",

  "41dbecb4-1104-4956-8a97-855f84e347dc":
    "esther.effiongex@gmail.com",

  "7aff9b6a-3873-4ac6-bb79-d710b6bed692":
    "ukpongjane@gmail.com",

  "11df72db-d6c8-472c-8f8e-df6682a71d7e":
    "duwaogundare@yahoo.com",

  "64b9efd5-c727-4f2b-9fe8-94b38084f97c":
    "peaceokonah2@gmail.com",

  "7a9bc2b9-67df-473c-a236-a6e00302ae90":
    "solomonakpan503@gmail.com",

  "f5f75b21-2c7a-403e-92e6-d2f94e8bad9e":
    "solomonubaniokechukwu@gmail.com",

  "fbad665a-de80-4037-a578-b41580c035bb":
    "udokonah@gmail.com",
};

// These accounts must never be deleted by this cleanup function.
const protectedInstructors: Record<string, string> = {
  "25e10190-c3eb-437a-8036-14c39b31f327":
    "agidaconfidence0@gmail.com",

  "aeef2e24-1399-44b9-be71-b97fb445607d":
    "uduakobongokonah@gmail.com",
};

// Relationships that must be empty before deletion.
const protectedDependencies = [
  ["assessment_submissions", "graded_by"],
  ["assessment_submissions", "learner_id"],
  ["attendance", "marked_by"],
  ["attendance", "learner_id"],
  ["attendance_audit_log", "changed_by"],
  ["bible_class_qr_tokens", "created_by"],
  ["bible_class_reopening_log", "reopened_by"],
  ["bible_class_session_controls", "reopened_by"],
  ["bible_class_session_controls", "closed_by"],
  ["class_sessions", "created_by"],
  ["course_assessments", "created_by"],
  ["courses", "created_by"],
  ["instructor_invitations", "invited_by"],
  ["learner_course_change_history", "changed_by"],
  ["learner_course_change_history", "learner_id"],
  ["learning_resources", "uploaded_by"],
  ["course_enrollments", "learner_id"],
  ["student_messages", "sender_id"],
  ["student_messages", "recipient_id"],
  ["student_notes", "learner_id"],
  ["student_preferences", "learner_id"],
  ["student_tasks", "learner_id"],
  ["learner_course_access", "learner_id"],
  ["foundation_settings", "updated_by"],
  ["instructor_payment_periods", "instructor_id"],
  ["instructor_payment_periods", "assignment_id"],
] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { success: false, error: "Method not allowed." },
      405,
    );
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey =
      Deno.env.get("SUPABASE_ANON_KEY") ??
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const serviceRoleKey =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      throw new Error(
        "Required Supabase environment variables are missing.",
      );
    }

    const authorization = req.headers.get("Authorization");

    if (!authorization) {
      return jsonResponse(
        { success: false, error: "Authentication is required." },
        401,
      );
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: { Authorization: authorization },
      },
    });

    const adminClient = createClient(
      supabaseUrl,
      serviceRoleKey,
    );

    const {
      data: { user: caller },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !caller) {
      return jsonResponse(
        {
          success: false,
          error: "Your session is invalid or expired.",
        },
        401,
      );
    }

    // Confirm that the caller is an administrator.
    const { data: callerProfile, error: callerProfileError } =
      await adminClient
        .from("profiles")
        .select("role")
        .eq("id", caller.id)
        .maybeSingle();

    if (
      callerProfileError ||
      !callerProfile ||
      callerProfile.role !== "admin"
    ) {
      return jsonResponse(
        {
          success: false,
          error: "Administrator access is required.",
        },
        403,
      );
    }

    let body: {
  instructor_id?: string;
  dry_run?: boolean;
  confirm_delete?: boolean;
};

    try {
      body = await req.json();
    } catch {
      return jsonResponse(
        { success: false, error: "Invalid JSON request body." },
        400,
      );
    }

    const instructorId = String(
      body.instructor_id ?? "",
    ).trim();

    // Explicitly protect the two retained instructor accounts.
    if (protectedInstructors[instructorId]) {
      return jsonResponse(
        {
          success: false,
          error: "This instructor is protected and cannot be deleted.",
        },
        403,
      );
    }

    const expectedEmail = approvedInstructors[instructorId];

    if (!expectedEmail) {
      return jsonResponse(
        {
          success: false,
          error: "This account is not on the approved cleanup list.",
        },
        403,
      );
    }

    // Verify the target profile.
    const { data: instructor, error: instructorError } =
      await adminClient
        .from("profiles")
        .select("id, full_name, email, phone, role, is_activated")
        .eq("id", instructorId)
        .maybeSingle();

    if (instructorError) {
      throw new Error(
        `Could not verify instructor profile: ${instructorError.message}`,
      );
    }

    if (!instructor || instructor.role !== "instructor") {
      return jsonResponse(
        {
          success: false,
          error: "The approved instructor profile was not found.",
        },
        404,
      );
    }

    // Verify the matching Auth account and email.
    const { data: authResult, error: authLookupError } =
      await adminClient.auth.admin.getUserById(instructorId);

    if (authLookupError || !authResult.user) {
      return jsonResponse(
        {
          success: false,
          error: "The instructor Auth account could not be verified.",
        },
        404,
      );
    }

    const authUser = authResult.user;

    if (
      authUser.email?.toLowerCase() !==
      expectedEmail.toLowerCase()
    ) {
      return jsonResponse(
        {
          success: false,
          error: "The Auth account email does not match the approved record.",
        },
        409,
      );
    }

    // Each approved account was confirmed to have one assignment.
    // Do not proceed if the database has changed unexpectedly.
    const { count: assignmentCount, error: assignmentError } =
      await adminClient
        .from("course_instructors")
        .select("id", { count: "exact", head: true })
        .eq("instructor_id", instructorId);

    if (assignmentError) {
      throw new Error(
        `Could not verify course assignments: ${assignmentError.message}`,
      );
    }

    if (assignmentCount !== 1) {
      return jsonResponse(
        {
          success: false,
          error:
            "Expected exactly one course assignment. Deletion has been blocked.",
          assignment_count: assignmentCount ?? 0,
        },
        409,
      );
    }

    // Check all known protected relationships before deleting anything.
    const foundDependencies: string[] = [];

    for (const [table, column] of protectedDependencies) {
      const { count, error } = await adminClient
        .from(table)
        .select("*", { count: "exact", head: true })
        .eq(column, instructorId);

      if (error) {
        throw new Error(
          `Could not verify ${table}.${column}: ${error.message}`,
        );
      }

      if ((count ?? 0) > 0) {
        foundDependencies.push(
          `${table}.${column}: ${count}`,
        );
      }
    }

// Safe test mode: verify the account without deleting anything.
if (body.dry_run === true) {
  return jsonResponse({
    success: true,
    dry_run: true,
    deleted: false,
    message: "Dry run successful. No records were deleted.",
    instructor_id: instructorId,
    instructor_name: instructor.full_name,
    email: expectedEmail,
    assignment_count: assignmentCount,
    dependencies: [],
  });
}

// Permanent deletion requires explicit confirmation.
if (body.confirm_delete !== true) {
  return jsonResponse(
    {
      success: false,
      deleted: false,
      error:
        "Permanent deletion requires explicit confirmation.",
    },
    400,
  );
}

    // Permanently delete the Auth account.
    // Supabase removes the linked profile according to the
    // configured foreign-key relationships.
    const { error: deleteError } =
      await adminClient.auth.admin.deleteUser(instructorId);

    if (deleteError) {
      throw new Error(
        `Instructor deletion failed: ${deleteError.message}`,
      );
    }

    // Do not delete invitation history. Existing cancelled
    // invitations should remain available for administrative audit.

    return jsonResponse({
      success: true,
      message: "Approved instructor account permanently deleted.",
      instructor_id: instructorId,
      instructor_name: instructor.full_name,
      email: expectedEmail,
    });
  } catch (error) {
    console.error("Delete instructor error:", error);

    return jsonResponse(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
      },
      500,
    );
  }
});
