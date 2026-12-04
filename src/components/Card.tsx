import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedPressable } from './AnimatedPressable';

export type CardVariant = 'elevated' | 'tonal' | 'outlined' | 'flat';

interface CardProps {
  variant?: CardVariant;
  radius?: number;
  padding?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'elevated',
  radius = 24,
  padding = 20,
  onPress,
  style,
  children,
}) => {
  const { colors, isDark } = useTheme();

  const getCardStyles = () => {
    switch (variant) {
      case 'tonal':
        return {
          bg: colors.surfaceContainerLow,
          border: 'transparent',
        };
      case 'outlined':
        return {
          bg: 'transparent',
          border: colors.outlineVariant,
        };
      case 'flat':
        return {
          bg: colors.surfaceContainerLowest,
          border: 'transparent',
        };
      case 'elevated':
      default:
        return {
          bg: colors.surfaceContainerLowest,
          border: colors.outlineVariant,
        };
    }
  };

  const current = getCardStyles();

  const baseStyle: ViewStyle = {
    backgroundColor: current.bg,
    borderRadius: radius,
    padding,
    borderWidth: 1,
    borderColor: current.border,
    // subtle crisp iOS-like shadow in light mode, no heavy shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0 : 0.03,
    shadowRadius: 8,
    elevation: isDark ? 0 : 1,
  };

  if (onPress) {
    return (
      <AnimatedPressable onPress={onPress} style={[baseStyle, style]}>
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={[baseStyle, style]}>{children}</View>;
};
