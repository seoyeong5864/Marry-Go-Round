import { Check, FileText } from 'lucide-react';

interface Candidate {
  id: number;
  name: string;
  age: number;
  mbti: string;
  bio: string;
  memo: string;
}

interface ProfileCardProps {
  candidate: Candidate;
  isSelected: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

export function ProfileCard({ candidate, isSelected, isDisabled, onClick }: ProfileCardProps) {
  const gradients = [
    'from-primary-400 to-primary-600',
    'from-blue-400 to-blue-600',
    'from-purple-400 to-purple-600',
    'from-amber-400 to-orange-500',
  ];
  const colorIndex = candidate.id % 4;

  return (
    <button
      onClick={onClick}
      disabled={isDisabled && !isSelected}
      className={`relative w-full rounded-2xl p-6 border text-left transition-all duration-200 ${
        isSelected
          ? 'bg-primary-50 border-primary-400 shadow-md ring-2 ring-primary-400 ring-offset-1'
          : isDisabled
          ? 'opacity-40 cursor-not-allowed bg-white border-zinc-100'
          : 'bg-white border-zinc-100 hover:border-primary-200 hover:shadow-md cursor-pointer shadow-sm'
      }`}
    >
      {/* Selection Badge */}
      {isSelected && (
        <div className="absolute -top-2.5 -right-2.5 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center shadow-md">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Profile Avatar */}
      <div className="flex justify-center mb-4">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white font-headline-md text-xl shadow-md bg-gradient-to-br ${gradients[colorIndex]}`}>
          {candidate.name}
        </div>
      </div>

      {/* Basic Info */}
      <div className="text-center mb-3">
        <h3 className="font-headline-md text-on-surface font-semibold">{candidate.name}</h3>
        <p className="font-body-md text-sm text-zinc-500 mt-0.5">{candidate.age}세 · {candidate.mbti}</p>
      </div>

      {/* Bio */}
      <p className="font-body-md text-sm text-zinc-600 text-center mb-4 line-clamp-2 leading-relaxed">
        {candidate.bio}
      </p>

      {/* Memo */}
      <div className={`rounded-xl p-3 border ${isSelected ? 'bg-primary-100/60 border-primary-200' : 'bg-zinc-50 border-zinc-100'}`}>
        <div className="flex items-start gap-2">
          <FileText className={`w-4 h-4 flex-shrink-0 mt-0.5 ${isSelected ? 'text-primary-500' : 'text-zinc-400'}`} />
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-label-md mb-0.5 ${isSelected ? 'text-primary-600' : 'text-zinc-500'}`}>내 메모</p>
            <p className={`text-sm font-body-md line-clamp-2 ${isSelected ? 'text-primary-800' : 'text-zinc-700'}`}>{candidate.memo}</p>
          </div>
        </div>
      </div>
    </button>
  );
}
