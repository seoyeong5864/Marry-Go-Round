import { Video, VideoOff, Mic, MicOff, CheckCircle2, AlertCircle } from 'lucide-react';

interface DeviceStatusPanelProps {
  cameraOn: boolean;
  micOn: boolean;
  micLevel: number;
  tips?: string[];
  onCameraToggle: () => void;
  onMicToggle: () => void;
}

export function DeviceStatusPanel({
  cameraOn,
  micOn,
  micLevel,
  tips = [
    '조용한 환경에서 진행해주세요',
    '밝은 곳에서 얼굴이 잘 보이도록 해주세요',
    '이어폰 사용을 권장합니다',
  ],
  onCameraToggle,
  onMicToggle,
}: DeviceStatusPanelProps) {
  return (
    <div className="p-6 space-y-5">
      <h3 className="font-headline-md text-on-surface font-semibold">기기 설정</h3>

      {/* Camera Control */}
      <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {cameraOn ? (
              <Video className="w-5 h-5 text-green-500" />
            ) : (
              <VideoOff className="w-5 h-5 text-red-400" />
            )}
            <span className="font-label-md text-on-surface">카메라</span>
          </div>
          <button
            onClick={onCameraToggle}
            className={`px-4 py-1.5 rounded-lg font-label-md text-sm transition-all ${
              cameraOn
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-600'
            }`}
          >
            {cameraOn ? 'ON' : 'OFF'}
          </button>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {cameraOn ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
              <p className="text-green-600 font-body-md">카메라 정상 작동 중</p>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-red-500 font-body-md">카메라를 켜주세요</p>
            </>
          )}
        </div>
      </div>

      {/* Microphone Control */}
      <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {micOn ? (
              <Mic className="w-5 h-5 text-green-500" />
            ) : (
              <MicOff className="w-5 h-5 text-red-400" />
            )}
            <span className="font-label-md text-on-surface">마이크</span>
          </div>
          <button
            onClick={onMicToggle}
            className={`px-4 py-1.5 rounded-lg font-label-md text-sm transition-all ${
              micOn
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-600'
            }`}
          >
            {micOn ? 'ON' : 'OFF'}
          </button>
        </div>

        {micOn && (
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs text-zinc-500 font-body-md">음량 레벨</span>
            </div>
            <div className="h-2 bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-100"
                style={{ width: `${micLevel}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm">
          {micOn ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
              <p className="text-green-600 font-body-md">마이크 테스트 완료</p>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-red-500 font-body-md">마이크를 켜주세요</p>
            </>
          )}
        </div>
      </div>

      {/* Device Check Summary */}
      <div className="border-t border-zinc-100 pt-4">
        <h4 className="font-label-md text-on-surface mb-3">준비 상태</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {cameraOn ? (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-zinc-300" />
            )}
            <span className={`font-body-md text-sm ${cameraOn ? 'text-green-600' : 'text-zinc-400'}`}>
              카메라 확인
            </span>
          </div>
          <div className="flex items-center gap-2">
            {micOn ? (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-zinc-300" />
            )}
            <span className={`font-body-md text-sm ${micOn ? 'text-green-600' : 'text-zinc-400'}`}>
              마이크 확인
            </span>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
        <h4 className="font-label-md text-primary-700 mb-2 text-sm">💡 준비 팁</h4>
        <ul className="text-xs text-primary-600 space-y-1 font-body-md">
          {tips.map((tip) => (
            <li key={tip}>• {tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
