import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle, Users } from 'lucide-react';
import { Button } from './ui/button'; 

interface LandingPageProps {
  onLogin: () => void;
  onSignupClick: () => void;
}

export function LandingPage({ onLogin, onSignupClick }: LandingPageProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-gradient-to-br from-primary-50 via-white to-primary-100 text-zinc-900 font-body-md min-h-screen flex flex-col pt-20 pb-safe relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="fixed top-0 left-0 w-[600px] h-[600px] bg-primary-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-pink-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>

      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm' : 'bg-transparent'}`}>
        <div className="flex justify-between items-center max-w-[1280px] mx-auto px-6 h-20">
          <button onClick={onSignupClick} className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity active:scale-95">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-12 w-auto object-contain" />
            <div className="hidden md:flex flex-col justify-center text-left">
              <div className="text-[28px] leading-none font-extrabold tracking-tight text-zinc-900 font-display-lg flex items-center">
                M<Heart className="w-6 h-6 mx-[1px] fill-primary-600 text-primary-600" />RRY <span className="ml-2">Go Round</span>
              </div>
              <div className="text-[13.5px] font-medium tracking-[0.03em] text-zinc-600 mt-1">
                로테이션 소개팅 서비스
              </div>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-4">
            <Button
              variant="outline"
              onClick={onLogin}
              className="px-6 py-2 rounded-full text-primary-600 border border-primary-200 hover:bg-primary-50 transition-all bg-white/50 backdrop-blur-md font-medium text-sm active:scale-95"
            >
              로그인
            </Button>
            <Button
              variant="default"
              onClick={onSignupClick}
              className="px-6 py-2 rounded-full bg-primary-600 text-white border border-primary-500 shadow-lg hover:bg-primary-700 transition-all font-medium text-sm active:scale-95"
            >
              회원가입
            </Button>
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center w-full max-w-[1280px] mx-auto px-6 py-12 md:py-20 gap-20 relative z-10">
        {/* Hero Section */}
        <section className="relative w-full rounded-[2.5rem] overflow-hidden flex flex-col items-center justify-center min-h-[600px] shadow-[0_8px_40px_rgb(0,0,0,0.06)] animate-in slide-in-from-bottom-12 fade-in duration-1000">
          {/* Background Image with Bright Overlay */}
          <div className="absolute inset-0 z-0">
            <img src="/hero_bg.png" alt="Hero Background" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/50 to-transparent"></div>
          </div>
          
          {/* Floating Glassmorphism Card */}
          <div className="relative z-10 w-[90%] max-w-4xl bg-white/80 backdrop-blur-[24px] rounded-[2rem] border border-white shadow-sm p-10 md:p-16 text-center mt-12 mb-12">
            <div className="inline-flex px-4 py-1.5 rounded-full bg-primary-50 border border-primary-200 text-primary-700 font-bold text-sm mb-6">
              ✨ 실시간 화상 로테이션 소개팅
            </div>
            <h1 className="font-display-lg text-[44px] md:text-[60px] leading-tight text-zinc-900 font-extrabold tracking-tight break-keep">
              사진 너머의 진심, <br />
              <span className="text-primary-600">
                실시간 화상으로 만나는 10분의 설렘
              </span>
            </h1>

            <p className="font-body-lg text-lg md:text-xl text-zinc-600 max-w-xl mx-auto break-keep mt-6 font-medium">
              프로필로만 판단하던 끝없는 스와이프는 그만.<br />
              정해진 시간에 다 함께 접속하여, 나와 결이 맞는 사람을 찾아보세요.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 w-full">
              <Button
                variant="default"
                onClick={onSignupClick}
                className="w-full sm:w-[220px] h-[64px] rounded-full font-bold text-lg bg-primary-600 hover:bg-primary-700 text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 active:scale-95 transition-all duration-300"
              >
                지금 시작하기
              </Button>
              <Button
                variant="outline"
                onClick={onLogin}
                className="w-full sm:w-[220px] h-[64px] rounded-full font-bold text-lg bg-white/60 text-primary-600 border border-primary-200 hover:bg-white hover:-translate-y-1 active:scale-95 backdrop-blur-md transition-all duration-300"
              >
                이미 계정이 있나요?
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full flex flex-col gap-12 max-w-5xl mx-auto">
          <div className="text-center flex flex-col gap-4 animate-in slide-in-from-bottom-8 fade-in duration-1000 delay-200 fill-mode-both">
            <h2 className="font-display-lg text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight">Marry Go Round가 특별한 이유</h2>
            <p className="font-body-lg text-lg text-zinc-500">
              안전하고 진정성 있는 만남을 위한 세 가지 약속
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {[
              { icon: Users, color: 'text-primary-500', bg: 'bg-primary-50', title: '정해진 세션', desc1: '같은 시간에 모여', desc2: '첫 대화를 시작해요.' },
              { icon: MessageCircle, color: 'text-blue-500', bg: 'bg-blue-50', title: '일대일 대화', desc1: '한 사람에게 집중하며', desc2: '차분히 알아가요.' },
              { icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50', title: '서로의 선택', desc1: '서로 호감을 느끼면', desc2: '대화를 이어가요.' }
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl border border-white/60 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col items-center text-center gap-5 animate-in slide-in-from-bottom-8 fade-in duration-1000 fill-mode-both"
                style={{ animationDelay: `${300 + idx * 150}ms` }}
              >
                <div className={`w-20 h-20 rounded-full ${feature.bg} flex items-center justify-center ${feature.color} shadow-sm`}>
                  <feature.icon className="w-10 h-10" />
                </div>
                <h3 className="font-display-md text-2xl font-bold text-zinc-900 mt-2">{feature.title}</h3>
                <p className="font-body-md text-[17px] text-zinc-600 leading-relaxed">
                  <span className="block whitespace-nowrap">{feature.desc1}</span>
                  <span className="block whitespace-nowrap">{feature.desc2}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Mobile Sticky CTA */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 z-50 animate-in slide-in-from-bottom-8 fade-in duration-500 delay-500">
        <Button 
          onClick={onSignupClick}
          className="w-full h-14 rounded-2xl bg-primary-600/90 backdrop-blur-xl border border-white/20 text-white font-bold text-lg shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          시작하기
        </Button>
      </div>

      <footer className="w-full py-12 mt-auto bg-white/40 backdrop-blur-md border-t border-white/50 text-sm z-10 relative hidden md:block">
        <div className="max-w-[1280px] mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <button onClick={onSignupClick} className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-10 w-auto opacity-90" />
            <div className="flex flex-col justify-center text-left">
              <div className="text-[22px] leading-none font-extrabold tracking-tight text-zinc-800 font-display-lg flex items-center">
                M<Heart className="w-4 h-4 mx-[1px] fill-primary-600 text-primary-600" />RRY <span className="ml-1.5">Go Round</span>
              </div>
              <div className="text-[11px] font-medium tracking-[0.03em] text-zinc-500 mt-1">
                로테이션 소개팅 서비스
              </div>
            </div>
          </button>
          <div className="flex gap-8">
            <a className="text-zinc-500 hover:text-primary-600 font-medium transition-colors cursor-pointer">안전 가이드</a>
            <a className="text-zinc-500 hover:text-primary-600 font-medium transition-colors cursor-pointer">개인정보처리방침</a>
            <a className="text-zinc-500 hover:text-primary-600 font-medium transition-colors cursor-pointer">이용약관</a>
          </div>
        </div>
      </footer>
    </div>
  );
}