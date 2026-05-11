import React from 'react';
import { Heart, MessageCircle, Users } from 'lucide-react';
// ⭐️ 팀 규칙에 맞춰 중괄호 { } 를 사용하여 불러옵니다.
import { Button } from './ui/button'; 

interface LandingPageProps {
  onLogin: () => void;
  onSignupClick: () => void;
}

export function LandingPage({ onLogin, onSignupClick }: LandingPageProps) {
  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col pt-20 pb-safe">
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] bg-white antialiased">
        <div className="flex justify-between items-center max-w-[1280px] mx-auto px-6 h-20">
          <button onClick={onSignupClick} className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-12 w-auto object-contain" />
            <div className="hidden md:flex flex-col justify-center">
              <div className="text-[28px] leading-none font-extrabold tracking-tight text-zinc-900 font-display-lg flex items-center">
                M<Heart className="w-6 h-6 mx-[1px] fill-[#ba1a1a] text-[#ba1a1a]" />RRY <span className="ml-2">Go Round</span>
              </div>
              <div className="text-[13.5px] font-medium tracking-[0.03em] text-zinc-600 mt-1">
                로테이션 소개팅 서비스
              </div>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-4">
            {/* 로그인 (파스텔 핑크 아웃라인) */}
            <Button
              variant="outline"
              onClick={onLogin}
              className="px-6 py-2 rounded-full text-[#FF99AB] border border-[#FFB6C1] hover:bg-primary-50 transition-colors bg-white font-medium text-sm"
            >
              로그인
            </Button>

            {/* 회원가입 (메인 버튼과 동일한 파스텔 그라데이션, 크기만 작게) */}
            <Button
              variant="default"
              onClick={onSignupClick}
              className="px-6 py-2 rounded-full bg-gradient-to-br from-[#FFB6C1] to-[#FF99AB] text-white border border-white/40 shadow-sm hover:opacity-90 transition-opacity font-medium text-sm"
            >
              회원가입
            </Button>
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center w-full max-w-[1280px] mx-auto px-6 py-8 md:py-12 gap-16">
        <section className="w-full relative overflow-hidden rounded-3xl bg-surface-container-lowest shadow-[0_8px_30px_rgba(0,0,0,0.08)] flex flex-col items-center justify-center p-12 md:p-24 text-center">
          <div className="flex flex-col items-center gap-6 z-10 max-w-3xl">
            <h1 className="font-display-lg text-[40px] md:text-display-lg text-on-surface leading-tight">
              한 번의 대화로<br />
              {/* 글자에 버튼과 동일한 그라데이션을 입히는 테일윈드 마법! */}
              <span className="bg-gradient-to-br from-[#FFB6C1] to-[#FF99AB] bg-clip-text text-transparent font-extrabold">
                새로운 인연을 만나보세요
              </span>
            </h1>

            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mx-auto">
              정해진 시간에 함께 참여하고, 진심이 오가는 1:1 대화로 서로를 알아가세요.
            </p>

            <div className="flex items-center gap-4 mt-6">
              {/* 메인 버튼 1: 핑크 그라데이션 SVG 스타일 강제 주입 */}
              <Button
                variant="default"
                onClick={onSignupClick}
                className="w-[200px] h-[64px] rounded-[32px] font-bold text-[18px] bg-gradient-to-br from-[#FFB6C1] to-[#FF99AB] text-white border-2 border-white/40 shadow-[0_4px_12px_rgba(255,182,193,0.5)] hover:opacity-90 transition-all"
              >
                지금 시작하기
              </Button>

              {/* 메인 버튼 2: 반투명+핑크테두리 SVG 스타일 강제 주입 */}
              <Button
                variant="outline"
                onClick={onLogin}
                className="w-[200px] h-[64px] rounded-[32px] font-bold text-[18px] bg-white/30 text-[#FFB6C1] border-2 border-[#FFB6C1] hover:bg-white/50 backdrop-blur-sm transition-all"
              >
                서비스 둘러보기
              </Button>
            </div>
          </div>
        </section>

        <section className="w-full flex flex-col gap-10 max-w-5xl mx-auto">
          <div className="text-center flex flex-col gap-2">
            <h2 className="font-headline-lg text-headline-lg text-on-surface">Marry Go Round가 특별한 이유</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              끝없는 스와이프보다, 한 사람에게 집중하는 만남을 설계했습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-surface-variant flex flex-col items-center text-center gap-4 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center text-primary-500">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="font-headline-md text-2xl text-on-surface mt-2">정해진 세션</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-7">
                <span className="block whitespace-nowrap">같은 시간에 모여</span>
                <span className="block whitespace-nowrap">첫 대화를 시작해요.</span>
              </p>
            </div>

            <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-surface-variant flex flex-col items-center text-center gap-4 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                <MessageCircle className="w-8 h-8" />
              </div>
              <h3 className="font-headline-md text-2xl text-on-surface mt-2">일대일 대화</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-7">
                <span className="block whitespace-nowrap">한 사람에게 집중하며</span>
                <span className="block whitespace-nowrap">차분히 알아가요.</span>
              </p>
            </div>

            <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-surface-variant flex flex-col items-center text-center gap-4 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-16 h-16 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-headline-md text-2xl text-on-surface mt-2">서로의 선택</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-7">
                <span className="block whitespace-nowrap">서로 호감을 느끼면</span>
                <span className="block whitespace-nowrap">대화를 이어가요.</span>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full py-12 mt-auto bg-zinc-50 border-t border-zinc-200 text-sm hidden md:block">
        <div className="max-w-[1280px] mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <button onClick={onSignupClick} className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-10 w-auto opacity-90" />
            <div className="flex flex-col justify-center">
              <div className="text-[22px] leading-none font-extrabold tracking-tight text-zinc-800 font-display-lg flex items-center">
                M<Heart className="w-4 h-4 mx-[1px] fill-[#ba1a1a] text-[#ba1a1a]" />RRY <span className="ml-1.5">Go Round</span>
              </div>
              <div className="text-[11px] font-medium tracking-[0.03em] text-zinc-500 mt-1">
                로테이션 소개팅 서비스
              </div>
            </div>
          </button>
          <div className="flex gap-6">
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300 cursor-pointer">안전 가이드</a>
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300 cursor-pointer">개인정보처리방침</a>
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300 cursor-pointer">이용약관</a>
          </div>
        </div>
      </footer>
    </div>
  );
}