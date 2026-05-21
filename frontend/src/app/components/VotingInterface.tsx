import { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { VoteConfirmationModal } from './voting/VoteConfirmationModal';
import { getVotingSession, saveVotingMemo, submitVotingSelections, VoteCandidate } from '../../api/session';
import { useUserProfileModal, UserProfileModal } from './UserProfileModal';

interface VotingInterfaceProps {
  onSubmit: (selectedIds: number[]) => void;
  onCancel: () => void;
}

type Candidate = VoteCandidate;

const candidates: Candidate[] = [
  {
    id: 1,
    userId: '00000000-0000-0000-0000-000000000001',
    name: 'Ji-eun',
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    nickname: 'jieun_26',
    birthday: '1998.04.12',
    age: 26,
    mbti: 'ENFP',
    physical: '163cm',
    job: '마케터',
    company: '브랜드 마케팅팀',
    school: '연세대학교',
    major: 'B.A. Visual Communication Design',
    intro: '음악과 전시를 좋아하는 마케터입니다. 편안하게 대화하면서 서로의 취향을 알아가는 시간을 좋아해요.',
    drinking: '가끔 마셔요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['주말 카페', '전시 관람', '산책'],
    preferredSpots: ['서울 강남구 전체', '서울 마포구 전체', '서울 용산구 전체'],
  },
  {
    id: 2,
    userId: '00000000-0000-0000-0000-000000000002',
    name: 'Min-ju',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    nickname: 'minju',
    birthday: '2000.08.03',
    age: 24,
    mbti: 'INFJ',
    physical: '160cm',
    job: 'UX 디자이너',
    company: '프로덕트 디자인팀',
    school: '홍익대학교',
    major: 'B.A. Industrial Design',
    intro: '차분한 대화를 좋아하고, 주말에는 책을 읽거나 작은 전시를 보러 갑니다. 섬세한 사람에게 끌려요.',
    drinking: '가끔 마셔요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['독서', '작은 전시', '조용한 대화'],
    preferredSpots: ['서울 성동구 전체', '서울 종로구 전체', '서울 마포구 전체'],
  },
  {
    id: 3,
    userId: '00000000-0000-0000-0000-000000000003',
    name: 'Seo-yeon',
    image:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    nickname: 'seoyeon',
    birthday: '1997.11.20',
    age: 27,
    mbti: 'ENTJ',
    physical: '166cm',
    job: '기획자',
    company: '서비스 기획팀',
    school: '고려대학교',
    major: 'B.A. Business Administration',
    intro: '새로운 경험을 좋아하고, 대화 속에서 서로의 생각을 깊게 알아가는 과정을 즐깁니다.',
    drinking: '분위기에 맞춰요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['맛집 탐방', '러닝', '영화'],
    preferredSpots: ['서울 송파구 전체', '경기 성남시 전체', '서울 강남구 전체'],
  },
  {
    id: 4,
    userId: '00000000-0000-0000-0000-000000000004',
    name: 'Do-yoon',
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    nickname: 'doyoon',
    birthday: '1999.02.15',
    age: 25,
    mbti: 'ISFP',
    physical: '164cm',
    job: '브랜드 매니저',
    company: '커머스 브랜드팀',
    school: '성균관대학교',
    major: 'B.A. Media Communication',
    intro: '카페 탐방과 산책을 좋아합니다. 부담스럽지 않게 웃으면서 이야기할 수 있는 만남을 기대해요.',
    drinking: '잘 안 마셔요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['카페 탐방', '한강 산책', '사진'],
    preferredSpots: ['서울 용산구 전체', '인천 연수구 전체', '서울 마포구 전체'],
  },
];

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function VotingInterface({ onSubmit, onCancel }: VotingInterfaceProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { isOpen, profileData, isLoading, openProfile, closeProfile } = useUserProfileModal();
  const [memo, setMemo] = useState('');
  const [sessionId, setSessionId] = useState('featured-session');
  const [votingCandidates, setVotingCandidates] = useState<Candidate[]>(candidates);
  const [maxSelections, setMaxSelections] = useState(2);
  const [memoPlaceholder, setMemoPlaceholder] = useState('대화에서 기억하고 싶은 점을 적어보세요...');
  const [isLoadingVoting, setIsLoadingVoting] = useState(true);
  const [isSubmittingVote, setIsSubmittingVote] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(3 * 60 + 39);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadVotingSession = async () => {
      try {
        setIsLoadingVoting(true);
        const data = await getVotingSession();
        setSessionId(data.sessionId);
        setVotingCandidates(data.candidates);
        setMaxSelections(data.maxSelections);
        setTimeRemaining(data.remainingSeconds);
        setMemoPlaceholder(data.memoPlaceholder);
      } catch (error) {
        console.error('Failed to load voting session', error);
        alert('투표 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
      } finally {
        setIsLoadingVoting(false);
      }
    };

    loadVotingSession();
  }, []);

  useEffect(() => {
    if (!memo.trim()) return;

    const saveTimer = window.setTimeout(() => {
      saveVotingMemo(sessionId, memo).catch((error) => {
        console.error('Failed to save voting memo', error);
      });
    }, 700);

    return () => window.clearTimeout(saveTimer);
  }, [memo, sessionId]);

  const handleSelect = (id: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((selectedId) => selectedId !== id);
      if (prev.length >= maxSelections) return prev;
      return [...prev, id];
    });
  };

  const handleSubmitClick = () => {
    if (selectedIds.length > 0) setShowConfirmation(true);
  };

  const handleConfirmVote = async () => {
    try {
      setIsSubmittingVote(true);
      await submitVotingSelections(sessionId, selectedIds, memo);
      setShowConfirmation(false);
      onSubmit(selectedIds);
    } catch (error) {
      console.error('Failed to submit vote', error);
      alert('투표 제출에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsSubmittingVote(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-sky-50 via-white to-primary-50 font-body-md text-on-background">
      <main className="mx-auto grid h-full max-w-[1360px] grid-cols-[minmax(760px,1fr)_300px] gap-8 px-9 py-8">
        <section className="flex min-h-0 flex-col pb-20">
          <div className="mb-6 shrink-0">
            <h1 className="font-headline-lg text-[28px] leading-9 text-zinc-900">
              매칭을 원하는 분을 선택해주세요 (0~{maxSelections}명)
            </h1>
            {isLoadingVoting && (
              <p className="mt-2 text-sm text-zinc-500">투표 후보를 불러오는 중입니다...</p>
            )}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-5 overflow-hidden">
            {votingCandidates.map((candidate) => {
              const isSelected = selectedIds.includes(candidate.id);
              const isDisabled = selectedIds.length >= maxSelections && !isSelected;

              return (
                <article
                  key={candidate.id}
                  onClick={() => openProfile(candidate.userId)}
                  className={`flex min-h-0 cursor-pointer flex-col items-center justify-center rounded-xl border bg-white/90 px-6 py-5 shadow-[0_18px_50px_rgba(31,41,55,0.06)] transition-all ${
                    isSelected
                      ? 'border-primary-300 ring-2 ring-primary-200'
                      : isDisabled
                        ? 'border-white opacity-45'
                        : 'border-white hover:border-primary-100'
                  }`}
                >
                  <button
                    type="button"
                    className="rounded-full transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2"
                    aria-label={`${candidate.name} 프로필 보기`}
                  >
                    <img
                      src={candidate.image}
                      alt={`${candidate.name} 프로필`}
                      className="h-32 w-32 rounded-full border-4 border-white object-cover object-top shadow-md"
                    />
                  </button>

                  <h2 className="mt-5 font-headline-md text-[24px] leading-7 font-semibold text-zinc-900">
                    {candidate.name}
                  </h2>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(candidate.id);
                    }}
                    disabled={isDisabled}
                    className={`mt-5 h-10 min-w-[132px] rounded-full border px-7 font-label-md text-sm transition-all ${
                      isSelected
                        ? 'border-primary-300 bg-primary-300 text-white shadow-[0_8px_18px_rgba(244,114,182,0.28)]'
                        : 'border-primary-200 bg-white text-[#8c5260] hover:border-primary-300 hover:bg-primary-50 disabled:cursor-not-allowed disabled:hover:bg-white'
                    }`}
                  >
                    {isSelected ? '선택됨' : '선택하기'}
                  </button>
                </article>
              );
            })}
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
            <label htmlFor="vote-memo" className="flex items-center gap-2 text-sm font-label-md text-zinc-700">
              <FileText className="h-4 w-4 text-[#8c5260]" />
              메모
            </label>
            <textarea
              id="vote-memo"
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              maxLength={500}
              placeholder={memoPlaceholder}
              className="mt-5 min-h-0 w-full flex-1 resize-none rounded-xl border border-zinc-100 bg-zinc-50 p-4 text-sm leading-6 text-zinc-700 outline-none placeholder:text-zinc-400 focus:border-primary-200 focus:bg-white focus:ring-2 focus:ring-primary-100"
            />
            <div className="mt-4 flex justify-between text-xs text-zinc-400">
              <span>{memo.trim() ? '자동 저장됨' : '메모 대기 중'}</span>
              <span>{memo.length}/500</span>
            </div>
          </section>
        </aside>
      </main>

      <div className="fixed bottom-6 left-1/2 z-20 w-[560px] -translate-x-1/2 rounded-full border border-zinc-100 bg-white px-5 py-2.5 shadow-[0_16px_40px_rgba(31,41,55,0.16)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-primary-50 px-4 py-1.5 font-label-md text-sm text-[#8c5260]">
              <strong className="text-base">{selectedIds.length}</strong> / {maxSelections} 선택됨
            </span>
            <span className="text-xs text-zinc-500">최대 2명까지 선택 가능합니다.</span>
          </div>
          <button
            type="button"
            onClick={handleSubmitClick}
            disabled={selectedIds.length === 0 || isSubmittingVote}
            className="rounded-full bg-primary-300 px-6 py-2.5 font-label-md text-sm text-white shadow-[0_10px_22px_rgba(244,114,182,0.35)] transition-colors hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmittingVote ? '제출 중...' : '투표 완료'}
          </button>
        </div>
      </div>

      <VoteConfirmationModal
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        selectedCount={selectedIds.length}
        onConfirm={handleConfirmVote}
      />

      <UserProfileModal 
        isOpen={isOpen} 
        profileData={profileData} 
        isLoading={isLoading} 
        onClose={closeProfile} 
      />
    </div>
  );
}
