import React, { createContext, useCallback, useContext, useEffect, useState, useMemo } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  reload,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../services/firebase';
import { ensureUserProfile, subscribeUserProfile, updateUserProfile } from '../services/firestore';
import { BillingCycle, UserProfile } from '../types/models';

const ONBOARDING_KEY = '@venceu:onboarding_seen';
const PENDING_POST_SIGNUP_TOUR_KEY = '@venceu:pending_post_signup_tour';

// Garante que todos os e-mails de verificação e recuperação de senha sejam enviados em Português (Brasil)
auth.languageCode = 'pt-BR';

export function mapAuthError(error: any): string {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'O endereço de e-mail informado não é válido.';
    case 'auth/user-disabled':
      return 'Esta conta foi desativada.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos. Verifique e tente novamente.';
    case 'auth/email-already-in-use':
      return 'Já existe uma conta cadastrada com este e-mail.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes antes de reenviar.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Verifique sua rede.';
    default:
      return error?.message || 'Não foi possível concluir a operação.';
  }
}

function deriveNameFromUser(u: User): string {
  if (u.displayName && u.displayName.trim()) {
    return u.displayName.trim();
  }
  if (u.email && u.email.includes('@')) {
    const prefix = u.email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    if (prefix) {
      return prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
  }
  return 'Visitante';
}
function checkIsUserVerified(firebaseUser: User | null): boolean {
  if (!firebaseUser) return false;
  if (firebaseUser.emailVerified) return true;
  // Contas autenticadas via Google OAuth já possuem e-mail verificado pelo provedor
  return firebaseUser.providerData.some((p) => p.providerId === 'google.com');
}

interface AuthContextType {
  user: User | null;
  isEmailVerified: boolean;
  profile: UserProfile | null;
  isPlus: boolean;
  initializing: boolean;
  hasSeenOnboarding: boolean;
  pendingPostSignupTour: boolean;
  markOnboardingSeen: () => Promise<void>;
  completePostSignupTour: () => Promise<void>;
  subscribeToPlus: (cycle: BillingCycle) => Promise<void>;
  cancelPlusSubscription: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ emailVerified: boolean }>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogleIdToken: (idToken: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  reloadAndCheckVerification: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [pendingPostSignupTour, setPendingPostSignupTour] = useState(false);

  const initializing = !authReady || !onboardingReady;

  useEffect(() => {
    let profileUnsub: (() => void) | undefined;

    Promise.all([
      AsyncStorage.getItem(ONBOARDING_KEY),
      AsyncStorage.getItem(PENDING_POST_SIGNUP_TOUR_KEY),
    ])
      .then(([seenVal, tourVal]) => {
        if (seenVal === 'true') setHasSeenOnboarding(true);
        if (tourVal === 'true') setPendingPostSignupTour(true);
      })
      .catch(() => {})
      .finally(() => {
        setOnboardingReady(true);
      });

    const authUnsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (profileUnsub) {
        profileUnsub();
        profileUnsub = undefined;
      }

      if (!firebaseUser) {
        setUser(null);
        setIsEmailVerified(false);
        setProfile(null);
        setHasSeenOnboarding(false);
        setPendingPostSignupTour(false);
        try {
          await AsyncStorage.multiRemove([ONBOARDING_KEY, PENDING_POST_SIGNUP_TOUR_KEY]);
        } catch {}
        setAuthReady(true);
        return;
      }

      try {
        // Verifica no servidor do Firebase se a conta ainda existe (caso tenha sido deletada no Console)
        await reload(firebaseUser);
      } catch (err: any) {
        const code = err?.code || '';
        if (
          code === 'auth/user-not-found' ||
          code === 'auth/user-token-expired' ||
          code === 'auth/invalid-user-token' ||
          code === 'auth/user-disabled'
        ) {
          await firebaseSignOut(auth).catch(() => {});
          setUser(null);
          setIsEmailVerified(false);
          setProfile(null);
          setHasSeenOnboarding(false);
          setPendingPostSignupTour(false);
          try {
            await AsyncStorage.multiRemove([ONBOARDING_KEY, PENDING_POST_SIGNUP_TOUR_KEY]);
          } catch {}
          setAuthReady(true);
          return;
        }
      }

      setUser(firebaseUser);
      setIsEmailVerified(checkIsUserVerified(firebaseUser));
      setAuthReady(true);

      const bestName = deriveNameFromUser(firebaseUser);
      ensureUserProfile({
        uid: firebaseUser.uid,
        displayName: bestName,
        email: firebaseUser.email || '',
      })
        .then(() => {
          profileUnsub = subscribeUserProfile(firebaseUser.uid, (p) => {
            setProfile(p);
          });
        })
        .catch((err) => {
          console.warn('Erro ao carregar perfil:', err);
        });
    });

    return () => {
      authUnsub();
      if (profileUnsub) profileUnsub();
    };
  }, []);

  const markOnboardingSeen = useCallback(async () => {
    setHasSeenOnboarding(true);
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {}
    if (user) {
      try {
        await updateUserProfile(user.uid, { onboardingCompleted: true });
      } catch {}
    }
  }, [user]);

  const completePostSignupTour = useCallback(async () => {
    setPendingPostSignupTour(false);
    setHasSeenOnboarding(true);
    try {
      await AsyncStorage.setItem(PENDING_POST_SIGNUP_TOUR_KEY, 'false');
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {}
    if (user) {
      try {
        await updateUserProfile(user.uid, { onboardingCompleted: true });
      } catch {}
    }
  }, [user]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    auth.languageCode = 'pt-BR';
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await reload(cred.user);
    const verified = checkIsUserVerified(cred.user);
    setIsEmailVerified(verified);

    if (!verified) {
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Ignora erro de rate-limit caso já tenha enviado recentemente
      }
    }

    return { emailVerified: verified };
  }, []);

  const signUpWithEmail = useCallback(async (name: string, email: string, password: string) => {
    auth.languageCode = 'pt-BR';
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = name.trim();
    // Criamos o perfil no Firestore IMEDIATAMENTE com o nome digitado para evitar que onAuthStateChanged grave 'Usuário' antes do updateProfile terminar
    await ensureUserProfile({
      uid: cred.user.uid,
      displayName: trimmedName || deriveNameFromUser(cred.user),
      email: cred.user.email || email.trim(),
    });
    if (trimmedName) {
      await updateProfile(cred.user, { displayName: trimmedName });
      await updateUserProfile(cred.user.uid, { displayName: trimmedName }).catch(() => {});
    }
    setUser(auth.currentUser);

    // Marca que assim que o cadastro for confirmado, deve exibir a apresentação do app + personalização inicial
    setPendingPostSignupTour(true);
    try {
      await AsyncStorage.setItem(PENDING_POST_SIGNUP_TOUR_KEY, 'true');
    } catch {}

    setIsEmailVerified(false);

    // Envia o e-mail de confirmação de cadastro em PT-BR
    try {
      await sendEmailVerification(cred.user);
    } catch (err) {
      console.warn('Aviso ao enviar e-mail de verificação:', err);
    }
  }, []);

  const signInWithGoogleIdToken = useCallback(async (idToken: string) => {
    const credential = GoogleAuthProvider.credential(idToken);
    const cred = await signInWithCredential(auth, credential);
    setIsEmailVerified(true);
    await ensureUserProfile({
      uid: cred.user.uid,
      displayName: cred.user.displayName || 'Usuário Google',
      email: cred.user.email || '',
    });
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Nenhuma conta pendente de verificação.');
    auth.languageCode = 'pt-BR';
    await sendEmailVerification(auth.currentUser);
  }, []);

  const reloadAndCheckVerification = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await reload(auth.currentUser);
      const verified = checkIsUserVerified(auth.currentUser);
      setUser(auth.currentUser);
      setIsEmailVerified(verified);
      return verified;
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/user-not-found' ||
        code === 'auth/user-token-expired' ||
        code === 'auth/invalid-user-token'
      ) {
        await firebaseSignOut(auth).catch(() => {});
        setUser(null);
        setIsEmailVerified(false);
        setProfile(null);
        setHasSeenOnboarding(false);
        setPendingPostSignupTour(false);
        await AsyncStorage.multiRemove([ONBOARDING_KEY, PENDING_POST_SIGNUP_TOUR_KEY]).catch(() => {});
        return false;
      }
      throw err;
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    auth.languageCode = 'pt-BR';
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signOut = useCallback(async () => {
    setIsEmailVerified(false);
    await firebaseSignOut(auth);
  }, []);

  const isPlus = profile?.planTier === 'plus';

  const subscribeToPlus = useCallback(
    async (cycle: BillingCycle) => {
      if (!user) throw new Error('Usuário não autenticado.');
      const renewsAt = new Date();
      if (cycle === 'yearly') {
        renewsAt.setFullYear(renewsAt.getFullYear() + 1);
      } else {
        renewsAt.setMonth(renewsAt.getMonth() + 1);
      }
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              planTier: 'plus',
              billingCycle: cycle,
              planRenewsAt: renewsAt,
            }
          : prev
      );
      await updateUserProfile(user.uid, {
        planTier: 'plus',
        billingCycle: cycle,
        planRenewsAt: renewsAt,
      });
    },
    [user]
  );

  const cancelPlusSubscription = useCallback(async () => {
    if (!user) throw new Error('Usuário não autenticado.');
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            planTier: 'free',
            billingCycle: null,
            planRenewsAt: null,
          }
        : prev
    );
    await updateUserProfile(user.uid, {
      planTier: 'free',
      billingCycle: null,
      planRenewsAt: null,
    });
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      isEmailVerified,
      profile,
      isPlus,
      initializing,
      hasSeenOnboarding,
      pendingPostSignupTour,
      markOnboardingSeen,
      completePostSignupTour,
      subscribeToPlus,
      cancelPlusSubscription,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogleIdToken,
      resendVerificationEmail,
      reloadAndCheckVerification,
      sendPasswordReset,
      signOut,
    }),
    [
      user,
      isEmailVerified,
      profile,
      isPlus,
      initializing,
      hasSeenOnboarding,
      pendingPostSignupTour,
      markOnboardingSeen,
      completePostSignupTour,
      subscribeToPlus,
      cancelPlusSubscription,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogleIdToken,
      resendVerificationEmail,
      reloadAndCheckVerification,
      sendPasswordReset,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
