import { MatchedUser } from '../../../api/chat';

interface UserProfilePanelProps {
  user: MatchedUser;
  onReport: () => void;
}

export function UserProfilePanel({ user, onReport }: UserProfilePanelProps) {
  return (
    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 animate-in slide-in-from-top duration-200">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">나이</p>
            <p className="text-gray-900">{user.age}세</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">MBTI</p>
            <p className="text-gray-900">{user.mbti ?? '미입력'}</p>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-600 mb-1">자기소개</p>
          <p className="text-gray-800 text-sm leading-relaxed">
            {user.intro ?? '아직 자기소개가 없습니다.'}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600 mb-2">관심사</p>
          <div className="flex flex-wrap gap-2">
            {(user.interests ?? []).map((interest, index) => (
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
      </div>
    </div>
  );
}
