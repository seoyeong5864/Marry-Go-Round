import { Video, VideoOff, Mic, MicOff } from 'lucide-react';

interface VideoDisplayProps {
  selfCameraOn: boolean;
  partnerCameraOn: boolean;
  partnerName: string;
}

export function VideoDisplay({ selfCameraOn, partnerCameraOn, partnerName }: VideoDisplayProps) {
  return (
    <div className="w-full h-full relative bg-gray-900">
      {/* Partner Video (Main) */}
      <div className="w-full h-full flex items-center justify-center">
        {partnerCameraOn ? (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            {/* Simulated partner video */}
            <div className="text-center">
              <div className="w-40 h-40 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-400 to-purple-400 flex items-center justify-center text-white text-5xl">
                {partnerName}
              </div>
              <p className="text-gray-400">{partnerName}님의 영상</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <VideoOff className="w-20 h-20 text-gray-600 mb-4" />
            <p className="text-gray-400 text-lg">상대방이 카메라를 껐습니다</p>
          </div>
        )}

        {/* Partner Name Overlay */}
        <div className="absolute bottom-4 left-4 bg-gray-900/80 backdrop-blur-sm px-4 py-2 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-white">{partnerName}</span>
            <Mic className="w-4 h-4 text-green-400" />
          </div>
        </div>
      </div>

      {/* Self Video (Small Overlay) */}
      <div className="absolute top-4 right-4 w-64 aspect-video bg-gray-800 rounded-xl overflow-hidden border-2 border-gray-700 shadow-2xl">
        {selfCameraOn ? (
          <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-primary-300 to-purple-300 flex items-center justify-center text-white text-xl">
                나
              </div>
            </div>
            <div className="absolute top-2 left-2">
              <Mic className="w-4 h-4 text-green-400" />
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800">
            <VideoOff className="w-8 h-8 text-gray-500 mb-2" />
            <p className="text-gray-500 text-xs">카메라 꺼짐</p>
          </div>
        )}
      </div>
    </div>
  );
}
