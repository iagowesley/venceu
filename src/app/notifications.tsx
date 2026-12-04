import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, Clock, WarningCircle, CheckCircle, Trash } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { formatCurrencyBRL, formatShortDate, getExpirationStatus } from '../utils/formatters';

export default function NotificationsScreen() {
  const { colors, statusColors } = useTheme();
  const { activeExpirations, clearedNotificationIds, clearAllNotifications } = useExpirations();
  const [localCleared, setLocalCleared] = useState(false);

  const alerts = useMemo(() => {
    if (localCleared) return [];
    return activeExpirations
      .filter((item) => !clearedNotificationIds.includes(item.id))
      .map((item) => {
        const info = getExpirationStatus(item.dueDate, item.status);
        return { item, info };
      })
      .filter(({ info }) => info.badgeStatus === 'error' || info.badgeStatus === 'warning');
  }, [activeExpirations, clearedNotificationIds, localCleared]);

  const handleClearAll = () => {
    setLocalCleared(true);
    clearAllNotifications();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/(tabs)')
            }
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.backBtn}
          >
            <View pointerEvents="none">
              <CaretLeft size={22} color={colors.onSurface} weight="bold" />
            </View>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            Notificações
          </Text>
        </View>

        {alerts.length > 0 && (
          <TouchableOpacity
            onPress={handleClearAll}
            activeOpacity={0.6}
            hitSlop={{ top: 16, bottom: 16, left: 24, right: 24 }}
            style={styles.clearBtn}
          >
            <Text style={[styles.clearText, { color: colors.primary }]}>
              Limpar
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {alerts.length === 0 ? (
          <Card radius={24} padding={24} style={styles.emptyCard}>
            <CheckCircle size={32} color={colors.primary} weight="duotone" />
            <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>
              Nenhum alerta pendente
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.onSurfaceVariant }]}>
              Você não tem vencimentos atrasados nem próximos nos próximos 7 dias.
            </Text>
          </Card>
        ) : (
          alerts.map(({ item, info }, index) => {
            const isOverdue = info.badgeStatus === 'error';
            const valueStr = formatCurrencyBRL(item.amount);
            return (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(index * 60).duration(300)}
              >
                <AnimatedPressable
                  onPress={() => {
                    router.push(`/item/${item.id}`);
                  }}
                  style={[
                    styles.notificationCard,
                    {
                      backgroundColor: colors.surfaceContainerLowest,
                      borderColor: isOverdue ? statusColors.error : colors.outlineVariant,
                      borderWidth: isOverdue ? 1.5 : 1,
                    },
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.iconTitleRow}>
                      {isOverdue ? (
                        <WarningCircle size={20} color={statusColors.error} weight="fill" />
                      ) : (
                        <Clock size={20} color={statusColors.warning} weight="fill" />
                      )}
                      <Text style={[styles.notifTitle, { color: colors.onSurface }]}>
                        {item.title}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.timeText,
                        { color: isOverdue ? statusColors.error : statusColors.warningText },
                      ]}
                    >
                      {info.statusLabel}
                    </Text>
                  </View>

                  <Text style={[styles.notifMessage, { color: colors.onSurfaceVariant }]}>
                    Vencimento em {formatShortDate(item.dueDate)}
                    {valueStr ? ` · Valor: ${valueStr}` : ''}
                  </Text>
                </AnimatedPressable>
              </Animated.View>
            );
          })
        )}

        {alerts.length > 0 && (
          <Button
            title="Limpar todas as notificações"
            variant="outline"
            size="lg"
            icon={<Trash size={18} color={colors.primary} weight="bold" />}
            onPress={handleClearAll}
            style={{ marginTop: 8 }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  notificationCard: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  notifMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
});
