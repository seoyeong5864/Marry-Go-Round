// 채팅 상대방 프로필 정보를 모달로 표시하는 컴포넌트
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { MatchedUser } from '../../../api/chat';

interface UserProfilePanelProps {
  user: MatchedUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReport?: () => void;
}

export function UserProfilePanel({ user, open, onOpenChange, onReport }: UserProfilePanelProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl p-6 w-[90vw] max-w-sm animate-in fade-in zoom-in z-[9999]">
          <Dialog.Close asChild>
            <button className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          <div className="flex flex-col items-center mb-5">
            <img
              src={user.image}
              alt={`${user.name} 프로필`}
              className="w-20 h-20 rounded-full object-cover object-top border-2 border-white shadow-md mb-3"
            />
            <Dialog.Title className="text-gray-900 font-headline-md text-lg">{user.name}</Dialog.Title>
            <p className="text-sm text-gray-500">{user.age}세</p>
          </div>

          <div className="space-y-4">
            {user.mbti && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 w-14">MBTI</span>
                <span className="text-sm font-medium text-gray-900">{user.mbti}</span>
              </div>
            )}

            {user.intro && (
              <div>
                <p className="text-sm text-gray-500 mb-1">자기소개</p>
                <p className="text-sm text-gray-800 leading-relaxed">{user.intro}</p>
              </div>
            )}

            {user.interests && user.interests.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-2">관심사</p>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest, index) => (
                    <span
                      key={interest}
                      className={`px-3 py-1 rounded-full text-xs ${
                        index % 2 === 0 ? 'bg-primary-100 text-primary-700' : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
