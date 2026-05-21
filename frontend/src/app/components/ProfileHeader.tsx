import { MapPin, Ruler, GraduationCap, Briefcase, Church, Cigarette, Wine, Heart, BadgeCheck } from 'lucide-react';

export function ProfileHeader() {
  const interests = ['음악', '전시회', '카페', '영화', '여행'];
  const isEmploymentVerified = true; // Verification status

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Profile Image */}
      <div className="flex justify-center mb-4">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-300 to-purple-300 flex items-center justify-center text-white text-3xl">
          서연
        </div>
      </div>

      {/* Name and Age */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <h2 className="text-gray-900">서연 91</h2>
          {isEmploymentVerified && (
            <div className="group relative">
              <BadgeCheck className="w-5 h-5 text-blue-500 fill-blue-500" />
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                재직 인증 완료
              </div>
            </div>
          )}
        </div>
        <p className="text-gray-600">33세 • 여성</p>
      </div>

      {/* Basic Info */}
      <div className="space-y-3 mb-6 text-sm">
        <div className="flex items-center gap-3 text-gray-700">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span>서울 강남구</span>
        </div>
        <div className="flex items-center gap-3 text-gray-700">
          <Ruler className="w-4 h-4 text-gray-400" />
          <span>165cm / 52kg</span>
        </div>
        <div className="flex items-center gap-3 text-gray-700">
          <GraduationCap className="w-4 h-4 text-gray-400" />
          <span>대학교 졸업</span>
        </div>
        <div className="flex items-center gap-3 text-gray-700">
          <Briefcase className="w-4 h-4 text-gray-400" />
          <span>마케팅</span>
        </div>
        <div className="flex items-center gap-3 text-gray-700">
          <Church className="w-4 h-4 text-gray-400" />
          <span>무교</span>
        </div>
        <div className="flex items-center gap-3 text-gray-700">
          <Cigarette className="w-4 h-4 text-gray-400" />
          <span>비흡연</span>
        </div>
        <div className="flex items-center gap-3 text-gray-700">
          <Wine className="w-4 h-4 text-gray-400" />
          <span>가끔 마심</span>
        </div>
      </div>

      {/* MBTI */}
      <div className="mb-6">
        <h4 className="text-gray-700 mb-2 text-sm">MBTI</h4>
        <div className="inline-flex px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
          ENFP
        </div>
      </div>

      {/* Bio */}
      <div className="mb-6">
        <h4 className="text-gray-700 mb-2 text-sm">자기소개</h4>
        <p className="text-gray-600 text-sm leading-relaxed">
          음악과 전시회를 좋아하는 마케터입니다. 새로운 사람들과의 만남을 기대하고 있어요.
        </p>
      </div>

      {/* Interests */}
      <div className="mb-6">
        <h4 className="text-gray-700 mb-2 text-sm">관심사</h4>
        <div className="flex flex-wrap gap-2">
          {interests.map((interest) => (
            <span
              key={interest}
              className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      {/* Verification Status */}
      <div className="pt-4 border-t border-gray-200">
        <button className="w-full py-2 bg-green-50 text-green-600 rounded-lg flex items-center justify-center gap-2 text-sm">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          인증 완료
        </button>
      </div>
    </div>
  );
}
