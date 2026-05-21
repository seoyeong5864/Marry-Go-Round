export interface ProfileImage {
  id: number;
  imageUrl: string;
  displayOrder: number;
  isRepresentative: boolean;
}

export interface UserProfile {
  id: number;
  email: string;
  nickname: string;
  name: string;
  birth: string;
  gender: string;
  availableTime: string;
  mbti: string;
  preferredRegions: string[];
  bio: string;
  height: number;
  weight: number | null;
  drinking: string;
  smoking: boolean;
  religion: string;
  company: string | null;
  jobCategory: string;
  university: string;
  emailVerified: boolean;
  employmentVerified: boolean;
  images: ProfileImage[];
}

export const getMyProfile = async (): Promise<UserProfile> => {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('401 Unauthorized');
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: 1023,
        email: "user@example.com",
        nickname: "따넹이",
        name: "홍길동",
        birth: "1998-05-12",
        gender: "MALE",
        availableTime: "WEEKEND",
        mbti: "INFJ",
        preferredRegions: ["서울", "경기"],
        bio: "여행과 커피를 좋아합니다.",
        height: 178,
        weight: null,
        drinking: "SOMETIMES",
        smoking: false,
        religion: "NONE",
        company: null,
        jobCategory: "IT/개발",
        university: "한국대학교",
        emailVerified: true,
        employmentVerified: false,
        images: [
          { 
            id: 1, 
            imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7", 
            displayOrder: 1, 
            isRepresentative: true 
          },
          { 
            id: 2, 
            imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCjlP5s8SaKLqy58G24ayI_S7Wb9QePGV4TimuJoO5XNe8Ut5vzlBqw5Vz-Zd6Qeql6-oYNLRAZJtbpQm_QJnN4rQoEKYXqRvlCnrfOvgkTI9cn4-yLQAfNpjw0Ijaa5TidFTxiHo4wA_bV2O7SKNx4T4gt0c7cHmGZU76kZMlRGWVyWRo_MPPMlD2u6_xyjBOIR1ktQ-HsViwye41fCIZ5-zwS2G111jowCrFl7nV12kMgC02YzCYcDuZOt5zCiMUlsuRzQOmMvLia", 
            displayOrder: 2, 
            isRepresentative: false 
          }
        ]
      });
    }, 1000);
  });
};
