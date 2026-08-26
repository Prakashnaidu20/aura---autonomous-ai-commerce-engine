import React, { useEffect, useState, useRef } from 'react';
import { Mic, MicOff, Square, Sparkles, Radio, Volume2, Check } from 'lucide-react';

interface VoiceWaveformVisualizerProps {
  isListening: boolean;
  onStop: () => void;
  onCancel: () => void;
  interimTranscript?: string;
}

export const VoiceWaveformVisualizer: React.FC<VoiceWaveformVisualizerProps> = ({
  isListening,
  onStop,
  onCancel,
  interimTranscript = '',
}) => {
  const [barHeights, setBarHeights] = useState<number[]>(() =>
    Array.from({ length: 32 }, () => 20)
  );
  const [seconds, setSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0.4);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Timer counter
  useEffect(() => {
    if (!isListening) {
      setSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isListening]);

  // Attempt real AudioContext analyser, fallback gracefully to mathematical harmonics
  useEffect(() => {
    if (!isListening) {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      return;
    }

    let isUsingRealAudio = false;

    // Try to get live microphone stream for real audio visualization
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true, video: false })
        .then((stream) => {
          mediaStreamRef.current = stream;
          const AudioContextClass =
            window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const ctx = new AudioContextClass();
            audioContextRef.current = ctx;
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.8;
            source.connect(analyser);
            analyserRef.current = analyser;
            isUsingRealAudio = true;
          }
        })
        .catch(() => {
          // Microphone stream blocked or permission denied; synthetic waveform will be used
        });
    }

    let phase = 0;
    const updateWaveform = () => {
      phase += 0.08;
      const numBars = 32;
      const newHeights: number[] = [];

      if (isUsingRealAudio && analyserRef.current) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < numBars; i++) {
          const dataIndex = Math.floor((i / numBars) * dataArray.length);
          const rawVal = dataArray[dataIndex] || 0;
          sum += rawVal;
          // Scale from 0-255 to 12-90px height
          const normalized = (rawVal / 255) * 80 + 10;
          newHeights.push(Math.max(10, Math.min(95, normalized)));
        }
        const avg = sum / (numBars * 255);
        setAudioLevel(Math.max(0.2, avg * 1.5));
      } else {
        // Organic animated frequency oscillation
        for (let i = 0; i < numBars; i++) {
          const centerDist = Math.abs(i - numBars / 2) / (numBars / 2);
          const envelope = 1 - centerDist * 0.55;
          const wave1 = Math.sin(phase + i * 0.35) * 28;
          const wave2 = Math.cos(phase * 1.4 + i * 0.6) * 20;
          const wave3 = Math.sin(phase * 0.7 - i * 0.2) * 15;
          const height = Math.max(12, Math.min(92, (38 + wave1 + wave2 + wave3) * envelope));
          newHeights.push(height);
        }
        setAudioLevel(0.4 + Math.sin(phase * 1.2) * 0.25);
      }

      setBarHeights(newHeights);
      animationFrameRef.current = requestAnimationFrame(updateWaveform);
    };

    animationFrameRef.current = requestAnimationFrame(updateWaveform);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, [isListening]);

  if (!isListening) return null;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      id="voice-waveform-container"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#161616] via-[#121212] to-[#0d0d0d] border border-[#3395FF]/40 shadow-2xl p-5 sm:p-6 space-y-4 transition-all"
    >
      {/* Ambient Pulsing Aura Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30 blur-3xl transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(51, 149, 255, ${audioLevel}), rgba(99, 102, 241, 0.15), transparent 70%)`,
        }}
      />

      {/* Header Bar with Live Indicator */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className="absolute w-7 h-7 rounded-full bg-red-500/30 animate-ping" />
            <span className="relative w-3.5 h-3.5 rounded-full bg-red-500 shadow-md shadow-red-500/50" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-[#3395FF] animate-pulse" />
                <span>AURA Intent Listener Active</span>
              </h3>
              <span className="px-2 py-0.5 rounded-md bg-[#1f1f1f] text-[#3395FF] text-[10px] font-mono font-semibold border border-[#3395FF]/30">
                LIVE AUDIO
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Speak your shopping requirements or budget. AURA will speak a voice confirmation back upon completion.
            </p>
          </div>
        </div>

        {/* Timer & Controls */}
        <div className="flex items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-[#111111] border border-[#222222] font-mono text-xs font-bold text-slate-200">
            {formatTime(seconds)}
          </div>
          <button
            onClick={onCancel}
            className="px-3 py-1.5 rounded-xl bg-[#1f1f1f] hover:bg-[#282828] text-slate-300 hover:text-white border border-[#2e2e2e] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Cancel voice recording"
          >
            <MicOff className="w-3.5 h-3.5 text-slate-400" />
            <span>Cancel</span>
          </button>
          <button
            onClick={onStop}
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#3395FF]/30 transition-all cursor-pointer"
            title="Finish & run intent analysis"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Done Speaking</span>
          </button>
        </div>
      </div>

      {/* Main Dynamic Waveform Canvas / Bars */}
      <div className="relative z-10 py-3 sm:py-5 px-2 bg-[#0c0c0c]/80 rounded-xl border border-[#222222]/80 flex items-center justify-center gap-1 sm:gap-1.5 min-h-[90px]">
        {barHeights.map((h, i) => {
          // Calculate gradient color depending on bar height and position
          const intensity = Math.min(1, h / 80);
          const isCenter = Math.abs(i - 16) < 6;
          return (
            <div
              key={i}
              className="w-1.5 sm:w-2 rounded-full transition-all duration-75 ease-out shadow-sm"
              style={{
                height: `${h}px`,
                backgroundColor: isCenter
                  ? `rgba(51, 149, 255, ${0.4 + intensity * 0.6})`
                  : `rgba(99, 102, 241, ${0.3 + intensity * 0.7})`,
                boxShadow: intensity > 0.6
                  ? `0 0 10px rgba(51, 149, 255, ${intensity * 0.7})`
                  : 'none',
              }}
            />
          );
        })}
      </div>

      {/* Live Interim / Detected Text Feedback */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#222222]">
        <div className="flex items-center gap-2 text-xs text-slate-300 truncate">
          <Volume2 className="w-4 h-4 text-[#3395FF] shrink-0" />
          <span className="font-medium text-slate-400 shrink-0">Heard so far:</span>
          <span className="italic text-white truncate font-medium">
            {interimTranscript
              ? `"${interimTranscript}"`
              : 'Listening for speech (e.g. "I want a laptop with 32GB RAM under ₹80,000")...'}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 shrink-0">
          <Sparkles className="w-3 h-3 animate-spin" />
          <span>Real-time ASR</span>
        </div>
      </div>
    </div>
  );
};
