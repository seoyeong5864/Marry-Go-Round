import { Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

interface CallTimerProps {
  timeRemaining: number;
}

export function CallTimer({ timeRemaining: initialTime }: CallTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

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
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
      <div
        className={`px-6 py-3 rounded-full backdrop-blur-md flex items-center gap-2 shadow-lg transition-colors ${
          isLowTime
            ? 'bg-red-500/90 text-white animate-pulse'
            : 'bg-gray-900/80 text-white'
        }`}
      >
        <Clock className="w-5 h-5" />
        <span className="font-mono text-lg">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
