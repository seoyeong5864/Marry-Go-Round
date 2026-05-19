// 채팅 알림 폴링 스냅샷·본인 발신 메시지 추적 (자기 메시지 알림 방지)
type RoomSnapshot = {
  unreadCount: number;
  lastMessage: string;
};

const OWN_MSG_TTL_MS = 5 * 60_000;
const OWN_MSG_STORAGE_KEY = 'a102_chat_own_last_messages';

const snapshotByRoom: Record<string, RoomSnapshot> = {};
let suppressNextPollNotify = false;

type OwnMessageEntry = { text: string; at: number };

function readOwnMessages(): Record<string, OwnMessageEntry> {
  try {
    const raw = sessionStorage.getItem(OWN_MSG_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, OwnMessageEntry>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeOwnMessages(data: Record<string, OwnMessageEntry>) {
  sessionStorage.setItem(OWN_MSG_STORAGE_KEY, JSON.stringify(data));
}

export function recordOutgoingChatMessage(roomId: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const data = readOwnMessages();
  data[roomId] = { text: trimmed, at: Date.now() };
  writeOwnMessages(data);

  const prev = snapshotByRoom[roomId];
  snapshotByRoom[roomId] = {
    unreadCount: prev?.unreadCount ?? 0,
    lastMessage: trimmed,
  };
}

export function isOwnRecentLastMessage(roomId: string, lastMessage: string): boolean {
  const trimmed = lastMessage.trim();
  if (!trimmed) return false;

  const entry = readOwnMessages()[roomId];
  if (!entry) return false;
  if (Date.now() - entry.at > OWN_MSG_TTL_MS) return false;
  return entry.text === trimmed;
}

export function getChatRoomSnapshot(roomId: string): RoomSnapshot | undefined {
  return snapshotByRoom[roomId];
}

export function setChatRoomSnapshot(roomId: string, snapshot: RoomSnapshot) {
  snapshotByRoom[roomId] = snapshot;
}

export function applyChatRoomSnapshotsFromApi(
  rooms: Array<{ roomId: string; unreadCount: number; lastMessage: string }>,
) {
  for (const room of rooms) {
    snapshotByRoom[room.roomId] = {
      unreadCount: room.unreadCount,
      lastMessage: room.lastMessage,
    };
  }
}

export function suppressNextChatNotificationPoll() {
  suppressNextPollNotify = true;
}

export function consumeSuppressNextChatNotificationPoll(): boolean {
  if (!suppressNextPollNotify) return false;
  suppressNextPollNotify = false;
  return true;
}

export async function quietSyncChatSnapshots(fetchRooms: () => Promise<
  Array<{ roomId: string; unreadCount: number; lastMessage: string }>
>) {
  try {
    const rooms = await fetchRooms();
    applyChatRoomSnapshotsFromApi(rooms);
  } catch (error) {
    console.error('Quiet chat snapshot sync failed', error);
  }
}
