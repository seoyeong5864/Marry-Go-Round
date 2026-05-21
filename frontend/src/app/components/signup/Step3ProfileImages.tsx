import { useState } from 'react';
import { Upload, X, Star, Image as ImageIcon } from 'lucide-react';

interface Step3Props {
  data: any;
  onUpdate: (data: any) => void;
  onPrevious: () => void;
  onComplete: () => void;
}

export function Step3ProfileImages({ data, onUpdate, onPrevious, onComplete }: Step3Props) {
  const [images, setImages] = useState<File[]>(data.profileImages || []);
  const [error, setError] = useState('');

  const maxImages = 10;
  const minImages = 3;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = [...images, ...files].slice(0, maxImages);
    setImages(newImages);
    setError('');
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
  };

  const handleComplete = () => {
    if (images.length < minImages) {
      setError(`최소 ${minImages}장의 사진이 필요합니다`);
      return;
    }

    onUpdate({ profileImages: images });
    onComplete();
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-primary-100 rounded-full mb-4">
          <ImageIcon className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-gray-900 mb-2">프로필 사진 등록</h2>
        <p className="text-gray-600">
          매력적인 사진으로 자신을 표현해보세요
        </p>
      </div>

      {/* Upload Count */}
      <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
        <span className="text-gray-700">업로드된 사진</span>
        <span className="text-primary-600">
          {images.length} / {maxImages}
        </span>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-3 gap-3">
        {images.map((image, index) => (
          <div
            key={index}
            className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden group"
          >
            <img
              src={URL.createObjectURL(image)}
              alt={`Preview ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {index === 0 && (
              <div className="absolute top-2 left-2 bg-primary-500 text-white px-2 py-1 rounded-md flex items-center gap-1 text-xs">
                <Star className="w-3 h-3 fill-white" />
                대표
              </div>
            )}
            <button
              onClick={() => handleRemoveImage(index)}
              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        {/* Upload Box */}
        {images.length < maxImages && (
          <div className="aspect-square border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center hover:border-primary-300 transition-colors cursor-pointer">
            <input
              type="file"
              id="image-upload"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            <label
              htmlFor="image-upload"
              className="cursor-pointer flex flex-col items-center gap-2 p-4"
            >
              <Upload className="w-8 h-8 text-gray-400" />
              <span className="text-sm text-gray-500 text-center">사진 추가</span>
            </label>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-500 text-center">{error}</p>}

      {/* Guidelines */}
      <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
        <h4 className="text-primary-900 mb-2">사진 가이드</h4>
        <ul className="text-sm text-primary-700 space-y-1">
          <li>• 첫 번째 사진이 대표 사진으로 설정됩니다</li>
          <li>• 얼굴이 잘 보이는 사진을 사용해주세요</li>
          <li>• 최소 {minImages}장, 최대 {maxImages}장까지 등록 가능합니다</li>
          <li>• 부적절한 사진은 관리자에 의해 삭제될 수 있습니다</li>
        </ul>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 mt-8">
        <button
          onClick={onPrevious}
          className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
        >
          이전
        </button>
        <button
          onClick={handleComplete}
          className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-xl hover:from-primary-600 hover:to-purple-600 transition-all shadow-lg hover:shadow-xl"
        >
          가입 완료
        </button>
      </div>
    </div>
  );
}
