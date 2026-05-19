import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, FileText, Heart, Loader2 } from 'lucide-react';
import { useParams } from 'react-router';
import { apiRequest } from '../../api/http';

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
    if (!sessionId || isSubmitting) return;

    if (selectedUserIds.length === 0) {
      const shouldAbstain = window.confirm('선택한 사람이 없습니다. 기권하시겠습니까?');
      if (!shouldAbstain) return;
    }

    try {
      setIsSubmitting(true);
      await submitVote(sessionId, selectedUserIds);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Failed to submit vote', error);
      alert('투표 제출에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-12 font-body-md text-on-background">
        <section className="w-full max-w-md rounded-[24px] border border-white/70 bg-white/85 px-8 py-10 text-center shadow-[0_24px_70px_rgba(31,41,55,0.10)] backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Heart className="h-7 w-7 fill-current" />
          </div>
          <p className="mt-6 font-headline-md text-[24px] leading-8 font-semibold text-zinc-900">
            투표 완료! 상대방의 선택을 기다리고 있어요 ⏳
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] px-5 py-8 font-body-md text-on-background sm:px-8">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="flex flex-col gap-4 rounded-[24px] border border-white/70 bg-white/80 p-5 shadow-[0_20px_60px_rgba(31,41,55,0.08)] backdrop-blur-xl sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-label-md text-sm text-primary-600">최종 투표</p>
            <h1 className="mt-1 font-headline-md text-[28px] leading-9 font-semibold text-zinc-900">
              마음이 통한 사람을 선택해 주세요
            </h1>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              최대 2명까지 선택할 수 있으며, 제출 후에는 수정할 수 없습니다.
            </p>
          </div>

          <div className="flex min-w-[168px] items-center gap-3 rounded-2xl border border-primary-100 bg-primary-50/80 px-4 py-3">
            <Clock className="h-5 w-5 text-primary-600" />
            <div>
              <p className="text-xs font-label-md text-zinc-500">남은 시간</p>
              <p className="font-display-lg text-[28px] leading-8 font-bold text-primary-700">
                {formatRemainingTime(remainingSeconds)}
              </p>
            </div>
          </div>
        </section>

        {isLoading ? (
          <section className="flex min-h-[360px] items-center justify-center rounded-[24px] border border-white/70 bg-white/75 shadow-[0_20px_60px_rgba(31,41,55,0.08)] backdrop-blur-xl">
            <div className="flex items-center gap-3 text-zinc-500">
              <Loader2 className="h-5 w-5 animate-spin text-primary-500" />
              <span className="font-label-md text-sm">투표 정보를 불러오는 중입니다</span>
            </div>
          </section>
        ) : errorMessage ? (
          <section className="rounded-[24px] border border-white/70 bg-white/80 p-8 text-center shadow-[0_20px_60px_rgba(31,41,55,0.08)] backdrop-blur-xl">
            <p className="font-label-md text-zinc-700">{errorMessage}</p>
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {participants.map((participant) => {
                const isSelected = selectedUserIds.includes(participant.userId);

                return (
                  <button
                    key={participant.userId}
                    type="button"
                    onClick={() => handleParticipantToggle(participant.userId)}
                    className={`group relative overflow-hidden rounded-[20px] border bg-white/90 p-5 text-left shadow-[0_16px_45px_rgba(31,41,55,0.07)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_55px_rgba(31,41,55,0.10)] ${
                      isSelected
                        ? 'border-primary-300 ring-2 ring-primary-200'
                        : 'border-white/80 hover:border-primary-100'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white shadow-md">
                        <Check className="h-4 w-4" />
                      </span>
                    )}

                    <img
                      src={participant.representativeImage}
                      alt={`${participant.nickname} 프로필`}
                      className="h-40 w-full rounded-2xl object-cover object-center"
                    />

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <h2 className="min-w-0 truncate font-headline-md text-xl font-semibold text-zinc-900">
                        {participant.nickname}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-label-md ${
                          isSelected ? 'bg-primary-100 text-primary-700' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {isSelected ? '선택됨' : '선택'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>

            <aside className="flex flex-col gap-4">
              <section className="rounded-[24px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(31,41,55,0.08)] backdrop-blur-xl">
                <div className="flex items-center gap-2 text-zinc-700">
                  <FileText className="h-4 w-4 text-primary-600" />
                  <h2 className="font-label-md text-sm">내 메모</h2>
                </div>
                <p className="mt-4 min-h-32 whitespace-pre-wrap rounded-2xl border border-zinc-100 bg-zinc-50 p-4 text-sm leading-6 text-zinc-700">
                  {memo.trim() || '작성된 메모가 없습니다.'}
                </p>
              </section>

              <section className="rounded-[24px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(31,41,55,0.08)] backdrop-blur-xl">
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-primary-50 px-4 py-2 font-label-md text-sm text-primary-700">
                    {selectedCountText}
                  </span>
                  <span className="text-xs text-zinc-400">최대 2명</span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 font-label-md text-sm text-white shadow-[0_10px_24px_rgba(255,107,139,0.32)] transition-all hover:bg-primary-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? '제출 중' : '제출'}
                </button>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
