import { Plus, Star, Sparkles, Camera } from 'lucide-react';

const photos = [
  { id: 1, url: 'photo', isMain: false },
  { id: 2, url: 'photo', isMain: false },
  { id: 3, url: 'photo', isMain: false },
  { id: 4, url: 'photo', isMain: false },
  { id: 5, url: 'photo', isMain: false },
  { id: 6, url: 'photo', isMain: false },
  { id: 7, url: '', isMain: false },
  { id: 8, url: '', isMain: false },
  { id: 9, url: '', isMain: false },
];

export function PhotosTab() {
  return (
    <div>
      <div className="mb-6">
        <h3 className="text-gray-900 mb-2">내 이미지</h3>
        <button className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm">
          <Plus className="w-4 h-4" />
          대표 사진 1
        </button>
        <span className="ml-2 text-gray-500 text-sm">+8 이미지</span>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="aspect-square bg-gray-100 rounded-lg overflow-hidden group cursor-pointer hover:opacity-90 transition-opacity relative"
          >
            {photo.url ? (
              <div className="w-full h-full bg-gradient-to-br from-primary-200 to-purple-200 flex items-center justify-center text-gray-400 text-sm">
                사진
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-50 border-2 border-dashed border-gray-300">
                <Plus className="w-6 h-6 text-gray-400 group-hover:text-primary-500 transition-colors" />
              </div>
            )}
            {photo.isMain && (
              <div className="absolute top-2 right-2 bg-primary-500 text-white px-2 py-1 rounded-md flex items-center gap-1 text-xs">
                <Star className="w-3 h-3 fill-white" />
                대표
              </div>
            )}
            {photo.url && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button className="px-3 py-1.5 bg-white text-gray-800 rounded-md text-xs hover:bg-gray-100">
                  수정
                </button>
                <button className="px-3 py-1.5 bg-red-500 text-white rounded-md text-xs hover:bg-red-600">
                  삭제
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-2xl p-6 border border-primary-100">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary-400 to-purple-400 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-gray-800 mb-4 leading-relaxed">
              다양한 사진을 등록할수록 더 다양한 소개팅에 참여할 수 있고, 매칭 확률도 높아져요 😊
            </p>
            <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-xl hover:from-primary-600 hover:to-purple-600 transition-all shadow-md hover:shadow-lg transform hover:scale-105">
              <Camera className="w-4 h-4" />
              사진 추가하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
