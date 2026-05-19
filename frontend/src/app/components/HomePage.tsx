import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { FeaturedSession, getFeaturedSession, getMySessionStatus, MySessionStatus, applyForSession, cancelSessionApplication } from '../../api/session';

const formatVoteCountdown = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const formatScheduleShort = (scheduledDate: string | null, scheduledTime: string | null): string => {
  const parts: string[] = [];
  if (scheduledDate) {
    const [, month, day] = scheduledDate.split('-');
    parts.push(`${month}/${day}`);
  }
  if (scheduledTime) parts.push(scheduledTime);
  return parts.join(' ') || '곧';
};

interface HomePageProps {
  onJoin: (sessionId?: string) => void;
  onVote: (sessionId?: string) => void;
}

export function HomePage({ onJoin, onVote }: HomePageProps) {
  const navigate = useNavigate();
  const [session, setSession] = useState<FeaturedSession | null>(null);
  const [sessionStatus, setSessionStatus] = useState<MySessionStatus | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [voteRemainSeconds, setVoteRemainSeconds] = useState(0);

  const hasVoted = !!(
    sessionStatus?.sessionId &&
    localStorage.getItem(`mgr_voted_${sessionStatus.sessionId}`) === 'true'
  );

  const voteDeadline = sessionStatus?.voteClosedAt ? new Date(sessionStatus.voteClosedAt) : null;
  const voteDeadlinePassed = voteDeadline ? voteDeadline <= new Date() : false;
  const showVoteTimer = sessionStatus?.status === 'ATTENDED' && hasVoted && !voteDeadlinePassed;

  useEffect(() => {
    if (!showVoteTimer || !voteDeadline) return;
    const update = () => {
      setVoteRemainSeconds(Math.max(0, Math.floor((voteDeadline.getTime() - Date.now()) / 1000)));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [showVoteTimer, voteDeadline?.getTime()]);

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

  const handleAction = async (action: 'APPLY' | 'CANCEL' | 'JOIN' | 'VOTE' | 'NONE') => {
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
      setShowCancelConfirm(true);
      return;
    }

    if (action === 'JOIN') {
      onJoin(sessionStatus.sessionId || undefined);
    }
    if (action === 'VOTE') {
      onVote(sessionStatus.sessionId || undefined);
    }
  };

  const handleConfirmCancel = async () => {
    setShowCancelConfirm(false);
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
  };

  const getButtonProps = (): { text: string; disabled: boolean; action: 'APPLY' | 'CANCEL' | 'JOIN' | 'VOTE' | 'NONE' } => {
    if (isLoadingSession) return { text: '정보 확인 중...', disabled: true, action: 'NONE' };
    if (isApplying) return { text: '처리 중...', disabled: true, action: 'NONE' };

    const status = sessionStatus?.status;
    const canEnter = sessionStatus?.canEnterWaiting;

    if (status === null || status === 'CANCELLED') {
      return { text: '소개팅 참여 신청하기', disabled: false, action: 'APPLY' };
    }
    if (status === 'APPLIED') {
      return { text: '소개팅 취소하기', disabled: false, action: 'CANCEL' };
    }
    if (status === 'MATCHED') {
      if (canEnter) {
        return { text: '대기방 입장하기', disabled: false, action: 'JOIN' };
      }
      if (sessionStatus?.isRoundInProgress || sessionStatus?.isCheckedIn) {
        return { text: '입장하기', disabled: false, action: 'JOIN' };
      }
      const scheduleStr = formatScheduleShort(sessionStatus?.scheduledDate ?? null, sessionStatus?.scheduledTime ?? null);
      return { text: `${scheduleStr} 소개팅이 시작됩니다.`, disabled: true, action: 'NONE' };
    }
    if (status === 'ATTENDED') {
      if (voteDeadlinePassed) return { text: '소개팅 참여 신청하기', disabled: false, action: 'APPLY' };
      if (showVoteTimer) return { text: '', disabled: true, action: 'NONE' };
      return { text: '마음 전하기', disabled: false, action: 'VOTE' };
    }
    if (status === 'UNMATCHED') return { text: '소개팅 참여 신청하기', disabled: false, action: 'APPLY' };

    return { text: '소개팅 참여 신청하기', disabled: false, action: 'APPLY' };
  };

  const formatStartsAt = (startsAt: string): string => {
    if (!startsAt) return '';
    const date = new Date(startsAt);
    if (isNaN(date.getTime())) return startsAt;
    const h = date.getHours();
    const m = date.getMinutes();
    const ampm = h >= 12 ? '오후' : '오전';
    const displayHour = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${date.getMonth() + 1}월 ${date.getDate()}일 ${ampm} ${displayHour}:${String(m).padStart(2, '0')} 시작`;
  };

  const getStatusLabel = (): string => {
    if (isLoadingSession) return '세션 정보를 확인 중입니다';
    const status = sessionStatus?.status;
    if (status === null || status === 'CANCELLED') return '어쩌면 오늘, 특별한 사람을 만날지도 몰라요';
    if (status === 'APPLIED') return '당신과 어울리는 인연을 찾고 있어요';
    if (status === 'MATCHED') {
      if (sessionStatus?.canEnterWaiting || sessionStatus?.isRoundInProgress || sessionStatus?.isCheckedIn) return '';
      return '소개팅 시작 10분 전부터 입장 가능합니다.';
    }
    if (status === 'ATTENDED') {
      if (voteDeadlinePassed) return '어쩌면 오늘, 특별한 사람을 만날지도 몰라요';
      if (showVoteTimer) return '투표가 완료되었습니다.';
      return '다시 만나고 싶은 사람에게 마음을 남겨보세요';
    }
    if (status === 'UNMATCHED') return '아쉽지만 이번엔 인연이 닿지 않았어요';
    return session?.startsAt ? formatStartsAt(session.startsAt) : '';
  };

  const buttonProps = getButtonProps();

  const defaultInstructions = [
    { icon: 'schedule', text: '소개팅 시작 10분 전부터 입장할 수 있습니다.' },
    { icon: 'do_not_disturb_on', text: '시작 시간이 지나면 입장이 제한될 수 있습니다.' },
    { icon: 'videocam', text: '입장 전 카메라와 마이크를 켜주세요.' },
    { icon: 'forum', text: '돌아가며 10분 동안 대화를 나눕니다.' },
    { icon: 'how_to_vote', text: '대화 후 마음에 드는 이성에게 투표해 주세요.' }
  ];

  // Fallback instructions if none provided by API
  const displayInstructions = session?.instructions?.length
    ? session.instructions.map(text => ({ icon: 'info', text }))
    : defaultInstructions;

  return (
    <>
      {/* ── 폰트 및 스타일 ── */}
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;700;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap');
        .font-pretendard { font-family: 'Pretendard', sans-serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-serif-kr { font-family: 'Noto Serif KR', serif; }
        .font-gowun { font-family: 'Gowun Batang', serif; }
        ::-webkit-scrollbar { display: none; }
        * { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* ── 히어로 섹션 (랜딩 페이지 감성 적용) ── */}
      <section className="relative w-full min-h-[85vh] flex items-center bg-[#FCFCFC] pt-24 pb-20 border-b border-gray-100 overflow-hidden">

        {/* 허전함을 채워주는 부드러운 랜딩페이지 배경 텍스처 */}
        <div
          className="absolute inset-0 z-0 bg-cover scale-[1.05] origin-center opacity-[0.12]"
          style={{
            backgroundImage: "url('/vintage-flowers.jpg')",
            backgroundPosition: 'center 40%'
          }}
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#FCFCFC] via-[#FCFCFC]/60 to-transparent pointer-events-none" />

        <div className="relative w-full max-w-[1280px] mx-auto px-8 md:px-12 flex flex-col items-center z-10">

          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-16 md:gap-12 mt-12">
            {/* 왼쪽: 단정하고 감성적인 타이포그래피 (font-gowun 적용) */}
            <div className="flex flex-col text-left flex-1 max-w-xl">
              <h1 className="font-serif-kr text-[48px] md:text-[60px] leading-[1.3] font-bold text-[#111111] tracking-tight mb-8 break-keep">
                {session?.title ?? '새로운 인연을 만나보세요.'}
              </h1>

              <p className="font-gowun text-[20px] md:text-[24px] text-gray-700 leading-[1.65] tracking-[-0.03em] break-keep">
                새로운 인연은, 예상하지 못한 순간에 시작되기도 하니까.<br />
                화면 너머 전해지는 눈빛과 목소리로<br />
                나와 결이 맞는 사람을 만나보세요.
              </p>
            </div>

            {/* 오른쪽: 액션 영역 (뱃지 + 버튼) */}
            <div className="flex flex-col items-center md:items-end justify-center shrink-0 w-full md:w-auto">

              {/* 감성적인 회색 메타 텍스트 (font-gowun) */}
              {getStatusLabel() && (
                <div className="w-full text-center md:text-right mb-5">
                  <span className="font-gowun text-[18px] md:text-[20px] text-gray-600 font-medium tracking-[-0.02em]">
                    {getStatusLabel()}
                  </span>
                </div>
              )}

              {showVoteTimer ? (
                <div className="flex flex-col items-center md:items-end gap-1 min-w-[260px]">
                  <p className="font-pretendard text-[22px] font-bold text-[#8B0000] tabular-nums">
                    투표 완료까지 {formatVoteCountdown(voteRemainSeconds)}
                  </p>
                </div>
              ) : (
                <button
                  onClick={() => handleAction(buttonProps.action)}
                  disabled={buttonProps.disabled}
                  className={`flex items-center justify-center h-[64px] px-12 rounded-full font-pretendard font-medium text-[17px] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed min-w-[260px] w-full md:w-auto shadow-md hover:shadow-lg hover:-translate-y-0.5 ${buttonProps.action === 'CANCEL'
                    ? 'bg-white text-[#8B0000] border border-[#8B0000]/30 hover:bg-red-50'
                    : 'bg-[#8B0000] text-white hover:bg-[#600000]'
                    }`}
                >
                  {buttonProps.text}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── 가이드라인 섹션 (정갈한 선과 여백 중심) ── */}
      <section className="w-full bg-white py-32 px-8 md:px-12">
        <div className="max-w-[1200px] mx-auto flex flex-col items-center">

          <div className="flex flex-col items-center text-center mb-24">
            <h2 className="font-serif-kr text-[32px] md:text-[40px] font-normal text-[#111111] tracking-tight leading-tight">
              설레는 만남을 위해서, <br /> 미리 확인해주세요
            </h2>
          </div>

          <div className="w-full flex flex-col max-w-[800px] border-t border-gray-200">
            {displayInstructions.map((item, index) => (
              <div key={index} className="flex flex-col md:flex-row items-center py-10 border-b border-gray-200 gap-8 md:gap-12 hover:bg-gray-50/50 transition-colors">
                <span className="font-playfair text-[28px] text-[#8B0000] md:w-16 text-center shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="font-pretendard text-[17px] md:text-[19px] text-gray-700 font-light break-keep leading-[1.7] text-center md:text-left flex-1">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 모바일 하단 네비 ── */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-3 pb-safe bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] rounded-t-2xl z-50">
        <button
          onClick={() => navigate('/lobby')}
          className="flex flex-col items-center justify-center text-[#8B0000] bg-red-50 rounded-xl px-3 py-1"
        >
          <span className="material-symbols-outlined mb-1">event</span>
          <span className="text-[11px] font-medium">소개팅 참여</span>
        </button>
        <button
          onClick={() => navigate('/chats')}
          className="flex flex-col items-center justify-center text-gray-400 hover:text-[#111111] transition-colors active:scale-90 duration-150"
        >
          <span className="material-symbols-outlined mb-1">chat</span>
          <span className="text-[11px] font-medium">1:1 채팅</span>
        </button>
        <button
          onClick={() => navigate('/profile')}
          className="flex flex-col items-center justify-center text-gray-400 hover:text-[#111111] transition-colors active:scale-90 duration-150"
        >
          <span className="material-symbols-outlined mb-1">person</span>
          <span className="text-[11px] font-medium">마이페이지</span>
        </button>
      </nav>

      {/* ── 푸터 ── */}
      <footer className="bg-white py-16 px-8 md:px-12 border-t border-gray-200 hidden md:block">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left flex flex-col items-center md:items-start">
            <img src="/main-logo.png" alt="Marry Go Round Logo" className="h-12 w-auto mb-6" />
            <p className="font-pretendard text-gray-500 text-sm font-light">© 2026 Marry Go Round. All rights reserved.</p>
          </div>
          <div className="flex gap-8 font-pretendard text-sm text-gray-600 font-light">
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">안전 가이드</a>
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">개인정보처리방침</a>
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">이용약관</a>
            <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">고객센터</a>
          </div>
        </div>
      </footer>

      {/* Cancel Confirm Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white border border-gray-100 rounded-[2rem] p-10 md:p-12 max-w-sm w-full shadow-2xl flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300">
            <h3 className="font-serif-kr text-[26px] font-bold text-[#111111] mb-5 tracking-tight">
              정말 취소하시겠어요?
            </h3>
            <p className="font-gowun text-[18px] text-gray-600 mb-10 leading-[1.7] tracking-[-0.03em] break-keep">
              소개팅 신청을 취소하시면<br />매칭 대기 명단에서 제외됩니다.
            </p>
            <div className="flex gap-4 w-full">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 border border-gray-200 text-gray-600 font-pretendard text-[16px] font-medium h-14 rounded-full hover:bg-gray-50 transition-colors"
              >
                돌아가기
              </button>
              <button
                onClick={handleConfirmCancel}
                className="flex-1 bg-[#8B0000] text-white font-pretendard text-[16px] font-medium h-14 rounded-full hover:bg-[#600000] transition-colors shadow-sm"
              >
                취소하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Success Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white border border-gray-100 rounded-[2rem] p-10 md:p-12 max-w-sm w-full shadow-2xl flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300">
            <h3 className="font-serif-kr text-[26px] font-bold text-[#111111] mb-5 tracking-tight">
              신청이 완료되었습니다.
            </h3>
            <p className="font-gowun text-[18px] text-gray-600 mb-10 leading-[1.7] tracking-[-0.03em] break-keep">
              당신과 가장 잘 어울리는 인연을<br />찾고 있어요.<br />
              매칭 결과는 추후 안내해 드릴게요.
            </p>
            <button
              onClick={() => setShowApplyModal(false)}
              className="w-full bg-[#8B0000] text-white font-pretendard text-[16px] font-medium h-14 rounded-full hover:bg-[#600000] transition-colors shadow-sm"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </>
  );
}
