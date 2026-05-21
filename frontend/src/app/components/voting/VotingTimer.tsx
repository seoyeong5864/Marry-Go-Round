import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface VotingTimerProps {
  duration: number;
}

export function VotingTimer({ duration }: VotingTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const isLowTime = timeRemaining < 60;

  return (
    <div className="flex items-center justify-center gap-3">
      <Clock className={`w-5 h-5 ${isLowTime ? 'text-red-500' : 'text-primary-500'}`} />
      <div>
        <p className="text-xs text-zinc-500 font-body-md">투표 마감까지</p>
        <div className={`text-2xl font-mono font-bold ${isLowTime ? 'text-red-500 animate-pulse' : 'text-on-surface'}`}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>
    </div>
  );
}
