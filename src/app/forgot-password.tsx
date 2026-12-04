import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import {
  CaretLeft,
  Envelope,
  CheckCircle,
  ArrowsClockwise,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth, mapAuthError } from '../contexts/AuthContext';
import { VenceuLogo } from '../components/VenceuLogo';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function ForgotPasswordScreen() {
  const { colors, statusColors } = useTheme();
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendResetEmail = async () => {
    setErrorMsg(null);
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe um endereço de e-mail válido.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordReset(email);
      setCooldown(40);
      setSent(true);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/login')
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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!sent ? (
          <Animated.View key="step-email" entering={FadeInDown.duration(300)}>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              Recuperar senha
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              Informe seu e-mail cadastrado para receber o link de redefinição.
            </Text>

            <Input
              label="E-mail"
              placeholder="voce@exemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
              error={errorMsg || undefined}
              leftIcon={<Envelope size={20} color={colors.onSurfaceVariant} />}
            />

            <Button
              title="Enviar link de recuperação"
              size="lg"
              loading={loading}
              onPress={handleSendResetEmail}
            />
          </Animated.View>
        ) : (
          <Animated.View key="step-sent" entering={FadeInDown.duration(300)}>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              E-mail enviado!
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              Enviamos o link de redefinição para{' '}
              <Text style={{ color: colors.primary, fontWeight: '600' }}>
                {email.trim()}
              </Text>
              .
            </Text>

            <Card radius={24} padding={20} style={styles.instructionsCard}>
              <View style={styles.instructionRow}>
                <CheckCircle size={22} color={statusColors.success} weight="fill" />
                <Text style={[styles.instructionTitle, { color: colors.onSurface }]}>
                  Confira sua caixa de entrada
                </Text>
              </View>
              <Text style={[styles.instructionBody, { color: colors.onSurfaceVariant }]}>
                Abra o e-mail enviado pelo Venceu? (verifique também o Spam) e toque no link para criar sua nova senha.
              </Text>
            </Card>

            {errorMsg && (
              <Text style={[styles.errorBanner, { color: statusColors.error }]}>
                {errorMsg}
              </Text>
            )}

            <Button
              title="Voltar para o login"
              size="lg"
              onPress={() => router.replace('/login')}
            />

            <Button
              title={
                cooldown > 0
                  ? `Reenviar em 0:${String(cooldown).padStart(2, '0')}`
                  : 'Reenviar link'
              }
              variant="outline"
              size="lg"
              loading={loading}
              disabled={cooldown > 0}
              onPress={handleSendResetEmail}
              icon={<ArrowsClockwise size={18} color={colors.primary} weight="bold" />}
              style={{ marginTop: 10 }}
            />
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
  },
  title: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  instructionsCard: {
    marginBottom: 20,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  instructionBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  errorBanner: {
    fontSize: 13,
    marginBottom: 14,
    fontWeight: '500',
  },
});
