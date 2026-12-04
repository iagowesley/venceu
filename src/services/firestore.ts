import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  BillingCycle,
  CategoryId,
  CreateExpirationInput,
  ExpirationRecord,
  HistoryRecord,
  PlanTier,
  ReminderId,
  ThemePreference,
  UserProfile,
} from '../types/models';
import { computeNextDueDate } from '../utils/formatters';

function toDate(value: unknown, fallback = new Date()): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return fallback;
}

export async function ensureUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', params.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data();
    const existingName = data.displayName;
    const resolvedName =
      existingName && existingName !== 'Usuário'
        ? existingName
        : params.displayName && params.displayName !== 'Usuário'
        ? params.displayName
        : existingName || params.displayName;

    if (resolvedName && resolvedName !== existingName) {
      await updateDoc(userRef, {
        displayName: resolvedName,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }

    return {
      uid: params.uid,
      displayName: resolvedName,
      email: data.email || params.email,
      onboardingCompleted: Boolean(data.onboardingCompleted),
      notificationsEnabled: Boolean(data.notificationsEnabled),
      theme: (data.theme as ThemePreference) || 'system',
      focusCategories: (data.focusCategories as CategoryId[]) || [],
      defaultReminders: (data.defaultReminders as ReminderId[]) || ['3_days', 'same_day'],
      planTier: data.planTier === 'plus' ? 'plus' : 'free',
      billingCycle:
        data.billingCycle === 'monthly' || data.billingCycle === 'yearly'
          ? (data.billingCycle as BillingCycle)
          : null,
      planRenewsAt: data.planRenewsAt ? toDate(data.planRenewsAt) : null,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  }

  const safeName = (params.displayName || params.email.split('@')[0] || 'Usuário').slice(0, 80);
  const newDoc = {
    displayName: safeName,
    email: params.email.slice(0, 254),
    onboardingCompleted: false,
    notificationsEnabled: false,
    theme: 'system' as ThemePreference,
    focusCategories: ['bills', 'subscriptions', 'documents'] as CategoryId[],
    defaultReminders: ['3_days', 'same_day'] as ReminderId[],
    planTier: 'free' as PlanTier,
    billingCycle: null,
    planRenewsAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, newDoc);

  return {
    uid: params.uid,
    displayName: safeName,
    email: params.email,
    onboardingCompleted: false,
    notificationsEnabled: false,
    theme: 'system',
    focusCategories: ['bills', 'subscriptions', 'documents'],
    defaultReminders: ['3_days', 'same_day'],
    planTier: 'free',
    billingCycle: null,
    planRenewsAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      onData({
        uid,
        displayName: data.displayName || 'Usuário',
        email: data.email || '',
        onboardingCompleted: Boolean(data.onboardingCompleted),
        notificationsEnabled: Boolean(data.notificationsEnabled),
        theme: (data.theme as ThemePreference) || 'system',
        focusCategories: (data.focusCategories as CategoryId[]) || [],
        defaultReminders: (data.defaultReminders as ReminderId[]) || ['3_days', 'same_day'],
        planTier: data.planTier === 'plus' ? 'plus' : 'free',
        billingCycle:
          data.billingCycle === 'monthly' || data.billingCycle === 'yearly'
            ? (data.billingCycle as BillingCycle)
            : null,
        planRenewsAt: data.planRenewsAt ? toDate(data.planRenewsAt) : null,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      });
    },
    (err) => onError?.(err)
  );
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'onboardingCompleted'
      | 'notificationsEnabled'
      | 'theme'
      | 'focusCategories'
      | 'defaultReminders'
      | 'planTier'
      | 'billingCycle'
      | 'planRenewsAt'
    >
  >
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const payload: Record<string, unknown> = {
    ...updates,
    updatedAt: serverTimestamp(),
  };
  if (updates.planRenewsAt instanceof Date) {
    payload.planRenewsAt = Timestamp.fromDate(updates.planRenewsAt);
  }
  await updateDoc(userRef, payload);
}

// Real-time listener for expirations ordered by dueDate ascending so Dashboard, Calendar, Wallet, and List stay in sync.
export function subscribeExpirations(
  uid: string,
  onData: (items: ExpirationRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', uid, 'expirations'),
    orderBy('dueDate', 'asc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ExpirationRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          category: data.category as CategoryId,
          dueDate: toDate(data.dueDate),
          amount: typeof data.amount === 'number' ? data.amount : null,
          recurrence: data.recurrence,
          reminders: Array.isArray(data.reminders) ? data.reminders : [],
          notes: data.notes ?? null,
          provider: data.provider ?? null,
          documentNumber: data.documentNumber ?? null,
          showInWallet: Boolean(data.showInWallet),
          status: data.status === 'completed' ? 'completed' : 'active',
          completedAt: data.completedAt ? toDate(data.completedAt) : null,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export async function createExpiration(
  uid: string,
  input: CreateExpirationInput
): Promise<string> {
  const colRef = collection(db, 'users', uid, 'expirations');
  const docRef = await addDoc(colRef, {
    title: input.title.trim().slice(0, 120),
    category: input.category,
    dueDate: Timestamp.fromDate(input.dueDate),
    amount: input.amount ?? null,
    recurrence: input.recurrence,
    reminders: input.reminders.slice(0, 6),
    notes: input.notes?.trim() ? input.notes.trim().slice(0, 1000) : null,
    provider: input.provider?.trim() ? input.provider.trim().slice(0, 120) : null,
    documentNumber: input.documentNumber?.trim()
      ? input.documentNumber.trim().slice(0, 64)
      : null,
    showInWallet: Boolean(input.showInWallet),
    status: 'active',
    completedAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateExpiration(
  uid: string,
  expirationId: string,
  input: Partial<CreateExpirationInput>
): Promise<void> {
  const ref = doc(db, 'users', uid, 'expirations', expirationId);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (input.title !== undefined) payload.title = input.title.trim().slice(0, 120);
  if (input.category !== undefined) payload.category = input.category;
  if (input.dueDate !== undefined) payload.dueDate = Timestamp.fromDate(input.dueDate);
  if (input.amount !== undefined) payload.amount = input.amount;
  if (input.recurrence !== undefined) payload.recurrence = input.recurrence;
  if (input.reminders !== undefined) payload.reminders = input.reminders.slice(0, 6);
  if (input.notes !== undefined) {
    payload.notes = input.notes?.trim() ? input.notes.trim().slice(0, 1000) : null;
  }
  if (input.provider !== undefined) {
    payload.provider = input.provider?.trim() ? input.provider.trim().slice(0, 120) : null;
  }
  if (input.documentNumber !== undefined) {
    payload.documentNumber = input.documentNumber?.trim()
      ? input.documentNumber.trim().slice(0, 64)
      : null;
  }
  if (input.showInWallet !== undefined) payload.showInWallet = Boolean(input.showInWallet);

  await updateDoc(ref, payload);
}

export async function deleteExpiration(
  uid: string,
  expirationId: string
): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'expirations', expirationId));
}

export async function completeOrRenewExpiration(
  uid: string,
  item: ExpirationRecord,
  mode: 'complete' | 'renew' = 'complete'
): Promise<{ nextDueDate: Date | null }> {
  const ref = doc(db, 'users', uid, 'expirations', item.id);
  const nextDate = computeNextDueDate(item.dueDate, item.recurrence);

  if (nextDate && (mode === 'renew' || item.recurrence !== 'none')) {
    await updateDoc(ref, {
      dueDate: Timestamp.fromDate(nextDate),
      status: 'active',
      completedAt: null,
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(ref, {
      status: 'completed',
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await addDoc(collection(db, 'users', uid, 'history'), {
    expirationId: item.id,
    title: item.title,
    category: item.category,
    amount: item.amount ?? null,
    action: nextDate ? 'renewed' : item.amount ? 'paid' : 'completed',
    previousDueDate: Timestamp.fromDate(item.dueDate),
    nextDueDate: nextDate ? Timestamp.fromDate(nextDate) : null,
    createdAt: serverTimestamp(),
  });

  return { nextDueDate: nextDate };
}

export function subscribeHistory(
  uid: string,
  onData: (items: HistoryRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', uid, 'history'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: HistoryRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          expirationId: data.expirationId,
          title: data.title,
          category: data.category as CategoryId,
          amount: typeof data.amount === 'number' ? data.amount : null,
          action: data.action,
          previousDueDate: toDate(data.previousDueDate),
          nextDueDate: data.nextDueDate ? toDate(data.nextDueDate) : null,
          createdAt: toDate(data.createdAt),
        };
      });
      onData(records);
    },
    (err) => onError?.(err)
  );
}
