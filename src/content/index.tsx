import { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { PlatformAdapter } from './adapters/PlatformAdapter';
import { CodeforcesAdapter } from './adapters/CodeforcesAdapter';
import { LeetcodeAdapter } from './adapters/LeetcodeAdapter';
import { SummarizeButton } from '../components/SummarizeButton';
import { HintModal } from '../components/HintModal';
import { ProblemHints } from '../lib/gemini';
import '../content.css';

const ADAPTERS: PlatformAdapter[] = [new CodeforcesAdapter(), new LeetcodeAdapter()];

function getActiveAdapter(): PlatformAdapter | null {
  const currentUrl = window.location.href;
  return ADAPTERS.find((adapter) => adapter.canHandle(currentUrl)) || null;
}

const ContentOverlay = ({ adapter }: { adapter: PlatformAdapter }) => {
  const [hints, setHints] = useState<ProblemHints | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const problemId = adapter.getProblemId
    ? adapter.getProblemId()
    : adapter.getProblemTitle().toLowerCase().replace(/\s+/g, '_');

  // Pre-load from persistent cache on mount so clicking the button opens in 0ms!
  useEffect(() => {
    chrome.storage?.local?.get(`hints_cache_${problemId}`, (result) => {
      const cached = result?.[`hints_cache_${problemId}`] as ProblemHints | undefined;
      if (cached && cached.summary && Array.isArray(cached.hints)) {
        setHints(cached);
      }
    });
  }, [problemId]);

  const fetchHints = (forceRefresh: boolean = false) => {
    // Anti-cheat check: Refuse during live contests
    if (adapter.isContestActive && adapter.isContestActive()) {
      alert('AlgoNudge is disabled during live contests to maintain competitive programming integrity.');
      const existing = document.getElementById('algonudge-root');
      if (existing) existing.remove();
      return;
    }

    // If hints already exist and not forcing refresh, open instantly with 0 API calls!
    if (hints && !forceRefresh) {
      setIsModalOpen(true);
      return;
    }

    const text = adapter.getProblemText();
    if (!text || text.trim().length < 10) {
      alert('Could not find problem text on this page.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsModalOpen(true);

    chrome.runtime.sendMessage(
      {
        action: 'GET_HINTS',
        problemText: text,
        problemId,
        forceRefresh,
      },
      (response) => {
        setIsLoading(false);
        if (chrome.runtime.lastError) {
          setError(
            chrome.runtime.lastError.message || 'Failed to communicate with AlgoNudge.'
          );
          return;
        }

        if (response?.success && response.hints) {
          setHints(response.hints);
        } else {
          setError(
            response?.error || 'Failed to generate hints. Check your Gemini API key in the AlgoNudge extension popup.'
          );
        }
      }
    );
  };

  // Keyboard shortcut: Alt + H to trigger hints
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'h' || e.key === 'H')) {
        e.preventDefault();
        if (adapter.isContestActive && adapter.isContestActive()) {
          alert('AlgoNudge is disabled during live contests to maintain competitive programming integrity.');
          return;
        }
        fetchHints();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hints]);

  const variant =
    adapter.platformName.toLowerCase() === 'codeforces'
      ? 'codeforces'
      : adapter.platformName.toLowerCase() === 'leetcode'
      ? 'leetcode'
      : 'modern';

  return (
    <>
      <div className="algonudge-button-wrapper inline-block m-2">
        <SummarizeButton
          onClick={() => fetchHints(false)}
          isLoading={isLoading}
          variant={variant}
        />
      </div>

      <HintModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hints={hints}
        isLoading={isLoading}
        error={error}
        onRetry={() => fetchHints(true)}
        onOpenSettings={() => {
          alert('Click the AlgoNudge extension icon in your Chrome toolbar to configure your API key.');
        }}
      />
    </>
  );
};

function inject() {
  const adapter = getActiveAdapter();
  if (!adapter) return;

  // Clean up any stale/old injection if script was reloaded
  const existing = document.getElementById('algonudge-root');
  if (existing) {
    existing.remove();
  }

  // Anti-cheat check: Remove button if in contest mode on Codeforces or LeetCode!
  if (adapter.isContestActive && adapter.isContestActive()) {
    console.log(`[AlgoNudge] Contest mode detected on ${adapter.platformName}. Summarize button disabled for fair play.`);
    return;
  }

  const insertionPoint = adapter.getInsertionPoint();
  if (!insertionPoint) return;

  console.log('[AlgoNudge v1.0.6] Active on', adapter.platformName);

  const container = document.createElement('div');
  container.id = 'algonudge-root';
  container.className = 'algonudge-injected-container inline-block';

  // If the insertion point is a section (like Codeforces note or sample tests), place the button immediately after it
  if (
    insertionPoint.classList.contains('note') ||
    insertionPoint.classList.contains('sample-tests')
  ) {
    insertionPoint.insertAdjacentElement('afterend', container);
  } else {
    insertionPoint.appendChild(container);
  }

  const root = ReactDOM.createRoot(container);
  root.render(<ContentOverlay adapter={adapter} />);
}

// Initial injection
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inject);
} else {
  inject();
}

// For SPAs (LeetCode) observe page mutations
const activeAdapter = getActiveAdapter();
if (activeAdapter?.observePageChanges) {
  activeAdapter.observePageChanges(() => {
    // If contest timer started or contest page loaded, remove any injected button immediately
    if (activeAdapter.isContestActive && activeAdapter.isContestActive()) {
      const existing = document.getElementById('algonudge-root');
      if (existing) {
        existing.remove();
      }
      return;
    }

    if (!document.getElementById('algonudge-root')) {
      inject();
    }
  });
}
