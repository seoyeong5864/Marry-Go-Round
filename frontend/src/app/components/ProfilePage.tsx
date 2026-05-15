import { useState, useEffect } from 'react';
import { Header } from './Header';
import { getMyProfile, updateMyProfile, UpdateProfilePayload, UserProfile } from '../../api/profile';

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
  onNotificationNavigate?: (route: string) => void;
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
  const [profilePic, setProfilePic] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7');

  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [aboutText, setAboutText] = useState("안녕하세요. 새로운 장소를 발견하고 깊이 있는 대화를 나누는 것을 좋아합니다. 일상의 작은 즐거움을 함께 나눌 수 있는 사람을 만나고 싶어요.");

  const [isEditingBasicInfo, setIsEditingBasicInfo] = useState(false);
  const [mbtiValue, setMbtiValue] = useState("ENFP");

  const [physicalValue, setPhysicalValue] = useState("182 cm • 75 kg");

  const [isEditingCareerEducation, setIsEditingCareerEducation] = useState(false);
  const [companyValue, setCompanyValue] = useState("Google");
  const [jobTitleValue, setJobTitleValue] = useState("Senior Product Designer");
  const [schoolValue, setSchoolValue] = useState("Seoul National University");
  const [majorValue, setMajorValue] = useState("B.A. Visual Communication Design");

  const [isEditingLifestyle, setIsEditingLifestyle] = useState(false);
  const [drinkingValue, setDrinkingValue] = useState("가끔 마셔요");
  const [smokingValue, setSmokingValue] = useState("비흡연");
  const [religionValue, setReligionValue] = useState("무교");
  const [preferredSpots, setPreferredSpots] = useState(["서울 강남구 전체", "서울 마포구 전체", "서울 용산구 전체"]);
  const [spotCity, setSpotCity] = useState("서울");
  const [spotDistrict, setSpotDistrict] = useState("강남구");
  const [spotNeighborhood, setSpotNeighborhood] = useState("전체");

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const data = await getMyProfile();
        setProfile(data);

        // Map API data to UI state
        if (data.images.length > 0) {
          const repImage = data.images.find(img => img.isRepresentative) || data.images[0];
          setProfilePic(repImage.imageUrl);
          setPhotos(data.images.map((img, i) => ({
            id: img.id,
            src: img.imageUrl,
            title: `Photo ${i + 1}`,
          })));
        }
        setAboutText(data.bio);
        setMbtiValue(data.mbti);
        setPhysicalValue(`${data.height} cm${data.weight ? ` • ${data.weight} kg` : ''}`);
        setJobTitleValue(data.jobCategory);
        setCompanyValue(data.company || "미입력");
        setSchoolValue(data.university);
        setMajorValue(data.major || "미입력");

        const drinkingMap: Record<string, string> = { "SOMETIMES": "가끔 마셔요", "OFTEN": "자주 마셔요", "NONE": "마시지 않아요" };
        setDrinkingValue(drinkingMap[data.drinking] || data.drinking);
        setSmokingValue(data.smoking ? "흡연" : "비흡연");
        setReligionValue(data.religion === "NONE" ? "무교" : data.religion);
        setPreferredSpots(data.preferredRegions);

      } catch (error: any) {
        //if (error.status === 401 || error.message.includes('401')) {
        //   alert('로그인이 만료되었습니다. 다시 로그인해주세요.');
        //   localStorage.removeItem('accessToken');
        //   onHomeClick(); // Redirect to home/login
        // } else {
        //   console.error("Failed to load profile", error);
        // }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [onHomeClick]);

  const drinkingOptions = ["마시지 않아요", "가끔 마셔요", "분위기에 맞춰요", "자주 마셔요"];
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

  const [photos, setPhotos] = useState([
    {
      id: 1,
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCjlP5s8SaKLqy58G24ayI_S7Wb9QePGV4TimuJoO5XNe8Ut5vzlBqw5Vz-Zd6Qeql6-oYNLRAZJtbpQm_QJnN4rQoEKYXqRvlCnrfOvgkTI9cn4-yLQAfNpjw0Ijaa5TidFTxiHo4wA_bV2O7SKNx4T4gt0c7cHmGZU76kZMlRGWVyWRo_MPPMlD2u6_xyjBOIR1ktQ-HsViwye41fCIZ5-zwS2G111jowCrFl7nV12kMgC02YzCYcDuZOt5zCiMUlsuRzQOmMvLia',
      title: 'Hiking in the Dolomites',
    },
    {
      id: 2,
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4Lbv0VS2uNAzn8UBANOKoqfWZ_VX_GmfBHgl5HmKF6yGwwfPU4369_08omyejNiEn4t2EHKOhBxb6Nz3GfGl8_0T2cWul-F4ers1xf5QdKGBEmPYnWKV2aSa6TrUmuKGSVwgb4q3rY4PyhO7tsq6FS8w_YMy-R_xgZUixKKXuRjYJ0yHwUv5rHMYxlDAJg5zkVEkcqDoNA0oAz1fERBO8qVXQwc_s47skcaVATn2xt6_MhoD83CsI7jf9Wqy4qo-vFkUiFj9m4mep',
      title: 'Coffee Time',
    },
    {
      id: 3,
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDT9pheMdLVw-Z8N4i96TbAl32ogkOGmEtZgudiR-XBesQJr3zUXep1zw4r7WJz0RI9d888d_MqUysm4x0F9XGpkrlRSFjfxv3dxLXjGVLDVVNVGhjnc0wX1hBAwQIhxSGpM7DAFB1bRnaMudNPJEjp7V0ppDUXs5O7e4vlPFwyStXcEvicyuTxbkF30Cq0v3YzkuUldMboa3aGs-Nt4za3FWBK0Y5zm67-l11-tCnGH4B8_7RawXdpf06kGHQW6yycInXqCQBc2rWi',
      title: 'Art Activity',
    },
    {
      id: 4,
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBc1ngccxred0x1Z_wcxXkdE1EgLxNNpuFTgc2h7avZfrj4bJEYPjXD-JYl9tJ2CbzaJKIhRU7XoIOowD7LZTVPI-eZ8AzZ7fMjeY64fSGwxt3If8K2yIxLjvn4N4eudUb0jBeVAiQ8bkIZNLU1Tj2rDhc0eRRAy5mUMP-5StQrh85NX2zzPNEKX6NGRnD9Vzls27xmMZCEEzvE7UJVpyaJ_8-8QGNEUcgQ_ihw3o2F40GvkK8rigI4PIs_6lG4WO0fFD2FeqXB6Nht',
      title: 'Pet Companion',
    },
    {
      id: 5,
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQ5w3Z1QW87V2d9xpXYgi9mBljhrV_g8tmfBRUCMYjdmPxVGKFYpvuteC4USIFZ059oPVhfIkyj5i9Z5vHa7-AHpnc-ctsQLd8X43u69OadL5cCNVcw2098OEJoOBx-_XGwHu5vAYWdJux9CbbOFDG-Cz0HT3TMxKieMWVLQ3h2-2xPmw4ruhwNsxsqOMdnrqhf3DdOw4CyD7NxoYEVUiNrZW3dNQD5pB64df7lGoadNEGUTXVEAvxdd32K7Dcyz-VjZYiL_zzuRPP',
      title: 'Atmospheric Evening',
    }
  ]);

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newPhoto = {
            id: Date.now(),
            src: event.target.result as string,
            title: 'Uploaded Photo',
          };
          setPhotos(prev => [...prev, newPhoto]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePhoto = (id: number) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setProfilePic(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addPreferredSpot = () => {
    const spot = `${spotCity} ${spotDistrict} ${spotNeighborhood}`;

    setPreferredSpots((prev) => (
      prev.includes(spot) ? prev : [...prev, spot]
    ));
  };

  const removePreferredSpot = (spot: string) => {
    setPreferredSpots((prev) => prev.filter((item) => item !== spot));
  };

  const saveProfile = async (payload: UpdateProfilePayload) => {
    try {
      setIsSavingProfile(true);
      const updatedProfile = await updateMyProfile(payload);
      setProfile(updatedProfile);
    } catch (error) {
      console.error('Failed to update profile', error);
      alert('프로필 저장에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const parsePhysicalValue = () => {
    const [heightMatch, weightMatch] = physicalValue.match(/\d+/g) ?? [];

    return {
      height: Number(heightMatch) || profile?.height || 0,
      weight: weightMatch ? Number(weightMatch) : null,
    };
  };

  const handleAboutEditToggle = async () => {
    if (isEditingAbout) {
      await saveProfile({ bio: aboutText });
    }

    setIsEditingAbout((prev) => !prev);
  };

  const handleBasicInfoEditToggle = async () => {
    if (isEditingBasicInfo) {
      await saveProfile({
        mbti: mbtiValue,
        ...parsePhysicalValue(),
      });
    }

    setIsEditingBasicInfo((prev) => !prev);
  };

  const handleCareerEducationEditToggle = async () => {
    if (isEditingCareerEducation) {
      await saveProfile({
        company: companyValue === '미입력' ? null : companyValue,
        jobCategory: jobTitleValue,
        university: schoolValue,
        major: majorValue === '미입력' ? null : majorValue,
      });
    }

    setIsEditingCareerEducation((prev) => !prev);
  };

  const handleLifestyleEditToggle = async () => {
    if (isEditingLifestyle) {
      const drinkingMap: Record<string, string> = {
        '마시지 않아요': 'NONE',
        '가끔 마셔요': 'SOMETIMES',
        '분위기에 맞춰요': 'SOMETIMES',
        '자주 마셔요': 'OFTEN',
      };

      await saveProfile({
        drinking: drinkingMap[drinkingValue] || drinkingValue,
        smoking: smokingValue !== '비흡연',
        religion: religionValue === '무교' ? 'NONE' : religionValue,
        preferredRegions: preferredSpots,
      });
    }

    setIsEditingLifestyle((prev) => !prev);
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
        notificationCount={notificationCount}
        activeTab="profile"
        onNotificationNavigate={onNotificationNavigate}
      />

      {/* Main Content Canvas */}
      <main className="flex-grow pt-24 max-w-7xl mx-auto w-full px-6 py-12 flex flex-col lg:flex-row gap-12">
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
        ) : (
          <>
            {/* Left Column: Personal Info */}
            <section className="w-full lg:w-1/3 flex flex-col gap-6">
              <h1 className="font-headline-md text-headline-md text-on-background text-3xl">내 프로필</h1>

              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-6 flex flex-col gap-6 border border-surface-container-low">
                {/* Avatar & Header */}
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="relative">
                    <img
                      src={profilePic}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-sm"
                    />
                    <label aria-label="Edit Profile Photo" className="absolute bottom-0 right-0 bg-primary-600 text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-primary-700 transition-colors shadow-sm cursor-pointer">
                      <input type="file" accept="image/*" className="hidden" onChange={handleProfilePhotoChange} />
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </label>
                  </div>
                  <div>
                    <h2 className="font-headline-md text-on-background text-2xl">{profile?.nickname || profile?.name || "사용자"}</h2>
                  </div>
                </div>

                <hr className="border-zinc-200" />

                {/* About Me Section */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <h3 className="font-label-md text-zinc-500">자기소개</h3>
                    <button
                      onClick={handleAboutEditToggle}
                      disabled={isSavingProfile}
                      className="text-zinc-400 hover:text-primary-600 transition-colors flex items-center justify-center disabled:opacity-50"
                      aria-label={isEditingAbout ? "자기소개 저장" : "자기소개 수정"}
                    >
                      <span className="material-symbols-outlined text-[18px]">{isEditingAbout ? 'check' : 'edit'}</span>
                    </button>
                  </div>

                  {isEditingAbout ? (
                    <textarea
                      value={aboutText}
                      onChange={(e) => setAboutText(e.target.value)}
                      className="font-body-md text-on-background bg-zinc-50 p-4 rounded-lg text-sm border border-primary-300 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-full resize-none min-h-[100px] transition-all"
                    />
                  ) : (
                    <p className="font-body-md text-on-background bg-zinc-50 p-4 rounded-lg text-sm">
                      {aboutText}
                    </p>
                  )}
                </div>

                <hr className="border-zinc-200" />

                {/* Basic Info Section */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <h3 className="font-label-md text-zinc-500">기본 정보</h3>
                    <button
                      onClick={handleBasicInfoEditToggle}
                      disabled={isSavingProfile}
                      className="text-zinc-400 hover:text-primary-600 transition-colors flex items-center justify-center disabled:opacity-50"
                      aria-label={isEditingBasicInfo ? "기본 정보 저장" : "기본 정보 수정"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {isEditingBasicInfo ? 'check' : 'edit'}
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <span className="font-body-md text-zinc-500 text-sm">닉네임</span>
                      <span className="font-body-md text-on-background font-medium text-sm">{profile?.nickname || '미입력'}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <span className="font-body-md text-zinc-500 text-sm">생년월일</span>
                      <span className="font-body-md text-on-background font-medium text-sm">{profile?.birth}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <span className="font-body-md text-zinc-500 text-sm">MBTI</span>
                      {isEditingBasicInfo ? (
                        <input
                          type="text"
                          value={mbtiValue}
                          onChange={(e) => setMbtiValue(e.target.value.toUpperCase())}
                          maxLength={4}
                          className="font-body-md text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md text-sm border border-primary-300 focus:outline-none focus:border-primary-600 w-16 text-center"
                        />
                      ) : (
                        <span className="font-body-md text-primary-600 font-medium bg-primary-50 px-2 py-0.5 rounded-md text-sm">{mbtiValue}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <span className="font-body-md text-zinc-500 text-sm">신체 정보</span>
                      {isEditingBasicInfo ? (
                        <input
                          type="text"
                          value={physicalValue}
                          onChange={(e) => setPhysicalValue(e.target.value)}
                          className="font-body-md text-on-background bg-zinc-50 px-2 py-0.5 rounded-md text-sm border border-zinc-300 focus:outline-none focus:border-primary-600 w-32 text-right"
                        />
                      ) : (
                        <span className="font-body-md text-on-background font-medium text-sm">{physicalValue}</span>
                      )}
                    </div>
                  </div>
                </div>

                <hr className="border-zinc-200" />

                {/* Career & Education Section */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-label-md text-zinc-500 mb-1">커리어 및 학력</h3>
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
                      <button
                        type="button"
                        onClick={handleCareerEducationEditToggle}
                        disabled={isSavingProfile}
                        className="text-zinc-400 hover:text-primary-600 transition-colors flex items-center justify-center disabled:opacity-50"
                        aria-label={isEditingCareerEducation ? "커리어 및 학력 저장" : "커리어 및 학력 수정"}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {isEditingCareerEducation ? 'check' : 'edit'}
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 py-2">
                      <span className="material-symbols-outlined text-zinc-400 text-xl">work</span>
                      <div className="flex flex-col flex-1">
                        {isEditingCareerEducation ? (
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
                            <span className="font-body-md text-on-background font-medium text-sm">{companyValue}</span>
                            <span className="font-label-md text-xs text-zinc-500">{jobTitleValue}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 py-2">
                      <span className="material-symbols-outlined text-zinc-400 text-xl">school</span>
                      <div className="flex flex-col flex-1">
                        {isEditingCareerEducation ? (
                          <div className="flex flex-col gap-2">
                            <input
                              type="text"
                              value={schoolValue}
                              onChange={(e) => setSchoolValue(e.target.value)}
                              className="font-body-md text-on-background bg-zinc-50 px-2 py-1 rounded-md text-sm border border-zinc-300 focus:outline-none focus:border-primary-600 w-full"
                              aria-label="School"
                            />
                            <input
                              type="text"
                              value={majorValue}
                              onChange={(e) => setMajorValue(e.target.value)}
                              className="font-label-md text-xs text-zinc-600 bg-zinc-50 px-2 py-1 rounded-md border border-zinc-300 focus:outline-none focus:border-primary-600 w-full"
                              aria-label="Major"
                            />
                          </div>
                        ) : (
                          <>
                            <span className="font-body-md text-on-background font-medium text-sm">{schoolValue}</span>
                            <span className="font-label-md text-xs text-zinc-500">{majorValue}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-zinc-200" />

                {/* Lifestyle & Personal Section */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <h3 className="font-label-md text-zinc-500">라이프스타일</h3>
                    <button
                      type="button"
                      onClick={handleLifestyleEditToggle}
                      disabled={isSavingProfile}
                      className="text-zinc-400 hover:text-primary-600 transition-colors flex items-center justify-center disabled:opacity-50"
                      aria-label={isEditingLifestyle ? "라이프스타일 저장" : "라이프스타일 수정"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {isEditingLifestyle ? 'check' : 'edit'}
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-2 py-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body-md text-zinc-500 text-sm flex items-center gap-2"><span className="material-symbols-outlined text-lg">local_bar</span> 음주</span>
                        {!isEditingLifestyle && <span className="font-body-md text-on-background font-medium text-sm">{drinkingValue}</span>}
                      </div>
                      {isEditingLifestyle && (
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
                        {!isEditingLifestyle && <span className="font-body-md text-on-background font-medium text-sm">{smokingValue}</span>}
                      </div>
                      {isEditingLifestyle && (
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
                        {!isEditingLifestyle && <span className="font-body-md text-on-background font-medium text-sm">{religionValue}</span>}
                      </div>
                      {isEditingLifestyle && (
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
                  {isEditingLifestyle && (
                    <div className="grid grid-cols-1 gap-2 mt-1">
                      <div className="grid grid-cols-3 gap-2">
                        <DropdownSelect
                          value={spotCity}
                          onChange={(nextCity) => {
                            const nextDistrict = Object.keys(spotAddressOptions[nextCity])[0];
                            setSpotCity(nextCity);
                            setSpotDistrict(nextDistrict);
                            setSpotNeighborhood(spotAddressOptions[nextCity][nextDistrict][0]);
                          }}
                          options={Object.keys(spotAddressOptions)}
                          aria-label="선호 지역 시도"
                        />
                        <DropdownSelect
                          value={spotDistrict}
                          onChange={(nextDistrict) => {
                            setSpotDistrict(nextDistrict);
                            setSpotNeighborhood(spotAddressOptions[spotCity][nextDistrict][0]);
                          }}
                          options={Object.keys(spotAddressOptions[spotCity])}
                          aria-label="선호 지역 시군구"
                        />
                        <DropdownSelect
                          value={spotNeighborhood}
                          onChange={setSpotNeighborhood}
                          options={spotAddressOptions[spotCity][spotDistrict]}
                          aria-label="선호 지역 상세"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={addPreferredSpot}
                        className="w-full rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-label-md text-primary-700 hover:bg-primary-100 transition-colors flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
                        지역 추가
                      </button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {preferredSpots.map((spot) => (
                      isEditingLifestyle ? (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => removePreferredSpot(spot)}
                          className="bg-primary-50 border border-primary-200 text-primary-700 px-3 py-1.5 rounded-full font-body-md text-xs hover:bg-primary-100 transition-colors flex items-center gap-1"
                        >
                          {spot}
                          <span className="material-symbols-outlined text-[14px]">close</span>
                        </button>
                      ) : (
                        <span key={spot} className="bg-zinc-50 border border-zinc-200 text-on-surface px-3 py-1.5 rounded-full font-body-md text-xs">
                          {spot}
                        </span>
                      )
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Right Column: Photo Gallery */}
            <section className="w-full lg:w-2/3 flex flex-col gap-6">
              <div className="mb-2">
                <h2 className="font-headline-md text-on-background text-3xl">내 사진</h2>
              </div>

              {/* Bento Grid Photo Layout */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[220px]">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className={`${index === 0 ? 'col-span-2 row-span-2' : ''} relative group rounded-xl overflow-hidden shadow-sm`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className={`absolute inset-0 ${index === 0 ? 'bg-gradient-to-t from-black/40 to-transparent' : 'bg-black/20'} opacity-0 group-hover:opacity-100 transition-opacity flex ${index === 0 ? 'items-end p-6' : 'items-center justify-center'}`}>
                      <div className={`flex flex-col ${index === 0 ? 'gap-4 w-full' : 'gap-2 w-full px-4'}`}>
                        {index === 0 && (
                          <p className="text-white font-body-lg font-medium drop-shadow-md px-2">{photo.title}</p>
                        )}
                        <div className={index === 0 ? "flex gap-2" : "flex flex-col gap-2"}>
                          <button className={`${index === 0 ? 'flex-1' : 'w-full'} flex items-center justify-center gap-2 bg-primary-600 text-white font-label-md py-2${index === 0 ? '.5' : ''} rounded-lg hover:bg-primary-700 transition-colors text-sm`}>
                            <span className="material-symbols-outlined text-sm">account_circle</span> 대표 사진으로 설정
                          </button>
                          <button
                            onClick={() => handleDeletePhoto(photo.id)}
                            className={`${index === 0 ? 'flex-1' : 'w-full'} flex items-center justify-center gap-2 bg-black/50 backdrop-blur-sm text-white font-label-md py-2${index === 0 ? '.5' : ''} rounded-lg hover:bg-black/70 transition-colors text-sm`}
                          >
                            <span className="material-symbols-outlined text-sm">delete</span> 삭제
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Empty State/Add Photo Slot */}
                <label className="border-2 border-dashed border-zinc-200 rounded-xl flex flex-col items-center justify-center gap-2 text-zinc-400 hover:bg-zinc-50 hover:border-primary-600 hover:text-primary-600 transition-all cursor-pointer">
                  <input type="file" accept="image/*" className="hidden" onChange={handleAddPhoto} />
                  <span className="material-symbols-outlined text-3xl">add_circle</span>
                  <span className="font-label-md text-sm">사진 추가</span>
                </label>

              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
