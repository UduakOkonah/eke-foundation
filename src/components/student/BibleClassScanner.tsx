
import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import { supabase } from '../../lib/supabase'

interface ScanResult {
  recorded_session_id: string
  attendance_status: string
  recorded_at: string
}

export default function BibleClassScanner() {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const startingRef = useRef(false)
  const scannedRef = useRef(false)

  const [scanning, setScanning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState<ScanResult | null>(null)

  const stopScanner = async () => {
    const scanner = scannerRef.current

    if (!scanner) return

    try {
      if (scanner.isScanning) {
        await scanner.stop()
      }
    } catch (err) {
      console.error('Unable to stop QR scanner:', err)
    }

    try {
      scanner.clear()
    } catch (err) {
      console.error('Unable to clear QR scanner:', err)
    }

    scannerRef.current = null
    setScanning(false)
  }

  const submitToken = async (token: string) => {
    if (scannedRef.current || processing) return

    scannedRef.current = true
    setProcessing(true)
    setError('')

    await stopScanner()

    try {
      const cleanToken = token.trim()

      if (!/^[a-fA-F0-9]{64}$/.test(cleanToken)) {
        throw new Error(
          'This is not a valid Bible Class attendance QR code. Please scan the code displayed by your instructor.',
        )
      }

      const { data, error: rpcError } = await supabase.rpc(
        'scan_bible_class_qr',
        { p_token: cleanToken },
      )

      if (rpcError) throw rpcError

      const result = Array.isArray(data) ? data[0] : data

      if (
        !result ||
        !result.recorded_session_id ||
        !result.attendance_status
      ) {
        throw new Error(
          'Attendance could not be confirmed. Please contact your instructor.',
        )
      }

      setSuccess({
        recorded_session_id: result.recorded_session_id,
        attendance_status: result.attendance_status,
        recorded_at: result.recorded_at,
      })
    } catch (err) {
      scannedRef.current = false

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to record Bible Class attendance.',
      )
    } finally {
      setProcessing(false)
    }
  }

  const startScanner = async () => {
    if (startingRef.current || scannerRef.current || success) return

    startingRef.current = true
    setStarting(true)
    setError('')
    scannedRef.current = false

    try {
      const scanner = new Html5Qrcode('bible-class-qr-reader')
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        decodedText => {
          void submitToken(decodedText)
        },
        () => {
          // Ignore individual frames without a QR code.
        },
      )

      setScanning(true)
    } catch (err) {
      scannerRef.current = null

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to access the camera. Check your browser permissions.',
      )
    } finally {
      startingRef.current = false
      setStarting(false)
    }
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current

      if (scanner?.isScanning) {
        void scanner.stop().catch(() => undefined)
      }

      scannerRef.current = null
    }
  }, [])

  return (
    <section className="space-y-5 rounded-2xl border border-white/10 bg-[#111d30] p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-teal-300/10 bg-teal-400/10 p-3">
          <QrCode className="h-6 w-6 text-teal-300" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">
            Bible Class Attendance
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Scan your instructor's QR code to record attendance.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success ? (
        <div className="space-y-4 rounded-xl border border-green-400/20 bg-green-400/10 p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 shrink-0 text-green-400" />
            <div>
              <h3 className="font-semibold text-green-300">
                Attendance recorded successfully!
              </h3>
              <p className="mt-1 text-sm text-green-200/80">
                Your Bible Class attendance has been submitted.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-[#0b1424]/70 p-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-400">Status</span>
              <span className="font-semibold capitalize text-green-300">
                {success.attendance_status}
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-3">
              <span className="text-slate-400">Recorded</span>
              <span className="text-right text-white">
                {success.recorded_at
                  ? new Date(success.recorded_at).toLocaleString('en-NG', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      timeZone: 'Africa/Lagos',
                    })
                  : 'Confirmed'}
              </span>
            </div>
          </div>

          <p className="flex items-center gap-2 text-xs text-green-200/70">
            <ShieldCheck className="h-4 w-4" />
            Your attendance has been verified by the EKE Foundation platform.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b1424]">
            <div
              id="bible-class-qr-reader"
              className="min-h-[280px] w-full overflow-hidden"
            />

            {!scanning && !starting && !processing && (
              <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
                <Camera className="h-12 w-12 text-slate-500" />
                <p className="mt-4 font-medium text-white">
                  Camera scanner is ready
                </p>
                <p className="mt-2 max-w-sm text-sm text-slate-400">
                  Start the scanner and point your camera at the QR code
                  displayed by your Bible Class instructor.
                </p>
              </div>
            )}

            {(starting || processing) && (
              <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
                <Loader2 className="h-9 w-9 animate-spin text-teal-300" />
                <p className="text-sm text-slate-300">
                  {processing
                    ? 'Verifying your attendance...'
                    : 'Starting camera...'}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {!scanning ? (
              <button
                type="button"
                onClick={() => void startScanner()}
                disabled={starting || processing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b1424] transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {starting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                Start QR Scanner
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void stopScanner()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5"
              >
                <XCircle className="h-4 w-4" />
                Stop Scanner
              </button>
            )}

            {error && (
              <button
                type="button"
                onClick={() => {
                  setError('')
                  void startScanner()
                }}
                disabled={starting || processing || scanning}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}
