import { useState, useEffect, useRef, RefObject } from 'react';
import { Client } from '@stomp/stompjs';
import { X, AlertCircle, Smile } from 'lucide-react';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';
import { UserProfilePanel } from './UserProfilePanel';
import {
  ChatMessage,
  getChatMessages,
  getMyUserId,
  markChatRoomAsRead,
  MatchedUser,
  MessagesPage,
} from '../../../api/chat';
import { recordOutgoingChatMessage } from '../../../notifications/chatNotificationSync';

interface ChatWindowProps {
  selectedUser?: MatchedUser;
  stompClient: RefObject<Client | null>;
  isConnected: boolean;
  onExit: () => void;
}

export function ChatWindow({ selectedUser, stompClient, isConnected, onExit }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasNext, setHasNext] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    if (showEmojiPicker) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmojiPicker]);

  const applyPage = (page: MessagesPage) => {
    setNextCursor(page.nextCursor);
    setHasNext(page.hasNext);
    return page.messages;
  };

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      setNextCursor(null);
      setHasNext(false);
      return;
    }

    const loadMessages = async () => {
      try {
        setIsLoadingMessages(true);
        const page = await getChatMessages(selectedUser.roomId);
        setMessages(applyPage(page));
        await markChatRoomAsRead(selectedUser.roomId);
      } catch (error) {
        console.error('Failed to load chat messages', error);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadMessages();
  }, [selectedUser]);

  // 채팅방 입장 시 구독, 퇴장/변경 시 구독 해제
  useEffect(() => {
    const roomId = selectedUser?.roomId;
    if (!roomId || !isConnected) return;
    if (!stompClient.current || !stompClient.current.connected) return;

    const subscribePath = `/sub/chat/room/${roomId}`;
    const subscription = stompClient.current.subscribe(subscribePath, (frame) => {
      const msg = JSON.parse(frame.body);
      const myUserId = getMyUserId();
      const date = new Date(msg.sentAt);
      const sender = String(msg.senderId) === myUserId ? 'me' : 'other';
      const serverMessage: ChatMessage = {
        id: msg.messageId,
        clientMessageId: msg.clientMessageId,
        pending: false,
        text: msg.content,
        sender,
        timestamp: date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
        date: msg.sentAt.slice(0, 10),
        status: msg.readAt ? 'read' : 'sent',
      };

      if (sender === 'other') {
        markChatRoomAsRead(roomId);
      }

      setMessages((prev) => {
        // clientMessageId로 pending 메시지 교체
        const pendingIndex = msg.clientMessageId
          ? prev.findIndex((m) => m.clientMessageId === msg.clientMessageId)
          : -1;
        if (pendingIndex !== -1) {
          const copied = [...prev];
          copied[pendingIndex] = serverMessage;
          return copied;
        }
        // 중복 방지 (messageId 기준)
        if (prev.some((m) => m.id === msg.messageId)) return prev;
        return [...prev, serverMessage];
      });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedUser?.roomId, isConnected]);

  // 위로 스크롤 시 이전 메시지 로드
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;

    const handleScroll = async () => {
      if (el.scrollTop > 100 || isLoadingMore || !hasNext || !nextCursor || !selectedUser) return;

      try {
        setIsLoadingMore(true);
        const prevScrollHeight = el.scrollHeight;
        const page = await getChatMessages(selectedUser.roomId, nextCursor);
        setMessages((prev) => [...page.messages, ...prev]);
        setNextCursor(page.nextCursor);
        setHasNext(page.hasNext);
        // 스크롤 위치 유지
        requestAnimationFrame(() => {
          el.scrollTop = el.scrollHeight - prevScrollHeight;
        });
      } catch (error) {
        console.error('Failed to load more messages', error);
      } finally {
        setIsLoadingMore(false);
      }
    };

    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, [isLoadingMore, hasNext, nextCursor, selectedUser]);

  // 메시지 로드 완료 시 최하단 스크롤
  useEffect(() => {
    if (isLoadingMessages || messages.length === 0) return;
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = messagesContainerRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [isLoadingMessages]);

  // 새 메시지 전송/수신 시 최하단 스크롤
  useEffect(() => {
    if (isLoadingMessages || messages.length === 0) return;
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const handleSend = () => {
    const client = stompClient.current;
    if (!inputValue.trim() || !selectedUser) return;

    if (!client?.connected) {
      alert('채팅 서버에 연결되지 않았습니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    const messageText = inputValue.trim();
    const clientMessageId = crypto.randomUUID();
    const now = new Date();
    const tempMessage: ChatMessage = {
      id: clientMessageId,
      clientMessageId,
      pending: true,
      text: messageText,
      sender: 'me',
      timestamp: now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
      date: now.toISOString().slice(0, 10),
      status: 'sending',
    };

    setInputValue('');
    setMessages((prev) => [...prev, tempMessage]);
    recordOutgoingChatMessage(selectedUser.roomId, messageText);

    client.publish({
      destination: `/pub/chatrooms/${selectedUser.roomId}/messages`,
      body: JSON.stringify({ content: messageText, clientMessageId }),
    });

    // 5초 내 응답 없으면 failed 처리
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.clientMessageId === clientMessageId && msg.pending
            ? { ...msg, pending: false, status: 'failed' }
            : msg
        )
      );
    }, 10000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getDateSeparator = (date: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    if (date === today) return '오늘';
    if (date === yesterday) return '어제';
    return date;
  };

  const shouldShowDateSeparator = (index: number) => {
    if (index === 0) return true;
    return messages[index].date !== messages[index - 1].date;
  };

  const shouldShowTimestamp = (index: number) => {
    const current = messages[index];
    const next = messages[index + 1];
    if (!next) return true;
    return next.sender !== current.sender || next.timestamp !== current.timestamp;
  };

  const getMessageStatus = (status?: string) => {
    switch (status) {
      case 'failed':
        return <AlertCircle className="w-3 h-3 text-red-400" />;
      default:
        return null;
    }
  };

  if (!selectedUser) {
    return (
      <section className="hidden md:flex flex-col w-2/3 bg-surface-container-lowest h-full relative items-center justify-center text-center p-8">
        <div className="w-20 h-20 rounded-full bg-surface-variant flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-4xl text-zinc-400">forum</span>
        </div>
        <h3 className="text-on-surface font-headline-md mb-2">대화를 시작할 상대를 선택해주세요</h3>
        <p className="text-on-surface-variant font-body-md text-sm">
          왼쪽 목록에서 매칭된 상대를 선택하세요
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="flex flex-col w-full md:w-2/3 bg-surface-container-lowest h-full relative overflow-hidden">
        {/* Chat Header */}
        <div className="h-[84px] px-6 border-b border-zinc-200 flex justify-between items-center bg-white w-full z-20 shrink-0">
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-4 hover:opacity-80 transition-opacity"
          >
            <img
              src={selectedUser.image}
              alt={`${selectedUser.name} 프로필`}
              className="w-10 h-10 rounded-full object-cover object-top border-2 border-white flex-shrink-0 shadow-sm"
            />
            <div className="text-left">
              <h2 className="font-label-md text-label-md text-on-surface">{selectedUser.name}</h2>
              <p className="text-xs text-primary-600">프로필 보기</p>
            </div>
          </button>
          
          <div className="flex gap-2">
            <button 
              onClick={onExit}
              className="p-2 rounded-full hover:bg-zinc-100 transition-colors text-on-surface-variant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <UserProfilePanel
          user={selectedUser}
          open={showProfile}
          onOpenChange={setShowProfile}
        />

        {/* Chat Messages Area */}
        <div ref={messagesContainerRef} className="flex-grow overflow-y-auto p-6 bg-zinc-100 flex flex-col gap-3 z-10">
          {isLoadingMessages ? (
            <div className="flex h-full items-center justify-center text-sm text-zinc-500">
              메시지를 불러오는 중입니다...
            </div>
          ) : (
          <>
            <div className="flex-grow" />
            {isLoadingMore && (
              <div className="flex justify-center py-2">
                <span className="text-xs text-zinc-400">이전 메시지를 불러오는 중...</span>
              </div>
            )}
            {messages.map((message, index) => (
            <div key={message.id}>
              {/* Date Separator */}
              {shouldShowDateSeparator(index) && (
                <div className="text-center my-4">
                  <span className="bg-zinc-200 text-on-surface-variant text-xs font-body-md py-1.5 px-4 rounded-full">
                    {getDateSeparator(message.date)}
                  </span>
                </div>
              )}

              {/* Message Bubble */}
              <div className={`flex items-end gap-3 max-w-[70%] ${message.sender === 'me' ? 'self-end flex-row-reverse ml-auto' : ''}`}>
                {message.sender === 'other' && (
                  <img
                    src={selectedUser.image}
                    alt={`${selectedUser.name} 프로필`}
                    className="w-8 h-8 rounded-full object-cover object-top border border-white flex-shrink-0 shadow-sm"
                  />
                )}
                
                <div
                  className={`min-w-0 ${
                    message.sender === 'me'
                      ? 'bg-primary-600 rounded-2xl rounded-br-sm text-white shadow-sm shadow-primary-600/20'
                      : 'bg-white rounded-2xl rounded-bl-sm text-on-surface border border-zinc-200 shadow-sm'
                  } px-4 py-2`}
                >
                  <p className="font-body-md text-sm leading-relaxed break-words">{message.text}</p>
                </div>

                {/* 말풍선 밖 타임스탬프 */}
                {shouldShowTimestamp(index) && (
                  <div className="flex items-center gap-2 flex-shrink-0 self-end pb-1">
                    {message.sender === 'me' && message.status !== 'read' && getMessageStatus(message.status)}
                    <span className="text-xs text-on-surface-variant">{message.timestamp}</span>
                  </div>
                )}
              </div>
            </div>
            ))}
          </>
          )}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-end gap-3 max-w-[70%]">
              <img
                src={selectedUser.image}
                alt={`${selectedUser.name} 프로필`}
                className="w-8 h-8 rounded-full object-cover object-top border border-white flex-shrink-0 shadow-sm"
              />
              <div className="bg-white rounded-2xl rounded-bl-sm border border-zinc-200 p-4 shadow-sm">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Area */}
        <div className="p-4 px-6 bg-surface-container-lowest w-full z-20 shrink-0 sticky bottom-0">
          <div className="flex items-center gap-3">
            <div ref={emojiPickerRef} className="relative flex-grow">
              {showEmojiPicker && (
                <div className="absolute bottom-12 right-0 z-30">
                  <Picker
                    data={data}
                    locale="ko"
                    onEmojiSelect={(emoji: { native: string }) => {
                      setInputValue((prev) => prev + emoji.native);
                      setShowEmojiPicker(false);
                    }}
                  />
                </div>
              )}
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="메시지를 입력하세요..."
                className="w-full pl-4 pr-14 py-3 bg-surface border border-zinc-200 rounded-full font-body-md text-body-md focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 transition-all"
              />
              <button
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors flex items-center justify-center"
              >
                <Smile className="w-6 h-6" />
              </button>
            </div>
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className={`p-3 rounded-full transition-colors shadow-sm flex items-center justify-center ${
                inputValue.trim()
                  ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-primary-600/20'
                  : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-xl">send</span>
            </button>
          </div>
        </div>
      </section>

    </>
  );
}
