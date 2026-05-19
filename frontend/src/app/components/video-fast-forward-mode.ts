const FAST_FORWARD_DURATION_SECONDS = 10;
const FAST_FORWARD_MAX_ROUNDS = 2;

const isDev = Boolean((import.meta as any).env?.DEV);

export const isFastForwardMockMode = false
export const fastForwardDurationSeconds = FAST_FORWARD_DURATION_SECONDS;
export const fastForwardMaxRounds = FAST_FORWARD_MAX_ROUNDS;

const getRoundStorageKey = (sessionId: string) => `fast-forward-round:${sessionId}`;

export const getFastForwardRound = (sessionId: string) => {
  const savedRound = Number(window.sessionStorage.getItem(getRoundStorageKey(sessionId)));

  if (!Number.isFinite(savedRound) || savedRound < 1) {
    return 1;
  }

  return Math.min(savedRound, FAST_FORWARD_MAX_ROUNDS);
};

export const setFastForwardRound = (sessionId: string, round: number) => {
  window.sessionStorage.setItem(
    getRoundStorageKey(sessionId),
    String(Math.min(Math.max(round, 1), FAST_FORWARD_MAX_ROUNDS)),
  );
};

export const resetFastForwardRound = (sessionId: string) => {
  window.sessionStorage.removeItem(getRoundStorageKey(sessionId));
};

