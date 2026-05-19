import { useState } from 'react';
import { Routes, Route, useNavigate, Navigate, useLocation, Outlet } from 'react-router';
import { Header } from './components/Header';
import { NotificationProvider } from '../notifications/NotificationContext';
import { NotificationListeners } from '../notifications/NotificationListeners';
import { getActiveSessionId, setActiveSessionId } from '../notifications/notificationStore';
import { ChatListPage } from './components/ChatListPage';
import { ChatInterface } from './components/ChatInterface';
import { ProfilePage } from './components/ProfilePage';
import { SignupPage } from './components/SignupPage';
import { VideoWaitingRoom } from './components/VideoWaitingRoom';
import { VideoCallInterface } from './components/VideoCallInterface';
import { VoteScreen } from './components/VoteScreen';
import { PasswordResetFlow } from './components/PasswordResetFlow';
import { SplitChatInterface } from './components/SplitChatInterface';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { HomePage } from './components/HomePage';
import { CareerVerificationPage } from './components/CareerVerificationPage';
import { SignupSuccessPage } from './components/SignupSuccessPage';
import type { NotificationNavigateTarget } from '../api/notification';

function AuthLayout({
  isLoggedIn,
  handleLoginToggle,
}: {
  isLoggedIn: boolean;
  handleLoginToggle: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  const getActiveTab = () => {
    const path = location.pathname;
    if (path.startsWith('/split-chat') || path.startsWith('/chats')) return 'chat';
    if (path.startsWith('/profile')) return 'profile';
    return 'home';
  };

  const hideHeader =
    location.pathname.startsWith('/video-call') ||
    location.pathname.startsWith('/waiting-room');

  const handleNotificationNavigate = (target: NotificationNavigateTarget) => {
    navigateFromNotification(navigate, target);
  };

  return (
    <div className="bg-[#FCFCFC] text-[#111111] font-pretendard min-h-screen flex flex-col pb-safe relative selection:bg-[#8B0000] selection:text-white">
      <NotificationListeners enabled={isLoggedIn} />
      {!hideHeader && (
        <Header
          isLoggedIn={isLoggedIn}
          onLoginToggle={handleLoginToggle}
          onChatClick={() => navigate('/split-chat')}
          onHomeClick={() => navigate('/lobby')}
          onProfileClick={() => navigate('/profile')}
          onSignupClick={() => navigate('/register')}
          onPasswordResetClick={() => navigate('/password-reset')}
          activeTab={getActiveTab()}
          onNotificationNavigate={handleNotificationNavigate}
        />
      )}
      <Outlet />
    </div>
  );
}

function navigateFromNotification(
  navigate: ReturnType<typeof useNavigate>,
  { route, chatRoomId }: NotificationNavigateTarget,
) {
  const sessionId = getActiveSessionId();
  if (route === 'splitChat') {
    navigate(
      chatRoomId ? `/split-chat?room=${encodeURIComponent(chatRoomId)}` : '/split-chat',
    );
    return;
  }
  if (route === 'profile') {
    navigate('/profile');
    return;
  }
  if (route === 'waitingRoom') {
    navigate(sessionId ? `/waiting-room/${sessionId}` : '/lobby');
    return;
  }
  if (route === 'videoCall') {
    navigate(sessionId ? `/video-call/${sessionId}` : '/lobby');
    return;
  }
  if (route === 'voting') {
    navigate(sessionId ? `/voting/${sessionId}` : '/lobby');
    return;
  }
  navigate('/lobby');
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('accessToken'));
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [careerVerified, setCareerVerified] = useState(false);
  const [signupNickname, setSignupNickname] = useState<string>('');

  const navigate = useNavigate();

  const handleLoginToggle = () => {
    if (isLoggedIn) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('tokenType');
      localStorage.removeItem('userId');
    }
    setIsLoggedIn(!isLoggedIn);
  };

  const handleSelectChat = (chatId: number) => {
    setSelectedChatId(chatId);
    navigate('/chats/' + chatId);
  };

  return (
    <NotificationProvider enabled={isLoggedIn}>
    <Routes>
      <Route path="/" element={
        isLoggedIn ? <Navigate to="/lobby" replace /> :
          <LandingPage onLogin={() => navigate('/login')} onSignupClick={() => navigate('/register')} />
      } />

      <Route path="/login" element={
        isLoggedIn ? <Navigate to="/lobby" replace /> :
          <LoginPage
            onLogin={() => { setIsLoggedIn(true); navigate('/lobby'); }}
            onSignupClick={() => navigate('/register')}
            onPasswordResetClick={() => navigate('/password-reset')}
            onBack={() => navigate('/')}
          />
      } />

      <Route path="/register" element={
        isLoggedIn ? <Navigate to="/lobby" replace /> :
          <SignupPage
            onComplete={(nickname) => {
              if (nickname) setSignupNickname(nickname);
              setIsLoggedIn(true);
              navigate('/register/success');
            }}
            onBack={() => navigate('/')}
            onLogin={() => navigate('/login')}
          />
      } />

      <Route path="/register/success" element={
        <SignupSuccessPage nickname={signupNickname} onStart={() => navigate('/lobby')} />
      } />

      <Route path="/password-reset" element={
        <PasswordResetFlow
          onClose={() => navigate(-1)}
          onLogin={() => { setIsLoggedIn(true); navigate('/lobby'); }}
        />
      } />

      <Route element={<AuthLayout isLoggedIn={isLoggedIn} handleLoginToggle={handleLoginToggle} />}>
        <Route path="/lobby" element={
          <HomePage
            onJoin={(id, entryRoute = 'waiting-room') => {
              if (id) setActiveSessionId(id);
              navigate(id ? `/${entryRoute}/${id}` : `/${entryRoute}`);
            }}
            onVote={(id) => {
              if (id) setActiveSessionId(id);
              navigate(id ? `/voting/${id}` : '/voting');
            }}
          />
        } />
        <Route path="/chats" element={
          <ChatListPage
            onSelectChat={handleSelectChat}
            onHomeClick={() => navigate('/lobby')}
            onChatClick={() => navigate('/split-chat')}
            onProfileClick={() => navigate('/profile')}
            onSignupClick={() => navigate('/register')}
            onPasswordResetClick={() => navigate('/password-reset')}
            isLoggedIn={isLoggedIn}
            onLoginToggle={handleLoginToggle}
            onNotificationNavigate={(target) => navigateFromNotification(navigate, target)}
          />
        } />

        <Route path="/chats/:id" element={<ChatInterface onBack={() => navigate('/chats')} />} />

        <Route path="/split-chat" element={
          <SplitChatInterface />
        } />

        <Route path="/profile" element={
          <ProfilePage
            onHomeClick={() => navigate('/lobby')}
            onChatClick={() => navigate('/split-chat')}
            onProfileClick={() => navigate('/profile')}
            onCareerVerifyClick={() => navigate('/profile/verify-career')}
            careerVerified={careerVerified}
            onSignupClick={() => navigate('/register')}
            onPasswordResetClick={() => navigate('/password-reset')}
            isLoggedIn={isLoggedIn}
            onLoginToggle={handleLoginToggle}
            onNotificationNavigate={(target) => navigateFromNotification(navigate, target)}
          />
        } />

        <Route path="/profile/verify-career" element={
          <CareerVerificationPage
            onBack={() => navigate('/profile')}
            onNext={() => { setCareerVerified(true); navigate('/profile'); }}
          />
        } />

        <Route path="/waiting-room/:sessionId?" element={
          <VideoWaitingRoom onClose={() => navigate('/lobby')} onEnter={() => navigate('/video-call')} />
        } />

        <Route path="/video-call/:sessionId?" element={
          <VideoCallInterface />
        } />

        <Route path="/voting/:sessionId?" element={<VoteScreen />} />
      </Route>

      <Route path="*" element={<Navigate to={isLoggedIn ? "/lobby" : "/login"} replace />} />
    </Routes>
    </NotificationProvider>
  );
}
