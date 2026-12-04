import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Text,
  LayoutChangeEvent,
} from 'react-native';
import { BlurView } from 'expo-blur';
import {
  GlassContainer,
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {
  House,
  CalendarBlank,
  Wallet,
  User,
  Plus,
} from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedPressable } from './AnimatedPressable';

export interface LiquidGlassTabBarProps {
  state: any;
  descriptors?: any;
  navigation?: any;
  emitter?: {
    emit: (...args: any[]) => any;
  };
  navigateToTab?: (routeKey: string) => void;
  onAddPress?: () => void;
  [key: string]: any;
}

const VISIBLE_TABS = ['index', 'calendar', 'wallet', 'profile'] as const;

// Pesos proporcionais: a 1ª aba ("Início") e a última ("Perfil") mantêm o tamanho compacto,
// enquanto as abas do meio ("Calendário" e "Carteira") têm área de seleção mais larga
// para nunca espremer ou cortar o texto.
const TAB_WEIGHTS: Record<string, number> = {
  index: 0.92,
  calendar: 1.24,
  wallet: 1.06,
  profile: 0.92,
};

export const LiquidGlassTabBar: React.FC<LiquidGlassTabBarProps> = ({
  state,
  navigation,
  emitter,
  navigateToTab,
  onAddPress,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [pillWidth, setPillWidth] = useState(0);

  const supportsNativeLiquidGlass =
    Platform.OS === 'ios' &&
    isLiquidGlassAvailable() &&
    isGlassEffectAPIAvailable();

  const visibleRoutes = useMemo(
    () =>
      state.routes.filter((r: any) =>
        (VISIBLE_TABS as readonly string[]).includes(r.name)
      ),
    [state.routes]
  );

  const activeRouteName = state.routes[state.index]?.name;
  const activeVisibleIndex = Math.max(
    0,
    visibleRoutes.findIndex((r: any) => r.name === activeRouteName)
  );

  const innerPadding = 5;
  const availableWidth = Math.max(0, pillWidth - innerPadding * 2);

  const slotMetrics = useMemo(() => {
    const weights = visibleRoutes.map((r: any) => TAB_WEIGHTS[r.name] ?? 1);
    const totalWeight = weights.reduce((acc: number, w: number) => acc + w, 0) || 1;

    return weights.map((w: number, idx: number) => {
      const prevWeights = weights
        .slice(0, idx)
        .reduce((acc: number, pw: number) => acc + pw, 0);
      const x = availableWidth * (prevWeights / totalWeight);
      const width = availableWidth * (w / totalWeight);
      return { x, width };
    });
  }, [visibleRoutes, availableWidth]);

  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);

  useEffect(() => {
    const metric = slotMetrics[activeVisibleIndex];
    if (metric && metric.width > 0) {
      indicatorX.set(
        withSpring(metric.x, {
          damping: 20,
          stiffness: 240,
          mass: 0.7,
        })
      );
      indicatorW.set(
        withSpring(metric.width, {
          damping: 20,
          stiffness: 240,
          mass: 0.7,
        })
      );
    }
  }, [activeVisibleIndex, slotMetrics, indicatorX, indicatorW]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorW.value,
  }));

  const handlePillLayout = (e: LayoutChangeEvent) => {
    setPillWidth(e.nativeEvent.layout.width);
  };

  const getIcon = (routeName: string, isFocused: boolean) => {
    const size = 20;
    const color = isFocused
      ? isDark
        ? colors.onPrimaryContainer
        : colors.primary
      : colors.onSurfaceVariant;
    const weight = isFocused ? 'fill' : 'regular';

    switch (routeName) {
      case 'index':
        return <House size={size} color={color} weight={weight} />;
      case 'calendar':
        return <CalendarBlank size={size} color={color} weight={weight} />;
      case 'wallet':
        return <Wallet size={size} color={color} weight={weight} />;
      case 'profile':
        return <User size={size} color={color} weight={weight} />;
      default:
        return <House size={size} color={color} weight={weight} />;
    }
  };

  const getLabel = (routeName: string) => {
    switch (routeName) {
      case 'index':
        return 'Início';
      case 'calendar':
        return 'Calendário';
      case 'wallet':
        return 'Carteira';
      case 'profile':
        return 'Perfil';
      default:
        return '';
    }
  };

  const handleTabPress = (route: any, isFocused: boolean) => {
    if (emitter?.emit) {
      const event = emitter.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (event?.defaultPrevented) return;
    } else if (navigation?.emit) {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (event?.defaultPrevented) return;
    }

    if (isFocused) return;

    if (typeof navigateToTab === 'function') {
      navigateToTab(route.key);
    } else if (typeof navigation?.navigate === 'function') {
      navigation.navigate(route.name);
    } else {
      router.navigate(
        route.name === 'index' ? '/(tabs)' : (`/(tabs)/${route.name}` as any)
      );
    }
  };

  const renderPillContent = () => (
    <View style={styles.pillInner} onLayout={handlePillLayout}>
      {availableWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeIndicator,
            {
              backgroundColor: isDark
                ? 'rgba(29, 71, 54, 0.88)'
                : 'rgba(228, 239, 233, 0.95)',
            },
            indicatorStyle,
          ]}
        />
      )}
      {visibleRoutes.map((route: any) => {
        const isFocused = route.name === activeRouteName;
        const flexWeight = TAB_WEIGHTS[route.name] ?? 1;

        return (
          <AnimatedPressable
            key={route.key}
            onPress={() => handleTabPress(route, isFocused)}
            scaleTarget={0.95}
            style={[styles.tabItem, { flex: flexWeight }]}
          >
            {getIcon(route.name, isFocused)}
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                {
                  color: isFocused
                    ? isDark
                      ? colors.onPrimaryContainer
                      : colors.primary
                    : colors.onSurfaceVariant,
                  fontWeight: isFocused ? '600' : '500',
                },
              ]}
            >
              {getLabel(route.name)}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );

  const renderFabContent = () => (
    <AnimatedPressable
      onPress={onAddPress}
      scaleTarget={0.92}
      style={styles.fabPress}
      accessibilityLabel="Adicionar vencimento"
    >
      <Plus
        size={24}
        color={isDark ? colors.onPrimaryContainer : colors.primary}
        weight="bold"
      />
    </AnimatedPressable>
  );

  const bottomOffset = Math.max(insets.bottom, 14);

  if (supportsNativeLiquidGlass) {
    return (
      <View
        style={[styles.floatingWrapper, { bottom: bottomOffset }]}
        pointerEvents="box-none"
      >
        <GlassContainer spacing={10} style={styles.glassRow}>
          <GlassView
            style={styles.nativePill}
            glassEffectStyle="regular"
            isInteractive
            colorScheme={isDark ? 'dark' : 'light'}
          >
            {renderPillContent()}
          </GlassView>

          <GlassView
            style={styles.nativeFab}
            glassEffectStyle="regular"
            isInteractive
            colorScheme={isDark ? 'dark' : 'light'}
          >
            {renderFabContent()}
          </GlassView>
        </GlassContainer>
      </View>
    );
  }

  const glassSurfaceBg = isDark
    ? 'rgba(35, 40, 37, 0.84)'
    : 'rgba(255, 255, 255, 0.84)';
  const glassBorder = isDark
    ? 'rgba(255, 255, 255, 0.12)'
    : 'rgba(232, 235, 230, 0.9)';

  return (
    <View
      style={[styles.floatingWrapper, { bottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      <View style={styles.glassRow}>
        <View
          style={[
            styles.fallbackPill,
            {
              backgroundColor: glassSurfaceBg,
              borderColor: glassBorder,
            },
          ]}
        >
          <BlurView
            pointerEvents="none"
            intensity={85}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
          {renderPillContent()}
        </View>

        <View
          style={[
            styles.fallbackFab,
            {
              backgroundColor: glassSurfaceBg,
              borderColor: glassBorder,
            },
          ]}
        >
          <BlurView
            pointerEvents="none"
            intensity={85}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
          {renderFabContent()}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingWrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  glassRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nativePill: {
    flex: 1,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  nativeFab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackPill: {
    flex: 1,
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 10,
  },
  fallbackFab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 10,
  },
  pillInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingVertical: 5,
    minHeight: 60,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 5,
    borderRadius: 9999,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 2,
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  fabPress: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
