/**
 * Exzent Typewriter — Vanilla JS, zero dependencies
 * Human-like typing animation with variable keystroke timing.
 *
 * Reads config from data-typewriter-config attribute.
 * Progressively enhances the server-rendered static text.
 *
 * ~2KB minified, ~1KB gzipped.
 */
(() => {
  "use strict";

  /**
   * Returns a random delay that mimics human keystroke timing.
   * Occasional "stumbles" (longer pauses) make it feel natural.
   */
  function humanDelay(baseSpeed, isDeleting = false) {
    if (isDeleting) {
      // Deleting is faster and more uniform
      return baseSpeed * (0.8 + Math.random() * 0.4);
    }

    // Typing: mostly consistent with occasional pauses
    const roll = Math.random();

    if (roll < 0.08) {
      // ~8% chance of a brief hesitation (thinking pause)
      return baseSpeed * (2.5 + Math.random() * 2);
    }

    if (roll < 0.15) {
      // ~7% chance of slightly slower keystroke
      return baseSpeed * (1.4 + Math.random() * 0.6);
    }

    // Normal variance
    return baseSpeed * (0.7 + Math.random() * 0.6);
  }

  /**
   * Core typewriter class
   */
  class ExzentTypewriter {
    constructor(container) {
      this.container = container;
      this.config = JSON.parse(container.dataset.typewriterConfig);
      this.textEl = container.querySelector(".exzent-typewriter__text");

      if (!this.textEl) return;

      this.words = this.config.words || [];
      this.currentIndex = 0;
      this.isRunning = false;
      this.rafId = null;
      this.timeoutId = null;

      // Reuse server-rendered cursor if present, otherwise create one.
      // Guard: never create a second cursor.
      if (this.config.showCursor) {
        const existing = container.querySelector(".exzent-typewriter__cursor");
        if (existing) {
          this.cursor = existing;
        } else {
          this.cursor = document.createElement("span");
          this.cursor.className = "exzent-typewriter__cursor";
          this.cursor.setAttribute("aria-hidden", "true");
          this.cursor.textContent = this.config.cursorChar || "|";
          this.textEl.parentNode.insertBefore(
            this.cursor,
            this.textEl.nextSibling,
          );
        }
      } else {
        // Cursor disabled — remove server-rendered one if present
        const stale = container.querySelector(".exzent-typewriter__cursor");
        if (stale) stale.remove();
      }

      // Respect reduced motion preference
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.startStaticRotation();
        return;
      }

      // Start after configured delay
      this.timeoutId = setTimeout(
        () => this.start(),
        this.config.startDelay || 1500,
      );

      // Pause when tab is not visible (performance)
      this.handleVisibility = this.handleVisibility.bind(this);
      document.addEventListener("visibilitychange", this.handleVisibility);
    }

    /**
     * For users who prefer reduced motion: just swap words without animation
     */
    startStaticRotation() {
      const swap = () => {
        this.currentIndex = (this.currentIndex + 1) % this.words.length;
        this.textEl.textContent = this.words[this.currentIndex];
      };
      setInterval(swap, this.config.pauseBetween + 1000);
    }

    start() {
      if (this.words.length < 2) return;
      this.isRunning = true;
      this.scheduleNext();
    }

    stop() {
      this.isRunning = false;
      if (this.timeoutId) clearTimeout(this.timeoutId);
      if (this.rafId) cancelAnimationFrame(this.rafId);
    }

    handleVisibility() {
      if (document.hidden) {
        this.stop();
      }
      // Resume is handled by IntersectionObserver, not here.
      // This prevents restarting animation when tab becomes visible but element is off-screen.
    }

    scheduleNext() {
      if (!this.isRunning) return;

      // Wait, then delete current, then type next
      this.timeoutId = setTimeout(() => {
        const nextIndex = (this.currentIndex + 1) % this.words.length;
        const currentWord = this.words[this.currentIndex];
        const nextWord = this.words[nextIndex];

        this.deleteText(currentWord, () => {
          this.currentIndex = nextIndex;
          this.typeText(nextWord, () => {
            this.scheduleNext();
          });
        });
      }, this.config.pauseBetween);
    }

    deleteText(word, callback) {
      let charIndex = word.length;

      const deleteChar = () => {
        if (!this.isRunning) return;
        if (charIndex <= 0) {
          callback();
          return;
        }

        charIndex--;
        this.textEl.textContent = word.substring(0, charIndex);

        const delay = this.config.humanize
          ? humanDelay(this.config.deleteSpeed, true)
          : this.config.deleteSpeed;

        this.timeoutId = setTimeout(deleteChar, delay);
      };

      deleteChar();
    }

    typeText(word, callback) {
      let charIndex = 0;

      // Small pause before starting to type (cursor blink moment)
      this.timeoutId = setTimeout(
        () => {
          const typeChar = () => {
            if (!this.isRunning) return;
            if (charIndex >= word.length) {
              callback();
              return;
            }

            charIndex++;
            this.textEl.textContent = word.substring(0, charIndex);

            const delay = this.config.humanize
              ? humanDelay(this.config.typeSpeed, false)
              : this.config.typeSpeed;

            this.timeoutId = setTimeout(typeChar, delay);
          };

          typeChar();
        },
        400 + Math.random() * 300,
      ); // 400-700ms pause before typing
    }

    destroy() {
      this.stop();
      document.removeEventListener("visibilitychange", this.handleVisibility);
      if (this.cursor) this.cursor.remove();
      // Restore initial word
      this.textEl.textContent = this.words[0] || "";
    }
  }

  /**
   * Initialize all typewriter instances on the page.
   * Uses IntersectionObserver to start/stop animation based on viewport visibility.
   */
  function init() {
    const containers = document.querySelectorAll(
      ".exzent-typewriter[data-typewriter-config]",
    );

    if (!containers.length) return;

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const tw = entry.target._typewriter;
            if (entry.isIntersecting) {
              if (!tw) {
                // First time visible — create instance
                entry.target._typewriter = new ExzentTypewriter(entry.target);
              } else if (!tw.isRunning) {
                // Re-entered viewport — resume
                tw.isRunning = true;
                tw.scheduleNext();
              }
            } else if (tw && tw.isRunning) {
              // Left viewport — pause
              tw.stop();
            }
          });
        },
        { threshold: 0.1 },
      );

      containers.forEach((el) => observer.observe(el));
    } else {
      // Fallback: init immediately
      containers.forEach((el) => {
        el._typewriter = new ExzentTypewriter(el);
      });
    }
  }

  // Start when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
