import { Clock, CheckCircle, XCircle } from 'lucide-react';

interface CountdownTimerProps {
  sessionStartTime: Date;
  currentTime: Date;
  statusMessage: string;
  entryStatus: 'before' | 'open' | 'closed';
}

export function CountdownTimer({
  sessionStartTime,
  currentTime,
  statusMessage,
  entryStatus,
}: CountdownTimerProps) {
  const getTimeRemaining = () => {
    const diff = sessionStartTime.getTime() - currentTime.getTime();
    if (diff <= 0) return { minutes: 0, seconds: 0 };
    const minutes = Math.floor(diff / 1000 / 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { minutes, seconds };
  };

  const { minutes, seconds } = getTimeRemaining();

  const getStatusIcon = () => {
    switch (entryStatus) {
      case 'before':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'open':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'closed':
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusColor = () => {
    switch (entryStatus) {
      case 'before': return 'text-yellow-600';
      case 'open': return 'text-green-600';
      case 'closed': return 'text-red-500';
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <div>
          <p className="font-label-md text-sm text-on-surface font-semibold">비디오 대기실</p>
          <p className={`text-xs font-body-md ${getStatusColor()}`}>{statusMessage}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-200">
        <Clock className="w-4 h-4 text-zinc-400" />
        <span className="text-zinc-700 text-lg font-mono font-semibold">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
