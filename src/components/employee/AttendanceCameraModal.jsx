import React, { useState, useRef, useEffect } from 'react';
import { Camera, RotateCcw, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { AdminModal } from '../admin/AdminModal';
import { api } from '../../services/api';
import { inputCls, labelCls } from '../../utils/crmUtils';

export default function AttendanceCameraModal({
  isOpen,
  mode = 'in',
  onClose,
  onConfirmed
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraError, setCameraError] = useState('');
  const [capturedUrl, setCapturedUrl] = useState('');
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [useException, setUseException] = useState(false);
  const [exceptionReason, setExceptionReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    setCameraError('');
    setUseException(false);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API is not supported on this browser/device.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access or submit a camera exception.'
          : 'Unable to access camera. You may submit an authorized camera exception.'
      );
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedUrl('');
      setCapturedBlob(null);
      setCameraError('');
      setUseException(false);
      setExceptionReason('');
      setNotes('');
      return;
    }
    startCamera();
    return () => stopStream();
  }, [isOpen]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setCapturedBlob(blob);
        setCapturedUrl(URL.createObjectURL(blob));
        stopStream();
      },
      'image/jpeg',
      0.85
    );
  };

  const handleRetake = () => {
    if (capturedUrl) URL.revokeObjectURL(capturedUrl);
    setCapturedUrl('');
    setCapturedBlob(null);
    startCamera();
  };

  const handleConfirm = async () => {
    if (useException && !exceptionReason.trim()) {
      setCameraError('Please enter a reason for the camera exception.');
      return;
    }
    setSubmitting(true);
    setCameraError('');
    try {
      let photoUrl = '';
      if (capturedBlob) {
        const up = await api.uploadAttendancePhoto(capturedBlob);
        photoUrl = up.url || '';
      }
      await onConfirmed({
        photoUrl,
        cameraException: useException,
        exceptionReason: exceptionReason.trim(),
        notes: notes.trim()
      });
      onClose();
    } catch (err) {
      setCameraError(err?.response?.data?.message || 'Failed to record attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'in' ? 'Clock-In Verification' : 'Clock-Out Verification'}
      subtitle="Capture a live photograph to verify your attendance"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4 text-xs">
        {cameraError && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1.5 flex-1">
              <div>{cameraError}</div>
              {!useException && (
                <button
                  type="button"
                  onClick={() => {
                    stopStream();
                    setUseException(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Use Camera Exception
                </button>
              )}
            </div>
          </div>
        )}

        {!useException ? (
          <div className="space-y-3">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0A0A0E] border border-[#E5EAF2] dark:border-white/10 flex items-center justify-center">
              {capturedUrl ? (
                <img src={capturedUrl} alt="Captured preview" className="w-full h-full object-cover" />
              ) : (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {capturedUrl ? (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/10 font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake Photo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCapture}
                  className="px-4 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" /> Capture Photograph
                </button>
              )}

              {mode === 'in' && (
                <button
                  type="button"
                  onClick={() => {
                    stopStream();
                    setUseException(true);
                  }}
                  className="text-[11px] font-semibold text-[#64748B] hover:text-[#9E1B42] underline"
                >
                  Camera unavailable?
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-[#E5EAF2] dark:border-white/10 space-y-2.5">
            <div className="font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" /> Authorized Camera Exception Request
            </div>
            <div>
              <label className={labelCls}>Exception Reason *</label>
              <textarea
                rows={2}
                required
                className={inputCls}
                placeholder="Explain why camera capture is unavailable (sent for manager approval)..."
                value={exceptionReason}
                onChange={(e) => setExceptionReason(e.target.value)}
              />
            </div>
          </div>
        )}

        <div>
          <label className={labelCls}>Notes (optional)</label>
          <input
            className={inputCls}
            placeholder="Location or work note..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border text-xs font-semibold">
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting || (!capturedBlob && !useException)}
            onClick={handleConfirm}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Submitting...' : mode === 'in' ? 'Confirm Clock In' : 'Confirm Clock Out'}</span>
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
