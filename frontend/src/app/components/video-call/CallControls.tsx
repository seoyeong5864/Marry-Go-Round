import { Mic, MicOff, Video, VideoOff, PhoneOff, Gamepad2 } from 'lucide-react';

interface CallControlsProps {
  micOn: boolean;
  cameraOn: boolean;
  onMicToggle: () => void;
  onCameraToggle: () => void;
  onIcebreaking: () => void;
  onExit: () => void;
}

export function CallControls({
  micOn,
  cameraOn,
  onMicToggle,
  onCameraToggle,
  onIcebreaking,
  onExit,
}: CallControlsProps) {
  return (
    <div className="flex items-center justify-center gap-4">
      {/* Mic Toggle */}
      <button
        onClick={onMicToggle}
        className={`p-4 rounded-full transition-all ${
          micOn
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-red-500 hover:bg-red-600 text-white'
        }`}
        title={micOn ? '마이크 끄기' : '마이크 켜기'}
      >
        {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
      </button>

      {/* Camera Toggle */}
      <button
        onClick={onCameraToggle}
        className={`p-4 rounded-full transition-all ${
          cameraOn
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-red-500 hover:bg-red-600 text-white'
        }`}
        title={cameraOn ? '카메라 끄기' : '카메라 켜기'}
      >
        {cameraOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
      </button>

      {/* Icebreaking Game */}
      <button
        onClick={onIcebreaking}
        className="p-4 rounded-full bg-purple-500 hover:bg-purple-600 text-white transition-all"
        title="아이스브레이킹 게임"
      >
        <Gamepad2 className="w-6 h-6" />
      </button>

      {/* Exit Call */}
      <button
        onClick={onExit}
        className="p-4 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all"
        title="통화 종료"
      >
        <PhoneOff className="w-6 h-6" />
      </button>
    </div>
  );
}
