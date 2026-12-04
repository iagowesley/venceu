import { useEffect, useRef, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { Alert, Platform } from 'react-native';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../services/firebase';
import { ensureUserProfile } from '../services/firestore';
import { useAuth, mapAuthError } from '../contexts/AuthContext';

WebBrowser.maybeCompleteAuthSession();

const DEFAULT_WEB_CLIENT_ID =
  '703766494085-id5not1kk0rp7ng623q0ms33ggeb2tn6.apps.googleusercontent.com';

const DEFAULT_ANDROID_CLIENT_ID =
  '703766494085-9d1edesn8hgvdmta8r926kshukcoo5m1.apps.googleusercontent.com';

const DEFAULT_IOS_CLIENT_ID =
  '703766494085-bb8d6m0q2qtcgjqgd1km0td0ekrj4914.apps.googleusercontent.com';

const DEFAULT_IOS_REVERSED_CLIENT_ID =
  'com.googleusercontent.apps.703766494085-bb8d6m0q2qtcgjqgd1km0td0ekrj4914';

const WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || DEFAULT_WEB_CLIENT_ID;
const IOS_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || DEFAULT_IOS_CLIENT_ID;
const ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || DEFAULT_ANDROID_CLIENT_ID;

export function useGoogleAuth() {
  const { signInWithGoogleIdToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const handledTokenRef = useRef<string | null>(null);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: WEB_CLIENT_ID,
    webClientId: WEB_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
    androidClientId: ANDROID_CLIENT_ID,
    redirectUri:
      Platform.OS === 'ios'
        ? `${DEFAULT_IOS_REVERSED_CLIENT_ID}:/oauthredirect`
        : undefined,
    selectAccount: true,
  });

  useEffect(() => {
    if (!response) return;

    if (response.type === 'success') {
      const idToken =
        response.params?.id_token || response.authentication?.idToken;
      if (idToken && handledTokenRef.current !== idToken) {
        handledTokenRef.current = idToken;
        signInWithGoogleIdToken(idToken)
          .catch((err) => {
            Alert.alert('Erro no login com Google', mapAuthError(err));
          })
          .finally(() => {
            setLoading(false);
          });
      }
    } else if (response.type === 'error') {
      const errCode = response.error?.code || '';
      const errDesc = response.error?.message || '';
      if (
        errCode === 'access_denied' ||
        errDesc.toLowerCase().includes('access_denied') ||
        errDesc.toLowerCase().includes('unauthorized')
      ) {
        Alert.alert(
          'Liberar acesso público no Google Cloud',
          'Para permitir login com qualquer e-mail do Google (fora dos usuários de teste), acesse Google Cloud Console → APIs e Serviços → Tela de permissão OAuth (OAuth consent screen) do projeto "venceu-3990f" e clique em "Publicar aplicativo" (Publish App / Em produção).'
        );
      } else {
        Alert.alert(
          'Erro no login com Google',
          errDesc || 'Não foi possível autenticar com o Google.'
        );
      }
      Promise.resolve().then(() => setLoading(false));
    } else if (response.type === 'cancel' || response.type === 'dismiss') {
      Promise.resolve().then(() => setLoading(false));
    }
  }, [response, signInWithGoogleIdToken]);

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      // No navegador Web, signInWithPopup do Firebase funciona para qualquer conta Google sem exigir redirect URI extra
      if (Platform.OS === 'web') {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        const cred = await signInWithPopup(auth, provider);
        await ensureUserProfile({
          uid: cred.user.uid,
          displayName: cred.user.displayName || 'Visitante',
          email: cred.user.email || '',
        });
        setLoading(false);
        return;
      }

      const result = await promptAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        setLoading(false);
      }
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Erro no login com Google', mapAuthError(err));
    }
  };

  return {
    signInWithGoogle,
    loading,
    disabled: !request && Platform.OS !== 'web',
    isConfigured: true,
  };
}
