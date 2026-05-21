import { ChevronDown, ChevronUp, Flag } from 'lucide-react';
import { useState } from 'react';

interface ProfilePanelProps {
  profile: {
    name: string;
    age: number;
    mbti: string;
    bio: string;
    interests: string[];
  };
  onReport: () => void;
}

export function ProfilePanel({ profile, onReport }: ProfilePanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto flex flex-col">
      <div className="p-6 flex-1">
        <div className="mb-4">
          <h3 className="text-white mb-2">상대방 프로필</h3>
        </div>

        {/* Profile Card */}
        <div className="bg-gray-700/50 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-purple-400 flex items-center justify-center text-white text-xl flex-shrink-0">
              {profile.name}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white truncate">{profile.name}</h4>
              <p className="text-gray-400 text-sm">
                {profile.age}세 • {profile.mbti}
              </p>
            </div>
          </div>

          {/* Bio Preview */}
          <div>
            <p
              className={`text-gray-300 text-sm leading-relaxed ${
                expanded ? '' : 'line-clamp-2'
              }`}
            >
              {profile.bio}
            </p>
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 flex items-center gap-1 text-primary-400 text-sm hover:text-primary-300 transition-colors"
            >
              {expanded ? (
                <>
                  <span>접기</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>더보기</span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Interests */}
          {expanded && (
            <div className="mt-4 pt-4 border-t border-gray-600">
              <p className="text-gray-400 text-xs mb-2">관심사</p>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-xs"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Conversation Tips */}
        <div className="bg-purple-900/30 border border-purple-700/50 rounded-xl p-4">
          <h4 className="text-purple-300 mb-2 text-sm">💬 대화 팁</h4>
          <ul className="text-xs text-purple-200 space-y-1">
            <li>• 자기소개를 간단히 해보세요</li>
            <li>• 공통 관심사를 찾아보세요</li>
            <li>• 서로에 대해 궁금한 점을 물어보세요</li>
          </ul>
        </div>
      </div>

      {/* Report Button */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={onReport}
          className="w-full py-2 px-4 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <Flag className="w-4 h-4" />
          <span>신고하기</span>
        </button>
      </div>
    </div>
  );
}
