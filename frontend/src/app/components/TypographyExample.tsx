// Typography Example - Shows proper use of Korean and English fonts

export function TypographyExample() {
  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      {/* Korean Display Font - For headings */}
      <div className="bg-white rounded-2xl p-6 border-4 border-[#FFB3D9] shadow-lg">
        <h2 className="font-korean-display text-3xl text-gray-900 mb-2">
          환영합니다! 메리고라운드입니다
        </h2>
        <p className="font-korean-body text-gray-600">
          Gmarket Sans 폰트를 사용한 한글 디스플레이 제목 - 부드럽고 친근한 느낌
        </p>
      </div>

      {/* Korean Heading Font - For subheadings */}
      <div className="bg-white rounded-2xl p-6 border-4 border-[#A8E6FF] shadow-lg">
        <h3 className="font-korean-heading text-2xl text-gray-900 mb-2">
          소개팅 참여하기
        </h3>
        <p className="font-korean-body text-gray-600">
          Gmarket Sans를 사용한 한글 서브타이틀 - 읽기 쉽고 균형잡힌 디자인
        </p>
      </div>

      {/* Korean Body Font - For regular text */}
      <div className="bg-white rounded-2xl p-6 border-4 border-[#D9B3FF] shadow-lg">
        <p className="font-korean-body text-gray-900 mb-4 leading-relaxed">
          본문에는 Pretendard 폰트를 사용합니다. 이 폰트는 한글 가독성이 매우 뛰어나며,
          다양한 무게를 지원하여 계층 구조를 명확하게 표현할 수 있습니다.
          장시간 읽어도 눈이 편안한 것이 특징입니다.
        </p>
        <p className="font-korean-body text-sm text-gray-600">
          작은 글씨도 선명하고 읽기 쉽습니다.
        </p>
      </div>

      {/* English Decorative Fonts - Only for English text */}
      <div className="bg-white rounded-2xl p-6 border-4 border-[#FFE97F] shadow-lg space-y-4">
        <div>
          <h4 className="font-english-bold text-2xl text-gray-900 mb-1">
            Marry Go Round
          </h4>
          <p className="font-korean-body text-sm text-gray-600">
            영문 로고에만 Permanent Marker 폰트 사용
          </p>
        </div>

        <div>
          <p className="font-english-fun text-xl text-gray-900 mb-1">
            Love is in the air
          </p>
          <p className="font-korean-body text-sm text-gray-600">
            영어 장식 문구에 Pacifico 폰트 사용
          </p>
        </div>

        <div>
          <p className="font-english-handwritten text-lg text-gray-900 mb-1">
            Special Moments Together
          </p>
          <p className="font-korean-body text-sm text-gray-600">
            영어 손글씨 느낌에 Caveat 폰트 사용
          </p>
        </div>
      </div>

      {/* Mixed Usage Example */}
      <div className="bg-gradient-to-br from-primary-50 to-purple-50 rounded-2xl p-6 border-4 border-gray-900/10 shadow-lg">
        <h2 className="font-korean-display text-3xl text-gray-900 mb-4">
          올바른 폰트 사용 원칙
        </h2>
        <div className="space-y-3 font-korean-body text-gray-700">
          <p className="flex items-start gap-2">
            <span className="text-primary-500 flex-shrink-0">✓</span>
            <span>한글 본문은 <strong className="font-korean-heading">Pretendard</strong> 사용 (가독성 우선)</span>
          </p>
          <p className="flex items-start gap-2">
            <span className="text-primary-500 flex-shrink-0">✓</span>
            <span>한글 제목은 <strong className="font-korean-heading">Gmarket Sans</strong> 사용 (부드럽고 친근함)</span>
          </p>
          <p className="flex items-start gap-2">
            <span className="text-primary-500 flex-shrink-0">✓</span>
            <span>영문 장식에만 <span className="font-english-fun">Pacifico</span>, <span className="font-english-bold">Permanent Marker</span> 같은 재미있는 폰트 사용</span>
          </p>
          <p className="flex items-start gap-2">
            <span className="text-primary-500 flex-shrink-0">✓</span>
            <span>재미있는 느낌은 <strong className="font-korean-heading">레이아웃과 장식 요소</strong>로 표현</span>
          </p>
        </div>
      </div>
    </div>
  );
}
