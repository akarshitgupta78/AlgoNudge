import { Sparkles, Loader2 } from 'lucide-react';

interface SummarizeButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  variant?: 'codeforces' | 'leetcode' | 'modern';
}

export const SummarizeButton = ({
  onClick,
  isLoading = false,
  disabled = false,
  className = '',
  variant = 'modern',
}: SummarizeButtonProps) => {
  // Styles for different platforms to match their native theme
  const variantStyles = {
    modern: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white shadow-md shadow-indigo-500/20 active:scale-95',
    codeforces: 'bg-[#3182ce] hover:bg-[#2b6cb0] text-white font-semibold border border-[#2b6cb0] shadow-md px-5 py-2.5 text-[15px]',
    leetcode: 'bg-[#2cbb5d] hover:bg-[#259b4e] text-white font-medium shadow-sm px-3.5 py-1.5 text-sm',
  };

  const isCF = variant === 'codeforces';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`relative inline-flex items-center gap-2.5 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed select-none ${variantStyles[variant]} ${className}`}
      style={isCF ? { margin: '14px 0 10px 0', fontSize: '15px', padding: '10px 20px' } : undefined}
      title="Get AI Problem Summary & Progressive Hints"
    >
      {isLoading ? (
        <>
          <Loader2 className={`${isCF ? 'w-5 h-5' : 'w-4 h-4'} animate-spin`} />
          <span>Generating Hints...</span>
        </>
      ) : (
        <>
          <Sparkles
            className={`${isCF ? 'w-5 h-5' : 'w-4 h-4'} animate-pulse`}
            style={{ color: '#fef08a', stroke: '#fef08a' }}
          />
          <span style={isCF ? { fontSize: '15px', fontWeight: 600 } : undefined}>Summarize & Hint</span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-white/20 rounded">
            AI
          </span>
        </>
      )}
    </button>
  );
};

