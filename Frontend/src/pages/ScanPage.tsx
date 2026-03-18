import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import jsQR from 'jsqr';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import {
  X, Flashlight, FlashlightOff, Package, CheckCircle2,
  Camera, AlertCircle, ScanLine, Users, QrCode, RefreshCw,
  Clock, Calendar, CalendarCheck, MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import inventoryService, { InventoryItem } from '../services/inventoryService';
import attendanceService from '../services/attendanceService';
import sessionService, { ProgramSession } from '../services/sessionService';
import programService from '../services/programService';

type ScanMode = 'item' | 'attendance';

interface ScannedItemResult {
  item: InventoryItem;
}

interface AttendanceResult {
  trainee_name?: string;
  status: string;
  message: string;
  scanned_at: string;
}

export default function ScanPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const cooldownRef = useRef(false);

  const [mode, setMode] = useState<ScanMode>('item');
  const [torch, setTorch] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Item mode state
  const [scannedItem, setScannedItem] = useState<ScannedItemResult | null>(null);
  const [itemLoading, setItemLoading] = useState(false);

  // Attendance mode state
  const [programs, setPrograms] = useState<any[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>('');
  const [programsLoading, setProgramsLoading] = useState(false);
  const [todaySessions, setTodaySessions] = useState<ProgramSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [attendanceResult, setAttendanceResult] = useState<AttendanceResult | null>(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const [now, setNow] = useState(new Date());

  // â”€â”€ Camera lifecycle â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (stream) stream.getTracks().forEach(t => t.stop());
    setStream(null);
  }, [stream]);

  const startCamera = async () => {
    setCameraError(null);
    setPermissionDenied(false);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera not supported on this device');
        return;
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => startDecoding();
      }
      setStream(mediaStream);
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera permission denied');
        setPermissionDenied(true);
      } else if (err.name === 'NotFoundError') {
        setCameraError('No camera found on this device');
      } else if (err.name === 'NotReadableError') {
        setCameraError('Camera is already in use by another application');
      } else {
        setCameraError('Failed to access camera');
      }
    }
  };

  // â”€â”€ QR decode loop â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const startDecoding = () => {
    cancelAnimationFrame(rafRef.current);
    const tick = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < video.HAVE_ENOUGH_DATA) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) { rafRef.current = requestAnimationFrame(tick); return; }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });
      if (code && !cooldownRef.current) {
        handleQRDetected(code.data);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  // triggers cooldown so we don't process the same QR 60Ã— per second
  const triggerCooldown = (ms = 2000) => {
    cooldownRef.current = true;
    setTimeout(() => { cooldownRef.current = false; }, ms);
  };

  // â”€â”€ QR result handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const handleQRDetected = useCallback(async (raw: string) => {
    triggerCooldown();
    if (mode === 'item') {
      await handleItemScan(raw);
    } else {
      await handleAttendanceScan(raw);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedSessionId]);

  // â”€â”€ Item scanning â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const handleItemScan = async (raw: string) => {
    let itemId: string | null = null;
    try {
      const parsed = JSON.parse(raw);
      itemId = parsed.id ?? null;
    } catch {
      // raw string might itself be an ID
      itemId = raw.trim();
    }
    if (!itemId) {
      toast.error('Invalid item QR code');
      return;
    }
    setItemLoading(true);
    try {
      const item = await inventoryService.getInventoryItemById(itemId);
      setScannedItem({ item });
    } catch {
      toast.error('Item not found. QR code may be outdated.');
    } finally {
      setItemLoading(false);
    }
  };

  // â”€â”€ Attendance scanning â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const handleAttendanceScan = async (qrCode: string) => {
    if (!selectedSessionId) {
      toast.warning('Please select a session first');
      cooldownRef.current = false; // allow immediate re-scan after choosing session
      return;
    }
    const scannedAt = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    setAttendanceLoading(true);
    try {
      const res = await attendanceService.scanAttendance({
        session_id: selectedSessionId,
        qr_code: qrCode,
      });
      const data = res.data as any;
      const result: AttendanceResult = {
        trainee_name: data?.trainee
          ? `${data.trainee.first_name} ${data.trainee.last_name}`
          : undefined,
        status: data?.status ?? 'present',
        message: res.message ?? 'Attendance recorded',
        scanned_at: scannedAt,
      };
      setAttendanceResult(result);
      setScanCount(c => c + 1);
      toast.success(result.message);
      // Auto-clear result after 3 s and continue scanning
      setTimeout(() => {
        setAttendanceResult(null);
        triggerCooldown(500);
      }, 3000);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? err?.message ?? 'Attendance scan failed';
      toast.error(msg);
    } finally {
      setAttendanceLoading(false);
    }
  };

  // â”€â”€ Programs loader â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const loadPrograms = async () => {
    setProgramsLoading(true);
    try {
      const res = await programService.getPrograms();
      setPrograms(res.data ?? []);
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? err?.message ?? 'Failed to load programs';
      toast.error(msg);
    } finally {
      setProgramsLoading(false);
    }
  };

  // â”€â”€ Sessions loader by program â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const loadSessionsForProgram = async (programId: string) => {
    setSessionsLoading(true);
    setSelectedSessionId('');
    try {
      const res = await sessionService.getSessionsByProgram(programId);
      // Sort: most recent date first, then by start time
      const sorted = (res.data ?? []).sort((a, b) =>
        b.session_date.localeCompare(a.session_date) || a.start_time.localeCompare(b.start_time)
      );
      setTodaySessions(sorted);
    } catch {
      toast.error('Failed to load sessions');
    } finally {
      setSessionsLoading(false);
    }
  };

  // â”€â”€ Effects â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  useEffect(() => {
    startCamera();
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mode === 'attendance') loadPrograms();
    // Reset results on mode switch
    setScannedItem(null);
    setAttendanceResult(null);
    setSelectedProgramId('');
    setSelectedSessionId('');
    setTodaySessions([]);
    setScanCount(0);
  }, [mode]);

  // Load sessions when a program is selected
  useEffect(() => {
    if (selectedProgramId) loadSessionsForProgram(selectedProgramId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProgramId]);

  // Reset scan count when session changes
  useEffect(() => {
    setScanCount(0);
  }, [selectedSessionId]);

  // Restart decode loop when mode or session changes
  useEffect(() => {
    if (stream && videoRef.current) startDecoding();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedSessionId]);

  // Live clock â€” tick every second
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // â”€â”€ Torch â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const toggleTorch = async () => {
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    const caps = track.getCapabilities() as any;
    if (caps.torch) {
      try {
        await track.applyConstraints({ advanced: [{ torch: !torch } as any] });
        setTorch(!torch);
      } catch {
        toast.error('Torch control failed');
      }
    } else {
      toast.error('Torch not supported on this device');
    }
  };

  const handleClose = () => {
    stopCamera();
    navigate(-1);
  };

  // â”€â”€ Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const isAttendanceReady = mode === 'attendance' && !!selectedSessionId;
  const cornerClass = mode === 'item'
    ? 'border-white'
    : isAttendanceReady ? 'border-green-400' : 'border-white/50';
  const scanLineClass = mode === 'item'
    ? 'bg-primary'
    : isAttendanceReady ? 'bg-green-400' : 'bg-white/40';
  const isLate = attendanceResult?.status === 'late';

  const todayStr = new Date().toISOString().split('T')[0];
  const selectedSession = todaySessions.find(s => s.id === selectedSessionId) ?? null;
  const todaySessionsList = todaySessions.filter(s => s.session_date === todayStr);
  const otherSessionsList = todaySessions.filter(s => s.session_date !== todayStr);

  const formatTime12 = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
  };
  const formatSessionDate = (dateStr: string) => {
    if (dateStr === todayStr) return 'Today';
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      <canvas ref={canvasRef} className="hidden" />

      {/* ── Top control bar ─────────────────────────────────────────────────── */}
      <div className="shrink-0 bg-gradient-to-b from-black to-gray-950 border-b border-white/[0.08]">

        {/* Title row */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2">
          <Button
            variant="ghost" size="icon"
            className="size-9 rounded-xl text-white/70 hover:text-white hover:bg-white/10"
            onClick={handleClose}
          >
            <X className="size-5" />
          </Button>

          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary/20">
                <QrCode className="size-4 text-primary" />
              </div>
              <span className="text-sm font-semibold text-white tracking-wide">QR Scanner</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-white/35">
              <Calendar className="size-2.5" />
              <span>{now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              <span className="text-white/20">·</span>
              <Clock className="size-2.5" />
              <span className="font-mono tabular-nums text-white/55">
                {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>

          {!cameraError ? (
            <Button
              variant="ghost" size="icon"
              className={`size-9 rounded-xl transition-all ${torch ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
              onClick={toggleTorch}
            >
              {torch ? <Flashlight className="size-5" /> : <FlashlightOff className="size-5" />}
            </Button>
          ) : (
            <div className="size-9" />
          )}
        </div>

        {/* Mode toggle */}
        <div className="flex justify-center px-4 pb-2">
          <div className="flex items-center rounded-xl border border-white/15 overflow-hidden bg-white/[0.06]">
            <button
              className={`flex items-center gap-1.5 px-5 py-2 text-sm font-semibold transition-all duration-200 ${mode === 'item' ? 'bg-white text-black' : 'text-white/55 hover:text-white hover:bg-white/10'}`}
              onClick={() => setMode('item')}
            >
              <Package className="size-4" />Items
            </button>
            <div className="h-5 w-px bg-white/15" />
            <button
              className={`flex items-center gap-1.5 px-5 py-2 text-sm font-semibold transition-all duration-200 ${mode === 'attendance' ? 'bg-white text-black' : 'text-white/55 hover:text-white hover:bg-white/10'}`}
              onClick={() => setMode('attendance')}
            >
              <Users className="size-4" />Attendance
            </button>
          </div>
        </div>

        {/* Attendance selectors */}
        {mode === 'attendance' && !attendanceResult && (
          <div className="px-4 pb-4 space-y-2.5">
            <div className="h-px bg-white/[0.06]" />

            {/* Program */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                <span className="size-1.5 rounded-full bg-primary inline-block" />
                Program
              </label>
              {programsLoading ? (
                <div className="flex items-center gap-2 text-white/40 text-sm py-2">
                  <RefreshCw className="size-3.5 animate-spin" />Loading programs…
                </div>
              ) : programs.length === 0 ? (
                <p className="text-sm text-white/40 py-1.5">No programs available.</p>
              ) : (
                <Select value={selectedProgramId} onValueChange={setSelectedProgramId}>
                  <SelectTrigger className="bg-white/[0.08] border-white/15 text-white h-10 text-sm rounded-xl">
                    <SelectValue placeholder="Choose a program…" />
                  </SelectTrigger>
                  <SelectContent>
                    {programs.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Session chips */}
            {selectedProgramId && (
              <div>
                <label className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                  <span className="size-1.5 rounded-full bg-green-400 inline-block" />
                  Session
                  {todaySessionsList.length > 0 && (
                    <span className="ml-auto rounded-full bg-green-500/20 px-1.5 py-0.5 text-[9px] font-bold text-green-400 normal-case tracking-normal">
                      {todaySessionsList.length} today
                    </span>
                  )}
                </label>
                {sessionsLoading ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="shrink-0 h-[68px] w-[88px] rounded-xl bg-white/10 animate-pulse" />
                    ))}
                  </div>
                ) : todaySessions.length === 0 ? (
                  <p className="text-sm text-white/40 py-1.5">No sessions for this program.</p>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                    {todaySessionsList.map(s => {
                      const active = selectedSessionId === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelectedSessionId(s.id)}
                          className={`shrink-0 flex flex-col rounded-xl border px-3 py-2.5 text-left transition-all min-w-[88px] max-w-[120px] ${
                            active
                              ? 'border-green-400/60 bg-green-500/15'
                              : 'border-white/10 bg-white/[0.05] hover:border-white/25 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span className={`text-[8px] font-bold uppercase tracking-wider leading-none mb-1.5 ${
                            active ? 'text-green-400' : 'text-white/35'
                          }`}>Today</span>
                          <span className={`text-[11px] font-semibold truncate leading-tight ${
                            active ? 'text-white' : 'text-white/65'
                          }`}>{s.title}</span>
                          <span className={`text-[9px] mt-1.5 font-mono tabular-nums ${
                            active ? 'text-green-300/70' : 'text-white/30'
                          }`}>{formatTime12(s.start_time)}</span>
                        </button>
                      );
                    })}
                    {todaySessionsList.length > 0 && otherSessionsList.length > 0 && (
                      <div className="self-stretch w-px bg-white/[0.08] shrink-0 my-1" />
                    )}
                    {otherSessionsList.map(s => {
                      const active = selectedSessionId === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelectedSessionId(s.id)}
                          className={`shrink-0 flex flex-col rounded-xl border px-3 py-2.5 text-left transition-all min-w-[88px] max-w-[120px] ${
                            active
                              ? 'border-primary/60 bg-primary/15'
                              : 'border-white/10 bg-white/[0.05] hover:border-white/25 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span className={`text-[8px] font-bold uppercase tracking-wider leading-none mb-1.5 ${
                            active ? 'text-primary/80' : 'text-white/35'
                          }`}>{formatSessionDate(s.session_date)}</span>
                          <span className={`text-[11px] font-semibold truncate leading-tight ${
                            active ? 'text-white' : 'text-white/65'
                          }`}>{s.title}</span>
                          <span className={`text-[9px] mt-1.5 font-mono tabular-nums ${
                            active ? 'text-primary/70' : 'text-white/30'
                          }`}>{formatTime12(s.start_time)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Session info card / status */}
            <div>
              {selectedSessionId && selectedSession ? (
                <div className="rounded-xl bg-white/[0.05] border border-green-500/20 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-green-400">Active Session</span>
                    {scanCount > 0 && (
                      <span className="ml-auto flex items-center gap-1 rounded-full bg-green-500/25 px-2 py-0.5">
                        <CheckCircle2 className="size-2.5 text-green-400" />
                        <span className="text-[10px] font-bold text-green-400">{scanCount} scanned</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-white leading-tight">{selectedSession.title}</p>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-white/45">
                    <span className="flex items-center gap-1">
                      <CalendarCheck className="size-3 text-white/30" />
                      {formatSessionDate(selectedSession.session_date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3 text-white/30" />
                      {formatTime12(selectedSession.start_time)} – {formatTime12(selectedSession.end_time)}
                    </span>
                    {selectedSession.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3 text-white/30" />
                        {selectedSession.location}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] border border-white/10 px-3 py-1 text-xs text-white/40">
                    {selectedProgramId ? 'Select a session above to begin' : 'Select a program to continue'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Attendance success flash */}
        {mode === 'attendance' && attendanceResult && (
          <div className="px-4 pb-4">
            <div className="h-px bg-white/[0.06] mb-3" />
            <div className={`rounded-2xl p-3.5 border ${isLate ? 'bg-amber-500/15 border-amber-500/25' : 'bg-green-500/15 border-green-500/25'}`}>
              <div className="flex items-center gap-3">
                <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${isLate ? 'bg-amber-500/20' : 'bg-green-500/20'}`}>
                  <CheckCircle2 className={`size-5 ${isLate ? 'text-amber-400' : 'text-green-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  {attendanceResult.trainee_name && (
                    <p className="font-semibold text-sm text-white truncate">{attendanceResult.trainee_name}</p>
                  )}
                  <p className={`text-xs ${isLate ? 'text-amber-300/80' : 'text-green-300/80'}`}>{attendanceResult.message}</p>
                </div>
                <Badge className={`capitalize border-0 shrink-0 text-xs font-semibold ${isLate ? 'bg-amber-500/25 text-amber-300' : 'bg-green-500/25 text-green-300'}`}>
                  {attendanceResult.status}
                </Badge>
              </div>
              <div className={`mt-2.5 pt-2.5 border-t flex items-center gap-1.5 text-[10px] ${isLate ? 'border-amber-500/15 text-amber-300/50' : 'border-green-500/15 text-green-300/50'}`}>
                <Clock className="size-3 shrink-0" />
                <span>Logged at <span className="font-mono font-semibold">{attendanceResult.scanned_at}</span></span>
                {scanCount > 0 && (
                  <><span className="mx-1 opacity-30">·</span><span>{scanCount} total this session</span></>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Camera / scan area ──────────────────────────────────────────────── */}
      <div className="relative flex-1 overflow-hidden bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`size-full object-cover ${cameraError ? 'hidden' : ''}`}
        />

        {/* Camera error */}
        {cameraError && (
          <div className="flex size-full flex-col items-center justify-center gap-5 bg-gradient-to-b from-gray-900 to-black p-8">
            <div className="relative">
              <div className="flex size-20 items-center justify-center rounded-3xl bg-red-500/10 ring-1 ring-red-500/20">
                <AlertCircle className="size-10 text-red-400" />
              </div>
              <div className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-red-500/90">
                <X className="size-3 text-white" />
              </div>
            </div>
            <div className="text-center space-y-1.5">
              <p className="text-base font-semibold text-white">{cameraError}</p>
              {permissionDenied && (
                <p className="text-sm text-white/50 max-w-[260px] leading-relaxed">
                  Allow camera access in your browser settings, then tap Try Again
                </p>
              )}
            </div>
            <Button onClick={startCamera} size="lg" className="gap-2 rounded-xl px-6">
              <Camera className="size-4" />Try Again
            </Button>
          </div>
        )}

        {/* Viewfinder */}
        {!cameraError && (mode === 'item' || (mode === 'attendance' && !attendanceResult)) && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative size-64" style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.52)' }}>
              <div className={`corner-breathe absolute left-0 top-0 size-9 border-l-[3px] border-t-[3px] rounded-tl ${cornerClass}`} />
              <div className={`corner-breathe absolute right-0 top-0 size-9 border-r-[3px] border-t-[3px] rounded-tr ${cornerClass}`} />
              <div className={`corner-breathe absolute bottom-0 left-0 size-9 border-b-[3px] border-l-[3px] rounded-bl ${cornerClass}`} />
              <div className={`corner-breathe absolute bottom-0 right-0 size-9 border-b-[3px] border-r-[3px] rounded-br ${cornerClass}`} />
              {(mode === 'item' || isAttendanceReady) && (
                <>
                  <div className={`scan-line absolute inset-x-3 h-[6px] -translate-y-[2px] ${scanLineClass} opacity-20 blur-sm rounded-full`} />
                  <div className={`scan-line absolute inset-x-1 h-[2px] ${scanLineClass} rounded-full opacity-90`} />
                </>
              )}
            </div>
          </div>
        )}

        {/* Hint pill */}
        {!cameraError && !scannedItem && !attendanceResult && (
          <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/55 border border-white/10 backdrop-blur-md px-4 py-2 text-sm text-white/75">
              <ScanLine className="size-3.5 text-white/50" />
              {mode === 'item'
                ? 'Align item QR code within the frame'
                : isAttendanceReady
                  ? 'Align trainee QR code within the frame'
                  : 'Select a session above to begin scanning'}
            </span>
          </div>
        )}

        {/* Processing overlay */}
        {(itemLoading || attendanceLoading) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-gray-900/90 border border-white/10 p-7 shadow-2xl">
              <div className="size-10 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary" />
              <p className="text-sm font-medium text-white">
                {itemLoading ? 'Looking up item…' : 'Recording attendance…'}
              </p>
            </div>
          </div>
        )}

        {/* Item scan result */}
        {scannedItem && (
          <div className="slide-up absolute bottom-0 left-0 right-0 z-10 rounded-t-3xl bg-gray-950 border-t border-white/[0.08] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-primary/20 via-primary/10 to-transparent px-5 pt-5 pb-4">
              <div className="w-10 h-1 rounded-full bg-white/15 mx-auto mb-3" />
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/20 ring-1 ring-primary/30">
                  <QrCode className="size-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary/70 mb-0.5">Item Found</p>
                  <h3 className="font-bold text-white truncate text-base leading-tight">{scannedItem.item.name}</h3>
                  <p className="text-sm text-white/50">{scannedItem.item.category}</p>
                </div>
                {scannedItem.item.condition && (
                  <Badge variant="outline" className="shrink-0 border-white/20 text-white/60 text-xs">
                    {scannedItem.item.condition}
                  </Badge>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 divide-x divide-white/[0.06] border-y border-white/[0.06] bg-white/[0.02]">
              <div className="px-3 py-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/35 mb-0.5">Available</p>
                <p className={`text-xl font-bold ${scannedItem.item.available_quantity > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {scannedItem.item.available_quantity}
                </p>
              </div>
              <div className="px-3 py-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/35 mb-0.5">Total</p>
                <p className="text-xl font-bold text-white">{scannedItem.item.quantity}</p>
              </div>
              <div className="px-3 py-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/35 mb-0.5">Location</p>
                <p className="text-sm font-medium text-white/80 truncate mt-1">{scannedItem.item.location ?? '—'}</p>
              </div>
            </div>
            <div className="p-4 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  size="lg"
                  className="w-full rounded-xl gap-2 font-semibold"
                  disabled={scannedItem.item.available_quantity === 0}
                  onClick={() => navigate('/lendings')}
                >
                  <CheckCircle2 className="size-4" />Borrow
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-xl gap-2 border-white/15 bg-white/[0.06] text-white hover:bg-white/10 font-semibold"
                  onClick={() => navigate('/lendings')}
                >
                  Return
                </Button>
              </div>
              <Button
                variant="ghost"
                className="w-full rounded-xl text-white/45 hover:text-white hover:bg-white/[0.07]"
                onClick={() => { setScannedItem(null); triggerCooldown(500); }}
              >
                Scan Another
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
