import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import {
  subscribeExpirations,
  subscribeHistory,
  createExpiration,
  updateExpiration,
  deleteExpiration,
  completeOrRenewExpiration,
} from '../services/firestore';
import {
  CreateExpirationInput,
  ExpirationRecord,
  HistoryRecord,
} from '../types/models';
import { getExpirationStatus } from '../utils/formatters';

interface ExpirationsContextType {
  expirations: ExpirationRecord[];
  activeExpirations: ExpirationRecord[];
  history: HistoryRecord[];
  clearedNotificationIds: string[];
  clearAllNotifications: () => Promise<void>;
  loading: boolean;
  stats: {
    totalActive: number;
    onTrackCount: number;
    upcomingCount: number;
    overdueCount: number;
    monthlyTotalBRL: number;
  };
  addItem: (input: CreateExpirationInput) => Promise<string>;
  updateItem: (id: string, input: Partial<CreateExpirationInput>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  completeItem: (item: ExpirationRecord, mode?: 'complete' | 'renew') => Promise<{ nextDueDate: Date | null }>;
}

const ExpirationsContext = createContext<ExpirationsContextType | undefined>(undefined);

export const ExpirationsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [clearedNotificationIds, setClearedNotificationIds] = useState<string[]>([]);
  const [expirationsState, setExpirationsState] = useState<{
    uid: string | null;
    items: ExpirationRecord[];
    history: HistoryRecord[];
    loaded: boolean;
  }>({
    uid: null,
    items: [],
    history: [],
    loaded: false,
  });

  useEffect(() => {
    const uid = user?.uid ?? null;
    if (!uid) return;

    AsyncStorage.getItem(`@venceu:cleared_notifs:${uid}`)
      .then((raw) => {
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) setClearedNotificationIds(parsed);
          } catch {}
        } else {
          setClearedNotificationIds([]);
        }
      })
      .catch(() => {});

    const unsubExp = subscribeExpirations(
      uid,
      (items) => {
        setExpirationsState((prev) => ({
          uid,
          items,
          history: prev.uid === uid ? prev.history : [],
          loaded: true,
        }));
      },
      () => {
        setExpirationsState((prev) => ({
          ...prev,
          uid,
          loaded: true,
        }));
      }
    );

    const unsubHist = subscribeHistory(uid, (records) => {
      setExpirationsState((prev) => ({
        uid,
        items: prev.uid === uid ? prev.items : [],
        history: records,
        loaded: prev.uid === uid ? prev.loaded : true,
      }));
    });

    return () => {
      unsubExp();
      unsubHist();
    };
  }, [user?.uid]);

  const uid = user?.uid ?? null;
  const expirations = useMemo(
    () => (uid && expirationsState.uid === uid ? expirationsState.items : []),
    [uid, expirationsState]
  );
  const history = useMemo(
    () => (uid && expirationsState.uid === uid ? expirationsState.history : []),
    [uid, expirationsState]
  );
  const loading = Boolean(uid) && (expirationsState.uid !== uid || !expirationsState.loaded);

  const activeExpirations = useMemo(
    () => expirations.filter((e) => e.status === 'active'),
    [expirations]
  );

  const stats = useMemo(() => {
    let onTrackCount = 0;
    let upcomingCount = 0;
    let overdueCount = 0;
    let monthlyTotalBRL = 0;

    for (const item of activeExpirations) {
      const { badgeStatus } = getExpirationStatus(item.dueDate, item.status);
      if (badgeStatus === 'error') overdueCount += 1;
      else if (badgeStatus === 'warning') upcomingCount += 1;
      else onTrackCount += 1;

      if (typeof item.amount === 'number') {
        monthlyTotalBRL += item.amount;
      }
    }

    return {
      totalActive: activeExpirations.length,
      onTrackCount,
      upcomingCount,
      overdueCount,
      monthlyTotalBRL,
    };
  }, [activeExpirations]);

  const clearAllNotifications = useCallback(async () => {
    const allIds = expirations.map((e) => e.id);
    let nextIds: string[] = [];
    setClearedNotificationIds((prev) => {
      nextIds = Array.from(new Set([...prev, ...allIds]));
      return nextIds;
    });
    if (uid) {
      try {
        await AsyncStorage.setItem(
          `@venceu:cleared_notifs:${uid}`,
          JSON.stringify(nextIds.length > 0 ? nextIds : allIds)
        );
      } catch {}
    }
  }, [expirations, uid]);

  const addItem = useCallback(
    async (input: CreateExpirationInput) => {
      if (!uid) throw new Error('Usuário não autenticado.');
      return createExpiration(uid, input);
    },
    [uid]
  );

  const updateItem = useCallback(
    async (id: string, input: Partial<CreateExpirationInput>) => {
      if (!uid) throw new Error('Usuário não autenticado.');
      return updateExpiration(uid, id, input);
    },
    [uid]
  );

  const removeItem = useCallback(
    async (id: string) => {
      if (!uid) throw new Error('Usuário não autenticado.');
      return deleteExpiration(uid, id);
    },
    [uid]
  );

  const completeItem = useCallback(
    async (item: ExpirationRecord, mode: 'complete' | 'renew' = 'complete') => {
      if (!uid) throw new Error('Usuário não autenticado.');
      return completeOrRenewExpiration(uid, item, mode);
    },
    [uid]
  );

  const value = useMemo(
    () => ({
      expirations,
      activeExpirations,
      history,
      clearedNotificationIds,
      clearAllNotifications,
      loading,
      stats,
      addItem,
      updateItem,
      removeItem,
      completeItem,
    }),
    [
      expirations,
      activeExpirations,
      history,
      clearedNotificationIds,
      clearAllNotifications,
      loading,
      stats,
      addItem,
      updateItem,
      removeItem,
      completeItem,
    ]
  );

  return (
    <ExpirationsContext.Provider value={value}>
      {children}
    </ExpirationsContext.Provider>
  );
};

export function useExpirations(): ExpirationsContextType {
  const ctx = useContext(ExpirationsContext);
  if (!ctx) throw new Error('useExpirations must be used within ExpirationsProvider');
  return ctx;
}
