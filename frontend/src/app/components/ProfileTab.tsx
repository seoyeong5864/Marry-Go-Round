import { useState } from 'react';
import { CheckCircle2, XCircle, BadgeCheck } from 'lucide-react';

export function ProfileTab() {
  const [isEditing, setIsEditing] = useState(false);
  const isEmploymentVerified = true; // Verification status
  const [formData, setFormData] = useState({
    nickname: '서연_91',
    age: '33',
    mbti: 'ENFP',
    bio: '음악과 전시회를 좋아하는 마케터입니다 🎨\n새로운 사람들과의 만남을 기대하고 있어요 ☕',
    occupation: '마케팅',
    height: '165',
    weight: '52',
    education: '대학교 졸업',
    religion: '무교',
    smoking: '비흡연',
    drinking: '가끔 마심',
  });

  const handleSave = () => {
    setIsEditing(false);
  };

  return (
    <div>
      <div>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-gray-900">프로필 정보</h3>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              수정
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                저장
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-700 mb-2 text-sm">닉네임</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.nickname}
                onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              />
            ) : (
              <div className="flex items-center gap-1.5">
                <p className="text-gray-900 text-sm">{formData.nickname}</p>
                {isEmploymentVerified && (
                  <div className="group relative">
                    <BadgeCheck className="w-4 h-4 text-blue-500 fill-blue-500" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      재직 인증 완료
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">나이</label>
            {isEditing ? (
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              />
            ) : (
              <p className="text-gray-900 text-sm">{formData.age}세</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">신장</label>
            {isEditing ? (
              <input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
                placeholder="165"
              />
            ) : (
              <p className="text-gray-900 text-sm">
                {formData.height}cm
                {formData.weight && ` / ${formData.weight}kg`}
              </p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">
              몸무게 <span className="text-gray-400">(선택)</span>
            </label>
            {isEditing ? (
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
                placeholder="52"
              />
            ) : (
              <p className="text-gray-900 text-sm">
                {formData.weight ? `${formData.weight}kg` : <span className="text-gray-400">내용을 입력하세요</span>}
              </p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">MBTI</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.mbti}
                onChange={(e) => setFormData({ ...formData, mbti: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
                maxLength={4}
              />
            ) : (
              <p className="text-gray-900 text-sm">{formData.mbti}</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">학력</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.education}
                onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              />
            ) : (
              <p className="text-gray-900 text-sm">{formData.education}</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">직업</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.occupation}
                onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              />
            ) : (
              <p className="text-gray-900 text-sm">{formData.occupation}</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">종교</label>
            {isEditing ? (
              <select
                value={formData.religion}
                onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              >
                <option>무교</option>
                <option>기독교</option>
                <option>천주교</option>
                <option>불교</option>
                <option>기타</option>
              </select>
            ) : (
              <p className="text-gray-900 text-sm">{formData.religion}</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">흡연</label>
            {isEditing ? (
              <select
                value={formData.smoking}
                onChange={(e) => setFormData({ ...formData, smoking: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              >
                <option>비흡연</option>
                <option>흡연</option>
              </select>
            ) : (
              <p className="text-gray-900 text-sm">{formData.smoking}</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">음주</label>
            {isEditing ? (
              <select
                value={formData.drinking}
                onChange={(e) => setFormData({ ...formData, drinking: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
              >
                <option>안 마심</option>
                <option>가끔 마심</option>
                <option>자주 마심</option>
              </select>
            ) : (
              <p className="text-gray-900 text-sm">{formData.drinking}</p>
            )}
          </div>

          <div className="col-span-2">
            <label className="block text-gray-700 mb-2 text-sm">자기소개</label>
            {isEditing ? (
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 resize-none"
                rows={4}
              />
            ) : (
              <p className="text-gray-900 text-sm whitespace-pre-line">{formData.bio}</p>
            )}
          </div>
        </div>

        {/* Verification Status */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="text-gray-700 mb-3 text-sm">인증 상태</h4>
          <div className="space-y-2">
            {isEmploymentVerified ? (
              <div className="flex items-center gap-2 text-sm">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                  <BadgeCheck className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
                </div>
                <span className="text-gray-900">재직 인증</span>
                <span className="text-green-600">완료</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <div className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center">
                  <BadgeCheck className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <span className="text-gray-900">재직 인증</span>
                <span className="text-gray-500">미인증</span>
                <button className="ml-auto text-primary-500 hover:text-primary-600">
                  인증하기
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
