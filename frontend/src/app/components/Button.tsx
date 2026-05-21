// src/app/components/ui/Button.tsx
import React from 'react';

// 1. 버튼 설명서 (타입 정의)
interface ButtonProps {
  text: string;
  onClick?: () => void;
  variant?: "primary" | "outline"; // 두 가지 SVG 디자인 옵션
  className?: string;
}

// 2. 반드시 'export default'로 내보냅니다.
export default function Button({ 
  text, 
  onClick, 
  variant = "primary", 
  className = "" 
}: ButtonProps) {
  
  // 두 SVG의 공통 속성: 200x64 크기, 둥근 모서리(rx=32), 18px 굵은 폰트
  const baseStyles = "w-[200px] h-[64px] rounded-[32px] font-bold text-[18px] transition-all active:scale-95 duration-200 flex items-center justify-center whitespace-nowrap";
  
  const variants = {
    // 1번 SVG: 지금 시작하기 (핑크 그라데이션 + 반투명 흰색 테두리 + 그림자)
    primary: `
      bg-gradient-to-br from-[#FFB6C1] to-[#FF99AB] 
      text-white 
      border-2 border-white/40 
      shadow-[0_4px_12px_rgba(255,182,193,0.5)]
    `,
    // 2번 SVG: 서비스 둘러보기 (30% 투명 흰색 배경 + 핑크 테두리 + 핑크 글씨)
    outline: `
      bg-white/30 
      text-[#FFB6C1] 
      border-2 border-[#FFB6C1] 
      hover:bg-white/50 backdrop-blur-sm
    `
  };

  return (
    <button 
      onClick={onClick} 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {text}
    </button>
  );
}