import { Repeat, Video, Heart } from 'lucide-react';

const tutorials = [
  {
    id: 1,
    icon: Repeat,
    title: '로테이션 소개팅 방식',
    description: '여러 명과 짧은 시간씩 만나며 다양한 인연을 만나보세요',
    color: 'from-primary-400 to-primary-300',
  },
  {
    id: 2,
    icon: Video,
    title: '화상 대화 진행',
    description: '편안한 온라인 환경에서 안전하게 대화를 나눕니다',
    color: 'from-purple-400 to-purple-300',
  },
  {
    id: 3,
    icon: Heart,
    title: '투표 후 매칭',
    description: '마음에 드는 상대에게 투표하고 상호 매칭을 확인하세요',
    color: 'from-primary-300 to-purple-300',
  },
];

export function TutorialSection() {
  return (
    <div className="w-full py-12">
      <div className="container mx-auto px-4">
        <h3 className="text-center mb-8 text-gray-800">
          이용 방법
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {tutorials.map((tutorial) => {
            const Icon = tutorial.icon;
            return (
              <div
                key={tutorial.id}
                className="group bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-primary-100"
              >
                <div className={`bg-gradient-to-br ${tutorial.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>

                <h4 className="mb-2 text-gray-800">
                  {tutorial.title}
                </h4>

                <p className="text-gray-600 leading-relaxed">
                  {tutorial.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
