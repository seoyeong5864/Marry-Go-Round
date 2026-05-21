import { useState } from 'react';

interface CareerVerificationPageProps {
  onBack: () => void;
  onNext: () => void;
}

export function CareerVerificationPage({ onBack, onNext }: CareerVerificationPageProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col antialiased">
      <header className="fixed top-0 w-full z-50 bg-white border-b border-zinc-100 shadow-sm">
        <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto font-display-lg antialiased">
          <button onClick={onBack} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
            <span className="text-xl font-bold tracking-tight text-primary-600 hidden md:block">Marry Go Round</span>
          </button>

          <div className="flex items-center gap-4">
            <span className="text-zinc-500 font-medium text-sm">3 / 4단계</span>
            <button
              type="button"
              aria-label="커리어 인증 도움말"
              className="text-zinc-500 hover:text-primary-700 transition-colors flex items-center"
            >
              <span className="material-symbols-outlined">help_outline</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow pt-20 flex">
        <div className="max-w-container-max mx-auto w-full flex flex-col md:flex-row min-h-[calc(100vh-80px)]">
          <section className="hidden md:flex md:w-1/2 bg-surface-container-lowest p-6 lg:p-12 items-center justify-center border-r border-outline-variant relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-100/50 via-white to-transparent pointer-events-none" />

            <div className="relative w-full max-w-md aspect-square rounded-[32px] overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.08)] bg-white border border-outline-variant/30 flex items-center justify-center">
              <img
                alt="직장 인증과 신뢰를 상징하는 이미지"
                className="w-full h-full object-cover opacity-90"
                src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent flex items-end p-6">
                <div className="text-white text-left">
                  <h3 className="font-headline-md text-headline-md mb-2">신뢰할 수 있는 만남</h3>
                  <p className="font-body-md text-body-md text-white/90">
                    직장 인증은 서로를 더 안심하고 알아갈 수 있는 커뮤니티의 기준이 됩니다.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-6 lg:p-12 bg-surface-container-lowest">
            <div className="w-full max-w-md">
              <div className="mb-6">
                <h1 className="font-headline-lg text-4xl sm:text-headline-lg text-on-surface mb-2 tracking-tight">
                  커리어 인증
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  재직증명서, 명함, 사원증처럼 현재 직장을 확인할 수 있는 자료를 업로드해주세요. 입력한 회사명과 문서의 회사명이 일치해야 합니다.
                </p>
              </div>

              <div className="flex items-center gap-4 p-4 bg-surface rounded-xl border border-outline-variant mb-6">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 shrink-0">
                  <span className="material-symbols-outlined fill">business</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-surface-variant">인증할 직장</p>
                  <p className="font-headline-md text-[20px] leading-[28px] font-semibold text-on-surface">Google</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="border-2 border-dashed border-outline-variant rounded-3xl bg-white hover:bg-zinc-50 hover:border-primary-500 transition-colors cursor-pointer p-10 flex flex-col items-center justify-center text-center group">
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {selectedFile ? (
                    <>
                      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-4">
                        <span className="material-symbols-outlined text-[32px]">task_alt</span>
                      </div>
                      <h4 className="font-label-md text-label-md text-on-surface mb-1 break-all">{selectedFile.name}</h4>
                      <p className="font-body-md text-[14px] text-primary-600">클릭해서 다른 파일로 변경</p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                        <span className="material-symbols-outlined text-[32px]">upload_file</span>
                      </div>
                      <h4 className="font-label-md text-label-md text-on-surface mb-1">
                        클릭해서 업로드하거나 파일을 끌어다 놓기
                      </h4>
                      <p className="font-body-md text-[14px] text-on-surface-variant">PNG, JPG 또는 PDF (최대 10MB)</p>
                    </>
                  )}
                </label>
              </div>

              <div className="flex items-start gap-2 p-4 bg-surface-container-low rounded-lg mb-8 border-l-4 border-primary">
                <span className="material-symbols-outlined text-primary mt-1 text-[20px]">security</span>
                <p className="font-body-md text-[13px] leading-[20px] text-on-surface-variant">
                  <strong className="text-on-surface font-semibold">개인정보 보호:</strong> 주민등록번호, 사번, 상세 주소, 급여 정보처럼 인증에 필요하지 않은 정보는 가린 뒤 업로드해주세요.
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-outline-variant">
                <button
                  className="px-6 py-4 rounded-lg font-label-md text-label-md text-on-surface border border-outline-variant hover:bg-surface-variant transition-colors flex items-center justify-center gap-1"
                  type="button"
                  onClick={onBack}
                >
                  이전
                </button>
                <button
                  className="px-10 py-4 rounded-lg font-label-md text-label-md text-on-primary bg-primary hover:bg-on-primary-fixed-variant shadow-[0_4px_14px_rgba(168,35,109,0.25)] transition-all flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="button"
                  onClick={onNext}
                  disabled={!selectedFile}
                >
                  다음
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
