import { useState } from 'react';
import { Header } from './components/Header';
import { FeaturedSessionCard } from './components/FeaturedSessionCard';
import { PreSessionInstructions } from './components/PreSessionInstructions';
import { ChatListPage } from './components/ChatListPage';
import { ChatInterface } from './components/ChatInterface';
import { ProfilePage } from './components/ProfilePage';
import { SignupFlow } from './components/SignupFlow';
import { SignupPage } from './components/SignupPage';
import { VideoWaitingRoom } from './components/VideoWaitingRoom';
import { VideoCallInterface } from './components/VideoCallInterface';
import { VotingInterface } from './components/VotingInterface';
import { PasswordResetFlow } from './components/PasswordResetFlow';
import { SplitChatInterface } from './components/SplitChatInterface';
import { FloatingElements } from './components/ScrapbookDecorations';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { HomePage } from './components/HomePage';
import { CareerVerificationPage } from './components/CareerVerificationPage';
import { SignupSuccessPage } from './components/SignupSuccessPage';

type View = 'home' | 'chatList' | 'chatDetail' | 'profile' | 'signup' | 'signupSuccess' | 'waitingRoom' | 'videoCall' | 'voting' | 'passwordReset' | 'splitChat' | 'login' | 'careerVerification';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [careerVerified, setCareerVerified] = useState(false);
  const [signupNickname, setSignupNickname] = useState<string>('');

  const handleLoginToggle = () => {
    setIsLoggedIn(!isLoggedIn);
  };

  const handleJoin = () => {
    setIsJoined(true);
  };

  const handleCancel = () => {
    setIsJoined(false);
  };

  const handleManage = () => {
    console.log('Managing session...');
  };

  const handleSelectChat = (chatId: number) => {
    setSelectedChatId(chatId);
    setCurrentView('chatDetail');
  };

  const handleNotificationNavigate = (route: string) => {
    setCurrentView(route as View);
  };

  if (currentView === 'chatList') {
    return (
      <ChatListPage
        onSelectChat={handleSelectChat}
        onHomeClick={() => setCurrentView('home')}
        onChatClick={() => setCurrentView('splitChat')}
        onProfileClick={() => setCurrentView('profile')}
        onSignupClick={() => setCurrentView('signup')}
        onPasswordResetClick={() => setCurrentView('passwordReset')}
        isLoggedIn={isLoggedIn}
        onLoginToggle={handleLoginToggle}
        notificationCount={3}
        onNotificationNavigate={handleNotificationNavigate}
      />
    );
  }

  if (currentView === 'chatDetail') {
    return <ChatInterface onBack={() => setCurrentView('chatList')} />;
  }

  if (currentView === 'profile') {
    return (
      <ProfilePage
        onHomeClick={() => setCurrentView('home')}
        onChatClick={() => setCurrentView('splitChat')}
        onProfileClick={() => setCurrentView('profile')}
        onCareerVerifyClick={() => setCurrentView('careerVerification')}
        careerVerified={careerVerified}
        onSignupClick={() => setCurrentView('signup')}
        onPasswordResetClick={() => setCurrentView('passwordReset')}
        isLoggedIn={isLoggedIn}
        onLoginToggle={handleLoginToggle}
        notificationCount={3}
        onNotificationNavigate={handleNotificationNavigate}
      />
    );
  }

  if (currentView === 'careerVerification') {
    return (
      <CareerVerificationPage
        onBack={() => setCurrentView('profile')}
        onNext={() => {
          setCareerVerified(true);
          setCurrentView('profile');
        }}
      />
    );
  }

  if (currentView === 'signup') {
    return (
      <SignupPage
        onComplete={(nickname) => {
          if (nickname) setSignupNickname(nickname);
          setIsLoggedIn(true);
          setCurrentView('signupSuccess');
        }}
        onBack={() => setCurrentView('home')}
        onLogin={() => setCurrentView('login')}
      />
    );
  }

  if (currentView === 'signupSuccess') {
    return (
      <SignupSuccessPage
        nickname={signupNickname}
        onStart={() => setCurrentView('home')}
      />
    );
  }

  if (currentView === 'waitingRoom') {
    return (
      <VideoWaitingRoom
        onClose={() => setCurrentView('home')}
        onEnter={() => setCurrentView('videoCall')}
      />
    );
  }

  if (currentView === 'videoCall') {
    return <VideoCallInterface onExit={() => setCurrentView('voting')} />;
  }

  if (currentView === 'voting') {
    return (
      <VotingInterface
        onSubmit={(selectedIds) => {
          console.log('Voted for:', selectedIds);
          setCurrentView('home');
        }}
        onCancel={() => setCurrentView('home')}
      />
    );
  }

  if (currentView === 'passwordReset') {
    return (
      <PasswordResetFlow
        onClose={() => setCurrentView('home')}
        onLogin={() => {
          setIsLoggedIn(true);
          setCurrentView('home');
        }}
      />
    );
  }

  if (currentView === 'splitChat') {
    return (
      <SplitChatInterface
        onExit={() => setCurrentView('home')}
        onHomeClick={() => setCurrentView('home')}
        onProfileClick={() => setCurrentView('profile')}
        onSignupClick={() => setCurrentView('signup')}
        onPasswordResetClick={() => setCurrentView('passwordReset')}
        isLoggedIn={isLoggedIn}
        onLoginToggle={handleLoginToggle}
        notificationCount={3}
        onNotificationNavigate={handleNotificationNavigate}
      />
    );
  }

  if (currentView === 'login') {
    return (
      <LoginPage
        onLogin={() => {
          setIsLoggedIn(true);
          setCurrentView('home');
        }}
        onSignupClick={() => setCurrentView('signup')}
        onPasswordResetClick={() => setCurrentView('passwordReset')}
        onBack={() => setCurrentView('home')}
      />
    );
  }

  // Show landing page for unauthenticated users
  if (!isLoggedIn) {
    return (
      <LandingPage
        onLogin={() => setCurrentView('login')}
        onSignupClick={() => setCurrentView('signup')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background relative flex flex-col font-body-md pt-20">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginToggle={handleLoginToggle}
        onChatClick={() => setCurrentView('splitChat')}
        onHomeClick={() => setCurrentView('home')}
        onProfileClick={() => setCurrentView('profile')}
        onSignupClick={() => setCurrentView('signup')}
        onPasswordResetClick={() => setCurrentView('passwordReset')}
        notificationCount={3}
        activeTab="home"
        onNotificationNavigate={handleNotificationNavigate}
      />
      
      {currentView === 'home' && (
        <HomePage onJoin={() => setCurrentView('waitingRoom')} />
      )}
    </div>
  );
}
