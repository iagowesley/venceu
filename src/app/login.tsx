import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import {
  CaretLeft,
  Envelope,
  Lock,
  Eye,
  EyeSlash,
  GoogleLogo,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth, mapAuthError } from '../contexts/AuthContext';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import { VenceuLogo } from '../components/VenceuLogo';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function LoginScreen() {
  const { colors, statusColors } = useTheme();
  const { signInWithEmail } = useAuth();
  const { signInWithGoogle, loading: googleLoading } = useGoogleAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!email.trim().includes('@') || password.length < 6) {
      setErrorMsg('Preencha um e-mail válido e sua senha (mínimo 6 caracteres).');
      return;
    }

    setLoading(true);
    try {
      const { emailVerified } = await signInWithEmail(email, password);
      if (!emailVerified) {
        router.replace('/verify-email');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <AnimatedPressable
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/welcome')
          }
          style={styles.backBtn}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <View style={styles.brandInline}>
          <VenceuLogo size={22} color={colors.primary} animate={false} />
          <Text style={[styles.brandInlineText, { color: colors.onSurface }]}>
            Venceu?
          </Text>
        </View>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(350)} style={styles.content}>
          <Text style={[styles.title, { color: colors.onSurface }]}>
            Entrar na sua conta
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Que bom ter você de volta.
          </Text>

          <Input
            label="E-mail"
            placeholder="voce@exemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            leftIcon={<Envelope size={20} color={colors.onSurfaceVariant} />}
          />

          <Input
            label="Senha"
            placeholder="Sua senha"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            leftIcon={<Lock size={20} color={colors.onSurfaceVariant} />}
            rightIcon={
              <AnimatedPressable onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <EyeSlash size={20} color={colors.onSurfaceVariant} />
                ) : (
                  <Eye size={20} color={colors.onSurfaceVariant} />
                )}
              </AnimatedPressable>
            }
          />

          {errorMsg && (
            <Text style={[styles.errorBanner, { color: statusColors.error }]}>
              {errorMsg}
            </Text>
          )}

          <View style={styles.forgotRow}>
            <AnimatedPressable onPress={() => router.push('/forgot-password')}>
              <Text style={[styles.forgotText, { color: colors.primary }]}>
                Esqueci minha senha
              </Text>
            </AnimatedPressable>
          </View>

          <Button
            title="Entrar"
            size="lg"
            loading={loading}
            onPress={handleLogin}
            style={styles.loginBtn}
          />

          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: colors.outlineVariant }]} />
            <Text style={[styles.dividerText, { color: colors.onSurfaceVariant }]}>
              ou
            </Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.outlineVariant }]} />
          </View>

          <Button
            title="Continuar com Google"
            variant="outline"
            size="lg"
            loading={googleLoading}
            onPress={signInWithGoogle}
            icon={<GoogleLogo size={20} color={colors.primary} weight="bold" />}
          />

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.onSurfaceVariant }]}>
              Ainda não tem conta?
            </Text>
            <AnimatedPressable onPress={() => router.push('/register')}>
              <Text style={[styles.registerLink, { color: colors.primary }]}>
                Criar conta
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandInlineText: {
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },
  content: {
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 24,
  },
  errorBanner: {
    fontSize: 13,
    marginBottom: 12,
    marginTop: -6,
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '500',
  },
  loginBtn: {
    width: '100%',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: '600',
  },
});
