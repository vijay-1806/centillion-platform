import { useEffect, useState } from 'react';

function entry(message: string) {
  return '[' + new Date().toISOString().slice(11, 23) + '] ' + message;
}

// Each run owns an immutable plan. Cleanup stops the clock on completion or unmount.
export function useExecutionTrace(period: number) {
  const [plan, setPlan] = useState<string[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const running = lines.length < plan.length;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      const next = entry(plan[lines.length]);
      setLines(previous => [...previous, next]);
    }, period);
    return () => clearTimeout(timer);
  }, [lines.length, period, plan, running]);
  function run(messages: string[]) {
    setPlan(messages);
    setLines([entry(messages[0])]);
  }
  return { lines, run, running, progress: plan.length ? lines.length / plan.length : 0 };
}
