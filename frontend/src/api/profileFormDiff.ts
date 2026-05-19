// 프로필 폼 스냅샷 비교 후 PATCH에 넣을 변경 필드만 추출
import type { UpdateProfilePayload, UserProfile } from './profile';
import { preferredRegionFromApi, type DrinkingApi, type ReligionApi } from './profileMappers';

export type ProfileFormSnapshot = {
  nickname: string;
  bio: string;
  mbti: string;
  height: number | null;
  weight: number | null;
  company: string | null;
  jobCategory: string;
  university: string;
  drinking: DrinkingApi | null;
  smoking: boolean | null;
  religion: ReligionApi | null;
  preferredRegions: string[];
};

export function snapshotFromProfile(
  profile: UserProfile,
  preferredRegionsDisplay: string[],
): ProfileFormSnapshot {
  return {
    nickname: profile.nickname ?? '',
    bio: profile.bio ?? '',
    mbti: profile.mbti ?? '',
    height: profile.height > 0 ? profile.height : null,
    weight: profile.weight,
    company: profile.company,
    jobCategory: profile.jobCategory ?? '',
    university: profile.university ?? '',
    drinking: profile.drinking ? (profile.drinking as DrinkingApi) : null,
    smoking: profile.smoking,
    religion: profile.religion ? (profile.religion as ReligionApi) : null,
    preferredRegions: [...preferredRegionsDisplay],
  };
}

function normalizeRegionList(regions: string[]): string[] {
  return regions.map(preferredRegionFromApi).filter(Boolean).sort();
}

function regionsEqual(a: string[], b: string[]): boolean {
  const left = normalizeRegionList(a);
  const right = normalizeRegionList(b);
  if (left.length !== right.length) return false;
  return left.every((value, index) => value === right[index]);
}

export function buildProfilePatchDiff(
  baseline: ProfileFormSnapshot,
  current: ProfileFormSnapshot,
): UpdateProfilePayload {
  const patch: UpdateProfilePayload = {};

  if (baseline.nickname !== current.nickname) patch.nickname = current.nickname;
  if (baseline.bio !== current.bio) patch.bio = current.bio;
  if (baseline.mbti !== current.mbti) patch.mbti = current.mbti;
  if (baseline.height !== current.height) patch.height = current.height ?? undefined;
  if (baseline.weight !== current.weight) patch.weight = current.weight;
  if (baseline.company !== current.company) patch.company = current.company;
  if (baseline.jobCategory !== current.jobCategory) patch.jobCategory = current.jobCategory;
  if (baseline.university !== current.university) patch.university = current.university;
  if (baseline.drinking !== current.drinking && current.drinking != null) {
    patch.drinking = current.drinking;
  }
  if (baseline.smoking !== current.smoking && current.smoking != null) {
    patch.smoking = current.smoking;
  }
  if (baseline.religion !== current.religion && current.religion != null) {
    patch.religion = current.religion;
  }
  if (!regionsEqual(baseline.preferredRegions, current.preferredRegions)) {
    patch.preferredRegions = current.preferredRegions.map(preferredRegionFromApi).filter(Boolean);
  }

  return patch;
}
