// 채팅 상대방 프로필 정보를 모달로 표시하는 컴포넌트
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, BadgeCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { MatchedUser } from '../../../api/chat';
import { getPartnerProfile, PartnerProfile, PartnerProfileImage } from '../../../api/partnerProfile';

interface UserProfilePanelProps {
  user: MatchedUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReport?: () => void;
}

const RELIGION_LABEL: Record<string, string> = {
  NONE: '무교',
  CHRISTIAN: '기독교',
  CATHOLIC: '천주교',
  BUDDHIST: '불교',
  ETC: '기타',
};

const DRINKING_LABEL: Record<string, string> = {
  SOMETIMES: '가끔',
  OFTEN: '자주',
};

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-xs text-gray-500 w-16 shrink-0">{label}</span>
      <span className="text-xs font-medium text-gray-900">{value}</span>
    </div>
  );
}

function ImageCarousel({ images, fallback, name }: { images: PartnerProfileImage[]; fallback: string; name: string }) {
  const [index, setIndex] = useState(0);

  const sorted = [...images].sort((a, b) => {
    if (a.isRepresentative) return -1;
    if (b.isRepresentative) return 1;
    return a.displayOrder - b.displayOrder;
  });

  const list = sorted.length > 0 ? sorted : [{ id: 'fallback', imageUrl: fallback, displayOrder: 0, isRepresentative: true }];

  const prev = () => setIndex((i) => (i - 1 + list.length) % list.length);
  const next = () => setIndex((i) => (i + 1) % list.length);

  return (
    <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-gray-100 shrink-0">
      <img
        src={list[index].imageUrl}
        alt={`${name} 사진 ${index + 1}`}
        className="w-full h-full object-cover object-center"
      />
      {list.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1 text-white transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={next}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-white transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {list.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${i === index ? 'bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function UserProfilePanel({ user, open, onOpenChange }: UserProfilePanelProps) {
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const load = async () => {
      try {
        setIsLoading(true);
        const data = await getPartnerProfile(user.id);
        setProfile(data);
      } catch (error) {
        console.error('상대방 프로필 조회 실패', error);
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [open, user.id]);

  const representativeImage = profile?.images?.find((img) => img.isRepresentative)?.imageUrl ?? user.image;
  const name = profile?.nickname ?? user.name;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl p-6 w-[92vw] max-w-2xl max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in z-[9999]">
          <Dialog.Close asChild>
            <button className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <p className="text-sm text-gray-400">프로필을 불러오는 중입니다...</p>
            </div>
          ) : (
            <div className="flex gap-4 items-stretch">
              {/* 왼쪽: 프로필 정보 */}
              <div className="flex flex-col flex-1 min-w-0">
                <div className="flex flex-col items-center mb-4">
                  <img
                    src={representativeImage}
                    alt={`${name} 프로필`}
                    className="w-16 h-16 rounded-full object-cover object-top border-2 border-white shadow-md mb-2"
                  />
                  <Dialog.Title className="text-gray-900 font-headline-md text-base flex items-center gap-1">
                    {name}
                    {profile?.employmentVerified && (
                      <BadgeCheck className="w-4 h-4 text-primary-600" />
                    )}
                  </Dialog.Title>
                  <p className="text-xs text-gray-500">
                    {profile?.age ?? user.age}세
                    {profile?.gender && (
                      <span className="ml-1">· {profile.gender === 'MALE' ? '남성' : '여성'}</span>
                    )}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {profile?.bio && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">자기소개</p>
                      <p className="text-xs text-gray-800 leading-relaxed">{profile.bio}</p>
                    </div>
                  )}
                  {profile?.mbti && <InfoRow label="MBTI" value={profile.mbti} />}
                  {profile?.height && <InfoRow label="키" value={`${profile.height}cm`} />}
                  {profile?.weight && <InfoRow label="체중" value={`${profile.weight}kg`} />}
                  {profile?.drinking && profile.drinking !== 'NONE' && (
                    <InfoRow label="음주" value={DRINKING_LABEL[profile.drinking] ?? profile.drinking} />
                  )}
                  {profile?.smoking !== null && profile?.smoking !== undefined && (
                    <InfoRow label="흡연" value={profile.smoking ? '흡연' : '비흡연'} />
                  )}
                  {profile?.religion && profile.religion !== 'NONE' && (
                    <InfoRow label="종교" value={RELIGION_LABEL[profile.religion] ?? profile.religion} />
                  )}
                  {profile?.company && <InfoRow label="직장" value={profile.company} />}
                  {profile?.jobCategory && <InfoRow label="직종" value={profile.jobCategory} />}
                  {profile?.preferredRegions && profile.preferredRegions.length > 0 && (
                    <InfoRow label="선호 지역" value={profile.preferredRegions.join(', ')} />
                  )}
                </div>
              </div>

              {/* 오른쪽: 이미지 캐러셀 */}
              <div className="w-72 shrink-0 flex items-center">
                <ImageCarousel
                  images={profile?.images ?? []}
                  fallback={user.image}
                  name={name}
                />
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
