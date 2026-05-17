import { useEffect, useState } from 'react';
import { FeaturedSession, getFeaturedSession, getMySessionStatus, MySessionStatus, applyForSession, cancelSessionApplication } from '../../api/session';

interface HomePageProps {
  onJoin: (sessionId?: string) => void;
}

export function HomePage({ onJoin }: HomePageProps) {
  const [session, setSession] = useState<FeaturedSession | null>(null);
  const [sessionStatus, setSessionStatus] = useState<MySessionStatus | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      try {
        setIsLoadingSession(true);
        // 병렬로 API 호출
        const [featuredData, statusData] = await Promise.all([
          getFeaturedSession(),
          getMySessionStatus()
        ]);
        setSession(featuredData);
        setSessionStatus(statusData);
      } catch (error) {
        console.error('Failed to load session data', error);
      } finally {
        setIsLoadingSession(false);
      }
    };
    loadSession();
  }, []);

  const fetchUserStatus = async () => {
    try {
      const statusData = await getMySessionStatus();
      setSessionStatus(statusData);
    } catch (error) {
      console.error('Failed to refetch session status', error);
    }
  };

  const handleAction = async (action: 'APPLY' | 'CANCEL' | 'JOIN' | 'NONE') => {
    if (!sessionStatus || action === 'NONE') return;

    if (action === 'APPLY') {
      try {
        setIsApplying(true);
        await applyForSession();
        await fetchUserStatus();
        setShowApplyModal(true);
      } catch (error) {
        console.error('Failed to apply for session', error);
        alert('소개팅 참여 신청에 실패했습니다. 잠시 후 다시 시도해주세요.');
      } finally {
        setIsApplying(false);
      }
      return;
    }

    if (action === 'CANCEL') {
      try {
        setIsApplying(true);
        await cancelSessionApplication();
        await fetchUserStatus();
      } catch (error) {
        console.error('Failed to cancel session application', error);
        alert('소개팅 신청 취소에 실패했습니다. 잠시 후 다시 시도해주세요.');
      } finally {
        setIsApplying(false);
      }
      return;
    }

    if (action === 'JOIN') {
      onJoin(sessionStatus.sessionId || undefined);
    }
  };

  const getButtonProps = (): { text: string; disabled: boolean; action: 'APPLY' | 'CANCEL' | 'JOIN' | 'NONE' } => {
    if (isLoadingSession) return { text: '정보 확인 중...', disabled: true, action: 'NONE' };
    if (isApplying) return { text: '처리 중...', disabled: true, action: 'NONE' };

    const status = sessionStatus?.status;
    const canEnter = sessionStatus?.canEnterWaiting;
    const scheduledTime = sessionStatus?.scheduledTime;
    // scheduledDate는 이제 날짜 에러 방지를 위해 안 쓰므로 빼버렸습니다!

    // 1. 신청 전 OR 취소한 경우 (다시 신청 가능하게 통합!)
    if (status === null || status === 'CANCELLED') {
      return { text: '소개팅 참여 신청하기', disabled: false, action: 'APPLY' };
    }

    // 2. 신청 완료 후 AI 배치 전
    if (status === 'APPLIED') {
      return { text: '신청 취소하기', disabled: false, action: 'CANCEL' };
    }

    // 3. 매칭 완료 (MATCHED 상태)
    if (status === 'MATCHED') {
      if (canEnter) {
        return { text: '대기방 입장 가능', disabled: false, action: 'JOIN' };
      } else {
        // 시간이 오면 예쁘게 포맷팅, 안 오면(DB 조작 상태) '곧'으로 처리!
        let timeStr = '곧';
        if (scheduledTime) {
          const [hour, minute] = scheduledTime.split(':');
          const h = parseInt(hour, 10);
          const ampm = h >= 12 ? '오후' : '오전';
          const displayHour = h > 12 ? h - 12 : (h === 0 ? 12 : h);
          timeStr = `${ampm} ${displayHour}:${minute}`;
        }
        return { text: `${timeStr} 시작 대기 중`, disabled: true, action: 'NONE' };
      }
    }
    // 4. 기타 상태 (CANCELLED는 위로 올라갔으므로 삭제됨)
    if (status === 'UNMATCHED') return { text: '매칭에 실패했어요', disabled: true, action: 'NONE' };
    if (status === 'ATTENDED') return { text: '이미 참여한 세션입니다', disabled: true, action: 'NONE' };

    return { text: '입장 불가', disabled: true, action: 'NONE' };
  };

  const buttonProps = getButtonProps();

  const defaultInstructions = [
    { icon: 'schedule', text: '10분 전부터 입장 가능합니다' },
    { icon: 'do_not_disturb_on', text: '시작 시간이 지나면 입장 불가합니다' },
    { icon: 'videocam', text: '입장 전 카메라와 마이크를 다시 한번 확인해주세요' },
    { icon: 'forum', text: '한 사람 당 10분씩 대화가 가능합니다' },
    { icon: 'edit_note', text: '간단한 메모를 남겨 상대에 대해 기억해보세요' }
  ];

  // Fallback instructions if none provided by API
  const displayInstructions = session?.instructions?.length
    ? session.instructions.map(text => ({ icon: 'info', text }))
    : defaultInstructions;

  return (
    <>

      <main className="flex-grow flex flex-col items-center w-full max-w-container-max mx-auto px-6 py-8 md:py-12 gap-12 relative z-10">

        {/* Hero Section */}
        <section className="w-full relative overflow-hidden rounded-[2rem] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between p-8 md:p-12 gap-8 group">
          <div className="flex flex-col gap-4 max-w-2xl z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 border border-primary-100 text-primary-700 w-max font-bold text-sm shadow-sm">
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              {isLoadingSession ? '세션 정보를 확인 중입니다' : session?.startsAt || '오늘 오후 8:00 시작'}
            </div>
            <h1 className="font-display-lg text-[40px] md:text-[48px] leading-tight font-extrabold text-zinc-900 tracking-tight break-keep">
              {session?.title ?? '오늘 밤, 새로운 인연이 기다리고 있어요'}
            </h1>
            <p className="font-body-lg text-lg text-zinc-600 mt-2 break-keep leading-relaxed max-w-xl">
              무의미한 스와이프는 이제 그만.<br />
              정해진 시간에 접속하여 진심이 오가는 10분간의 화상 대화로 진짜 나와 맞는 상대를 찾아보세요.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3 shrink-0 z-10 relative">
            <div className="relative w-full md:w-auto">
              <button
                onClick={() => handleAction(buttonProps.action)}
                disabled={buttonProps.disabled}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white w-full md:w-auto px-8 py-4 rounded-xl font-bold text-lg shadow-md hover:shadow-lg hover:from-primary-600 hover:to-primary-700 transition-all active:scale-95 flex items-center justify-center md:justify-start gap-2 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:active:scale-100 disabled:hover:shadow-md"
              >
                {buttonProps.text}
                {!buttonProps.disabled && <span className="material-symbols-outlined">arrow_forward</span>}
              </button>

              {/* 디버깅용 특수 요청 (투명 버튼) */}
              {sessionStatus?.status === 'MATCHED' && sessionStatus?.canEnterWaiting === false && (
                <button
                  onClick={() => onJoin(sessionStatus.sessionId || undefined)}
                  className="absolute inset-0 z-20 opacity-0 cursor-pointer w-full h-full"
                  aria-label="Force Join Debug Button"
                />
              )}
            </div>
            <span className="font-body-md text-sm font-medium text-zinc-500 text-center w-full md:text-right">
              {session?.seatsNotice ?? '입장 마감까지 얼마 남지 않았어요'}
            </span>
          </div>
        </section>

        {/* Guidelines Section */}
        <section className="w-full flex flex-col gap-8 max-w-md mx-auto mb-16 relative z-10 px-4">
          <div className="flex flex-col gap-2 pb-4 border-b border-zinc-200 text-center">
            <h2 className="font-headline-lg text-[28px] font-bold text-zinc-900 tracking-tight">이용 안내</h2>
            <p className="font-body-lg text-base text-zinc-500">첫 소개팅 세션 전에 알아두면 좋은 안내입니다.</p>
          </div>
          <div className="flex flex-col gap-6">
            {displayInstructions.map((item, index) => (
              <div key={index} className="flex items-center gap-4 group">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 transition-colors group-hover:bg-primary-100">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
                <p className="text-[17px] text-zinc-700 font-medium break-keep leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-3 pb-safe bg-white border-t border-zinc-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] rounded-t-2xl z-50">
        <button className="flex flex-col items-center justify-center text-zinc-400 hover:text-primary-500 transition-colors active:scale-90 duration-150">
          <span className="material-symbols-outlined mb-1">explore</span>
          <span className="text-[11px] font-medium">둘러보기</span>
        </button>
        <button className="flex flex-col items-center justify-center text-zinc-400 hover:text-primary-500 transition-colors active:scale-90 duration-150">
          <span className="material-symbols-outlined mb-1">favorite</span>
          <span className="text-[11px] font-medium">매칭</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-600 bg-primary-50 rounded-xl px-3 py-1">
          <span className="material-symbols-outlined mb-1">event</span>
          <span className="text-[11px] font-medium">세션</span>
        </button>
        <button className="flex flex-col items-center justify-center text-zinc-400 hover:text-primary-500 transition-colors active:scale-90 duration-150">
          <span className="material-symbols-outlined mb-1">person</span>
          <span className="text-[11px] font-medium">프로필</span>
        </button>
      </nav>

      {/* Footer */}
      <footer className="w-full py-12 mt-auto bg-zinc-50 border-t border-zinc-200 text-sm hidden md:block">
        <div className="max-w-container-max mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-lg font-bold text-primary-600 font-display-lg">Marry Go Round</div>
          <div className="flex gap-6 font-label-md">
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300" href="#">안전 가이드</a>
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300" href="#">개인정보처리방침</a>
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300" href="#">이용약관</a>
            <a className="text-zinc-500 hover:text-primary-500 hover:underline decoration-primary-300 underline-offset-4 transition-all duration-300" href="#">고객센터</a>
          </div>
        </div>
      </footer>

      {/* Apply Success Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white/90 backdrop-blur-xl border border-white/60 rounded-[32px] p-8 max-w-sm w-full shadow-2xl flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center text-primary-500 mb-6 shadow-sm border border-primary-100">
              <span className="material-symbols-outlined text-[32px]">favorite</span>
            </div>
            <h3 className="text-2xl font-bold text-zinc-900 mb-3 tracking-tight">신청 완료!</h3>
            <p className="text-zinc-600 mb-8 leading-relaxed font-medium">
              소개팅 참여 신청이 완료되었습니다.<br />
              매칭 결과는 추후 안내해 드릴게요.
            </p>
            <button
              onClick={() => setShowApplyModal(false)}
              className="w-full bg-zinc-900 text-white font-bold py-4 rounded-xl hover:bg-zinc-800 transition-colors active:scale-95"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </>
  );
}
