import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { VenceuLogo } from '../components/VenceuLogo';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function SplashIntroScreen() {
  const { colors, isDark } = useTheme();
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    textOpacity.set(
      withDelay(
        350,
        withTiming(1, {
          duration: 380,
          easing: Easing.bezier(0.2, 0.9, 0.3, 1),
        })
      )
    );

    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 1500);

    return () => clearTimeout(timer);
  }, [textOpacity]);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  const bg = isDark ? colors.background : colors.primary;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.topSpacer} />

      <AnimatedPressable
        onPress={() => router.replace('/onboarding')}
        style={styles.centerLogo}
      >
        <VenceuLogo size={72} showText color="#FFFFFF" textColor="#FFFFFF" animate />
      </AnimatedPressable>

      <Animated.View style={[styles.footer, buttonAnimatedStyle]}>
        <AnimatedPressable
          onPress={() => router.replace('/onboarding')}
          style={styles.touchArea}
        >
          <Text style={styles.touchText}>Toque para começar</Text>
        </AnimatedPressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 32,
  },
  topSpacer: {
    height: 44,
  },
  centerLogo: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  footer: {
    paddingBottom: 16,
  },
  touchArea: {
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  touchText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
});
