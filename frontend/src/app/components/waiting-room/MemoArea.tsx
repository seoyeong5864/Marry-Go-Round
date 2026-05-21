import { FileText } from 'lucide-react';

interface MemoAreaProps {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export function MemoArea({ value, placeholder = '대화를 위한 메모를 작성해보세요', onChange }: MemoAreaProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <FileText className="w-4 h-4 text-zinc-400" />
        <label className="font-label-md text-sm text-zinc-600">대화 메모</label>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-on-surface placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400 resize-none font-body-md text-body-md transition-all"
        rows={3}
      />
    </div>
  );
}
