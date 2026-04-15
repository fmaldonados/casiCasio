export type TimeTick = (date: Date) => void;

type TimeServiceOptions = {
  tickMs?: number;
  nowProvider?: () => Date;
};

export function createTimeService(options: TimeServiceOptions = {}) {
  const tickMs = options.tickMs ?? 1000;
  const nowProvider = options.nowProvider ?? (() => new Date());

  return {
    start(onTick: TimeTick): () => void {
      let intervalId: ReturnType<typeof setInterval> | null = null;
      let timeoutId: ReturnType<typeof setTimeout> | null = null;

      const emitNow = () => {
        onTick(nowProvider());
      };

      emitNow();

      const nowMs = Date.now();
      const msUntilNextTick = tickMs - (nowMs % tickMs);

      timeoutId = setTimeout(() => {
        emitNow();
        intervalId = setInterval(emitNow, tickMs);
      }, msUntilNextTick);

      return () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }

        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      };
    },
  };
}
