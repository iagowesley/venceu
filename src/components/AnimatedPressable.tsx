import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  scaleTarget?: number;
  enableHaptics?: boolean;
  children: React.ReactNode;
}

/**
 * Componente de toque unificado usando <Pressable> nativo direto (sem wrappers aninhados que quebravam
 * minHeight, backgroundColor ou interceptavam eventos de toque no React Native 0.88 / Reanimated 4).
 */
export const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  style,
  scaleTarget = 0.97,
  enableHaptics = true,
  onPress,
  onPressIn,
  onPressOut,
  children,
  ...props
}) => {
  const handlePressIn = (e: any) => {
    if (enableHaptics) {
      try {
        Haptics.selectionAsync();
      } catch {}
    }
    onPressIn?.(e);
  };

  return (
    <Pressable
      {...props}
      hitSlop={props.hitSlop ?? 8}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => [
        style,
        pressed && !props.disabled
          ? {
              opacity: 0.85,
              transform: [{ scale: scaleTarget }],
            }
          : null,
      ]}
    >
      {children}
    </Pressable>
  );
};
