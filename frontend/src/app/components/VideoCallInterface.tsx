import { useEffect, useState } from 'react';
import { AlertTriangle, Flag, FileText, Mic, OctagonAlert, PhoneOff, Video } from 'lucide-react';
import {
  getVideoCallSession,
  reportVideoCallPartner,
  saveVideoCallMemo,
  VideoCallSession,
} from '../../api/session';

interface VideoCallInterfaceProps {
  onExit: () => void;
}

const partnerImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7';

const myImage =
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80';

const partnerProfile = {
  id: 'partner-fallback',
  name: 'Ji-eun',
  age: 28,
  nickname: 'jieun_28',
  birthday: '1997.04.12',
  mbti: 'ENFP',
  physical: '163cm',
  job: '마케터',
  interests: ['음악', '전시', '카페'],
  imageUrl: partnerImage,
  intro:
    '대화를 진심으로 나누는 마케터입니다. 주말에는 예쁜 카페를 찾아다니거나 전시회를 보는 것을 좋아해요. 함께 즐거운 대화를 나눠봐요!',
};

export function VideoCallInterface({ onExit }: VideoCallInterfaceProps) {
  const [memo, setMemo] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportDetail, setReportDetail] = useState('');
  const [videoSession, setVideoSession] = useState<VideoCallSession | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'loading' | 'connected' | 'fallback' | 'error'>('loading');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(3 * 60 + 39);

  const currentPartner = videoSession?.partner ?? partnerProfile;
  const currentPartnerImage = videoSession?.partner.imageUrl ?? partnerImage;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadVideoCall = async () => {
      try {
        setConnectionStatus('loading');
        const data = await getVideoCallSession();
        setVideoSession(data);
        setTimeRemaining(data.remainingSeconds);
        setConnectionStatus(data.openViduToken ? 'connected' : 'fallback');
      } catch (error) {
        console.error('Failed to load video call session', error);
        setConnectionStatus('error');
      }
    };

    loadVideoCall();
  }, []);

  useEffect(() => {
    if (!videoSession || memo.length === 0) return;

    const saveTimer = window.setTimeout(() => {
      saveVideoCallMemo(videoSession.sessionId, videoSession.roundNumber, memo).catch((error) => {
        console.error('Failed to save video memo', error);
      });
    }, 700);

    return () => window.clearTimeout(saveTimer);
  }, [memo, videoSession]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleReport = () => {
    setShowReportModal(true);
  };

  const handleSubmitReport = async () => {
    if (!reportDetail.trim()) return;

    try {
      setIsSubmittingReport(true);
      await reportVideoCallPartner(
        videoSession?.sessionId ?? 'featured-session',
        videoSession?.roundNumber ?? 1,
        videoSession?.partnerId ?? currentPartner.id ?? 'partner-fallback',
        reportDetail,
      );
      setShowReportModal(false);
      setReportDetail('');
      window.alert('신고가 접수되었습니다.');
    } catch (error) {
      console.error('Failed to submit report', error);
      window.alert('신고 제출에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <main className="h-screen overflow-hidden bg-gradient-to-br from-zinc-50 via-primary-50/40 to-white px-8 py-7 font-body-md">
      <div className="mx-auto grid h-full w-full max-w-[1320px] grid-cols-[230px_minmax(0,calc((100vh-80px)*8/9))_280px] items-stretch justify-center gap-6">
        <aside className="h-full min-h-0 overflow-hidden rounded-xl border border-surface-container-low bg-surface-container-lowest p-5 shadow-sm">
          <div className="flex h-full min-h-0 flex-col gap-4">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="relative">
                <img
                  src={currentPartnerImage}
                  alt="상대 프로필"
                  className="h-28 w-28 rounded-full border-4 border-white object-cover object-top shadow-sm"
                />
                <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-400" />
              </div>
              <div>
                <h2 className="font-headline-md text-[22px] leading-7 text-on-background">
                  {currentPartner.name}, {currentPartner.age}
                </h2>
                <p className="mt-1 font-body-md text-sm text-zinc-500">{currentPartner.job}</p>
              </div>
            </div>

            <hr className="border-zinc-200" />

            <section className="flex flex-col gap-2">
              <h3 className="font-label-md text-sm text-zinc-500">기본 정보</h3>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5">
                  <span className="font-body-md text-xs text-zinc-500">닉네임</span>
                  <span className="font-body-md text-xs font-medium text-on-background">{currentPartner.nickname}</span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5">
                  <span className="font-body-md text-xs text-zinc-500">생년월일</span>
                  <span className="font-body-md text-xs font-medium text-on-background">{currentPartner.birthday}</span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5">
                  <span className="font-body-md text-xs text-zinc-500">MBTI</span>
                  <span className="rounded-md bg-primary-50 px-2 py-0.5 font-body-md text-xs font-medium text-primary-600">
                    {currentPartner.mbti}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="font-body-md text-xs text-zinc-500">신체 정보</span>
                  <span className="font-body-md text-xs font-medium text-on-background">{currentPartner.physical}</span>
                </div>
              </div>
            </section>

            <hr className="border-zinc-200" />

            <section className="flex flex-col gap-2">
              <h3 className="font-label-md text-sm text-zinc-500">관심사</h3>
              <div className="flex flex-wrap gap-2">
                {currentPartner.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-primary-100 bg-primary-50 px-2.5 py-1 text-xs font-label-md text-primary-700"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </section>

            <hr className="border-zinc-200" />

            <section className="min-h-0 flex-1">
              <h3 className="font-label-md text-sm text-zinc-500">자기소개</h3>
              <p className="mt-2 max-h-full overflow-hidden rounded-lg bg-zinc-50 p-3 font-body-md text-xs leading-5 text-on-background">
                {currentPartner.intro}
              </p>
            </section>
          </div>
        </aside>

        <section className="grid min-h-0 content-center gap-6">
          <div className="relative h-[calc((100vh-80px)/2)] max-h-[calc((100vh-80px)/2)] aspect-video overflow-hidden rounded-[24px] border-4 border-white bg-zinc-200 shadow-[0_18px_50px_rgba(31,41,55,0.08)]">
            <img src={currentPartnerImage} alt="상대방 비디오" className="h-full w-full object-cover object-top" />
            <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-xs font-label-md text-white">
              <span className={`h-2 w-2 rounded-full ${connectionStatus === 'connected' ? 'bg-emerald-400' : 'bg-red-500'}`} />
              {connectionStatus === 'loading' ? '연결 준비 중' : '상대방 비디오'}
            </div>
            {videoSession?.openViduSessionId && (
              <div className="absolute bottom-5 left-5 rounded-full bg-black/25 px-3 py-1.5 text-xs font-label-md text-white">
                Round {videoSession.roundNumber}
              </div>
            )}
            <button
              type="button"
              onClick={handleReport}
              className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-label-md text-zinc-700 shadow-sm transition-colors hover:bg-white"
            >
              <Flag className="h-3.5 w-3.5" />
              신고하기
            </button>
          </div>

          <div className="relative h-[calc((100vh-80px)/2)] max-h-[calc((100vh-80px)/2)] aspect-video overflow-hidden rounded-[24px] border-4 border-white bg-zinc-200 shadow-[0_18px_50px_rgba(31,41,55,0.08)]">
            <img src={myImage} alt="내 비디오" className="h-full w-full object-cover object-center" />
            <div className="absolute left-5 top-5 rounded-full bg-black/25 px-3 py-1.5 text-xs font-label-md text-white">
              내 비디오
            </div>
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3">
              <button type="button" aria-label="마이크" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-700 shadow-sm">
                <Mic className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onExit}
                aria-label="통화 종료"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition-colors hover:bg-red-600"
              >
                <PhoneOff className="h-5 w-5" />
              </button>
              <button type="button" aria-label="비디오" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-700 shadow-sm">
                <Video className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>

        <aside className="grid h-full min-h-0 grid-rows-[auto_1fr] gap-6">
          <section className="rounded-[20px] bg-white px-6 py-5 text-center shadow-[0_18px_50px_rgba(31,41,55,0.08)]">
            <p className="text-xs font-label-md text-zinc-400">남은 시간</p>
            <p className="mt-1 font-display-lg text-[36px] leading-[42px] font-bold text-[#8c5260]">
              {formatTime(timeRemaining)}
            </p>
          </section>

          <section className="flex min-h-0 flex-col rounded-[24px] bg-white p-7 shadow-[0_18px_50px_rgba(31,41,55,0.08)]">
            <label htmlFor="video-memo" className="flex items-center gap-2 text-sm font-label-md text-zinc-700">
              <FileText className="h-4 w-4 text-[#8c5260]" />
              메모
            </label>
            <textarea
              id="video-memo"
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              maxLength={500}
              placeholder={videoSession?.memoPlaceholder ?? '지은님과의 대화에서 기억하고 싶은 점을 적어보세요...'}
              className="mt-5 min-h-0 w-full flex-1 resize-none rounded-xl border border-zinc-100 bg-zinc-50 p-4 text-sm leading-6 text-zinc-700 outline-none placeholder:text-zinc-400 focus:border-primary-200 focus:bg-white focus:ring-2 focus:ring-primary-100"
            />
            <div className="mt-4 flex justify-between text-xs text-zinc-400">
              <span>{videoSession ? '자동 저장됨' : '로컬 저장 대기'}</span>
              <span>{memo.length}/500</span>
            </div>
          </section>
        </aside>
      </div>

      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35 px-6">
          <div className="w-full max-w-[490px] rounded-[32px] bg-white/95 p-10 shadow-[0_30px_90px_rgba(89,38,62,0.28)] backdrop-blur-md">
            <div className="mb-7 flex items-center gap-3">
              <OctagonAlert className="h-6 w-6 text-red-500" />
              <h2 className="font-headline-md text-[28px] leading-9 text-zinc-900">신고하기</h2>
            </div>

            <div className="mb-6 flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50/40 px-4 py-4 text-sm font-label-md text-red-600">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              신고 제출 시 소개팅방에서 즉시 퇴장 처리됩니다.
            </div>

            <p className="mb-8 break-keep text-sm leading-6 text-zinc-500">
              <span className="block whitespace-nowrap">허위 신고 또는 신고 시스템 남용 시</span>
              <span className="block whitespace-nowrap">서비스 이용에 제한을 받을 수 있습니다.</span>
            </p>

            <label htmlFor="report-detail" className="mb-3 block text-sm font-label-md text-zinc-400">
              상세 내용 (필수)
            </label>
            <textarea
              id="report-detail"
              value={reportDetail}
              onChange={(event) => setReportDetail(event.target.value)}
              placeholder="신고 내용을 상세히 작성해 주세요."
              className="h-36 w-full resize-none rounded-2xl border border-transparent bg-white p-5 text-sm leading-6 text-zinc-700 shadow-[inset_0_0_0_1px_rgba(244,244,245,0.9)] outline-none placeholder:text-zinc-400 focus:border-primary-200 focus:ring-2 focus:ring-primary-100"
            />

            <div className="mt-8 grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="rounded-2xl border border-zinc-100 bg-white px-6 py-4 font-label-md text-sm text-zinc-600 transition-colors hover:bg-zinc-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleSubmitReport}
                disabled={!reportDetail.trim() || isSubmittingReport}
                className="rounded-2xl bg-primary-300 px-6 py-4 font-label-md text-sm text-white shadow-[0_10px_24px_rgba(244,114,182,0.35)] transition-colors hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmittingReport ? '제출 중...' : '신고 제출'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
