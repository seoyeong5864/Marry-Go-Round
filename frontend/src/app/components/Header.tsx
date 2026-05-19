import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LoginModal } from './LoginModal';
import { NotificationPanel } from './NotificationPanel';
import { getUnreadNotificationCount } from '../../api/notification';

interface HeaderProps {
  isLoggedIn: boolean;
  onLoginToggle: () => void;
  onChatClick: () => void;
  onHomeClick?: () => void;
  onProfileClick?: () => void;
  onSignupClick?: () => void;
  onPasswordResetClick?: () => void;
  notificationCount?: number;
  activeTab?: 'home' | 'chat' | 'profile';
  onNotificationNavigate?: (route: string) => void;
}

export function Header({
  isLoggedIn,
  onLoginToggle,
  onChatClick,
  onHomeClick,
  onProfileClick,
  onSignupClick,
  onPasswordResetClick,
  notificationCount = 0,
  activeTab,
  onNotificationNavigate
}: HeaderProps) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(notificationCount);
  const notificationRef = useRef<HTMLDivElement>(null);

  const handleLoginClick = () => {
    if (isLoggedIn) {
      onLoginToggle();
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLogin = () => {
    onLoginToggle();
  };

  const handleSignupClick = () => {
    setShowLoginModal(false);
    onSignupClick?.();
  };

  const handlePasswordResetClick = () => {
    setShowLoginModal(false);
    onPasswordResetClick?.();
  };

  const handleNotificationNavigate = (route: string) => {
    if (onNotificationNavigate) {
      onNotificationNavigate(route);
      return;
    }

    if (route === 'splitChat') onChatClick();
    if (route === 'profile') onProfileClick?.();
    if (route === 'home') onHomeClick?.();
  };

  useEffect(() => {
    setUnreadNotificationCount(notificationCount);
  }, [notificationCount]);

  useEffect(() => {
    if (!isLoggedIn) {
      setUnreadNotificationCount(0);
      return;
    }

    getUnreadNotificationCount()
      .then(setUnreadNotificationCount)
      .catch((error) => {
        console.error('Failed to load unread notification count', error);
      });
  }, [isLoggedIn]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  return (
    <nav className="fixed top-0 w-full z-50 bg-transparent antialiased transition-all duration-300">
      <div className="flex justify-between items-center max-w-[1400px] mx-auto px-8 md:px-12 h-[88px] relative">
        <button onClick={onHomeClick} className="flex items-center hover:opacity-80 transition-opacity z-10">
          <img src="/main-logo.png" alt="Marry Go Round 로고" className="h-14 md:h-16 w-auto object-contain" />
        </button>

        {/* 메뉴 영역: 화면 정중앙 고정 */}
        <div className="hidden md:flex items-center gap-12 absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
          <button
            onClick={onHomeClick}
            className={`font-pretendard text-[18px] transition-colors duration-200 ${activeTab === 'home' ? 'text-[#8B0000] font-bold' : 'text-gray-500 hover:text-[#111111]'}`}
          >
            소개팅 참여
          </button>
          <button
            onClick={onChatClick}
            className={`font-pretendard text-[18px] transition-colors duration-200 ${activeTab === 'chat' ? 'text-[#8B0000] font-bold' : 'text-gray-500 hover:text-[#111111]'}`}
          >
            1:1 채팅
          </button>
          <button
            onClick={onProfileClick}
            className={`font-pretendard text-[18px] transition-colors duration-200 ${activeTab === 'profile' ? 'text-[#8B0000] font-bold' : 'text-gray-500 hover:text-[#111111]'}`}
          >
            마이페이지
          </button>
        </div>

        <div className="flex items-center gap-6 z-10">
          {isLoggedIn && (
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition-all ${
                  showNotifications
                    ? 'text-[#8B0000] bg-red-50'
                    : 'text-gray-500 hover:text-[#111111]'
                }`}
                aria-label="알림 보기"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#8B0000] text-white rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[10px] font-bold shadow-sm">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <NotificationPanel
                  onClose={() => setShowNotifications(false)}
                  onNavigate={handleNotificationNavigate}
                  onUnreadCountChange={setUnreadNotificationCount}
                />
              )}
            </div>
          )}

          <button
            onClick={handleLoginClick}
            className="text-gray-500 hover:text-[#111111] transition-colors font-pretendard text-[17px] font-medium"
          >
            {isLoggedIn ? 'Log out' : 'Log in'}
          </button>

          {!isLoggedIn && (
            <button
              onClick={handleSignupClick}
              className="bg-[#8B0000] text-white px-7 py-3 rounded-full font-pretendard text-[16px] font-medium hover:bg-[#600000] transition-colors active:scale-95 duration-200 hidden md:block shadow-sm"
            >
              시작하기
            </button>
          )}
        </div>
      </div>

      <LoginModal
        open={showLoginModal}
        onOpenChange={setShowLoginModal}
        onLogin={handleLogin}
        onSignupClick={handleSignupClick}
        onPasswordResetClick={handlePasswordResetClick}
      />
    </nav>
  );
}
