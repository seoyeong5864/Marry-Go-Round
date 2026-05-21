import { FileText } from 'lucide-react';

interface MemoSectionProps {
  value: string;
  onChange: (value: string) => void;
}

export function MemoSection({ value, onChange }: MemoSectionProps) {
  return (
    <div className="flex items-center gap-3">
      <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="대화를 위한 메모를 작성해보세요"
        className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      />
    </div>
  );
}
