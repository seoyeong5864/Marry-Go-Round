import { useState, useEffect, useMemo } from 'react';
import { Header } from './Header';
import { getMyProfile, updateMyProfile, ProfileImage, UpdateProfilePayload, UserProfile } from '../../api/profile';
import {
  deleteProfileImage,
  fetchProfileWithImages,
  PROFILE_GALLERY_SLOT_COUNT,
  PROFILE_IMAGE_MAX_COUNT,
  setRepresentativeProfileImage,
  sortProfileImagesForDisplay,
  uploadProfileImages,
} from '../../api/userImages';
import {
  DRINKING_UI_OPTIONS,
  drinkingFromApi,
  drinkingToApi,
  PREFERRED_REGION_MAX_COUNT,
  preferredRegionFromApi,
  preferredRegionsFromApi,
  religionFromApi,
  religionToApi,
  formatPhysicalDisplay,
} from '../../api/profileMappers';
import { checkDuplicate } from '../../api/auth';
import { ApiError } from '../../api/http';
import {
  buildProfilePatchDiff,
  ProfileFormSnapshot,
  snapshotFromProfile,
} from '../../api/profileFormDiff';

const EMPTY_FIELD_LABEL = '내용을 입력하세요';
const VERIFY_LABEL = '인증해주세요';

const profileFieldValueClass = 'font-body-md text-on-background font-medium text-sm';
const profilePlaceholderClass = 'font-body-md text-zinc-400 text-sm';

function ProfileDisplayValue({ value }: { value: string }) {
  const trimmed = value.trim();
  if (!trimmed) {
    return <span className={profilePlaceholderClass}>{EMPTY_FIELD_LABEL}</span>;
  }
  return <span className={profileFieldValueClass}>{trimmed}</span>;
}

const profileFieldInputClass =
  'font-body-md text-on-background bg-zinc-50 px-2 py-0.5 rounded-md text-sm border border-zinc-300 focus:outline-none focus:border-primary-600';

const profileCompactInputClass = `${profileFieldInputClass} w-16 text-center`;

const profileSectionTitleClass =
  'font-headline-md text-headline-md text-on-background text-3xl leading-tight';

const profileSectionHeaderClass = 'flex min-h-10 shrink-0 items-center justify-between gap-3';

/** 인스타그램 탐색 그리드 — 간격만 두고 배경은 페이지가 비침 */
const profileGalleryGridClass = 'grid w-full grid-cols-3 gap-0.5';

const profileGalleryCellClass =
  'relative aspect-square w-full min-w-0 overflow-hidden bg-zinc-100';

const profileGalleryAddCellClass =
  'relative flex aspect-square w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 border-2 border-dashed border-zinc-300 bg-transparent text-zinc-400 transition-colors hover:border-primary-500 hover:text-primary-600';

interface ProfilePageProps {
  onHomeClick: () => void;
  onChatClick: () => void;
  onProfileClick: () => void;
  onCareerVerifyClick?: () => void;
  careerVerified?: boolean;
  onSignupClick: () => void;
  onPasswordResetClick?: () => void;
  isLoggedIn: boolean;
  onLoginToggle: () => void;
  notificationCount?: number;
  onNotificationNavigate?: (target: import('../../api/notification').NotificationNavigateTarget) => void;
}

interface DropdownSelectProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  ariaLabel: string;
}

function DropdownSelect({ value, options, onChange, ariaLabel }: DropdownSelectProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full rounded-lg border border-zinc-300 bg-white px-2 py-2 text-xs text-on-surface focus:outline-none focus:border-primary-600 flex items-center justify-between gap-2"
        aria-label={ariaLabel}
        aria-expanded={open}
      >
        <span className="truncate">{value}</span>
        <span className="material-symbols-outlined text-[16px] text-zinc-400">expand_more</span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-lg border border-zinc-200 bg-white shadow-lg">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
              className={`w-full px-3 py-2 text-left text-xs transition-colors hover:bg-primary-50 ${value === option ? 'text-primary-700 bg-primary-50 font-semibold' : 'text-zinc-700'
                }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfilePage({
  onHomeClick,
  onChatClick,
  onProfileClick,
  onCareerVerifyClick,
  careerVerified = false,
  onSignupClick,
  onPasswordResetClick,
  isLoggedIn,
  onLoginToggle,
  notificationCount = 0,
  onNotificationNavigate
}: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'photos'>('profile');
  const [profilePic, setProfilePic] = useState('');

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editBaseline, setEditBaseline] = useState<ProfileFormSnapshot | null>(null);
  const [aboutText, setAboutText] = useState('');
  const [nicknameValue, setNicknameValue] = useState('');
  const [nicknameCheckStatus, setNicknameCheckStatus] = useState<
    'none' | 'checking' | 'available' | 'duplicate'
  >('none');
  const [mbtiValue, setMbtiValue] = useState('');
  const [heightValue, setHeightValue] = useState('');
  const [weightValue, setWeightValue] = useState('');
  const [companyValue, setCompanyValue] = useState('');
  const [jobTitleValue, setJobTitleValue] = useState('');
  const [schoolValue, setSchoolValue] = useState('');
  const [drinkingValue, setDrinkingValue] = useState('');
  const [smokingValue, setSmokingValue] = useState('');
  const [religionValue, setReligionValue] = useState('');
  const [preferredSpots, setPreferredSpots] = useState<string[]>([]);
  const [spotCity, setSpotCity] = useState('서울');
  const [spotDistrict, setSpotDistrict] = useState('강남구');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isPhotoBusy, setIsPhotoBusy] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  type GalleryPhoto = {
    id: string;
    src: string;
    title: string;
    isRepresentative: boolean;
  };

  const applyImagesToState = (images: ProfileImage[]) => {
    const sorted = sortProfileImagesForDisplay(images);
    if (sorted.length > 0) {
      const repImage = sorted.find((img) => img.isRepresentative) ?? sorted[0];
      setProfilePic(repImage.imageUrl);
      setPhotos(
        sorted.map((img, i) => ({
          id: img.id,
          src: img.imageUrl,
          title: img.isRepresentative ? '대표 사진' : `Photo ${i + 1}`,
          isRepresentative: img.isRepresentative,
        })),
      );
    } else {
      setProfilePic('');
      setPhotos([]);
    }
  };

  const syncImagesFromServer = async () => {
    const data = await fetchProfileWithImages();
    setProfile((prev) => (prev ? { ...prev, images: data.images } : data));
    applyImagesToState(data.images);
    return data;
  };

  const applyProfileToForm = (data: UserProfile) => {
    setProfile(data);
    applyImagesToState(data.images);
    setAboutText(data.bio ?? '');
    setNicknameValue(data.nickname ?? '');
    setNicknameCheckStatus('none');
    setMbtiValue(data.mbti ?? '');
    setHeightValue(data.height > 0 ? String(data.height) : '');
    setWeightValue(data.weight != null && data.weight > 0 ? String(data.weight) : '');
    setJobTitleValue(data.jobCategory ?? '');
    setCompanyValue(data.company ?? '');
    setSchoolValue(data.university ?? '');
    setDrinkingValue(drinkingFromApi(data.drinking));
    setSmokingValue(
      data.smoking === true ? '흡연' : data.smoking === false ? '비흡연' : '',
    );
    setReligionValue(religionFromApi(data.religion));
    setPreferredSpots(preferredRegionsFromApi(data.preferredRegions));
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const data = await getMyProfile();
        applyProfileToForm(data);
      } catch (error: unknown) {
        console.error('Failed to load profile', error);
        if (error instanceof ApiError && error.status === 401) {
          alert('로그인이 만료되었습니다. 다시 로그인해주세요.');
          localStorage.removeItem('accessToken');
          onHomeClick();
          return;
        }
        const message =
          error instanceof ApiError
            ? error.message
            : '프로필을 불러오지 못했습니다. 백엔드 연결과 로그인 상태를 확인해주세요.';
        setLoadError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [onHomeClick]);

  const drinkingOptions = DRINKING_UI_OPTIONS;
  const smokingOptions = ["비흡연", "가끔", "흡연"];
  const religionOptions = ["무교", "기독교", "천주교", "불교", "기타"];
  const spotAddressOptions: Record<string, Record<string, string[]>> = {
    "서울": {
      "강남구": ["전체"], "강동구": ["전체"], "강북구": ["전체"], "강서구": ["전체"], "관악구": ["전체"], "광진구": ["전체"], "구로구": ["전체"], "금천구": ["전체"], "노원구": ["전체"], "도봉구": ["전체"], "동대문구": ["전체"], "동작구": ["전체"], "마포구": ["전체"], "서대문구": ["전체"], "서초구": ["전체"], "성동구": ["전체"], "성북구": ["전체"], "송파구": ["전체"], "양천구": ["전체"], "영등포구": ["전체"], "용산구": ["전체"], "은평구": ["전체"], "종로구": ["전체"], "중구": ["전체"], "중랑구": ["전체"],
    },
    "부산": {
      "강서구": ["전체"], "금정구": ["전체"], "기장군": ["전체"], "남구": ["전체"], "동구": ["전체"], "동래구": ["전체"], "부산진구": ["전체"], "북구": ["전체"], "사상구": ["전체"], "사하구": ["전체"], "서구": ["전체"], "수영구": ["전체"], "연제구": ["전체"], "영도구": ["전체"], "중구": ["전체"], "해운대구": ["전체"],
    },
    "대구": {
      "군위군": ["전체"], "남구": ["전체"], "달서구": ["전체"], "달성군": ["전체"], "동구": ["전체"], "북구": ["전체"], "서구": ["전체"], "수성구": ["전체"], "중구": ["전체"],
    },
    "인천": {
      "강화군": ["전체"], "계양구": ["전체"], "남동구": ["전체"], "동구": ["전체"], "미추홀구": ["전체"], "부평구": ["전체"], "서구": ["전체"], "연수구": ["전체"], "옹진군": ["전체"], "중구": ["전체"],
    },
    "광주": {
      "광산구": ["전체"], "남구": ["전체"], "동구": ["전체"], "북구": ["전체"], "서구": ["전체"],
    },
    "대전": {
      "대덕구": ["전체"], "동구": ["전체"], "서구": ["전체"], "유성구": ["전체"], "중구": ["전체"],
    },
    "울산": {
      "남구": ["전체"], "동구": ["전체"], "북구": ["전체"], "울주군": ["전체"], "중구": ["전체"],
    },
    "세종": {
      "세종시": ["전체"],
    },
    "경기": {
      "가평군": ["전체"], "고양시": ["전체"], "과천시": ["전체"], "광명시": ["전체"], "광주시": ["전체"], "구리시": ["전체"], "군포시": ["전체"], "김포시": ["전체"], "남양주시": ["전체"], "동두천시": ["전체"], "부천시": ["전체"], "성남시": ["전체"], "수원시": ["전체"], "시흥시": ["전체"], "안산시": ["전체"], "안성시": ["전체"], "안양시": ["전체"], "양주시": ["전체"], "양평군": ["전체"], "여주시": ["전체"], "연천군": ["전체"], "오산시": ["전체"], "용인시": ["전체"], "의왕시": ["전체"], "의정부시": ["전체"], "이천시": ["전체"], "파주시": ["전체"], "평택시": ["전체"], "포천시": ["전체"], "하남시": ["전체"], "화성시": ["전체"],
    },
    "강원": {
      "강릉시": ["전체"], "고성군": ["전체"], "동해시": ["전체"], "삼척시": ["전체"], "속초시": ["전체"], "양구군": ["전체"], "양양군": ["전체"], "영월군": ["전체"], "원주시": ["전체"], "인제군": ["전체"], "정선군": ["전체"], "철원군": ["전체"], "춘천시": ["전체"], "태백시": ["전체"], "평창군": ["전체"], "홍천군": ["전체"], "화천군": ["전체"], "횡성군": ["전체"],
    },
    "충북": {
      "괴산군": ["전체"], "단양군": ["전체"], "보은군": ["전체"], "영동군": ["전체"], "옥천군": ["전체"], "음성군": ["전체"], "제천시": ["전체"], "증평군": ["전체"], "진천군": ["전체"], "청주시": ["전체"], "충주시": ["전체"],
    },
    "충남": {
      "계룡시": ["전체"], "공주시": ["전체"], "금산군": ["전체"], "논산시": ["전체"], "당진시": ["전체"], "보령시": ["전체"], "부여군": ["전체"], "서산시": ["전체"], "서천군": ["전체"], "아산시": ["전체"], "예산군": ["전체"], "천안시": ["전체"], "청양군": ["전체"], "태안군": ["전체"], "홍성군": ["전체"],
    },
    "전북": {
      "고창군": ["전체"], "군산시": ["전체"], "김제시": ["전체"], "남원시": ["전체"], "무주군": ["전체"], "부안군": ["전체"], "순창군": ["전체"], "완주군": ["전체"], "익산시": ["전체"], "임실군": ["전체"], "장수군": ["전체"], "전주시": ["전체"], "정읍시": ["전체"], "진안군": ["전체"],
    },
    "전남": {
      "강진군": ["전체"], "고흥군": ["전체"], "곡성군": ["전체"], "광양시": ["전체"], "구례군": ["전체"], "나주시": ["전체"], "담양군": ["전체"], "목포시": ["전체"], "무안군": ["전체"], "보성군": ["전체"], "순천시": ["전체"], "신안군": ["전체"], "여수시": ["전체"], "영광군": ["전체"], "영암군": ["전체"], "완도군": ["전체"], "장성군": ["전체"], "장흥군": ["전체"], "진도군": ["전체"], "함평군": ["전체"], "해남군": ["전체"], "화순군": ["전체"],
    },
    "경북": {
      "경산시": ["전체"], "경주시": ["전체"], "고령군": ["전체"], "구미시": ["전체"], "김천시": ["전체"], "문경시": ["전체"], "봉화군": ["전체"], "상주시": ["전체"], "성주군": ["전체"], "안동시": ["전체"], "영덕군": ["전체"], "영양군": ["전체"], "영주시": ["전체"], "영천시": ["전체"], "예천군": ["전체"], "울릉군": ["전체"], "울진군": ["전체"], "의성군": ["전체"], "청도군": ["전체"], "청송군": ["전체"], "칠곡군": ["전체"], "포항시": ["전체"],
    },
    "경남": {
      "거제시": ["전체"], "거창군": ["전체"], "고성군": ["전체"], "김해시": ["전체"], "남해군": ["전체"], "밀양시": ["전체"], "사천시": ["전체"], "산청군": ["전체"], "양산시": ["전체"], "의령군": ["전체"], "진주시": ["전체"], "창녕군": ["전체"], "창원시": ["전체"], "통영시": ["전체"], "하동군": ["전체"], "함안군": ["전체"], "함양군": ["전체"], "합천군": ["전체"],
    },
    "제주": {
      "서귀포시": ["전체"], "제주시": ["전체"],
    },
  };

  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);

  const handlePhotoApiError = (error: unknown, fallback: string) => {
    console.error(fallback, error);
    const message = error instanceof ApiError ? error.message : fallback;
    alert(message);
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (photos.length >= PROFILE_IMAGE_MAX_COUNT) {
      alert(`사진은 최대 ${PROFILE_IMAGE_MAX_COUNT}장까지 등록할 수 있습니다.`);
      return;
    }

    try {
      setIsPhotoBusy(true);
      await uploadProfileImages([file]);
      await syncImagesFromServer();
    } catch (error) {
      handlePhotoApiError(error, '사진 업로드에 실패했습니다.');
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!window.confirm('이 사진을 삭제할까요?')) return;

    try {
      setIsPhotoBusy(true);
      await deleteProfileImage(id);
      await syncImagesFromServer();
    } catch (error) {
      handlePhotoApiError(error, '사진 삭제에 실패했습니다.');
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handleSetRepresentativePhoto = async (imageId: string) => {
    try {
      setIsPhotoBusy(true);
      await setRepresentativeProfileImage(imageId);
      await syncImagesFromServer();
    } catch (error) {
      handlePhotoApiError(error, '대표 사진 설정에 실패했습니다.');
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const addPreferredSpot = () => {
    const spot = preferredRegionFromApi(`${spotCity} ${spotDistrict}`);
    if (!spot) return;
    setPreferredSpots((prev) => {
      if (prev.length >= PREFERRED_REGION_MAX_COUNT) return prev;
      if (prev.some((item) => preferredRegionFromApi(item) === spot)) return prev;
      return [...prev, spot];
    });
  };

  const removePreferredSpotAt = (index: number) => {
    setPreferredSpots((prev) => prev.filter((_, i) => i !== index));
  };

  const parseHeight = () => {
    const n = Number(heightValue);
    return heightValue.trim() && Number.isFinite(n) && n > 0 ? n : null;
  };

  const parseWeight = () => {
    const n = Number(weightValue);
    return weightValue.trim() && Number.isFinite(n) && n > 0 ? n : null;
  };

  const captureFormSnapshot = (): ProfileFormSnapshot => {
    return {
      nickname: nicknameValue.trim(),
      bio: aboutText,
      mbti: mbtiValue.trim(),
      height: parseHeight(),
      weight: parseWeight(),
      company: companyValue.trim() || null,
      jobCategory: jobTitleValue.trim(),
      university: schoolValue.trim(),
      drinking: drinkingValue ? drinkingToApi(drinkingValue) : null,
      smoking:
        smokingValue === '흡연' ? true : smokingValue === '비흡연' ? false : null,
      religion: religionValue ? religionToApi(religionValue) : null,
      preferredRegions: [...preferredSpots],
    };
  };

  const galleryPhotos = useMemo(
    () => photos.filter((photo) => !photo.isRepresentative),
    [photos],
  );

  useEffect(() => {
    if (!isEditingProfile) {
      setNicknameCheckStatus('none');
      return;
    }

    const trimmed = nicknameValue.trim();
    if (!trimmed) {
      setNicknameCheckStatus('none');
      return;
    }

    if (editBaseline && trimmed === editBaseline.nickname.trim()) {
      setNicknameCheckStatus('available');
      return;
    }

    setNicknameCheckStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const isDuplicate = await checkDuplicate({
          nickname: trimmed,
          excludeUserId: profile?.id,
        });
        setNicknameCheckStatus(isDuplicate ? 'duplicate' : 'available');
      } catch {
        setNicknameCheckStatus('none');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [nicknameValue, isEditingProfile, editBaseline, profile?.id]);

  const handleStartProfileEdit = () => {
    if (!profile) return;
    setEditBaseline(snapshotFromProfile(profile, preferredSpots));
    setIsEditingProfile(true);
  };

  const handleCancelProfileEdit = () => {
    if (profile) {
      applyProfileToForm(profile);
    }
    setIsEditingProfile(false);
    setEditBaseline(null);
  };

  const handleSaveProfileEdit = async () => {
    if (!editBaseline) return;

    const currentSnapshot = captureFormSnapshot();
    const trimmedNickname = currentSnapshot.nickname.trim();
    if (!trimmedNickname) {
      alert('닉네임을 입력해주세요.');
      return;
    }
    if (
      editBaseline.nickname.trim() !== trimmedNickname &&
      nicknameCheckStatus !== 'available'
    ) {
      alert('사용 가능한 닉네임을 입력해주세요.');
      return;
    }

    const diff = buildProfilePatchDiff(editBaseline, currentSnapshot);
    if (Object.keys(diff).length === 0) {
      setIsEditingProfile(false);
      setEditBaseline(null);
      return;
    }

    try {
      setIsSavingProfile(true);
      const updatedProfile = await updateMyProfile(diff);
      applyProfileToForm(updatedProfile);
      setIsEditingProfile(false);
      setEditBaseline(null);
    } catch (error) {
      console.error('Failed to update profile', error);
      const message =
        error instanceof ApiError ? error.message : '프로필 저장에 실패했습니다. 잠시 후 다시 시도해주세요.';
      alert(message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const isCareerVerified = careerVerified || profile?.employmentVerified;

  return (
    <div className="min-h-screen flex flex-col text-on-background font-body-md bg-background antialiased">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginToggle={onLoginToggle}
        onChatClick={onChatClick}
        onHomeClick={onHomeClick}
        onProfileClick={onProfileClick}
        onSignupClick={onSignupClick}
        onPasswordResetClick={onPasswordResetClick}
        activeTab="profile"
        onNotificationNavigate={onNotificationNavigate}
      />

      {/* Main Content Canvas */}
      <main className="mx-auto flex w-full max-w-[90rem] flex-grow flex-col gap-8 px-4 py-10 pt-24 lg:flex-row lg:items-start lg:gap-10 lg:px-6">
        {isLoading ? (
          <div className="w-full flex justify-center items-center h-64">
            <div className="flex flex-col items-center gap-4">
              <svg className="animate-spin h-10 w-10 text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-zinc-500 font-body-md text-sm">프로필을 불러오는 중입니다...</p>
            </div>
          </div>
        ) : loadError ? (
          <div className="w-full flex flex-col items-center justify-center gap-4 h-64 text-center px-4">
            <p className="text-red-600 font-body-md text-sm">{loadError}</p>
            <p className="text-zinc-500 text-xs">
              로그인 후 VITE_API_BASE_URL이 백엔드(예: http://localhost:8080)를 가리키는지 확인해주세요.
            </p>
          </div>
        ) : (
          <>
            {/* Left Column: Personal Info */}
            <section className="flex w-full shrink-0 flex-col gap-4 lg:w-[32%]">
              <div className={profileSectionHeaderClass}>
                <h2 className={profileSectionTitleClass}>내 프로필</h2>
                <div className="flex shrink-0 items-center gap-2">
                  {!isEditingProfile ? (
                    <button
                      type="button"
                      onClick={handleStartProfileEdit}
                      disabled={!profile || isSavingProfile}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-label-md text-zinc-700 hover:border-primary-300 hover:text-primary-700 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                      편집
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleCancelProfileEdit}
                        disabled={isSavingProfile}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-label-md text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveProfileEdit}
                        disabled={isSavingProfile}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-2 text-xs font-label-md text-white hover:bg-primary-700 disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[16px]">check</span>
                        {isSavingProfile ? '저장 중…' : '저장'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div
                className={`bg-surface-container-lowest rounded-xl shadow-sm p-5 flex flex-col gap-4 border ${
                  isEditingProfile ? 'border-primary-300 ring-2 ring-primary-100' : 'border-surface-container-low'
                }`}
              >
                {/* Avatar & Header */}
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="relative">
                    {profilePic ? (
                      <img
                        src={profilePic}
                        alt="Profile"
                        className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-sm"
                      />
                    ) : (
                      <div
                        className="w-32 h-32 rounded-full border-4 border-white shadow-sm bg-zinc-100 flex items-center justify-center text-zinc-400"
                        aria-hidden
                      >
                        <span className="material-symbols-outlined text-4xl">person</span>
                      </div>
                    )}
                  </div>
                  <div className="w-full text-center">
                    {isEditingProfile ? (
                      <div className="flex flex-col items-center gap-1">
                        <input
                          type="text"
                          value={nicknameValue}
                          onChange={(e) => setNicknameValue(e.target.value)}
                          maxLength={50}
                          placeholder="닉네임"
                          className={`font-headline-md text-on-background w-full max-w-[220px] rounded-lg border bg-zinc-50 px-3 py-1.5 text-center text-2xl focus:outline-none focus:ring-1 focus:ring-primary-600 ${
                            nicknameCheckStatus === 'duplicate'
                              ? 'border-red-500 focus:border-red-500'
                              : 'border-primary-300 focus:border-primary-600'
                          }`}
                          aria-label="닉네임"
                        />
                        {nicknameCheckStatus === 'checking' && (
                          <p className="text-xs text-zinc-400">확인 중…</p>
                        )}
                        {nicknameCheckStatus === 'available' && (
                          <p className="flex items-center justify-center gap-1 text-xs text-green-600">
                            <span className="material-symbols-outlined text-[14px]">check_circle</span>
                            사용 가능한 닉네임입니다
                          </p>
                        )}
                        {nicknameCheckStatus === 'duplicate' && (
                          <p className="flex items-center justify-center gap-1 text-xs text-red-500">
                            <span className="material-symbols-outlined text-[14px]">error</span>
                            이미 사용 중인 닉네임입니다
                          </p>
                        )}
                      </div>
                    ) : (
                      <h2 className="font-headline-md text-on-background text-2xl">
                        {nicknameValue.trim() || profile?.name || '사용자'}
                      </h2>
                    )}
                  </div>
                </div>

                <hr className="border-zinc-200" />

                {/* About Me Section */}
                <div className="flex flex-col gap-2">
                  <h3 className="font-label-md text-zinc-500">자기소개</h3>

                  {isEditingProfile ? (
                    <textarea
                      value={aboutText}
                      onChange={(e) => setAboutText(e.target.value)}
                      className="font-body-md text-on-background bg-zinc-50 p-3 rounded-lg text-sm border border-primary-300 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-full resize-none min-h-[88px] transition-all"
                    />
                  ) : (
                    <p
                      className={`font-body-md bg-zinc-50 p-3 rounded-lg text-sm ${
                        aboutText.trim() ? 'text-on-background' : 'text-zinc-400'
                      }`}
                    >
                      {aboutText.trim() ? aboutText : EMPTY_FIELD_LABEL}
                    </p>
                  )}
                </div>

                <hr className="border-zinc-200" />

                {/* Basic Info Section */}
                <div className="flex flex-col gap-3">
                  <h3 className="font-label-md text-zinc-500 mb-0.5">기본 정보</h3>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between py-1.5 border-b border-zinc-100 last:border-0">
                      <span className="font-body-md text-zinc-500 text-sm">MBTI</span>
                      {isEditingProfile ? (
                        <input
                          type="text"
                          value={mbtiValue}
                          onChange={(e) => setMbtiValue(e.target.value.toUpperCase())}
                          maxLength={4}
                          className={`${profileCompactInputClass} uppercase`}
                          aria-label="MBTI"
                        />
                      ) : (
                        <ProfileDisplayValue value={mbtiValue} />
                      )}
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-zinc-100 last:border-0">
                      <span className="font-body-md text-zinc-500 text-sm">키 / 몸무게</span>
                      {isEditingProfile ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            value={heightValue}
                            onChange={(e) => setHeightValue(e.target.value)}
                            placeholder="178"
                            className={profileCompactInputClass}
                            aria-label="키(cm)"
                          />
                          <span className="font-body-md text-zinc-400 text-sm" aria-hidden>
                            /
                          </span>
                          <input
                            type="number"
                            inputMode="decimal"
                            min={1}
                            value={weightValue}
                            onChange={(e) => setWeightValue(e.target.value)}
                            placeholder="68"
                            className={profileCompactInputClass}
                            aria-label="몸무게(kg)"
                          />
                        </div>
                      ) : (
                        <ProfileDisplayValue
                          value={formatPhysicalDisplay(
                            profile && profile.height > 0 ? profile.height : null,
                            profile?.weight,
                          )}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <hr className="border-zinc-200" />

                {/* Career & Education Section */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-label-md text-zinc-500 mb-0.5">커리어 및 학력</h3>
                    <div className="flex items-center gap-2">
                      {isCareerVerified ? (
                        <span className="text-xs font-label-md text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0">
                          <span className="material-symbols-outlined text-[16px]">verified</span>
                          인증 완료
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={onCareerVerifyClick}
                          className="text-xs font-label-md text-zinc-600 hover:text-primary-700 bg-zinc-50 hover:bg-primary-50 border border-zinc-200 hover:border-primary-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <span className="material-symbols-outlined text-[16px]">gpp_maybe</span>
                          미인증
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 py-1.5">
                      <span className="material-symbols-outlined text-zinc-400 text-xl">work</span>
                      <div className="flex flex-col flex-1">
                        {isEditingProfile ? (
                          <div className="flex flex-col gap-2">
                            <input
                              type="text"
                              value={companyValue}
                              onChange={(e) => setCompanyValue(e.target.value)}
                              className="font-body-md text-on-background bg-zinc-50 px-2 py-1 rounded-md text-sm border border-zinc-300 focus:outline-none focus:border-primary-600 w-full"
                              aria-label="Company"
                            />
                            <input
                              type="text"
                              value={jobTitleValue}
                              onChange={(e) => setJobTitleValue(e.target.value)}
                              className="font-label-md text-xs text-zinc-600 bg-zinc-50 px-2 py-1 rounded-md border border-zinc-300 focus:outline-none focus:border-primary-600 w-full"
                              aria-label="Job title"
                            />
                          </div>
                        ) : (
                          <>
                            <span
                              className={
                                companyValue.trim()
                                  ? profileFieldValueClass
                                  : profilePlaceholderClass
                              }
                            >
                              {companyValue.trim() ? companyValue : VERIFY_LABEL}
                            </span>
                            {jobTitleValue.trim() ? (
                              <span className="font-label-md text-xs text-zinc-500">{jobTitleValue}</span>
                            ) : null}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 py-1.5">
                      <span className="material-symbols-outlined text-zinc-400 text-xl">school</span>
                      <div className="flex flex-col flex-1">
                        {isEditingProfile ? (
                          <input
                            type="text"
                            value={schoolValue}
                            onChange={(e) => setSchoolValue(e.target.value)}
                            className="font-body-md text-on-background bg-zinc-50 px-2 py-1 rounded-md text-sm border border-zinc-300 focus:outline-none focus:border-primary-600 w-full"
                            aria-label="School"
                          />
                        ) : (
                          <span
                            className={
                              schoolValue.trim() ? profileFieldValueClass : profilePlaceholderClass
                            }
                          >
                            {schoolValue.trim() ? schoolValue : VERIFY_LABEL}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-zinc-200" />

                {/* Lifestyle & Personal Section */}
                <div className="flex flex-col gap-3">
                  <h3 className="font-label-md text-zinc-500 mb-0.5">라이프스타일</h3>
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-2 py-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body-md text-zinc-500 text-sm flex items-center gap-2"><span className="material-symbols-outlined text-lg">local_bar</span> 음주</span>
                        {!isEditingProfile && <ProfileDisplayValue value={drinkingValue} />}
                      </div>
                      {isEditingProfile && (
                        <div className="flex flex-wrap gap-2 pl-7">
                          {drinkingOptions.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setDrinkingValue(option)}
                              className={`px-3 py-1.5 rounded-full border font-body-md text-xs transition-colors ${drinkingValue === option
                                ? 'bg-primary-50 border-primary-400 text-primary-700'
                                : 'bg-white border-zinc-200 text-zinc-600 hover:border-primary-200 hover:text-primary-600'
                                }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 py-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body-md text-zinc-500 text-sm flex items-center gap-2"><span className="material-symbols-outlined text-lg">smoking_rooms</span> 흡연</span>
                        {!isEditingProfile && <ProfileDisplayValue value={smokingValue} />}
                      </div>
                      {isEditingProfile && (
                        <div className="flex flex-wrap gap-2 pl-7">
                          {smokingOptions.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setSmokingValue(option)}
                              className={`px-3 py-1.5 rounded-full border font-body-md text-xs transition-colors ${smokingValue === option
                                ? 'bg-primary-50 border-primary-400 text-primary-700'
                                : 'bg-white border-zinc-200 text-zinc-600 hover:border-primary-200 hover:text-primary-600'
                                }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 py-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body-md text-zinc-500 text-sm flex items-center gap-2"><span className="material-symbols-outlined text-lg">church</span> 종교</span>
                        {!isEditingProfile && <ProfileDisplayValue value={religionValue} />}
                      </div>
                      {isEditingProfile && (
                        <div className="flex flex-wrap gap-2 pl-7">
                          {religionOptions.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setReligionValue(option)}
                              className={`px-3 py-1.5 rounded-full border font-body-md text-xs transition-colors ${religionValue === option
                                ? 'bg-primary-50 border-primary-400 text-primary-700'
                                : 'bg-white border-zinc-200 text-zinc-600 hover:border-primary-200 hover:text-primary-600'
                                }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <h4 className="font-label-md text-xs text-zinc-400 mt-3">선호 지역</h4>
                  {isEditingProfile && (
                    <div className="grid grid-cols-1 gap-2 mt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <DropdownSelect
                          value={spotCity}
                          onChange={(nextCity) => {
                            const nextDistrict = Object.keys(spotAddressOptions[nextCity])[0];
                            setSpotCity(nextCity);
                            setSpotDistrict(nextDistrict);
                          }}
                          options={Object.keys(spotAddressOptions)}
                          aria-label="선호 지역 시도"
                        />
                        <DropdownSelect
                          value={spotDistrict}
                          onChange={setSpotDistrict}
                          options={Object.keys(spotAddressOptions[spotCity])}
                          aria-label="선호 지역 시군구"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={addPreferredSpot}
                        disabled={preferredSpots.length >= PREFERRED_REGION_MAX_COUNT}
                        className="w-full rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-label-md text-primary-700 hover:bg-primary-100 transition-colors flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
                        {preferredSpots.length >= PREFERRED_REGION_MAX_COUNT
                          ? `최대 ${PREFERRED_REGION_MAX_COUNT}개까지 선택 가능`
                          : '지역 추가'}
                      </button>
                    </div>
                  )}
                  <div
                    className={
                      isEditingProfile
                        ? 'grid grid-cols-3 gap-1.5 mt-2'
                        : 'flex flex-wrap gap-2 mt-2'
                    }
                  >
                    {!isEditingProfile && preferredSpots.length === 0 && (
                      <span className={profilePlaceholderClass}>{EMPTY_FIELD_LABEL}</span>
                    )}
                    {preferredSpots.map((spot, index) => {
                      const label = preferredRegionFromApi(spot);
                      const chipClass = isEditingProfile
                        ? 'min-w-0 bg-primary-50 border border-primary-200 text-primary-700 px-2 py-1.5 rounded-full font-body-md text-xs hover:bg-primary-100 transition-colors flex items-center justify-center gap-0.5'
                        : 'bg-zinc-50 border border-zinc-200 text-on-surface px-2 py-1.5 rounded-full font-body-md text-xs';
                      return isEditingProfile ? (
                        <button
                          key={`region-${index}`}
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removePreferredSpotAt(index);
                          }}
                          className={chipClass}
                          title={`${label} 삭제`}
                        >
                          <span className="truncate">{label}</span>
                          <span className="material-symbols-outlined text-[14px] shrink-0">close</span>
                        </button>
                      ) : (
                        <span key={`region-${index}`} className={chipClass}>
                          <span className="truncate">{label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Right Column: Photo Gallery — 3×3 인스타 스타일 (대표 사진은 프로필 아바타에만) */}
            <section className="relative flex w-full min-w-0 flex-col gap-4 lg:flex-1">
              <div className={profileSectionHeaderClass}>
                <h2 className={profileSectionTitleClass}>내 사진</h2>
                <span className="shrink-0 text-xs font-body-md text-zinc-500 tabular-nums">
                  {photos.length}/{PROFILE_IMAGE_MAX_COUNT}
                </span>
              </div>

              {isPhotoBusy && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70">
                  <svg className="animate-spin h-8 w-8 text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
              )}

              <div className={profileGalleryGridClass}>
                {galleryPhotos.map((photo) => (
                  <div key={photo.id} className={`${profileGalleryCellClass} group`}>
                        <img
                          src={photo.src}
                          alt={photo.title}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                          <div className="flex w-full max-w-[120px] flex-col gap-1">
                            <button
                              type="button"
                              disabled={isPhotoBusy}
                              onClick={() => handleSetRepresentativePhoto(photo.id)}
                              className="flex w-full items-center justify-center gap-0.5 rounded bg-primary-600 py-1 font-label-md text-[10px] text-white hover:bg-primary-700 disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[13px]">account_circle</span>
                              프로필
                            </button>
                            <button
                              type="button"
                              disabled={isPhotoBusy}
                              onClick={() => handleDeletePhoto(photo.id)}
                              className="flex w-full items-center justify-center gap-0.5 rounded bg-black/60 py-1 font-label-md text-[10px] text-white hover:bg-black/80 disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[13px]">delete</span>
                              삭제
                            </button>
                          </div>
                        </div>
                  </div>
                ))}

                {photos.length < PROFILE_IMAGE_MAX_COUNT &&
                  galleryPhotos.length < PROFILE_GALLERY_SLOT_COUNT && (
                    <label
                      className={`${profileGalleryAddCellClass} ${isPhotoBusy ? 'pointer-events-none opacity-50' : ''}`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={isPhotoBusy}
                        onChange={handleAddPhoto}
                      />
                      <span className="material-symbols-outlined text-2xl">add_circle</span>
                      <span className="font-label-md text-xs">사진 추가</span>
                    </label>
                  )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
