import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import {
  CaretLeft,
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

export default function RegisterScreen() {
  const { colors, statusColors } = useTheme();
  const { signUpWithEmail } = useAuth();
  const { signInWithGoogle, loading: googleLoading } = useGoogleAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRegister = async () => {
    setErrorMsg(null);
    if (!name.trim()) {
      setErrorMsg('Informe seu nome para continuarmos.');
      return;
    }
    if (!email.trim().includes('@')) {
      setErrorMsg('Informe um endereço de e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await signUpWithEmail(name, email, password);
      router.replace('/verify-email');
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
        <Animated.View entering={FadeInDown.duration(300)}>
          <View style={styles.titleSection}>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              Criar conta
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              Leva menos de um minuto.
            </Text>
          </View>

          <Input
            label="Nome"
            placeholder="Seu nome"
            value={name}
            onChangeText={setName}
          />

          <Input
            label="E-mail"
            placeholder="voce@exemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />

          <Input
            label="Senha"
            placeholder="Mínimo 6 caracteres"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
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

          <Button
            title="Criar minha conta"
            size="lg"
            loading={loading}
            onPress={handleRegister}
            style={styles.submitBtn}
          />

          <Button
            title="Continuar com Google"
            variant="outline"
            size="lg"
            loading={googleLoading}
            onPress={signInWithGoogle}
            icon={<GoogleLogo size={20} color={colors.primary} weight="bold" />}
            style={{ marginTop: 10 }}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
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
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  titleSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
  },
  errorBanner: {
    fontSize: 13,
    marginBottom: 12,
  },
  submitBtn: {
    marginTop: 8,
  },
});
