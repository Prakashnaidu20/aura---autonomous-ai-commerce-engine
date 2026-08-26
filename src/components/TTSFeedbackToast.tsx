import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { ttsService } from '../utils/tts';

interface TTSFeedbackToastProps {
  lastSpokenText: string | null;
  isSpeaking: boolean;
  onDismiss?: () => void;
  onReplay?: (text: string) => void;
}

export const TTSFeedbackToast: React.FC<TTSFeedbackToastProps> = ({
  lastSpokenText,
  isSpeaking,
  onDismiss,
  onReplay,
}) => {
  const [isEnabled, setIsEnabled] = useState(ttsService.getIsEnabled());
  const [bars, setBars] = useState([20, 45, 75, 30, 60, 90, 40, 65]);

  useEffect(() => {
    const unsub = ttsService.subscribe((state) => {
      setIsEnabled(state.isEnabled);
    });
    return unsub;
  }, []);

  // Equalizer animation when speaking
  useEffect(() => {
    if (!isSpeaking) return;
    const interval = setInterval(() => {
      setBars((prev) =>
        prev.map(() => Math.floor(Math.random() * 70) + 20)
      );
    }, 120);
    return () => clearInterval(interval);
  }, [isSpeaking]);

  if (!lastSpokenText) return null;

  return (
    <div
      id="tts-feedback-toast"
      className={`fixed bottom-6 right-6 z-50 max-w-md w-full mx-4 sm:mx-0 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300 animate-in slide-in-from-bottom-5 ${
        isSpeaking
          ? 'bg-[#121212]/95 border-[#3395FF]/60 shadow-[#3395FF]/20 ring-1 ring-[#3395FF]/40'
          : 'bg-[#141414]/95 border-[#282828] shadow-black/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Animated Audio Speaker / Equalizer */}
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
              isSpeaking
                ? 'bg-[#3395FF]/20 text-[#3395FF] border-[#3395FF]/50 shadow-inner'
                : 'bg-[#1c1c1c] text-slate-400 border-[#2b2b2b]'
            }`}
          >
            {isSpeaking ? (
              <div className="flex items-center gap-0.5 h-5 px-1">
                {bars.slice(0, 4).map((height, i) => (
                  <span
                    key={i}
                    className="w-1 bg-[#3395FF] rounded-full transition-all duration-100"
                    style={{ height: `${(height / 100) * 16 + 4}px` }}
                  />
                ))}
              </div>
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#3395FF]">
                {isSpeaking ? 'AURA Speaking Voice Confirmation' : 'Voice Intent Confirmed'}
              </span>
              {isSpeaking && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#3395FF] animate-ping" />
              )}
            </div>
            <p className="text-xs text-white font-medium mt-1 leading-snug line-clamp-2">
              "{lastSpokenText}"
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              const newState = ttsService.toggleEnabled();
              setIsEnabled(newState);
            }}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isEnabled
                ? 'bg-[#1a1a1a] hover:bg-[#252525] text-slate-300 border-[#2a2a2a]'
                : 'bg-red-950/60 hover:bg-red-900/60 text-red-400 border-red-800/40'
            }`}
            title={isEnabled ? 'Mute TTS voice feedback' : 'Unmute TTS voice feedback'}
          >
            {isEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => {
              if (lastSpokenText) {
                ttsService.speak(lastSpokenText);
                onReplay?.(lastSpokenText);
              }
            }}
            className="p-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] text-slate-300 hover:text-white border border-[#2a2a2a] transition-all cursor-pointer"
            title="Replay voice confirmation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {onDismiss && (
            <button
              onClick={() => {
                ttsService.stop();
                onDismiss();
              }}
              className="p-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] text-slate-400 hover:text-white border border-[#2a2a2a] transition-all cursor-pointer"
              title="Close feedback toast"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
