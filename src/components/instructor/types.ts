export interface InstructorCourse {
  id: string
  title: string
  description: string | null
  category: string | null
  status: string | null
}

export interface InstructorLearner {
  id: string
  full_name: string
  avatar_url: string | null
  enrolled_at: string
  course_id: string
}