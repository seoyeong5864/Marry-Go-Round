import { useState } from 'react';
import { Upload, FileText, CheckCircle2, Shield } from 'lucide-react';

interface Step2Props {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function Step2Verification({ data, onUpdate, onNext, onPrevious }: Step2Props) {
  const [idDocument, setIdDocument] = useState<File | null>(data.idDocument || null);
  const [employmentDoc, setEmploymentDoc] = useState<File | null>(data.employmentDoc || null);
  const [error, setError] = useState('');

  const handleIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIdDocument(file);
      setError('');
    }
  };

  const handleEmploymentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEmploymentDoc(file);
    }
  };

  const handleNext = () => {
    if (!idDocument) {
      setError('신분증을 업로드해주세요');
      return;
    }

    onUpdate({ idDocument, employmentDoc });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-purple-100 rounded-full mb-4">
          <Shield className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-gray-900 mb-2">신원 인증</h2>
        <p className="text-gray-600">안전한 만남을 위해 신원 인증이 필요해요</p>
      </div>

      {/* ID Document Upload */}
      <div>
        <label className="block text-gray-700 mb-2">
          신분증 <span className="text-red-500">*</span>
        </label>
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            idDocument
              ? 'border-green-300 bg-green-50'
              : 'border-gray-300 hover:border-primary-300 cursor-pointer'
          }`}
        >
          <input
            type="file"
            id="id-upload"
            accept="image/*,.pdf"
            onChange={handleIdUpload}
            className="hidden"
          />
          <label htmlFor="id-upload" className="cursor-pointer">
            {idDocument ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
                <p className="text-green-700">{idDocument.name}</p>
                <p className="text-sm text-gray-500">업로드 완료</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-12 h-12 text-gray-400" />
                <p className="text-gray-700">주민등록증 또는 운전면허증</p>
                <p className="text-sm text-gray-500">클릭하여 파일을 선택하세요</p>
              </div>
            )}
          </label>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        <p className="mt-2 text-xs text-gray-500">
          * 개인정보는 암호화되어 안전하게 보관됩니다
        </p>
      </div>

      {/* Employment Verification Upload (Optional) */}
      <div>
        <label className="block text-gray-700 mb-2">
          재직 증명 <span className="text-gray-500">(선택)</span>
        </label>
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            employmentDoc
              ? 'border-green-300 bg-green-50'
              : 'border-gray-300 hover:border-primary-300 cursor-pointer'
          }`}
        >
          <input
            type="file"
            id="employment-upload"
            accept="image/*,.pdf"
            onChange={handleEmploymentUpload}
            className="hidden"
          />
          <label htmlFor="employment-upload" className="cursor-pointer">
            {employmentDoc ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
                <p className="text-green-700">{employmentDoc.name}</p>
                <p className="text-sm text-gray-500">업로드 완료</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <FileText className="w-12 h-12 text-gray-400" />
                <p className="text-gray-700">재직증명서 또는 사원증</p>
                <p className="text-sm text-gray-500">클릭하여 파일을 선택하세요</p>
              </div>
            )}
          </label>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          재직 인증 시 프로필에 인증 배지가 표시됩니다
        </p>
      </div>

      {/* Trust Badge */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-purple-900 mb-1">안전한 인증 시스템</h4>
            <p className="text-sm text-purple-700">
              업로드된 서류는 본인 확인 용도로만 사용되며, 승인 후 즉시 삭제됩니다.
            </p>
          </div>
        </div>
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
          onClick={handleNext}
          className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-xl hover:from-primary-600 hover:to-purple-600 transition-all"
        >
          다음
        </button>
      </div>
    </div>
  );
}
