import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedPressable } from './AnimatedPressable';

interface MetricTileProps {
  count: number | string;
  label: string;
  icon: React.ReactNode;
  type: 'success' | 'warning' | 'error';
  onPress?: () => void;
  selected?: boolean;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  count,
  label,
  icon,
  type,
  onPress,
  selected = false,
}) => {
  const { colors, isDark } = useTheme();

  const getColors = () => {
    switch (type) {
      case 'warning':
        return {
          bg: isDark ? 'rgba(213, 154, 54, 0.15)' : 'rgba(213, 154, 54, 0.10)',
          border: 'rgba(213, 154, 54, 0.25)',
          text: isDark ? '#F5B958' : '#8F5E08',
          countText: isDark ? colors.onSurface : colors.onSurface,
        };
      case 'error':
        return {
          bg: isDark ? 'rgba(206, 82, 82, 0.15)' : 'rgba(206, 82, 82, 0.10)',
          border: 'rgba(206, 82, 82, 0.25)',
          text: isDark ? '#E57373' : '#AE3434',
          countText: isDark ? '#E57373' : '#AE3434',
        };
      case 'success':
      default:
        return {
          bg: isDark ? 'rgba(56, 134, 91, 0.15)' : 'rgba(56, 134, 91, 0.10)',
          border: 'rgba(56, 134, 91, 0.25)',
          text: isDark ? '#7EC4A4' : '#296946',
          countText: isDark ? colors.onSurface : colors.onSurface,
        };
    }
  };

  const tileColors = getColors();

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[
        styles.tile,
        {
          backgroundColor: tileColors.bg,
          borderColor: selected ? colors.primary : tileColors.border,
          borderWidth: selected ? 2 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.count, { color: tileColors.countText }]}>
          {count}
        </Text>
        <View style={styles.iconContainer}>{icon}</View>
      </View>
      <Text style={[styles.label, { color: tileColors.text }]}>{label}</Text>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 0,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  count: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
});
