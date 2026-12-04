import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight } from 'phosphor-react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

const ONBOARDING_SLIDES = [
  {
    id: 1,
    title: 'Tudo em um só lugar',
    description:
      'Acompanhe contas, boletos, assinaturas, documentos e garantias com clareza em uma visão calma e organizada.',
    image: require('../../assets/illustrations/onboarding_1.png'),
  },
  {
    id: 2,
    title: 'Lembretes no momento certo',
    description:
      'Receba alertas inteligentes antes de cada vencimento para nunca mais pagar juros ou perder prazos importantes.',
    image: require('../../assets/illustrations/onboarding_2.png'),
  },
  {
    id: 3,
    title: 'Sua carteira protegida',
    description:
      'CNH, passaporte, apólices de seguro e garantias de eletrônicos sempre acessíveis quando você precisar.',
    image: require('../../assets/illustrations/onboarding_3.png'),
  },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const { user, isEmailVerified, pendingPostSignupTour, markOnboardingSeen } = useAuth();
  const params = useLocalSearchParams<{ postSignup?: string }>();
  const [currentStep, setCurrentStep] = useState(0);

  const isPostSignup = Boolean(user) && (params.postSignup === '1' || pendingPostSignupTour);
  const [finishing, setFinishing] = useState(false);

  const finishOnboarding = async () => {
    if (finishing) return;
    setFinishing(true);
    await markOnboardingSeen();

    // Revendo a apresentação a partir do Perfil: apenas volta
    if (user && isEmailVerified && !isPostSignup && router.canGoBack()) {
      router.back();
      return;
    }

    // Após cadastro confirmado: segue para a personalização inicial
    if (user && isEmailVerified && isPostSignup) {
      router.replace('/setup');
      return;
    }

    // Demais casos: o gate (index) decide o destino correto (welcome, verify-email ou home)
    router.replace('/');
  };

  const handleNext = () => {
    if (currentStep < ONBOARDING_SLIDES.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      finishOnboarding();
    }
  };

  const currentSlide = ONBOARDING_SLIDES[currentStep];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={styles.dotsRow}>
          {ONBOARDING_SLIDES.map((slide, index) => {
            const isActive = currentStep === index;
            return (
              <AnimatedPressable
                key={slide.id}
                onPress={() => setCurrentStep(index)}
                style={[
                  styles.dot,
                  {
                    width: isActive ? 24 : 8,
                    backgroundColor: isActive
                      ? colors.primary
                      : colors.outlineVariant,
                  },
                ]}
              >
                <View />
              </AnimatedPressable>
            );
          })}
        </View>

        <AnimatedPressable onPress={finishOnboarding} style={styles.skipBtn}>
          <Text style={[styles.skipText, { color: colors.onSurfaceVariant }]}>
            {user && !isPostSignup ? 'Fechar' : 'Pular'}
          </Text>
        </AnimatedPressable>
      </View>

      <View style={styles.centerContainer}>
        <Animated.View
          key={currentSlide.id}
          entering={FadeInRight.duration(320)}
          exiting={FadeOutLeft.duration(220)}
          style={styles.slideContent}
        >
          <View style={styles.illustrationCard}>
            <Image
              source={currentSlide.image}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>

          <Text style={[styles.title, { color: colors.onSurface }]}>
            {currentSlide.title}
          </Text>

          <Text style={[styles.description, { color: colors.onSurfaceVariant }]}>
            {currentSlide.description}
          </Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <Button
          title={
            currentStep === ONBOARDING_SLIDES.length - 1
              ? isPostSignup
                ? 'Personalizar meu app'
                : user
                ? 'Concluir'
                : 'Começar agora'
              : 'Continuar'
          }
          size="lg"
          onPress={handleNext}
          icon={
            currentStep === ONBOARDING_SLIDES.length - 1 ? undefined : (
              <ArrowRight size={20} color={colors.onPrimary} weight="bold" />
            )
          }
          iconPosition="right"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 8,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  skipBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  slideContent: {
    alignItems: 'center',
  },
  illustrationCard: {
    width: '100%',
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
});
