interface PlanetTimer {
  nextAction: number;
  isUnlocked: boolean;
  remainingTime: string;
}

const STORAGE_KEY = 'planet_timers';
const LOCK_DURATION = 1; // 8 hours
const UNLOCK_DURATION = 1; // 2 minutes

class TimerServiceClass {
  private timers: { [key: string]: PlanetTimer } = {};
  private subscribers: Set<(timers: { [key: string]: PlanetTimer }) => void> = new Set();
  private animationFrame: number | null = null;
  private lastUpdate: number = 0;

  constructor() {
    this.loadTimers();
    this.startUpdateLoop();
  }

  private loadTimers() {
    const stored = localStorage.getItem(STORAGE_KEY);
    this.timers = stored ? JSON.parse(stored) : {};
  }

  private saveTimers() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.timers));
  }

  private startUpdateLoop() {
    const update = (timestamp: number) => {
      // Update only every 1000ms
      if (timestamp - this.lastUpdate >= 1000) {
        let hasChanges = false;

        Object.entries(this.timers).forEach(([id, timer]) => {
          const now = Date.now();
          const timeUntilNext = timer.nextAction - now;

          if (timeUntilNext <= 0 && !timer.isUnlocked) {
            this.timers[id] = {
              nextAction: now + UNLOCK_DURATION,
              isUnlocked: true,
              remainingTime: this.formatTime(UNLOCK_DURATION)
            };
            hasChanges = true;
          } else if (timeUntilNext <= 0 && timer.isUnlocked) {
            this.timers[id] = {
              nextAction: now + LOCK_DURATION,
              isUnlocked: false,
              remainingTime: this.formatTime(LOCK_DURATION)
            };
            hasChanges = true;
          } else {
            this.timers[id] = {
              ...timer,
              remainingTime: this.formatTime(timeUntilNext)
            };
            hasChanges = true;
          }
        });

        if (hasChanges) {
          this.saveTimers();
          this.notifySubscribers();
        }

        this.lastUpdate = timestamp;
      }

      this.animationFrame = requestAnimationFrame(update);
    };

    this.animationFrame = requestAnimationFrame(update);
  }

  private notifySubscribers() {
    this.subscribers.forEach(callback => callback({ ...this.timers }));
  }

  subscribe(callback: (timers: { [key: string]: PlanetTimer }) => void) {
    this.subscribers.add(callback);
    callback({ ...this.timers }); // Initial state
    return () => this.subscribers.delete(callback);
  }

  initializeTimer(planetId: string): PlanetTimer {
    if (!this.timers[planetId]) {
      this.timers[planetId] = {
        nextAction: Date.now() + LOCK_DURATION,
        isUnlocked: false,
        remainingTime: this.formatTime(LOCK_DURATION)
      };
      this.saveTimers();
      this.notifySubscribers();
    }
    return this.timers[planetId];
  }

  updateTimer(planetId: string, timer: PlanetTimer) {
    this.timers[planetId] = timer;
    this.saveTimers();
    this.notifySubscribers();
  }

  formatTime(ms: number): string {
    if (ms < 0) return '00:00:00';
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  getLockDuration() {
    return LOCK_DURATION;
  }

  getUnlockDuration() {
    return UNLOCK_DURATION;
  }

  cleanup() {
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.subscribers.clear();
  }
}

export const TimerService = new TimerServiceClass();