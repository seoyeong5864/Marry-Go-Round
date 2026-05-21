import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Gamepad2 } from 'lucide-react';

interface IcebreakingGameProps {
  open: boolean;
  onClose: () => void;
}

const balanceQuestions = [
  {
    id: 1,
    question: '더 좋아하는 것은?',
    optionA: '🏖️ 바다',
    optionB: '⛰️ 산',
  },
  {
    id: 2,
    question: '선호하는 데이트는?',
    optionA: '🎬 영화 보기',
    optionB: '🍽️ 맛집 탐방',
  },
  {
    id: 3,
    question: '더 좋아하는 시간은?',
    optionA: '🌅 아침',
    optionB: '🌙 밤',
  },
  {
    id: 4,
    question: '더 선호하는 것은?',
    optionA: '☕ 카페',
    optionB: '🍺 술집',
  },
];

export function IcebreakingGame({ open, onClose }: IcebreakingGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [myChoice, setMyChoice] = useState<'A' | 'B' | null>(null);

  const currentQuestion = balanceQuestions[currentIndex];

  const handleChoice = (choice: 'A' | 'B') => {
    setMyChoice(choice);

    setTimeout(() => {
      if (currentIndex < balanceQuestions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setMyChoice(null);
      } else {
        setCurrentIndex(0);
        setMyChoice(null);
        onClose();
      }
    }, 1500);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-lg z-50 border border-gray-700">
          <Dialog.Close asChild>
            <button className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-700 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          <div className="text-center mb-8">
            <div className="inline-flex p-3 bg-purple-500/20 rounded-full mb-4">
              <Gamepad2 className="w-8 h-8 text-purple-400" />
            </div>
            <Dialog.Title className="text-white mb-2">
              밸런스 게임
            </Dialog.Title>
            <Dialog.Description className="text-gray-400">
              서로의 취향을 알아가보세요!
            </Dialog.Description>
          </div>

          <div className="mb-6">
            <p className="text-center text-gray-300 mb-6">{currentQuestion.question}</p>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleChoice('A')}
                className={`p-6 rounded-2xl border-2 transition-all transform hover:scale-105 ${
                  myChoice === 'A'
                    ? 'border-primary-500 bg-primary-500/20 text-primary-300'
                    : 'border-gray-600 bg-gray-700 text-white hover:border-gray-500'
                }`}
              >
                <div className="text-4xl mb-2">{currentQuestion.optionA.split(' ')[0]}</div>
                <p className="text-sm">{currentQuestion.optionA.split(' ')[1]}</p>
              </button>

              <button
                onClick={() => handleChoice('B')}
                className={`p-6 rounded-2xl border-2 transition-all transform hover:scale-105 ${
                  myChoice === 'B'
                    ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                    : 'border-gray-600 bg-gray-700 text-white hover:border-gray-500'
                }`}
              >
                <div className="text-4xl mb-2">{currentQuestion.optionB.split(' ')[0]}</div>
                <p className="text-sm">{currentQuestion.optionB.split(' ')[1]}</p>
              </button>
            </div>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-center gap-2">
            {balanceQuestions.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-primary-500 w-6'
                    : index < currentIndex
                    ? 'bg-primary-500/50'
                    : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
