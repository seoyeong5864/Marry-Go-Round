import { useState } from 'react';
import { ChevronRight, LogOut } from 'lucide-react';

export function SettingsTab() {
  const [ageRange, setAgeRange] = useState([25, 40]);
  const [distance, setDistance] = useState(10);

  return (
    <div className="space-y-6">
      {/* Preferences Section */}
      <div>
        <h3 className="text-gray-900 mb-6">매칭 선호도</h3>

        <div className="space-y-6">
          {/* Age Range */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-gray-700">선호 나이</label>
              <span className="text-gray-900">
                {ageRange[0]}세 - {ageRange[1]}세
              </span>
            </div>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="18"
                max="60"
                value={ageRange[0]}
                onChange={(e) => setAgeRange([parseInt(e.target.value), ageRange[1]])}
                className="flex-1 accent-primary-500"
              />
              <input
                type="range"
                min="18"
                max="60"
                value={ageRange[1]}
                onChange={(e) => setAgeRange([ageRange[0], parseInt(e.target.value)])}
                className="flex-1 accent-primary-500"
              />
            </div>
          </div>

          {/* Distance */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-gray-700">최대 거리</label>
              <span className="text-gray-900">{distance}km</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={distance}
              onChange={(e) => setDistance(parseInt(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-gray-700 mb-2">선호 지역</label>
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 bg-white">
              <option>서울 전체</option>
              <option>강남구</option>
              <option>서초구</option>
              <option>송파구</option>
              <option>마포구</option>
              <option>용산구</option>
            </select>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="pt-6 border-t border-gray-200">
        <h3 className="text-gray-900 mb-6">계정 설정</h3>

        <div className="space-y-4">
          <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3 transition-colors">
            <span className="text-gray-700">비밀번호 변경</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3 transition-colors">
            <span className="text-gray-700">이메일 알림 설정</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3 transition-colors">
            <span className="text-gray-700">푸시 알림 설정</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3 transition-colors">
            <span className="text-gray-700">개인정보 처리방침</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-3 transition-colors">
            <span className="text-gray-700">이용약관</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="pt-6 border-t border-gray-200">
        <h3 className="text-gray-900 mb-6">계정 관리</h3>

        <div className="space-y-4">
          <button className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
            <LogOut className="w-5 h-5" />
            <span>로그아웃</span>
          </button>

          <button className="w-full py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            계정 삭제
          </button>
        </div>
      </div>
    </div>
  );
}
