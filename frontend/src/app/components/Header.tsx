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
    <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm antialiased transition-all duration-300">
      <div className="flex justify-between items-center max-w-container-max mx-auto px-6 h-16">
        <button onClick={onHomeClick} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
          <span className="text-xl font-bold tracking-tight text-primary-600 font-display-lg hidden md:block">Marry Go Round</span>
        </button>

        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={onHomeClick}
            className={`font-label-md transition-colors duration-200 ${activeTab === 'home' ? 'text-primary-600 font-semibold border-b-2 border-primary-600 pb-1' : 'text-zinc-500 hover:text-primary-500 hover:bg-zinc-50 rounded-md px-3 py-2 active:scale-95'}`}
          >
            소개팅 참여
          </button>
          <button
            onClick={onChatClick}
            className={`font-label-md transition-colors duration-200 ${activeTab === 'chat' ? 'text-primary-600 font-semibold border-b-2 border-primary-600 pb-1' : 'text-zinc-500 hover:text-primary-500 hover:bg-zinc-50 rounded-md px-3 py-2 active:scale-95'}`}
          >
            1:1 채팅
          </button>
          <button
            onClick={onProfileClick}
            className={`font-label-md transition-colors duration-200 ${activeTab === 'profile' ? 'text-primary-600 font-semibold border-b-2 border-primary-600 pb-1' : 'text-zinc-500 hover:text-primary-500 hover:bg-zinc-50 rounded-md px-3 py-2 active:scale-95'}`}
          >
            마이페이지
          </button>
        </div>

        <div className="flex items-center gap-4">
          {isLoggedIn && (
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition-all ${
                  showNotifications
                    ? 'text-primary-500 bg-primary-50'
                    : 'text-zinc-500 hover:text-primary-500 hover:bg-zinc-50'
                }`}
                aria-label="알림 보기"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-600 text-white rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[10px] font-bold shadow-sm">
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
            className="text-zinc-500 hover:text-primary-500 transition-colors hover:bg-zinc-50 rounded-md px-4 py-2 font-medium font-label-md active:scale-95 duration-200"
          >
            {isLoggedIn ? '로그아웃' : '로그인'}
          </button>

          {!isLoggedIn && (
            <button
              onClick={handleSignupClick}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors active:scale-95 duration-200 font-label-md hidden md:block shadow-sm"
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
