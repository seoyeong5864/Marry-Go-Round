import { useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle, Users, ChevronDown, Shield, Video, Clock } from 'lucide-react';
import { Button } from './ui/button';

interface LandingPageProps {
  onLogin: () => void;
  onSignupClick: () => void;
}

export function LandingPage({ onLogin, onSignupClick }: LandingPageProps) {
  const featuresRef = useRef<HTMLDivElement>(null);

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FCFCFC] text-[#111111] min-h-screen selection:bg-[#8B0000] selection:text-white">
      
      {/* ── 폰트 및 스타일 ── */}
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;700;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap');

        .font-pretendard {
          font-family: 'Pretendard', sans-serif;
        }
        .font-playfair {
          font-family: 'Playfair Display', serif;
        }
        .font-serif-kr {
          font-family: 'Noto Serif KR', serif;
        }
        .font-gowun {
          font-family: 'Gowun Batang', serif;
        }
      `}</style>

      {/* ── 헤더 ── */}
      <header className="absolute top-0 left-0 right-0 z-50 w-full max-w-[1400px] mx-auto px-8 md:px-12 py-6 flex items-center justify-between">
        <img src="/main-logo.png" alt="Marry Go Round Logo" className="h-16 md:h-20 w-auto" />
        <button
          onClick={onLogin}
          className="font-pretendard text-[16px] md:text-[18px] font-medium text-[#111111] hover:text-[#8B0000] transition-colors"
        >
          Log in
        </button>
      </header>

      {/* ── 히어로 섹션 (풀 배경 이미지 테마) ── */}
      <section className="relative min-h-screen pt-20 flex items-center overflow-hidden">
        
        {/* 배경 이미지 (우측 가장자리의 남자 얼굴을 숨기기 위해 화면을 살짝 확대하여 오른쪽 부분을 화면 밖으로 밀어냄) */}
        <div 
          className="absolute inset-0 z-0 bg-cover scale-[1.15] origin-left"
          style={{ 
            backgroundImage: "url('/vintage-flowers.jpg')",
            backgroundPosition: '0% 25%'
          }}
        />

        {/* 가독성을 위한 부드러운 그라데이션 오버레이 (좌측은 흰색, 우측은 투명하게) */}
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent pointer-events-none" />

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-8 md:px-12 flex items-center justify-between">
          {/* ── 좌측 텍스트 영역 ── */}
          <div className="relative z-10 max-w-2xl text-left w-full lg:w-3/5 lg:pl-10">
          <h1 className="font-playfair font-normal text-[52px] md:text-[80px] lg:text-[96px] whitespace-nowrap leading-none text-[#111111] mb-6 tracking-tight">
            Marry-go-round
          </h1>
          
          <div className="flex items-baseline gap-4 mb-10 border-b border-gray-200 pb-8">
            <span className="font-pretendard text-xl md:text-2xl text-gray-500 tracking-wide">[mar-ee-goh-round]</span>
            <span className="font-playfair italic text-xl md:text-2xl text-[#8B0000]">noun</span>
          </div>

          <p className="font-gowun text-[22px] md:text-[26px] leading-[1.35] tracking-[-0.03em] text-[#111111] mb-6 break-keep">
            회전목마처럼 흘러가는 만남 속에서,<br />
            스쳐 지나가는 사람이 아닌 오래 기억될 인연을 만듭니다.<br />
            <br />
            그 순간의 설렘이 오래 남기를 바라는 마음으로, <span className="font-playfair italic font-bold text-[#8B0000] text-[28px]">Marry</span>를 담았습니다.
          </p>
          <p className="font-pretendard text-[16px] md:text-[18px] text-gray-500 font-light leading-[1.6] tracking-[-0.02em] mb-12 max-w-xl">
            사진 한 장으로 판단하는 대신, 정해진 시간에 모여 여러 사람과 화상으로 마주하며 진짜 목소리와 분위기를 느껴보세요.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto font-pretendard">
            <Button
              onClick={onSignupClick}
              className="h-16 px-12 rounded-full font-medium text-lg text-white bg-[#8B0000] hover:bg-[#600000] transition-colors"
            >
              새로운 만남 시작하기
            </Button>
          </div>
        </div>
        </div>

        {/* 스크롤 인디케이터 */}
        <button
          onClick={scrollToFeatures}
          className="absolute bottom-12 left-8 md:left-12 z-10 flex items-center gap-4 transition-opacity hover:opacity-60 text-[#111111]"
          aria-label="아래로 스크롤"
        >
          <span className="font-pretendard text-xs uppercase tracking-[0.2em] font-medium">Scroll to explore</span>
          <div className="w-16 h-[1px] bg-[#111111]" />
        </button>
      </section>

      {/* ── 스크롤 아래 섹션들 (클린, 미니멀) ── */}
      <div ref={featuresRef} className="bg-white">

        {/* 섹션 1: 서비스 소개 */}
        <section className="py-32 px-8 md:px-12 border-t border-gray-100">
          <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row gap-20">
            
            <div className="flex-1 lg:max-w-md">
              <span className="font-pretendard uppercase tracking-[0.2em] text-[#8B0000] text-sm mb-6 block font-bold">About</span>
              <h2 className="font-serif-kr text-4xl md:text-5xl text-[#111111] leading-[1.4] break-keep font-bold mb-8">
                취향이 닿는 곳에서,<br />우리의 인연이 시작됩니다.
              </h2>
              <p className="font-pretendard text-gray-600 text-[17px] leading-[1.8] font-light break-keep">
                내가 좋아하는 순간이 담긴 사진 한 장. 그것만으로도 우리는 서로를 알아볼 수 있습니다. 
                오프라인에서 느끼던 로테이션 소개팅의 설렘을 내 방에서 가장 편안하게 경험해 보세요. 
                나와 결이 비슷한 사람들과 오롯이 화면 너머의 눈빛, 그리고 대화의 온도에만 머물러 보는 겁니다.
              </p>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-16">
              {[
                {
                  number: '01',
                  title: '우연을 필연으로',
                  desc: '나의 관심사가 담긴 이미지가 나침반이 되어, 가장 결이 닮은 8명과의 소개팅으로 안내합니다.',
                },
                {
                  number: '02',
                  title: '10분, 오롯이 너와 나',
                  desc: '나와 취향이 통하는 사람들과 이어가는 1:1 로테이션 대화. 오직 서로의 목소리와 분위기만으로 감정을 나눕니다.',
                },
                {
                  number: '03',
                  title: '마음이 마주친 순간',
                  desc: '설렘의 여운을 담아 마음을 전해보세요. 서로의 진심이 정확히 맞닿았을 때, 비로소 둘만의 새로운 세계가 열립니다.',
                },
              ].map((f, idx) => (
                <div key={idx} className="flex flex-col">
                  <span className="font-playfair text-3xl text-gray-300 mb-4">{f.number}</span>
                  <h3 className="font-serif-kr font-bold text-[20px] text-[#111111] mb-4">{f.title}</h3>
                  <p className="font-pretendard text-gray-600 text-[15px] font-light leading-relaxed break-keep">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 섹션 2: 진행 방식 */}
        <section className="bg-[#FCFCFC] py-32 px-8 md:px-12 border-t border-gray-100">
          <div className="max-w-[1280px] mx-auto">
            <div className="mb-20">
              <span className="font-pretendard uppercase tracking-[0.2em] text-[#8B0000] text-sm mb-6 block font-bold">Process</span>
              <h2 className="font-serif-kr text-4xl md:text-5xl text-[#111111] leading-tight font-bold">
                아주 단순한 세 단계.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-l border-gray-200 pl-8 md:pl-0 md:border-l-0 md:border-t md:pt-12 relative">
              {[
                { step: 'Step I', title: '나침반 띄우기', desc: '우연을 필연으로 만들어줄,\n나의 취향을 온전히 담은 사진을 올려둡니다.' },
                { step: 'Step II', title: '마음의 온도 나누기', desc: '나와 결이 맞는 사람들과 함께,\n단둘이 10분씩 마주하며 대화에 스며듭니다.' },
                { step: 'Step III', title: '운명적인 매칭', desc: '대화의 여운이 남는 이에게 마음을 건네고,\n서로 닿은 인연과 다정한 연락을 이어갑니다.' },
              ].map((item, idx) => (
                <div key={idx} className="relative">
                  <div className="hidden md:block absolute -top-[49px] left-0 w-2 h-2 rounded-full bg-[#8B0000]" />
                  <div className="md:hidden absolute top-2 -left-[37px] w-2 h-2 rounded-full bg-[#8B0000]" />
                  
                  <span className="font-playfair italic text-[#8B0000] text-xl mb-4 block">{item.step}</span>
                  <h3 className="font-serif-kr font-bold text-[#111111] text-[22px] mb-4">{item.title}</h3>
                  <p className="font-pretendard text-gray-600 text-[16px] font-light leading-[1.8] whitespace-pre-line">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 섹션 3: 신뢰/안전 */}
        <section className="py-32 px-8 md:px-12 border-t border-gray-100">
          <div className="max-w-[1280px] mx-auto">
            <div className="mb-16 max-w-2xl">
              <span className="font-pretendard uppercase tracking-[0.2em] text-[#8B0000] text-sm mb-6 block font-bold">Trust & Safety</span>
              <h2 className="font-serif-kr text-3xl md:text-4xl text-[#111111] font-bold mb-6 leading-[1.4]">
                안전하고 매너있는 만남을 위한<br />우리의 약속
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                { title: '신뢰의 울타리', desc: '만남의 시작은 늘 안전해야 하니까. 가입 단계에서 철저한 신원 인증을 거친 분들만 소개팅에 초대됩니다.' },
                { title: '오롯한 몰입', desc: '텍스트 뒤에 숨어 밀당하지 않습니다. 서로의 눈을 맞추고 목소리를 들으며, 짧지만 깊은 10분간의 진정성 있는 대화에 몰입해 보세요.' },
                { title: '프라이빗한 연결', desc: '일방적인 연락은 불가능합니다. 서로를 향한 진심이 정확히 엇갈림 없이 만났을 때, 비로소 둘만의 프라이빗한 공간이 열립니다.' },
              ].map((item, idx) => (
                <div key={idx} className="border border-gray-200 p-10 hover:border-[#8B0000] transition-colors duration-300">
                  <h3 className="font-serif-kr font-bold text-[#111111] text-[18px] mb-4">{item.title}</h3>
                  <p className="font-pretendard text-gray-600 text-[15px] font-light leading-[1.8] break-keep">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 섹션 4: 최종 CTA */}
        <section className="bg-[#FCFAF8] py-32 px-8 md:px-12 text-center border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif-kr font-bold text-4xl md:text-6xl leading-[1.3] text-[#111111] mb-8">
              지금, 당신의 인연을<br />만나볼 시간입니다.
            </h2>
            <p className="font-pretendard text-gray-500 text-lg mb-12 font-light">
              의미 없는 스와이프는 멈추고, 나와 취향이 닮은 사람과 진짜 대화를 시작하세요.
            </p>
            <div className="flex justify-center font-pretendard">
              <Button
                onClick={onSignupClick}
                className="h-16 px-12 rounded-full font-medium text-lg text-white bg-[#8B0000] hover:bg-[#600000] transition-colors shadow-sm"
              >
                새로운 만남 시작하기
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* 푸터 */}
      <footer className="bg-white py-16 px-8 md:px-12 border-t border-gray-200">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left flex flex-col items-center md:items-start">
            <img src="/main-logo.png" alt="Marry Go Round Logo" className="h-16 md:h-20 w-auto mb-6" />
            <p className="font-pretendard text-gray-500 text-sm font-light">© 2026 Marry Go Round. All rights reserved.</p>
          </div>
          
          <div className="flex gap-8 font-pretendard text-sm text-gray-600 font-light">
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer">안전 가이드</a>
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer">개인정보처리방침</a>
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer">이용약관</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
