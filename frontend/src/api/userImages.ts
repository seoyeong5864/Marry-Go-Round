// 프로필 이미지 업로드·삭제·대표 설정 API
import { apiRequest } from './http';
import type { ProfileImage } from './profile';
import { getMyProfile } from './profile';

/** 프로필 대표 1장 + 내 사진 갤러리(3×3) 9장 = 최대 10장 */
export const PROFILE_IMAGE_MAX_COUNT = 10;

/** 내 사진 갤러리 3×3 슬롯 수 (대표 사진 제외) */
export const PROFILE_GALLERY_SLOT_COUNT = 9;

export function mapUserImageFromApi(raw: unknown, index = 0): ProfileImage | null {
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

/** 갤러리 UI: 대표 사진을 좌상단(0번) 슬롯에 배치 */
export function sortProfileImagesForDisplay(images: ProfileImage[]): ProfileImage[] {
  return [...images].sort((a, b) => {
    if (a.isRepresentative && !b.isRepresentative) return -1;
    if (!a.isRepresentative && b.isRepresentative) return 1;
    return a.displayOrder - b.displayOrder;
  });
}

export async function getMyProfileImages(): Promise<ProfileImage[]> {
  const data = await apiRequest<{ images?: unknown[] }>('/api/users/me/images');
  if (!Array.isArray(data.images)) return [];
  return data.images
    .map((item, i) => mapUserImageFromApi(item, i))
    .filter((item): item is ProfileImage => item != null);
}

export async function uploadProfileImages(files: File[]): Promise<ProfileImage[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));

  const data = await apiRequest<{ uploadedImages?: unknown[] }>('/api/users/me/images', {
    method: 'POST',
    body: formData,
  });

  if (!Array.isArray(data.uploadedImages)) return [];
  return data.uploadedImages
    .map((item, i) => mapUserImageFromApi(item, i))
    .filter((item): item is ProfileImage => item != null);
}

export async function deleteProfileImage(imageId: string): Promise<void> {
  await apiRequest<null>(`/api/users/me/images/${imageId}`, {
    method: 'DELETE',
  });
}

export async function setRepresentativeProfileImage(imageId: string): Promise<ProfileImage> {
  const raw = await apiRequest<unknown>(`/api/users/me/images/${imageId}/representative`, {
    method: 'PATCH',
  });
  const mapped = mapUserImageFromApi(raw);
  if (!mapped) {
    throw new Error('대표 사진 응답을 처리할 수 없습니다.');
  }
  return mapped;
}

/** 이미지 변경 후 프로필·갤러리 상태 동기화용 */
export async function fetchProfileWithImages() {
  return getMyProfile();
}
