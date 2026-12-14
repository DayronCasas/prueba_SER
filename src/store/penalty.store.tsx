import { router } from "expo-router";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";

import { PenaltyBlockedScreen } from "@/src/components/ui/penalty/penalty-blocked-screen";
import { PenaltyWarningModal } from "@/src/components/ui/penalty/penalty-warning-modal";
import { ACCOUNT_SYNC_INTERVAL_MS } from "@/src/constants/config";
import { useAuth } from "@/src/hooks/use-auth";
import { ApiError, penaltyRequest } from "@/src/services/api";
import type { AccountBlockInfo, PenaltyApiResponse, PenaltyState } from "@/src/types";
import { clearPendingAccountBlock, setPendingAccountBlock } from "@/src/utils/account-block-storage";
import {
  buildAccountBlockFromStatus,
  buildPenaltyStateFromApi,
  fallbackAccountBlockFrom403,
  parseAccountAccessError,
  penaltyWarningKey,
  shouldBlockAccess,
  shouldShowWarning,
} from "@/src/utils/penalty";
import { getDismissedWarningKey, setDismissedWarningKey } from "@/src/utils/penalty-storage";

type PenaltyContextValue = {
  penalty: PenaltyState;
  accessAllowed: boolean;
  refreshing: boolean;
  initialSyncDone: boolean;
  accountBlock: AccountBlockInfo | null;
  refreshPenalty: () => Promise<void>;
};

const INITIAL_PENALTY: PenaltyApiResponse = {
  penaltyLevel: 0,
  levelLabel: "Sin castigo",
  accumulatedWarnings: 0,
  temporaryBlockEndDate: null,
  permanentlySuspended: false,
  lastPenaltyReason: null,
  blockActive: false,
  accessAllowed: true,
};

const initialPenaltyState = () => buildPenaltyStateFromApi(INITIAL_PENALTY);

/** Se consume con `usePenalty`. */
export const PenaltyContext = createContext<PenaltyContextValue | null>(null);

export function PenaltyProvider({ children }: PropsWithChildren) {
  const { token, isAuthenticated, logout } = useAuth();
  const [penalty, setPenalty] = useState(initialPenaltyState);
  const [dismissedWarningKey, setDismissedWarningKeyState] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [initialSyncDone, setInitialSyncDone] = useState(false);
  const [accountBlock, setAccountBlock] = useState<AccountBlockInfo | null>(null);
  const exitingRef = useRef(false);
  const syncingRef = useRef(false);

  const applyAccountBlock = useCallback((info: AccountBlockInfo) => {
    setAccountBlock(info);
    void setPendingAccountBlock(info);
  }, []);

  const exitBlockedSession = useCallback(async () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    // El usuario ya vio y aceptó el bloqueo aquí: se limpia el bloqueo persistido
    // para que no se vuelva a mostrar al llegar a la pantalla de login.
    await clearPendingAccountBlock();
    setAccountBlock(null);
    logout();
    router.replace("/");
  }, [logout]);

  const syncAccount = useCallback(async () => {
    if (!token || syncingRef.current || exitingRef.current) {
      if (!token) {
        setInitialSyncDone(true);
      }
      return;
    }

    syncingRef.current = true;
    setRefreshing(true);

    try {
      const penaltyApi = await penaltyRequest(token);
      const status = buildPenaltyStateFromApi(penaltyApi);

      setPenalty(status);

      if (shouldBlockAccess(status)) {
        applyAccountBlock(buildAccountBlockFromStatus(status));
        return;
      }

      setAccountBlock(null);
      void clearPendingAccountBlock();
    } catch (error) {
      const status = error instanceof ApiError ? error.status : null;
      const message = error instanceof Error ? error.message : "";

      if (status === 403) {
        const block =
          parseAccountAccessError(message) ?? fallbackAccountBlockFrom403(message);
        applyAccountBlock(block);
        return;
      }

      if (status === 401) {
        const block = parseAccountAccessError(message);
        if (block) {
          applyAccountBlock(block);
        }
      }

      if (__DEV__) {
        console.warn("[castigo] syncAccount falló:", status ?? "network", message || error);
      }
    } finally {
      syncingRef.current = false;
      setRefreshing(false);
      setInitialSyncDone(true);
    }
  }, [applyAccountBlock, token]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setPenalty(initialPenaltyState());
      setInitialSyncDone(false);
      exitingRef.current = false;
      return;
    }

    setInitialSyncDone(false);
    void syncAccount();
    void getDismissedWarningKey().then(setDismissedWarningKeyState);
  }, [isAuthenticated, syncAccount, token]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (intervalId) return;
      intervalId = setInterval(() => {
        void syncAccount();
      }, ACCOUNT_SYNC_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (!intervalId) return;
      clearInterval(intervalId);
      intervalId = null;
    };

    const handleAppState = (state: string) => {
      if (state === "active") {
        void syncAccount();
        startPolling();
      } else {
        stopPolling();
      }
    };

    if (AppState.currentState === "active") {
      startPolling();
    }

    const subscription = AppState.addEventListener("change", handleAppState);

    return () => {
      stopPolling();
      subscription.remove();
    };
  }, [isAuthenticated, syncAccount, token]);

  const dismissWarning = useCallback(async () => {
    const key = penaltyWarningKey(penalty);
    await setDismissedWarningKey(key);
    setDismissedWarningKeyState(key);
  }, [penalty]);

  const showWarningModal =
    isAuthenticated &&
    !accountBlock &&
    shouldShowWarning(penalty) &&
    penaltyWarningKey(penalty) !== dismissedWarningKey;

  const blockedVisible = isAuthenticated && accountBlock != null;
  const accessAllowed = penalty.accessAllowed && !accountBlock;

  const value = useMemo<PenaltyContextValue>(
    () => ({
      penalty,
      accessAllowed,
      refreshing,
      initialSyncDone,
      accountBlock,
      refreshPenalty: syncAccount,
    }),
    [accountBlock, accessAllowed, penalty, initialSyncDone, refreshing, syncAccount],
  );

  return (
    <PenaltyContext.Provider value={value}>
      {children}
      <PenaltyWarningModal penalty={penalty} onDismiss={dismissWarning} visible={showWarningModal} />
      <PenaltyBlockedScreen
        authError={accountBlock}
        penalty={penalty}
        onAction={() => {
          void exitBlockedSession();
        }}
        visible={blockedVisible}
      />
    </PenaltyContext.Provider>
  );
}
