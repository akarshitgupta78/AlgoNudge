import { PlatformAdapter } from './PlatformAdapter';

export class LeetcodeAdapter implements PlatformAdapter {
  platformName = 'LeetCode';

  canHandle(url: string): boolean {
    return url.includes('leetcode.com/problems/') || url.includes('leetcode.com/contest/');
  }

  isContestActive(): boolean {
    const url = window.location.href;

    // 1. Any LeetCode contest problem URL
    if (url.includes('/contest/')) {
      return true;
    }

    // 2. Running countdown timer or contest header bar
    const timer = document.querySelector('[data-cy="contest-timer"], [class*="timer"], [class*="countdown"]');
    if (timer && timer.textContent && /\d+:\d+/.test(timer.textContent)) {
      return true;
    }

    // 3. Contest banner or app wrapper
    if (document.querySelector('[class*="contest-header"], [class*="contestHeader"], #contest-app')) {
      return true;
    }

    return false;
  }

  getInsertionPoint(): HTMLElement | null {
    // Check for LeetCode problem action bar / description header
    const candidates = [
      'div[data-track-load="description_content"]',
      'div[class*="description"]',
      'div[class*="flex"] div[class*="text-title-large"]',
      '#qd-content .flex.items-center',
    ];

    for (const selector of candidates) {
      const el = document.querySelector(selector);
      if (el) return el as HTMLElement;
    }

    return null;
  }

  getProblemTitle(): string {
    const titleEl =
      document.querySelector('div[class*="text-title-large"]') ||
      document.querySelector('span[class*="text-title-large"]') ||
      document.querySelector('div[data-cy="question-title"]') ||
      document.title;

    if (typeof titleEl === 'string') return titleEl.replace(' - LeetCode', '');
    return titleEl?.textContent?.trim() || 'LeetCode Problem';
  }

  getProblemId(): string {
    const match = window.location.pathname.match(/\/problems\/([^/]+)/);
    const slug = match ? match[1] : window.location.pathname.replace(/^\/|\/$/g, '').replace(/\//g, '_');
    return `lc_${slug.toLowerCase()}`;
  }

  getProblemText(): string | null {
    const contentEl =
      document.querySelector('div[data-track-load="description_content"]') ||
      document.querySelector('div[class*="elfjS"]') ||
      document.querySelector('div[class*="content__u3I1"]');

    if (!contentEl) return null;

    const raw = (contentEl as HTMLElement).innerText || contentEl.textContent || '';
    return `Platform: LeetCode\nTitle: ${this.getProblemTitle()}\n\n${raw.trim()}`;
  }

  observePageChanges(callback: () => void): () => void {
    const observer = new MutationObserver(() => {
      callback();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }
}

