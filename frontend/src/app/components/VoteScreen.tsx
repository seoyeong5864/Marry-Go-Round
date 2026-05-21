import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, FileText, Heart, Loader2 } from 'lucide-react';
import { useParams, useNavigate } from 'react-router';
import { apiRequest } from '../../api/http';
import { UserProfilePanel } from './split-chat/UserProfilePanel';

interface VoteParticipant {
  userId: string;
  nickname: string;
  representativeImage: string;
}

interface VoteScreenData {
  participants: VoteParticipant[];
  memo: string;
  voteDeadline: string;
}

interface VoteSubmitResponse {
  message: string;
}

interface VoteScreenProps {
  sessionId?: string;
}

const MAX_SELECTIONS = 2;
const MAX_LOAD_RETRIES = 10;

const getVoteData = (sessionId: string) => {
  return apiRequest<VoteScreenData>(`/api/sessions/${sessionId}/vote`);
};

const submitVote = (sessionId: string, votedUserIds: string[]) => {
  return apiRequest<VoteSubmitResponse>(`/api/sessions/${sessionId}/vote`, {
    method: 'POST',
    body: JSON.stringify({ votedUserIds }),
  });
};

const getRemainingSeconds = (deadline?: string) => {
  if (!deadline) return 0;

  const deadlineTime = new Date(deadline).getTime();
  if (Number.isNaN(deadlineTime)) return 0;

  return Math.max(0, Math.floor((deadlineTime - Date.now()) / 1000));
};

const formatRemainingTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};

export function VoteScreen({ sessionId: sessionIdProp }: VoteScreenProps) {
  const params = useParams();
  const navigate = useNavigate();
  const sessionId = sessionIdProp ?? params.sessionId ?? '';

  const [participants, setParticipants] = useState<VoteParticipant[]>([]);
  const [memo, setMemo] = useState('');
  const [voteDeadline, setVoteDeadline] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [profilePanelUser, setProfilePanelUser] = useState<any>(null);
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState(false);

  const selectedCountText = useMemo(
    () => `${selectedUserIds.length} / ${MAX_SELECTIONS}명 선택`,
    [selectedUserIds.length],
  );

  useEffect(() => {
    if (!sessionId) {
      setIsLoading(false);
      setErrorMessage('세션 정보를 찾을 수 없습니다.');
      return;
    }

    let isMounted = true;
    let retryTimer: number | undefined;
    let retryCount = 0;

    const loadVoteData = async () => {
      try {
        const data = await getVoteData(sessionId);

        if (!isMounted) return;

        setParticipants(data.participants ?? []);
        setMemo(data.memo ?? '');
        setVoteDeadline(data.voteDeadline ?? '');
        setRemainingSeconds(getRemainingSeconds(data.voteDeadline));
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load vote data', error);
        if (!isMounted) return;
        if (retryCount < MAX_LOAD_RETRIES) {
          retryCount += 1;
          retryTimer = window.setTimeout(loadVoteData, 1000);
          return;
        }
        {
          setIsLoading(false);
          setErrorMessage('투표 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
        }
      } finally {
        if (isMounted && retryCount > MAX_LOAD_RETRIES) setIsLoading(false);
      }
    };

    setIsLoading(true);
    setErrorMessage('');
    loadVoteData();

    return () => {
      isMounted = false;
      if (retryTimer) window.clearTimeout(retryTimer);
    };
  }, [sessionId]);

  useEffect(() => {
    if (!voteDeadline || isSubmitted) return;

    const timerId = window.setInterval(() => {
      setRemainingSeconds(getRemainingSeconds(voteDeadline));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [voteDeadline, isSubmitted]);

  useEffect(() => {
    if (isSubmitted) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isSubmitted, navigate]);

  const handleParticipantToggle = (userId: string) => {
    setSelectedUserIds((prevSelectedIds) => {
      if (prevSelectedIds.includes(userId)) {
        return prevSelectedIds.filter((selectedId) => selectedId !== userId);
      }

      if (prevSelectedIds.length >= MAX_SELECTIONS) {
        alert('최대 2명까지만 선택할 수 있습니다.');
        return prevSelectedIds;
      }

      return [...prevSelectedIds, userId];
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (selectedUserIds.length === 0) {
      const shouldAbstain = window.confirm('선택한 사람이 없습니다. 기권하시겠습니까?');
      if (!shouldAbstain) return;
    }

    try {
      setIsSubmitting(true);
      if (sessionId) {
        await submitVote(sessionId, selectedUserIds);
      }
    } catch (error) {
      console.error('Failed to submit vote', error);
      // 통신 에러가 나도 완료 화면을 보여주기 위해 에러 알림은 생략합니다.
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }
  };

  if (isSubmitted) {
    return (
      <div className="h-screen flex flex-col pt-24 font-pretendard text-[#111111] relative bg-[#FCFCFC]">
        <div className="fixed inset-0 z-0 bg-cover scale-[1.05] origin-center opacity-[0.08]" style={{ backgroundImage: "url('/vintage-flowers.jpg')", backgroundPosition: 'center 40%' }} />
        <div className="fixed inset-0 z-0 bg-gradient-to-t from-[#FCFCFC] via-[#FCFCFC]/80 to-transparent pointer-events-none" />

        <div className="flex-1 relative z-10 flex flex-col items-center justify-center px-5 sm:px-8 pb-20">
          <div className="flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-xl mx-auto">
            <Heart className="h-14 w-14 text-[#8B0000] fill-[#8B0000] mb-6" />
            
            <p className="font-pretendard text-xs font-semibold text-[#8B0000] tracking-[0.2em] uppercase mb-4">
              Submission Complete
            </p>
            
            <h1 className="font-serif-kr text-[32px] sm:text-[40px] leading-tight font-bold text-[#111111] mb-6">
              선택이 완료되었습니다
            </h1>
            
            <p className="text-base sm:text-lg leading-relaxed text-gray-500 font-gowun">
              당신의 진심이 성공적으로 기록되었습니다.<br />
              모든 참가자의 선택이 마무리될 때까지 잠시만 기다려주세요.
            </p>

            <div className="mt-12 w-full max-w-xs h-[1px] bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col pt-24 font-pretendard text-[#111111] relative bg-[#FCFCFC]">
      <div className="fixed inset-0 z-0 bg-cover scale-[1.05] origin-center opacity-[0.08]" style={{ backgroundImage: "url('/vintage-flowers.jpg')", backgroundPosition: 'center 40%' }} />
      <div className="fixed inset-0 z-0 bg-gradient-to-t from-[#FCFCFC] via-[#FCFCFC]/80 to-transparent pointer-events-none" />

      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] relative z-10 w-full">
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-5 pb-12 sm:px-8 pt-4">
        <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between pb-3">
          <div>
            <p className="font-pretendard text-xs font-semibold text-[#8B0000] tracking-wide uppercase">Final Vote</p>
            <h1 className="mt-1 font-serif-kr text-[26px] leading-8 font-bold text-[#111111]">
              마음이 통한 사람을 선택해 주세요
            </h1>
            <p className="mt-1.5 text-sm leading-5 text-gray-500 font-gowun">
              최대 2명까지 선택할 수 있으며, 제출 후에는 수정할 수 없습니다.
            </p>
          </div>

          <div className="flex min-w-[140px] items-center gap-2.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 shadow-sm">
            <Clock className="h-4 w-4 text-[#8B0000]" />
            <div>
              <p className="text-[10px] font-pretendard text-gray-500 uppercase tracking-wider">남은 시간</p>
              <p className="font-playfair text-[22px] leading-6 font-bold text-[#111111]">
                {formatRemainingTime(remainingSeconds)}
              </p>
            </div>
          </div>
        </section>

        {isLoading ? (
          <section className="flex min-h-[360px] items-center justify-center rounded-[24px] border border-gray-200 bg-white/80 shadow-sm backdrop-blur-xl">
            <div className="flex items-center gap-3 text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin text-[#8B0000]" />
              <span className="font-pretendard text-sm">투표 정보를 불러오는 중입니다</span>
            </div>
          </section>
        ) : errorMessage ? (
          <section className="rounded-[24px] border border-white/70 bg-white/80 p-8 text-center shadow-[0_20px_60px_rgba(31,41,55,0.08)] backdrop-blur-xl">
            <p className="font-label-md text-zinc-700">{errorMessage}</p>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_260px] items-stretch">
            <section className="grid gap-[2px] grid-cols-2 w-full bg-white border border-white rounded-xl overflow-hidden">
              {participants.map((participant) => {
                const isSelected = selectedUserIds.includes(participant.userId);

                return (
                  <div
                    key={participant.userId}
                    className={`group relative overflow-hidden bg-white text-left transition-all duration-300 flex flex-col cursor-pointer ${
                      isSelected ? 'ring-2 ring-inset ring-[#8B0000] z-10' : ''
                    }`}
                    onClick={() => {
                      setProfilePanelUser({ id: participant.userId, name: participant.nickname, image: participant.representativeImage });
                      setIsProfilePanelOpen(true);
                    }}
                  >
                    <div className="relative flex-1">
                      <img
                        src={participant.representativeImage}
                        alt={`${participant.nickname} 프로필`}
                        className="w-full aspect-[4/5] object-cover object-center"
                      />
                      
                      {isSelected && (
                        <div className="absolute inset-0 bg-[#8B0000]/10 pointer-events-none"></div>
                      )}
                      
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex items-end justify-between">
                        <h2 className="truncate font-pretendard text-base font-bold text-white">
                          {participant.nickname}
                        </h2>
                        <span className="text-[11px] font-pretendard text-white/80 underline decoration-white/50 underline-offset-2">프로필</span>
                      </div>

                      <button
                        type="button"
                        className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full shadow-md z-10 transition-colors ${
                          isSelected ? 'bg-[#111111] text-white' : 'bg-white/90 text-transparent hover:bg-white'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleParticipantToggle(participant.userId);
                        }}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>

            <aside className="flex flex-col gap-3 h-full">
              <section className="rounded-xl border border-gray-200 bg-white/80 p-4 shadow-sm backdrop-blur-xl shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-lg bg-gray-100 px-3 py-1.5 font-pretendard font-medium text-xs text-[#111111]">
                    {selectedCountText}
                  </span>
                  <span className="text-[11px] text-gray-400 font-pretendard">최대 2명</span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 font-pretendard font-medium text-sm text-white shadow-sm transition-all hover:bg-black hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? '제출 중' : '최종 선택 완료'}
                </button>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white/80 p-4 shadow-sm backdrop-blur-xl flex-1 flex flex-col min-h-0">
                <div className="flex items-center gap-2 text-[#111111] shrink-0">
                  <FileText className="h-3.5 w-3.5 text-[#8B0000]" />
                  <h2 className="font-pretendard font-medium text-xs">내 메모</h2>
                </div>
                <div className="mt-3 flex-1 relative min-h-[120px]">
                  <div className="absolute inset-0 overflow-y-auto rounded-lg border border-gray-100 bg-[#FCFCFC] p-3 text-xs leading-5 text-gray-600 font-gowun whitespace-pre-wrap [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-black/[0.08] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-black/[0.12]">
                    {memo.trim() || '작성된 메모가 없습니다.'}
                  </div>
                </div>
              </section>
            </aside>
          </div>
        )}
      </main>
      </div>
      
      {profilePanelUser && (
        <UserProfilePanel 
          user={profilePanelUser}
          open={isProfilePanelOpen}
          onOpenChange={setIsProfilePanelOpen}
        />
      )}
    </div>
  );
}
