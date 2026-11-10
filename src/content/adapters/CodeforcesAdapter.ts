import { PlatformAdapter } from './PlatformAdapter';

export class CodeforcesAdapter implements PlatformAdapter {
  platformName = 'Codeforces';

  canHandle(url: string): boolean {
    return (
      url.includes('codeforces.com/problemset/problem/') ||
      url.includes('codeforces.com/contest/') ||
      url.includes('codeforces.com/gym/') ||
      url.includes('codeforces.net/problemset/problem/') ||
      url.includes('codeforces.net/contest/') ||
      url.includes('codeforces.net/gym/')
    );
  }

  getInsertionPoint(): HTMLElement | null {
    // 1. Prefer inserting right after the Note section if it exists
    const noteSection = document.querySelector('.problem-statement .note');
    if (noteSection) {
      return noteSection as HTMLElement;
    }

    // 2. Next preference: after the sample tests / examples section
    const sampleTests = document.querySelector('.problem-statement .sample-tests');
    if (sampleTests) {
      return sampleTests as HTMLElement;
    }

    // 3. Fallback: problem statement root
    const statement = document.querySelector('.problem-statement');
    if (statement) {
      return statement as HTMLElement;
    }

    // 4. Header fallback
    const header = document.querySelector('.problem-statement .header');
    return (header as HTMLElement) || null;
  }

  getProblemTitle(): string {
    const titleEl = document.querySelector('.problem-statement .header .title');
    return titleEl?.textContent?.trim() || 'Codeforces Problem';
  }

  getProblemId(): string {
    // e.g., "cf_problemset_problem_4_a" or "cf_contest_158_problem_b"
    const cleaned = window.location.pathname.replace(/^\/|\/$/g, '').replace(/\//g, '_').toLowerCase();
    return `cf_${cleaned || this.getProblemTitle().toLowerCase().replace(/\s+/g, '_')}`;
  }

  isContestActive(): boolean {
    // 1. Check countdown timer elements in Codeforces DOM
    const countdownEl = document.querySelector(
      '#contestCountdown, .contestCountdown, #countdown, .countdown, #timer, .contest-timer'
    );
    if (countdownEl && countdownEl.textContent && /\d+:\d+/.test(countdownEl.textContent)) {
      return true;
    }

    // 2. Check sidebar or header indicators for live or virtual contests
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      const text = (sidebar.innerText || sidebar.textContent || '').toLowerCase();
      if (
        text.includes('before contest ends') ||
        text.includes('contest is running') ||
        text.includes('time remaining') ||
        (text.includes('virtual') && /\d+:\d+:\d+/.test(text))
      ) {
        return true;
      }
    }

    // 3. Check page header or contest notification bars
    const headerAlerts = document.querySelector('.contest-state, .rtable, .notice');
    if (headerAlerts) {
      const text = (headerAlerts.textContent || '').toLowerCase();
      if (text.includes('before contest ends') || text.includes('contest is running')) {
        return true;
      }
    }

    return false;
  }

  getProblemText(): string | null {
    const problemEl = document.querySelector('.problem-statement') as HTMLElement | null;
    if (!problemEl) return null;

    // Extract time and memory limit
    const timeLimit = problemEl.querySelector('.time-limit')?.textContent?.trim() || '';
    const memoryLimit = problemEl.querySelector('.memory-limit')?.textContent?.trim() || '';

    // Directly read from attached element to ensure innerText layout calculation works reliably
    let statementText = problemEl.innerText || problemEl.textContent || '';
    
    // Strip out our injected button text if it exists
    statementText = statementText.replace(/Summarize & Hint/gi, '').trim();

    return `Platform: Codeforces\nTitle: ${this.getProblemTitle()}\nLimits: ${timeLimit}, ${memoryLimit}\n\n${statementText}`;
  }
}

