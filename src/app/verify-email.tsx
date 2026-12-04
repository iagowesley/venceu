import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import {
  EnvelopeOpen,
  CheckCircle,
  ArrowsClockwise,
  SignOut,
  ShieldCheck,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth, mapAuthError } from '../contexts/AuthContext';
import { VenceuLogo } from '../components/VenceuLogo';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function VerifyEmailScreen() {
  const { colors, statusColors } = useTheme();
  const {
    user,
    resendVerificationEmail,
    reloadAndCheckVerification,
    signOut,
  } = useAuth();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const userEmail = user?.email || 'seu e-mail';
  const rawName =
    user?.displayName ||
    (user?.email ? user.email.split('@')[0].replace(/[._-]+/g, ' ') : 'Olá');
  const userName = rawName.split(' ')[0];

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Verifica automaticamente a cada 4 segundos enquanto o usuário está nessa tela
  useEffect(() => {
    const poll = setInterval(() => {
      reloadAndCheckVerification()
        .then((verified) => {
          if (verified) {
            router.replace('/');
          }
        })
        .catch(() => {});
    }, 4000);

    return () => clearInterval(poll);
  }, [reloadAndCheckVerification]);

  const handleManualCheck = async () => {
    setChecking(true);
    setFeedback(null);
    try {
      const verified = await reloadAndCheckVerification();
      if (verified) {
        setFeedback({
          type: 'success',
          text: 'Cadastro confirmado com sucesso! Entrando...',
        });
        router.replace('/');
      } else {
        setFeedback({
          type: 'warning',
          text: 'Ainda não identificamos a confirmação. Abra o e-mail enviado e toque no link de verificação (verifique também a pasta Spam ou Promoções).',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: mapAuthError(err),
      });
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    setFeedback(null);
    try {
      await resendVerificationEmail();
      setCooldown(45);
      setFeedback({
        type: 'success',
        text: `Novo link de confirmação enviado para ${userEmail}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: mapAuthError(err),
      });
    } finally {
      setResending(false);
    }
  };

  const handleChangeAccount = async () => {
    await signOut();
    router.replace('/welcome');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <View style={styles.brandInline}>
          <VenceuLogo size={24} color={colors.primary} animate={false} />
          <Text style={[styles.brandInlineText, { color: colors.onSurface }]}>
            Venceu?
          </Text>
        </View>

        <AnimatedPressable onPress={handleChangeAccount} style={styles.switchAccountBtn}>
          <SignOut size={18} color={colors.onSurfaceVariant} />
          <Text style={[styles.switchAccountText, { color: colors.onSurfaceVariant }]}>
            Trocar e-mail
          </Text>
        </AnimatedPressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(340)} style={styles.main}>
          <View style={styles.iconHero}>
            <EnvelopeOpen size={44} color={colors.primary} weight="duotone" />
          </View>

          <Text style={[styles.title, { color: colors.onSurface }]}>
            Confirme seu e-mail
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            {userName}, para proteger seus documentos e vencimentos, confirme seu cadastro antes de entrar.
          </Text>

          {/* Email Template Preview Card */}
          <Card radius={24} padding={20} style={styles.emailTemplateCard}>
            <View style={styles.emailHeaderRow}>
              <Text style={[styles.emailSubject, { color: colors.onSurfaceVariant }]}>
                Enviado para:
              </Text>
            </View>

            <Text style={[styles.emailAddress, { color: colors.primary }]}>
              {userEmail}
            </Text>

            <View
              style={[
                styles.divider,
                { backgroundColor: colors.outlineVariant },
              ]}
            />

            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <Text style={[styles.stepBadgeNum, { color: colors.primary }]}>
                  1.
                </Text>
                <Text style={[styles.stepText, { color: colors.onSurface }]}>
                  Abra a caixa de entrada do seu e-mail (ou a pasta Spam).
                </Text>
              </View>

              <View style={styles.stepItem}>
                <Text style={[styles.stepBadgeNum, { color: colors.primary }]}>
                  2.
                </Text>
                <Text style={[styles.stepText, { color: colors.onSurface }]}>
                  Toque no link de confirmação de cadastro do{' '}
                  <Text style={{ fontWeight: '600' }}>Venceu?</Text>.
                </Text>
              </View>

              <View style={styles.stepItem}>
                <Text style={[styles.stepBadgeNum, { color: colors.primary }]}>
                  3.
                </Text>
                <Text style={[styles.stepText, { color: colors.onSurface }]}>
                  Volte para o app — a liberação acontece automaticamente.
                </Text>
              </View>
            </View>
          </Card>

          {feedback && (
            <View
              style={[
                styles.feedbackBanner,
                {
                  backgroundColor:
                    feedback.type === 'success'
                      ? colors.primaryContainer
                      : colors.surfaceContainerLow,
                  borderWidth: 1,
                  borderColor:
                    feedback.type === 'success'
                      ? statusColors.success
                      : feedback.type === 'warning'
                      ? statusColors.warning
                      : statusColors.error,
                },
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  {
                    color:
                      feedback.type === 'success'
                        ? statusColors.successText
                        : feedback.type === 'warning'
                        ? statusColors.warningText
                        : statusColors.errorText,
                  },
                ]}
              >
                {feedback.text}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <Button
              title="Já confirmei meu e-mail"
              size="lg"
              loading={checking}
              onPress={handleManualCheck}
              icon={<CheckCircle size={20} color={colors.onPrimary} weight="bold" />}
            />

            <Button
              title={
                cooldown > 0
                  ? `Reenviar e-mail em 0:${String(cooldown).padStart(2, '0')}`
                  : 'Reenviar e-mail de confirmação'
              }
              variant="outline"
              size="lg"
              loading={resending}
              disabled={cooldown > 0}
              onPress={handleResend}
              icon={<ArrowsClockwise size={18} color={colors.primary} weight="bold" />}
              style={{ marginTop: 10 }}
            />
          </View>

          <View style={styles.securityNote}>
            <ShieldCheck size={16} color={colors.onSurfaceVariant} />
            <Text style={[styles.securityNoteText, { color: colors.onSurfaceVariant }]}>
              Verificação obrigatória ativa para impedir acessos não confirmados.
            </Text>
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
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 8,
  },
  brandInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandInlineText: {
    fontSize: 17,
    fontWeight: '600',
  },
  switchAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  switchAccountText: {
    fontSize: 13,
    fontWeight: '500',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
  },
  main: {
    alignItems: 'center',
  },
  iconHero: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.4,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  emailTemplateCard: {
    width: '100%',
    marginBottom: 20,
  },
  emailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  emailSubject: {
    fontSize: 13,
    fontWeight: '500',
  },
  emailAddress: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'JetBrainsMono_500Medium',
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  stepsList: {
    gap: 14,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepBadgeNum: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  stepText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  feedbackBanner: {
    width: '100%',
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
  },
  feedbackText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
    textAlign: 'center',
  },
  actions: {
    width: '100%',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 24,
    paddingHorizontal: 12,
  },
  securityNoteText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
