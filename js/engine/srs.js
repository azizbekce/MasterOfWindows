/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Spaced Repetition (SRS) & Progress Tracker
   Gradually expands intervals: 1d → 3d → 7d → 14d → 30d.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;
  const INTERVALS = [1, 3, 7, 14, 30];
  const DAY_MS = 24 * 60 * 60 * 1000;

  WU.ENGINE.srs = {
    get(itemId) {
      return WU.state.srs[itemId] || {
        status: "new", // new | learning | review_needed | mastered
        reps: 0,
        intervalDays: 0,
        nextReview: 0,
        mistakes: 0,
        correct: 0,
      };
    },

    recordResult(itemId, isCorrect) {
      const cur = Object.assign({}, this.get(itemId));
      const now = Date.now();
      if (isCorrect) {
        cur.correct += 1;
        cur.reps = Math.min(cur.reps + 1, INTERVALS.length);
        cur.intervalDays = INTERVALS[Math.max(0, cur.reps - 1)];
        cur.nextReview = now + cur.intervalDays * DAY_MS;
        cur.status = cur.reps >= 2 ? "mastered" : "learning";
      } else {
        cur.mistakes += 1;
        cur.reps = 0;
        cur.intervalDays = 0;
        cur.nextReview = now; // Immediate re-review!
        cur.status = "review_needed";
      }
      WU.state.srs[itemId] = cur;
      WU.saveState();
      return cur;
    },

    markViewed(itemId) {
      if (!WU.state.srs[itemId]) {
        WU.state.srs[itemId] = {
          status: "learning", reps: 0, intervalDays: 1,
          nextReview: Date.now() + DAY_MS, mistakes: 0, correct: 0,
        };
        WU.saveState();
      }
    },

    getDueItems() {
      const now = Date.now();
      const items = WU.DATA.ITEMS || [];
      return items.filter((it) => {
        const st = WU.state.srs[it.id];
        if (!st) return false;
        return st.status === "review_needed" || (st.nextReview > 0 && st.nextReview <= now && st.status !== "mastered");
      });
    },

    getStats(chapterFilter) {
      const items = (WU.DATA.ITEMS || []).filter((x) => !chapterFilter || x.chapter === chapterFilter);
      const out = { total: items.length, mastered: 0, learning: 0, review_needed: 0, fresh: 0 };
      items.forEach((it) => {
        const st = WU.state.srs[it.id];
        if (!st || st.status === "new") out.fresh += 1;
        else if (st.status === "mastered") out.mastered += 1;
        else if (st.status === "review_needed") out.review_needed += 1;
        else out.learning += 1;
      });
      return out;
    },

    statusLabel(status) {
      if (status === "mastered") return '<span class="badge badge-safe">Tuşunildi</span>';
      if (status === "review_needed") return '<span class="badge badge-danger">Qayta köriş kerak</span>';
      if (status === "learning") return '<span class="badge badge-info">Maşq jarayonida</span>';
      return '<span class="badge badge-neutral">Yangi</span>';
    },
  };
})();
