import { useState, useEffect } from 'react';
import { getUserProfile, UserProfile } from '../../api/profile';

export function useUserProfileModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const openProfile = (userId: string) => {
    setSelectedUserId(userId);
    setIsOpen(true);
  };

  const closeProfile = () => {
    setIsOpen(false);
    setTimeout(() => {
      setSelectedUserId(null);
      setProfileData(null);
    }, 300);
  };

  useEffect(() => {
    if (!isOpen || !selectedUserId) return;

    let isMounted = true;
    setIsLoading(true);

    getUserProfile(selectedUserId)
      .then((data) => {
        if (isMounted) setProfileData(data);
      })
      .catch((err) => {
        console.warn("프로필 조회 실패:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedUserId]);

  return {
    isOpen,
    profileData,
    isLoading,
    openProfile,
    closeProfile
  };
}

export function UserProfileModal({ 
  isOpen, 
  profileData, 
  isLoading, 
  onClose 
}: { 
  isOpen: boolean; 
  profileData: UserProfile | null; 
  isLoading: boolean; 
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const repImage = profileData?.images?.find(img => img.isRepresentative)?.imageUrl || profileData?.images?.[0]?.imageUrl;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div 
        className="bg-white w-full max-w-sm rounded-[24px] overflow-hidden shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/20 text-white hover:bg-black/40 transition">
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mb-4"></div>
            <p className="text-zinc-500 font-medium">프로필 정보를 불러오는 중...</p>
          </div>
        ) : profileData ? (
          <>
            <div className="h-64 bg-zinc-200 relative overflow-hidden">
              {repImage ? (
                <img src={repImage} alt="프로필" className="w-full h-full object-cover object-top" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                  <span className="material-symbols-outlined text-[64px]">person</span>
                </div>
              )}
              <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black/80 to-transparent"></div>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-2xl font-black tracking-tight">{profileData.nickname}</h2>
                  {profileData.birth && <span className="text-lg opacity-90">{new Date().getFullYear() - parseInt(profileData.birth.split('-')[0], 10)}세</span>}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {profileData.employmentVerified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-200 border border-blue-400/30">
                      <span className="material-symbols-outlined text-[12px] leading-none">verified</span>직장 인증됨
                    </span>
                  )}
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/20 text-xs font-medium">
                    {profileData.mbti}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 max-h-[50vh] overflow-y-auto">
              {profileData.bio && (
                <div className="mb-6 bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                  <p className="text-sm text-zinc-700 leading-relaxed font-medium">"{profileData.bio}"</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">직종</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.jobCategory || '비공개'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">회사</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.company || '비공개'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">선호 지역</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.preferredRegions?.length ? profileData.preferredRegions.join(', ') : '비공개'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">종교</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.religion || '비공개'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">음주</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.drinking}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">흡연</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.smoking ? '흡연' : '비흡연'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">키</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.height ? `${profileData.height}cm` : '비공개'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">체중</span>
                  <span className="text-sm font-semibold text-zinc-800">{profileData.weight ? `${profileData.weight}kg` : '비공개'}</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-zinc-500">
            <span className="material-symbols-outlined text-[48px] mb-2 opacity-50">error</span>
            <p>프로필 정보를 찾을 수 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
