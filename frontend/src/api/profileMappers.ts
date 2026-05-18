// BE UserProfile DTO ↔ 마이페이지 UI 값 변환 (enum·선호지역 10자 제한)
import type { ProfileImage, UpdateProfilePayload, UserProfile } from './profile';

export type DrinkingApi = 'NONE' | 'RARELY' | 'SOMETIMES' | 'ENJOY' | 'STOPPING';
export type ReligionApi = 'CHRISTIAN' | 'CATHOLIC' | 'BUDDHIST' | 'NONE' | 'ETC';

const PREFERRED_REGION_MAX_LEN = 10;

export const PREFERRED_REGION_MAX_COUNT = 3;

const DRINKING_LABEL_TO_API: Record<string, DrinkingApi> = {
  '마시지 않아요': 'NONE',
  '거의 안 마셔요': 'RARELY',
  '가끔 마셔요': 'SOMETIMES',
  '분위기에 맞춰요': 'SOMETIMES',
  '자주 마셔요': 'ENJOY',
  '금주 중': 'STOPPING',
};

const DRINKING_API_TO_LABEL: Record<DrinkingApi, string> = {
  NONE: '마시지 않아요',
  RARELY: '거의 안 마셔요',
  SOMETIMES: '가끔 마셔요',
  ENJOY: '자주 마셔요',
  STOPPING: '금주 중',
};

const RELIGION_LABEL_TO_API: Record<string, ReligionApi> = {
  무교: 'NONE',
  기독교: 'CHRISTIAN',
  천주교: 'CATHOLIC',
  불교: 'BUDDHIST',
  기타: 'ETC',
};

const RELIGION_API_TO_LABEL: Record<ReligionApi, string> = {
  NONE: '무교',
  CHRISTIAN: '기독교',
  CATHOLIC: '천주교',
  BUDDHIST: '불교',
  ETC: '기타',
};

export const DRINKING_UI_OPTIONS = Object.keys(DRINKING_LABEL_TO_API).filter(
  (label, index, arr) => arr.indexOf(label) === index,
);

export function drinkingToApi(label: string): DrinkingApi {
  const mapped = DRINKING_LABEL_TO_API[label.trim()];
  if (!mapped) {
    throw new Error(`지원하지 않는 음주 옵션입니다: ${label}`);
  }
  return mapped;
}

export function drinkingFromApi(value: string | null | undefined): string {
  if (!value) return '';
  const key = value as DrinkingApi;
  return DRINKING_API_TO_LABEL[key] ?? '';
}

export function religionToApi(label: string): ReligionApi {
  const mapped = RELIGION_LABEL_TO_API[label.trim()];
  if (!mapped) {
    throw new Error(`지원하지 않는 종교 옵션입니다: ${label}`);
  }
  return mapped;
}

export function religionFromApi(value: string | null | undefined): string {
  if (!value) return '';
  const key = value as ReligionApi;
  return RELIGION_API_TO_LABEL[key] ?? '';
}

export function formatPhysicalDisplay(
  height: number | null | undefined,
  weight: number | null | undefined,
): string {
  const parts: string[] = [];
  if (height != null && height > 0) parts.push(`${height} cm`);
  if (weight != null && weight > 0) parts.push(`${weight} kg`);
  return parts.join(' • ');
}

/** UI 표시용 "서울 강남구 전체" → DB 컬럼(최대 10자) */
export function preferredRegionToApi(displayLabel: string): string {
  const trimmed = displayLabel.replace(/\s+/g, ' ').trim();
  if (trimmed.length <= PREFERRED_REGION_MAX_LEN) {
    return trimmed;
  }
  const parts = trimmed.split(' ');
  if (parts.length >= 2) {
    const cityDistrict = `${parts[0]} ${parts[1]}`;
    if (cityDistrict.length <= PREFERRED_REGION_MAX_LEN) {
      return cityDistrict;
    }
    const compact = `${parts[0]}${parts[1]}`;
    return compact.slice(0, PREFERRED_REGION_MAX_LEN);
  }
  return trimmed.slice(0, PREFERRED_REGION_MAX_LEN);
}

export function preferredRegionsToApi(displaySpots: string[]): string[] {
  return displaySpots.slice(0, 3).map(preferredRegionToApi);
}

/** API 저장값 → UI 칩 라벨 (레거시 "전체" 접미사 제거) */
export function preferredRegionFromApi(stored: string): string {
  return stored.trim().replace(/\s*전체\s*$/u, '').trim();
}

export function preferredRegionsFromApi(regions: string[] | null | undefined): string[] {
  if (!Array.isArray(regions)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of regions) {
    if (!raw) continue;
    const label = preferredRegionFromApi(raw);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    result.push(label);
    if (result.length >= PREFERRED_REGION_MAX_COUNT) break;
  }
  return result;
}

type RawProfile = Record<string, unknown>;

function toPreferredRegions(raw: RawProfile): string[] {
  if (Array.isArray(raw.preferredRegions)) {
    return preferredRegionsFromApi(raw.preferredRegions as string[]);
  }
  const legacy = [raw.preferredRegion1, raw.preferredRegion2, raw.preferredRegion3].filter(
    (r): r is string => typeof r === 'string' && r.length > 0,
  );
  return preferredRegionsFromApi(legacy);
}

function normalizeImage(raw: unknown, index: number): ProfileImage | null {
  if (!raw || typeof raw !== 'object') return null;
  const img = raw as Record<string, unknown>;
  const imageUrl = typeof img.imageUrl === 'string' ? img.imageUrl : '';
  if (!imageUrl) return null;
  return {
    id: String(img.id ?? index),
    imageUrl,
    displayOrder: typeof img.displayOrder === 'number' ? img.displayOrder : index + 1,
    isRepresentative: Boolean(img.isRepresentative),
  };
}

export function mapProfileFromApi(raw: RawProfile): UserProfile {
  const birth = raw.birth;
  const birthStr =
    typeof birth === 'string' ? birth : birth != null ? String(birth) : '';

  return {
    id: String(raw.id ?? ''),
    email: String(raw.email ?? ''),
    nickname: String(raw.nickname ?? ''),
    name: String(raw.name ?? ''),
    birth: birthStr,
    gender: String(raw.gender ?? ''),
    availableTime: String(raw.availableTime ?? ''),
    mbti: String(raw.mbti ?? ''),
    preferredRegions: toPreferredRegions(raw),
    bio: String(raw.bio ?? ''),
    height: typeof raw.height === 'number' ? raw.height : Number(raw.height) || 0,
    weight: raw.weight == null ? null : Number(raw.weight),
    drinking: String(raw.drinking ?? ''),
    smoking:
      raw.smoking === true ? true : raw.smoking === false ? false : null,
    religion: String(raw.religion ?? ''),
    company: raw.company == null ? null : String(raw.company),
    jobCategory: String(raw.jobCategory ?? ''),
    university: String(raw.university ?? ''),
    employmentVerified: Boolean(raw.employmentVerified),
    images: Array.isArray(raw.images)
      ? raw.images
          .map((item, i) => normalizeImage(item, i))
          .filter((item): item is ProfileImage => item != null)
      : [],
  };
}

export function mapUpdatePayloadToApi(payload: UpdateProfilePayload): Record<string, unknown> {
  const body: Record<string, unknown> = {};

  if (payload.nickname !== undefined) body.nickname = payload.nickname;
  if (payload.availableTime !== undefined) body.availableTime = payload.availableTime;
  if (payload.mbti !== undefined) body.mbti = payload.mbti;
  if (payload.bio !== undefined) body.bio = payload.bio;
  if (payload.height !== undefined) body.height = payload.height;
  if (payload.weight !== undefined) body.weight = payload.weight;
  if (payload.drinking !== undefined) body.drinking = payload.drinking;
  if (payload.smoking !== undefined) body.smoking = payload.smoking;
  if (payload.religion !== undefined) body.religion = payload.religion;
  if (payload.company !== undefined) body.company = payload.company;
  if (payload.jobCategory !== undefined) body.jobCategory = payload.jobCategory;
  if (payload.university !== undefined) body.university = payload.university;

  if (payload.preferredRegions !== undefined) {
    const spots = payload.preferredRegions;
    body.preferredRegions = spots.length === 0 ? [] : preferredRegionsToApi(spots);
  }

  return body;
}
