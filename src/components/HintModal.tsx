import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Sparkles,
  Lock,
  Unlock,
  AlertCircle,
  Tag,
  Lightbulb,
  RotateCw,
} from 'lucide-react';
import { ProblemHints } from '../lib/gemini';

interface HintModalProps {
  isOpen: boolean;
  onClose: () => void;
  hints: ProblemHints | null;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onOpenSettings?: () => void;
}

export const HintModal = ({
  isOpen,
  onClose,
  hints,
  isLoading,
  error,
  onRetry,
  onOpenSettings,
}: HintModalProps) => {
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>([1]);

  useEffect(() => {
    if (hints) {
      setUnlockedLevels([1]);
    }
  }, [hints]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unlockNext = (level: number) => {
    if (!unlockedLevels.includes(level)) {
      setUnlockedLevels((prev) => [...prev, level]);
    }
  };

  const hintColors = {
    1: {
      border: 'border-blue-200',
      bg: 'bg-blue-50/60',
      badge: 'bg-blue-100 text-blue-900 border-blue-200',
      icon: '#2563eb',
      titleColor: '#1d4ed8',
    },
    2: {
      border: 'border-purple-200',
      bg: 'bg-purple-50/60',
      badge: 'bg-purple-100 text-purple-900 border-purple-200',
      icon: '#9333ea',
      titleColor: '#7e22ce',
    },
    3: {
      border: 'border-amber-200',
      bg: 'bg-amber-50/60',
      badge: 'bg-amber-100 text-amber-900 border-amber-200',
      icon: '#d97706',
      titleColor: '#b45309',
    },
  };

  return createPortal(
    <div
      className="algonudge-modal-root text-left fixed inset-0 z-[9999999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      style={{
        textAlign: 'left',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        fontSize: '14px',
        lineHeight: '1.5',
      }}
    >
      <div
        className="relative w-[760px] max-w-[94vw] max-h-[90vh] flex flex-col bg-[#fdfbf7] border border-[#e7e1d5] rounded-2xl shadow-2xl overflow-hidden text-stone-800 text-left"
        role="dialog"
        aria-modal="true"
        style={{
          width: '760px',
          maxWidth: '94vw',
          textAlign: 'left',
          boxSizing: 'border-box',
        }}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between px-7 py-5 border-b border-[#e7e1d5] bg-[#f7f3ec]"
          style={{ boxSizing: 'border-box' }}
        >
          <div className="flex items-center gap-3">
            {/* Vivid High-Contrast Gradient Logo Box */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
              style={{
                width: '40px',
                height: '40px',
                minWidth: '40px',
                minHeight: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #d97706 0%, #4f46e5 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles
                className="w-5 h-5"
                style={{ width: '20px', height: '20px', color: '#ffffff', stroke: '#ffffff' }}
              />
            </div>
            <div>
              <h3
                className="text-xl font-bold tracking-tight text-black"
                style={{
                  color: '#000000',
                  margin: 0,
                  fontSize: '20px',
                  lineHeight: '28px',
                  fontWeight: 700,
                  textAlign: 'left',
                }}
              >
                AlgoNudge Coach
              </h3>
              <p
                className="text-sm pt-0.5"
                style={{
                  color: '#57534e',
                  margin: 0,
                  fontSize: '14px',
                  lineHeight: '20px',
                  textAlign: 'left',
                }}
              >
                Understanding the problem & guided hints
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-[#ebe4d7] transition"
            style={{
              color: '#44403c',
              padding: '8px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Close (Esc)"
          >
            <X className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
          </button>
        </div>

        {/* Modal Content Scrollable Area */}
        <div
          className="flex-1 overflow-y-auto px-7 py-6 space-y-6"
          style={{ boxSizing: 'border-box' }}
        >
          {isLoading && (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-4 border-amber-600/20 border-t-amber-600 animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-600 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-semibold text-stone-800">
                  Analyzing Problem Statement...
                </h4>
                <p className="text-sm text-stone-500 max-w-sm">
                  Distilling core objectives and generating hints with Gemini.
                </p>
              </div>
            </div>
          )}

          {error && !isLoading && (
            <div className="p-5 rounded-xl border border-red-200 bg-red-50 text-red-800 space-y-3">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1">
                  <h4 className="text-base font-semibold text-red-900">Generation Failed</h4>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-red-200/60">
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="px-4 py-2 text-sm font-semibold rounded-lg bg-red-100 hover:bg-red-200 text-red-800 transition"
                  >
                    Retry
                  </button>
                )}
                {onOpenSettings && (
                  <button
                    onClick={onOpenSettings}
                    className="px-4 py-2 text-sm font-semibold rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 transition"
                  >
                    Check API Key
                  </button>
                )}
              </div>
            </div>
          )}

          {hints && !isLoading && !error && (
            <>
              {/* Summary Section */}
              <div
                className="p-5 rounded-xl border border-[#e6dcce] bg-[#f5f0e6] space-y-3"
                style={{
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid #e6dcce',
                  backgroundColor: '#f5f0e6',
                  boxSizing: 'border-box',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      color: '#78350f',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Lightbulb className="w-4 h-4 text-amber-700" style={{ width: '16px', height: '16px' }} />
                    Summary
                  </span>
                  {hints.concepts && hints.concepts.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {hints.concepts.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-[#eae2d4] text-stone-700 border border-[#ded5c5]"
                          style={{
                            fontSize: '12px',
                            lineHeight: '16px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            backgroundColor: '#eae2d4',
                            color: '#44403c',
                            border: '1px solid #ded5c5',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Tag className="w-3 h-3 text-amber-700" style={{ width: '12px', height: '12px' }} />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <p
                  className="text-[15.5px] leading-relaxed font-normal"
                  style={{
                    color: '#1c1917',
                    fontSize: '15.5px',
                    lineHeight: '1.65',
                    margin: '0',
                    textAlign: 'left',
                    fontWeight: 400,
                  }}
                >
                  {hints.summary}
                </p>
              </div>

              {/* Hints Section */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{
                      color: '#57534e',
                      margin: 0,
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Hints
                  </h4>
                  <span
                    className="text-xs"
                    style={{ color: '#78716c', fontSize: '12px' }}
                  >
                    Reveal next hint only if you are still stuck
                  </span>
                </div>

                <div className="space-y-3.5">
                  {hints.hints.map((hint) => {
                    const isUnlocked = unlockedLevels.includes(hint.level);
                    const colors = hintColors[hint.level as 1 | 2 | 3] || hintColors[1];

                    return (
                      <div
                        key={hint.level}
                        className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                          isUnlocked
                            ? `${colors.border} ${colors.bg}`
                            : 'border-[#e7e1d5] bg-[#f8f5ee]'
                        }`}
                        style={{
                          borderRadius: '12px',
                          boxSizing: 'border-box',
                        }}
                      >
                        <div
                          className="p-5 flex items-start gap-3.5"
                          style={{
                            padding: '20px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '14px',
                            boxSizing: 'border-box',
                          }}
                        >
                          <div className="shrink-0 mt-0.5" style={{ flexShrink: 0, marginTop: '2px' }}>
                            {isUnlocked ? (
                              <Unlock
                                className="w-5 h-5"
                                style={{ width: '20px', height: '20px', color: colors.icon }}
                              />
                            ) : (
                              <Lock
                                className="w-5 h-5 text-stone-400"
                                style={{ width: '20px', height: '20px', color: '#a8a29e' }}
                              />
                            )}
                          </div>

                          <div className="flex-1 space-y-2" style={{ flex: 1, minWidth: 0 }}>
                            <div
                              className="flex items-center justify-between"
                              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                            >
                              <div
                                className="flex items-center gap-2.5"
                                style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                              >
                                <span
                                  className={`text-xs font-bold px-2.5 py-1 rounded border ${
                                    isUnlocked
                                      ? colors.badge
                                      : 'bg-[#ebe4d7] text-stone-600 border-[#ddd4c4]'
                                  }`}
                                  style={{
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    lineHeight: '16px',
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                  }}
                                >
                                  Level {hint.level}
                                </span>
                                <span
                                  className="text-base font-semibold"
                                  style={{
                                    color: '#111827',
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    fontWeight: 600,
                                    margin: 0,
                                    textAlign: 'left',
                                  }}
                                >
                                  {hint.title}
                                </span>
                              </div>

                              {!isUnlocked && (
                                <button
                                  type="button"
                                  onClick={() => unlockNext(hint.level)}
                                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-stone-800 hover:bg-stone-900 text-white shadow-sm transition active:scale-95"
                                  style={{
                                    padding: '6px 14px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    borderRadius: '8px',
                                    backgroundColor: '#292524',
                                    color: '#ffffff',
                                    border: 'none',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Reveal Hint
                                </button>
                              )}
                            </div>

                            {isUnlocked ? (
                              <p
                                className="text-[15px] leading-relaxed pt-1"
                                style={{
                                  color: '#292524',
                                  fontSize: '15px',
                                  lineHeight: '1.625',
                                  paddingTop: '4px',
                                  margin: '0',
                                  textAlign: 'left',
                                  fontWeight: 400,
                                }}
                              >
                                {hint.content}
                              </p>
                            ) : (
                              <p
                                className="text-xs italic pt-1"
                                style={{
                                  color: '#78716c',
                                  fontSize: '12px',
                                  fontStyle: 'italic',
                                  paddingTop: '4px',
                                  margin: '0',
                                  textAlign: 'left',
                                }}
                              >
                                Hidden to avoid spoilers. Click "Reveal Hint" when ready.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div
          className="flex items-center justify-between px-7 py-4 border-t border-[#e7e1d5] bg-[#f7f3ec] text-xs"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 28px',
            borderTop: '1px solid #e7e1d5',
            backgroundColor: '#f7f3ec',
            boxSizing: 'border-box',
          }}
        >
          <div>
            <span className="text-stone-400 text-xs" style={{ color: '#a8a29e', fontSize: '12px' }}>
              Press Esc to exit
            </span>
          </div>

          <div
            className="flex items-center gap-3"
            style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            {hints && !isLoading && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-4 py-2 font-medium rounded-lg text-stone-700 hover:text-stone-900 hover:bg-[#eae3d6] transition flex items-center gap-1.5 text-sm"
                style={{
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  borderRadius: '8px',
                  color: '#44403c',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
                title="Force refresh hints from Gemini"
              >
                <RotateCw className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                <span>Regenerate</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-5 py-2 font-semibold rounded-lg bg-[#eae3d6] hover:bg-[#ded4c3] text-stone-800 border border-[#dbd1c0] transition active:scale-95 text-sm"
              style={{
                padding: '8px 20px',
                fontSize: '14px',
                fontWeight: 600,
                borderRadius: '8px',
                backgroundColor: '#eae3d6',
                color: '#292524',
                border: '1px solid #dbd1c0',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
