
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  BookOpen,
  Download,
  FileText,
  FolderOpen,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { InstructorCourse } from './types'

interface InstructorContentProps {
  courses: InstructorCourse[]
}

interface LearningResource {
  id: string
  course_id: string
  uploaded_by: string
  title: string
  description: string | null
  file_name: string
  storage_path: string
  file_type: string | null
  created_at: string
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

export default function InstructorContent({
  courses,
}: InstructorContentProps) {
  const [selectedCourseId, setSelectedCourseId] = useState(
    courses[0]?.id ?? '',
  )
  const [resources, setResources] = useState<LearningResource[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadResources = useCallback(async () => {
    if (!selectedCourseId) {
      setResources([])
      setLoading(false)
      return
    }

    setLoading(true)

    const { data, error: resourceError } = await supabase
      .from('learning_resources')
      .select(
        'id, course_id, uploaded_by, title, description, file_name, storage_path, file_type, created_at',
      )
      .eq('course_id', selectedCourseId)
      .order('created_at', { ascending: false })

    if (resourceError) {
      setError(resourceError.message)
      setResources([])
    } else {
      setResources((data || []) as LearningResource[])
      setError('')
    }

    setLoading(false)
  }, [selectedCourseId])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      if (!selectedCourseId) {
        setResources([])
        setLoading(false)
        return
      }

      const { data, error: resourceError } = await supabase
        .from('learning_resources')
        .select(
          'id, course_id, uploaded_by, title, description, file_name, storage_path, file_type, created_at',
        )
        .eq('course_id', selectedCourseId)
        .order('created_at', { ascending: false })

      if (cancelled) return

      if (resourceError) {
        setError(resourceError.message)
        setResources([])
      } else {
        setResources((data || []) as LearningResource[])
        setError('')
      }

      setLoading(false)
    }

    void Promise.resolve().then(load)

    return () => {
      cancelled = true
    }
  }, [selectedCourseId])

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedCourseId) {
      setError('Please select a course.')
      return
    }

    if (!title.trim()) {
      setError('Please enter a resource title.')
      return
    }

    if (!selectedFile) {
      setError('Please select a file to upload.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('The file exceeds the 10 MB upload limit.')
      return
    }

    setUploading(true)

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      const safeFileName = selectedFile.name
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/_+/g, '_')

      const uniqueFileName = `${Date.now()}-${crypto.randomUUID()}-${safeFileName}`
      const storagePath = `${selectedCourseId}/${uniqueFileName}`

      const { error: uploadError } = await supabase.storage
        .from('course-resources')
        .upload(storagePath, selectedFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: selectedFile.type || undefined,
        })

      if (uploadError) throw uploadError

      const { error: insertError } = await supabase
        .from('learning_resources')
        .insert({
          course_id: selectedCourseId,
          uploaded_by: user.id,
          title: title.trim(),
          description: description.trim() || null,
          file_name: selectedFile.name,
          storage_path: storagePath,
          file_type: selectedFile.type || null,
        })

      if (insertError) {
        await supabase.storage
          .from('course-resources')
          .remove([storagePath])

        throw insertError
      }

      setTitle('')
      setDescription('')
      setSelectedFile(null)

      const fileInput = document.getElementById(
        'instructor-resource-file',
      ) as HTMLInputElement | null

      if (fileInput) fileInput.value = ''

      setSuccess('Learning resource uploaded successfully.')
      await loadResources()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to upload this learning resource.',
      )
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (resource: LearningResource) => {
    setError('')

    const { data, error: signedUrlError } = await supabase.storage
      .from('course-resources')
      .createSignedUrl(resource.storage_path, 60)

    if (signedUrlError) {
      setError(signedUrlError.message)
      return
    }

    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  const handleDelete = async (resource: LearningResource) => {
    const confirmed = window.confirm(
      `Delete "${resource.title}"? This will remove the resource and its uploaded file.`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')
    setDeletingId(resource.id)

    try {
      const { error: storageError } = await supabase.storage
        .from('course-resources')
        .remove([resource.storage_path])

      if (storageError) throw storageError

      const { error: deleteError } = await supabase
        .from('learning_resources')
        .delete()
        .eq('id', resource.id)
        .eq('course_id', selectedCourseId)

      if (deleteError) throw deleteError

      setResources((current) =>
        current.filter((item) => item.id !== resource.id),
      )

      setSuccess('Resource deleted successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete this resource.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const selectedCourse = courses.find(
    (course) => course.id === selectedCourseId,
  )

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111d30] p-8 text-center">
        <FolderOpen size={36} className="mx-auto text-slate-500" />
        <h2 className="mt-4 font-semibold text-white">
          No assigned courses
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          You need an assigned course before you can upload learning materials.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-teal-300">
          Learning resources
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Course Content
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Upload, organise and manage learning materials for your assigned courses.
        </p>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#111d30] p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-teal-400/10 p-3 text-teal-300">
            <Upload size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-white">
              Upload learning material
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Maximum file size: 10 MB
            </p>
          </div>
        </div>

        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label
              htmlFor="instructor-course"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Course
            </label>
            <select
              id="instructor-course"
              value={selectedCourseId}
              onChange={(event) => {
                setSelectedCourseId(event.target.value)
                setSuccess('')
                setError('')
              }}
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="resource-title"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Resource title
            </label>
            <input
              id="resource-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Introduction to Web Development"
              maxLength={150}
              required
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
            />
          </div>

          <div>
            <label
              htmlFor="resource-description"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Description (optional)
            </label>
            <textarea
              id="resource-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Briefly explain what learners will find in this material."
              rows={3}
              maxLength={1000}
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
            />
          </div>

          <div>
            <label
              htmlFor="instructor-resource-file"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Select file
            </label>
            <input
              id="instructor-resource-file"
              type="file"
              required
              onChange={(event) =>
                setSelectedFile(event.target.files?.[0] || null)
              }
              className="w-full rounded-xl border border-white/10 bg-[#0b1424] p-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-teal-400/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-teal-300"
            />
            {selectedFile && (
              <p className="mt-2 text-xs text-slate-400">
                {selectedFile.name} ·{' '}
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            )}
          </div>

          {error && (
            <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-sm text-teal-300">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {uploading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Plus size={17} />
                Upload resource
              </>
            )}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111d30] p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-white">Uploaded resources</h2>
            <p className="mt-1 text-xs text-slate-400">
              {selectedCourse?.title || 'Selected course'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadResources()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-400">
            <Loader2 size={19} className="animate-spin" />
            Loading course resources...
          </div>
        ) : resources.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen size={34} className="mx-auto text-slate-500" />
            <p className="mt-3 text-sm font-medium text-white">
              No resources uploaded yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Upload the first learning material for this course.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {resources.map((resource) => (
              <div
                key={resource.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0b1424] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-lg bg-teal-400/10 p-3 text-teal-300">
                    <FileText size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="break-words text-sm font-semibold text-white">
                      {resource.title}
                    </h3>
                    <p className="mt-1 break-all text-xs text-slate-400">
                      {resource.file_name}
                    </p>
                    {resource.description && (
                      <p className="mt-2 text-xs text-slate-400">
                        {resource.description}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] text-slate-500">
                      Uploaded{' '}
                      {new Date(resource.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDownload(resource)}
                    title="Download resource"
                    className="rounded-lg border border-white/10 p-2.5 text-teal-300 transition hover:bg-teal-400/10"
                  >
                    <Download size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(resource)}
                    disabled={deletingId === resource.id}
                    title="Delete resource"
                    className="rounded-lg border border-white/10 p-2.5 text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                  >
                    {deletingId === resource.id ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
