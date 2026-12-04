import { Redirect } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

/**
 * Ponto de entrada único: decide a rota com base no estado de autenticação.
 * Após confirmar o e-mail, vai direto para a personalização inicial (/setup) ou Home,
 * sem repetir as 3 telas de onboarding que a pessoa já viu antes de criar a conta.
 */
export default function IndexGate() {
  const { user, isEmailVerified, hasSeenOnboarding, pendingPostSignupTour } = useAuth();

  if (!user) {
    return <Redirect href={hasSeenOnboarding ? '/welcome' : '/splash'} />;
  }

  if (!isEmailVerified) {
    return <Redirect href="/verify-email" />;
  }

  if (pendingPostSignupTour) {
    return <Redirect href="/setup" />;
  }

  return <Redirect href="/(tabs)" />;
}
