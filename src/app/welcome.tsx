import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { GoogleLogo, EnvelopeSimple } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { VenceuLogo } from '../components/VenceuLogo';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useGoogleAuth } from '../hooks/useGoogleAuth';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const { signInWithGoogle, loading: googleLoading } = useGoogleAuth();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <View style={styles.brandRow}>
          <VenceuLogo size={26} color={colors.primary} animate={false} />
          <Text style={[styles.brandName, { color: colors.onSurface }]}>
            Venceu?
          </Text>
        </View>

        <Animated.View entering={FadeInDown.duration(350)} style={styles.hero}>
          <View style={styles.illustrationWrap}>
            <Image
              source={require('../../assets/illustrations/welcome.png')}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>

          <Text style={[styles.title, { color: colors.onSurface }]}>
            Seus vencimentos em dia, sem esforço.
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Contas, assinaturas, documentos e garantias organizados em um só lugar.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(350)} style={styles.actions}>
          <Button
            title="Continuar com Google"
            variant="outline"
            size="lg"
            loading={googleLoading}
            onPress={signInWithGoogle}
            icon={<GoogleLogo size={20} color={colors.primary} weight="bold" />}
          />

          <Button
            title="Criar conta com e-mail"
            variant="primary"
            size="lg"
            onPress={() => router.push('/register')}
            icon={<EnvelopeSimple size={20} color={colors.onPrimary} weight="bold" />}
          />

          <View style={styles.loginRow}>
            <Text style={[styles.loginPrompt, { color: colors.onSurfaceVariant }]}>
              Já tem uma conta?
            </Text>
            <AnimatedPressable onPress={() => router.push('/login')}>
              <Text style={[styles.loginLink, { color: colors.primary }]}>
                Entrar
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  hero: {
    alignItems: 'center',
  },
  illustrationWrap: {
    width: '100%',
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: -0.4,
    lineHeight: 32,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  actions: {
    gap: 10,
    paddingBottom: 8,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    minHeight: 44,
  },
  loginPrompt: {
    fontSize: 14,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: '600',
  },
});
