import { VideoOff } from 'lucide-react';

interface WebcamPreviewProps {
  cameraOn: boolean;
}

export function WebcamPreview({ cameraOn }: WebcamPreviewProps) {
  return (
    <div className="w-full h-full min-h-[280px] bg-zinc-900 rounded-2xl overflow-hidden relative">
      {cameraOn ? (
        <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
          <div className="text-center">
            <div className="w-28 h-28 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              나
            </div>
            <p className="text-zinc-400 font-body-md text-sm">웹캠 미리보기</p>
          </div>
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-green-500/90 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-white text-xs font-medium">카메라 ON</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900">
          <VideoOff className="w-14 h-14 text-zinc-600 mb-3" />
          <p className="text-zinc-400 font-body-md">카메라가 꺼져 있습니다</p>
          <p className="text-zinc-500 text-sm mt-1 font-body-md">오른쪽 패널에서 카메라를 켜주세요</p>
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-500/90 px-3 py-1.5 rounded-full">
            <VideoOff className="w-3.5 h-3.5 text-white" />
            <span className="text-white text-xs font-medium">카메라 OFF</span>
          </div>
        </div>
      )}
    </div>
  );
}
