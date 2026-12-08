/**
 * BypassFX — In-Memory Sliding Window Counter Store for express-rate-limit v7
 *
 * Approximates a sliding window using fixed-size buckets (current + weighted previous)
 * to prevent 2x bursts at window boundaries while keeping O(1) memory per key.
 */

class SlidingWindowStore {
  constructor() {
    /** @type {Map<string, { windowStart: number, current: number, previous: number }>} */
    this.hits = new Map();
    this.windowMs = 60 * 1000;
    this.localKeys = true;
    this._pruneTimer = null;
  }

  /**
   * Initialize store with express-rate-limit options.
   * @param {object} options
   */
  init(options) {
    this.windowMs = options.windowMs;
    if (this._pruneTimer) {
      clearInterval(this._pruneTimer);
    }
    this._pruneTimer = setInterval(() => this._prune(), this.windowMs);
    if (typeof this._pruneTimer.unref === 'function') {
      this._pruneTimer.unref();
    }
  }

  /**
   * Align a timestamp to the start of its window bucket.
   * @param {number} now
   * @returns {number}
   */
  _alignWindowStart(now) {
    return Math.floor(now / this.windowMs) * this.windowMs;
  }

  /**
   * Roll an entry's window counters forward to the current window.
   * @param {{ windowStart: number, current: number, previous: number }} entry
   * @param {number} now
   * @returns {number} number of windows elapsed
   */
  _rollWindow(entry, now) {
    const currentWindowStart = this._alignWindowStart(now);
    const windowsPassed = Math.floor((currentWindowStart - entry.windowStart) / this.windowMs);

    if (windowsPassed === 1) {
      entry.previous = entry.current;
      entry.current = 0;
      entry.windowStart = currentWindowStart;
    } else if (windowsPassed > 1) {
      entry.previous = 0;
      entry.current = 0;
      entry.windowStart = currentWindowStart;
    }

    return windowsPassed;
  }

  /**
   * Compute sliding-window totalHits and resetTime for an entry at timestamp `now`.
   * @param {{ windowStart: number, current: number, previous: number }} entry
   * @param {number} now
   */
  _computeInfo(entry, now) {
    const elapsed = Math.max(0, now - entry.windowStart);
    const weight = Math.max(0, Math.min(1, 1 - elapsed / this.windowMs));
    const totalHits = Math.ceil(entry.current + entry.previous * weight);
    const resetTime = new Date(entry.windowStart + this.windowMs);
    return { totalHits, resetTime };
  }

  /**
   * Fetch current hit info without incrementing.
   * @param {string} key
   */
  get(key) {
    const entry = this.hits.get(key);
    if (!entry) return undefined;

    const now = Date.now();
    this._rollWindow(entry, now);
    if (entry.current === 0 && entry.previous === 0) {
      return undefined;
    }
    return this._computeInfo(entry, now);
  }

  /**
   * Increment hit counter for key and return updated totalHits + resetTime.
   * @param {string} key
   */
  increment(key) {
    const now = Date.now();
    let entry = this.hits.get(key);

    if (!entry) {
      entry = {
        windowStart: this._alignWindowStart(now),
        current: 0,
        previous: 0
      };
      this.hits.set(key, entry);
    } else {
      this._rollWindow(entry, now);
    }

    entry.current += 1;
    return this._computeInfo(entry, now);
  }

  /**
   * Decrement hit counter for key (used by skipSuccessfulRequests).
   * @param {string} key
   */
  decrement(key) {
    const entry = this.hits.get(key);
    if (!entry) return;

    const now = Date.now();
    const windowsPassed = this._rollWindow(entry, now);

    if (windowsPassed === 0 && entry.current > 0) {
      entry.current -= 1;
    } else if (windowsPassed === 1 && entry.previous > 0) {
      entry.previous -= 1;
    }
  }

  /**
   * Delete a key's state.
   * @param {string} key
   */
  resetKey(key) {
    this.hits.delete(key);
  }

  /**
   * Delete all keys' state.
   */
  resetAll() {
    this.hits.clear();
  }

  /**
   * Stop pruning interval and clear store.
   */
  shutdown() {
    if (this._pruneTimer) {
      clearInterval(this._pruneTimer);
      this._pruneTimer = null;
    }
    this.hits.clear();
  }

  /**
   * Prune keys idle for more than 2 windows.
   */
  _prune() {
    const now = Date.now();
    const maxIdleMs = 2 * this.windowMs;
    for (const [key, entry] of this.hits.entries()) {
      if (now - entry.windowStart > maxIdleMs) {
        this.hits.delete(key);
      }
    }
  }
}

module.exports = SlidingWindowStore;
