import { generateHintsWithGemini, ProblemHints } from '../lib/gemini';
import { getStoredValue, setStoredValue, STORAGE_KEYS } from '../lib/storage';

export interface GetHintsRequest {
  action: 'GET_HINTS';
  problemText: string;
  problemId?: string;
  forceRefresh?: boolean;
}

export interface GetHintsResponse {
  success: boolean;
  hints?: ProblemHints;
  fromCache?: boolean;
  error?: string;
}

// Background Service Worker Message Listener
chrome.runtime.onMessage.addListener((message: GetHintsRequest, _sender, sendResponse) => {
  if (message?.action === 'GET_HINTS') {
    handleGetHints(message.problemText, message.problemId, message.forceRefresh)
      .then((res) => sendResponse(res))
      .catch((err) =>
        sendResponse({
          success: false,
          error: err?.message || 'Unexpected background error',
        })
      );
    // Return true to indicate asynchronous response to sendResponse
    return true;
  }
});

async function handleGetHints(
  problemText: string,
  problemId?: string,
  forceRefresh: boolean = false
): Promise<GetHintsResponse> {
  const cacheKey = problemId ? `hints_cache_${problemId}` : null;

  // 1. Check persistent storage cache first
  if (cacheKey && !forceRefresh) {
    try {
      const cached = await getStoredValue<ProblemHints>(cacheKey);
      if (cached && cached.summary && Array.isArray(cached.hints)) {
        console.log(`[AlgoNudge] Instant cache hit for ${problemId} (0 API cost)`);
        return {
          success: true,
          hints: cached,
          fromCache: true,
        };
      }
    } catch (e) {
      console.warn('[AlgoNudge] Cache lookup failed, proceeding to API call', e);
    }
  }

  // 2. Fetch fresh from Gemini
  const apiKey = await getStoredValue<string>(STORAGE_KEYS.GEMINI_API_KEY);
  if (!apiKey || !apiKey.trim()) {
    return {
      success: false,
      error:
        'Please set your Gemini API key in the AlgoNudge extension popup first.',
    };
  }

  const model =
    (await getStoredValue<string>(STORAGE_KEYS.PREFERRED_MODEL)) ||
    'gemini-3.5-flash';

  try {
    const hints = await generateHintsWithGemini(apiKey, problemText, model);

    // 3. Save to persistent cache so future clicks are 0 cost and instant
    if (cacheKey && hints) {
      try {
        await setStoredValue(cacheKey, hints);
        console.log(`[AlgoNudge] Cached hints persistently for ${problemId}`);
      } catch (e) {
        console.warn('[AlgoNudge] Failed to write cache', e);
      }
    }

    return {
      success: true,
      hints,
      fromCache: false,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Failed to generate hints from Gemini.',
    };
  }
}
