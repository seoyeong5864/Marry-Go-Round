// 상대방 프로필 조회 API
import { apiRequest } from './http';

export interface PartnerProfileImage {
  id: string;
  imageUrl: string;
  displayOrder: number;
  isRepresentative: boolean;
}

export interface PartnerProfile {
  nickname: string;
  age: number;
  gender: 'MALE' | 'FEMALE';
  mbti: string | null;
  preferredRegions: string[];
  bio: string | null;
  height: number | null;
  weight: number | null;
  drinking: 'NONE' | 'SOMETIMES' | 'OFTEN' | null;
  smoking: boolean | null;
  religion: string | null;
  company: string | null;
  jobCategory: string | null;
  employmentVerified: boolean;
  images: PartnerProfileImage[];
}

export const getPartnerProfile = async (userId: string): Promise<PartnerProfile> => {
  return apiRequest<PartnerProfile>(`/api/users/${userId}/profile`);
};
