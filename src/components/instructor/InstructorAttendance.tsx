
import BibleClassAttendance from './BibleClassAttendance'
import CourseAttendance from './CourseAttendance'
import type { InstructorCourse } from './types'

interface Props {
  courses: InstructorCourse[]
}

export default function InstructorAttendance({ courses }: Props) {
  const regularCourses = courses.filter(
    course =>
      String(course.category || '').trim().toLowerCase() !== 'bible study',
  )

  return (
    <div className="space-y-10">
      <BibleClassAttendance courses={courses} />

      <div className="border-t border-white/10 pt-8">
        <CourseAttendance courses={regularCourses} />
      </div>
    </div>
  )
}
