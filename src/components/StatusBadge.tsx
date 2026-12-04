import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export type StatusType = 'success' | 'warning' | 'error' | 'neutral';

interface StatusBadgeProps {
  status: StatusType;
  label: string;
  icon?: React.ReactNode;
  variant?: 'tonal' | 'solid' | 'outline';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  icon,
  variant = 'tonal',
}) => {
  const { colors, statusColors, isDark } = useTheme();

  const getColors = () => {
    switch (status) {
      case 'success':
        return {
          bg: isDark ? 'rgba(56, 134, 91, 0.2)' : 'rgba(56, 134, 91, 0.12)',
          text: isDark ? '#7EC4A4' : statusColors.successText,
          border: 'rgba(56, 134, 91, 0.25)',
        };
      case 'warning':
        return {
          bg: isDark ? 'rgba(213, 154, 54, 0.2)' : 'rgba(213, 154, 54, 0.12)',
          text: isDark ? '#F5B958' : statusColors.warningText,
          border: 'rgba(213, 154, 54, 0.25)',
        };
      case 'error':
        return {
          bg: isDark ? 'rgba(206, 82, 82, 0.2)' : 'rgba(206, 82, 82, 0.12)',
          text: isDark ? '#E57373' : statusColors.errorText,
          border: 'rgba(206, 82, 82, 0.25)',
        };
      case 'neutral':
      default:
        return {
          bg: colors.secondaryContainer,
          text: colors.onSurfaceVariant,
          border: colors.outlineVariant,
        };
    }
  };

  const current = getColors();

  return (
    <View
      style={[
        styles.badge,
        variant === 'tonal' && { backgroundColor: current.bg },
        variant === 'outline' && {
          borderWidth: 1,
          borderColor: current.border,
          backgroundColor: 'transparent',
        },
      ]}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.text, { color: current.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
  iconContainer: {
    marginRight: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
});
