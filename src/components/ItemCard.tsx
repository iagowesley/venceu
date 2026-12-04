import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedPressable } from './AnimatedPressable';
import { StatusBadge, StatusType } from './StatusBadge';

export interface ExpirationItem {
  id: string;
  title: string;
  category: string;
  dueDate: string;
  daysRemaining: number;
  amount?: string;
  status: StatusType;
  statusLabel: string;
  icon?: React.ReactNode;
}

interface ItemCardProps {
  item: ExpirationItem;
  onPress?: () => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onPress }) => {
  const { colors } = useTheme();

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceContainerLowest,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.leftRow}>
        {item.icon && <View style={styles.iconWrapper}>{item.icon}</View>}
        <View style={styles.infoCol}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.onSurface }]}
          >
            {item.title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.category, { color: colors.onSurfaceVariant }]}
          >
            {item.category} · {item.dueDate}
          </Text>
        </View>
      </View>

      <View style={styles.rightRow}>
        {item.amount && (
          <Text
            style={[
              styles.amount,
              { color: colors.onSurface },
            ]}
          >
            {item.amount}
          </Text>
        )}
        <StatusBadge status={item.status} label={item.statusLabel} />
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    marginBottom: 10,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flexDirection: 'column',
    justifyContent: 'center',
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.1,
    marginBottom: 2,
  },
  category: {
    fontSize: 13,
    letterSpacing: 0,
  },
  rightRow: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 6,
    marginLeft: 12,
  },
  amount: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.1,
    fontVariant: ['tabular-nums'],
  },
});
