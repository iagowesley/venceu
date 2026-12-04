import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from '../../components/SafeScreen';
import { router } from 'expo-router';
import {
  Clock,
  WarningCircle,
  CheckCircle,
  ArrowRight,
  Plus,
  BellRinging,
  CalendarBlank,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useExpirations } from '../../contexts/ExpirationsContext';
import { useTabNav } from './_layout';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { HealthBar } from '../../components/HealthBar';
import { MetricTile } from '../../components/MetricTile';
import { ItemCard, ExpirationItem } from '../../components/ItemCard';
import { Button } from '../../components/Button';
import { CategoryIcon } from '../../components/CategoryIcon';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getCategoryMeta } from '../../constants/categories';
import {
  formatCurrencyBRL,
  formatHeaderDate,
  getExpirationStatus,
  getGreeting,
} from '../../utils/formatters';

const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export default function DashboardScreen() {
  const { colors, statusColors } = useTheme();
  const { user, profile } = useAuth();
  const { activeExpirations, history, stats, clearedNotificationIds } = useExpirations();
  const { jumpToTab } = useTabNav();
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'warning' | 'error' | 'success'>('all');
  const [selectedStripKey, setSelectedStripKey] = useState<string | null>(null);

  const now = new Date();
  const todayDay = now.getDate();
  const todayMonth = now.getMonth();
  const todayYear = now.getFullYear();

  const rawName =
    (profile?.displayName && profile.displayName !== 'Usuário' ? profile.displayName : null) ||
    (user?.displayName && user.displayName !== 'Usuário' ? user.displayName : null) ||
    (user?.email ? user.email.split('@')[0].replace(/[._-]+/g, ' ') : null) ||
    'Visitante';
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const firstName = displayName.split(' ')[0];
  const currentMonthName = MONTH_NAMES[todayMonth];

  const hasUnreadAlerts = useMemo(() => {
    return activeExpirations.some((item) => {
      if (clearedNotificationIds.includes(item.id)) return false;
      const st = getExpirationStatus(item.dueDate, item.status).badgeStatus;
      return st === 'error' || st === 'warning';
    });
  }, [activeExpirations, clearedNotificationIds]);

  const mappedItems = useMemo(() => {
    return activeExpirations.map((record) => {
      const meta = getCategoryMeta(record.category);
      const statusInfo = getExpirationStatus(record.dueDate, record.status);
      const item: ExpirationItem & { rawDueDate: Date; dateKey: string } = {
        id: record.id,
        title: record.title,
        category: meta.shortLabel,
        dueDate: statusInfo.relativeDate,
        daysRemaining: statusInfo.daysRemaining,
        amount: formatCurrencyBRL(record.amount),
        status: statusInfo.badgeStatus,
        statusLabel: statusInfo.statusLabel,
        icon: <CategoryIcon category={record.category} color={colors.primary} />,
        rawDueDate: record.dueDate,
        dateKey: getDateKey(record.dueDate),
      };
      return item;
    });
  }, [activeExpirations, colors.primary]);

  const sevenDaysStrip = useMemo(() => {
    const start = new Date(todayYear, todayMonth, todayDay);
    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      const dKey = getDateKey(d);
      const hasItems = activeExpirations.some(
        (item) => getDateKey(item.dueDate) === dKey
      );
      const hasUrgent = activeExpirations.some(
        (item) =>
          getDateKey(item.dueDate) === dKey &&
          getExpirationStatus(item.dueDate).badgeStatus !== 'success'
      );
      return {
        key: dKey,
        weekday: WEEKDAY_SHORT[d.getDay()],
        dayNumber: String(d.getDate()).padStart(2, '0'),
        labelDate: `${String(d.getDate()).padStart(2, '0')} de ${MONTH_NAMES[d.getMonth()]}`,
        isToday: idx === 0,
        hasItems,
        hasUrgent,
      };
    });
  }, [activeExpirations, todayDay, todayMonth, todayYear]);

  const selectedDayObj = useMemo(
    () => sevenDaysStrip.find((d) => d.key === selectedStripKey) || null,
    [sevenDaysStrip, selectedStripKey]
  );

  const filteredItems = useMemo(() => {
    return mappedItems.filter((item) => {
      if (selectedStripKey && item.dateKey !== selectedStripKey) {
        return false;
      }
      if (activeFilter === 'all') return true;
      return item.status === activeFilter;
    });
  }, [mappedItems, activeFilter, selectedStripKey]);

  const financialSummary = useMemo(() => {
    let pendingMonth = 0;
    let billsTotal = 0;
    let subsTotal = 0;

    for (const item of activeExpirations) {
      if (
        typeof item.amount === 'number' &&
        item.dueDate.getMonth() === todayMonth &&
        item.dueDate.getFullYear() === todayYear
      ) {
        pendingMonth += item.amount;
        if (item.category === 'bills') billsTotal += item.amount;
        if (item.category === 'subscriptions') subsTotal += item.amount;
      }
    }

    let paidMonth = 0;
    for (const h of history) {
      if (
        typeof h.amount === 'number' &&
        h.createdAt.getMonth() === todayMonth &&
        h.createdAt.getFullYear() === todayYear
      ) {
        paidMonth += h.amount;
      }
    }

    const totalExpected = pendingMonth + paidMonth;
    const paidRatio = totalExpected > 0 ? Math.min(paidMonth / totalExpected, 1) : 0;

    return {
      totalExpected,
      paidMonth,
      paidRatio,
      billsTotal,
      subsTotal,
    };
  }, [activeExpirations, history, todayMonth, todayYear]);

  const total = Math.max(stats.totalActive, 1);
  const successRatio = stats.totalActive === 0 ? 1 : stats.onTrackCount / total;
  const warningRatio = stats.totalActive === 0 ? 0 : stats.upcomingCount / total;
  const errorRatio = stats.totalActive === 0 ? 0 : stats.overdueCount / total;

  const dueTodayCount = mappedItems.filter((i) => i.daysRemaining === 0).length;
  const calloutText =
    stats.totalActive === 0
      ? 'Nenhum vencimento ativo no momento.'
      : dueTodayCount > 0 || stats.overdueCount > 0
      ? `${dueTodayCount} ${dueTodayCount === 1 ? 'item vence' : 'itens vencem'} hoje e ${stats.overdueCount} ${stats.overdueCount === 1 ? 'precisa' : 'precisam'} de atenção.`
      : 'Tudo tranquilo por aqui. Nenhum item vence hoje.';

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 350);
  };

  const handleStripDayPress = (dayKey: string) => {
    setSelectedStripKey((prev) => (prev === dayKey ? null : dayKey));
  };

  const goToTab = (tabName: 'calendar' | 'wallet' | 'profile') => {
    jumpToTab(tabName);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <Header
        subtitle={formatHeaderDate()}
        title={`${getGreeting()}, ${firstName}`}
        showNotificationBell
        hasUnreadNotifications={hasUnreadAlerts}
        onNotificationPress={() => router.push('/notifications')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Section: Tudo em dia? */}
        <Animated.View entering={FadeInDown.duration(320)}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.headlineLg, { color: colors.onSurface }]}>
              Tudo em dia?
            </Text>
          </View>

          {stats.totalActive === 0 ? (
            <Card radius={24} padding={24} style={styles.summaryCard}>
              <View style={styles.emptyBadgeRow}>
                <CheckCircle size={20} color={statusColors.success} weight="fill" />
                <Text style={[styles.emptyBadgeText, { color: statusColors.successText }]}>
                  Sem pendências
                </Text>
              </View>
              <Text style={[styles.emptyCardTitle, { color: colors.onSurface }]}>
                Por enquanto, tudo em dia.
              </Text>
              <Text style={[styles.emptyCardBody, { color: colors.onSurfaceVariant }]}>
                Cadastre sua primeira conta, documento ou assinatura para nunca mais ser surpreendido por um prazo.
              </Text>
              <Button
                title="Cadastrar primeiro vencimento"
                size="lg"
                onPress={() => router.push('/add')}
                icon={<Plus size={20} color={colors.onPrimary} weight="bold" />}
                style={{ marginTop: 16 }}
              />
            </Card>
          ) : (
            <Card radius={24} padding={20} style={styles.summaryCard}>
              <View style={styles.summaryTopRow}>
                <Text style={[styles.summarySubtitle, { color: colors.onSurfaceVariant }]}>
                  Hoje · {stats.totalActive} {stats.totalActive === 1 ? 'item' : 'itens'}
                </Text>
                <AnimatedPressable
                  onPress={() => router.push('/items')}
                  style={styles.seeAllButton}
                >
                  <Text style={[styles.seeAllText, { color: colors.primary }]}>
                    Ver todos
                  </Text>
                  <ArrowRight size={14} color={colors.primary} weight="bold" />
                </AnimatedPressable>
              </View>

              <View style={styles.healthBarWrapper}>
                <HealthBar
                  successRatio={successRatio}
                  warningRatio={warningRatio}
                  errorRatio={errorRatio}
                />
              </View>

              <View style={styles.metricGrid}>
                <MetricTile
                  count={stats.upcomingCount}
                  label="Próximos"
                  type="warning"
                  icon={<Clock size={18} color="#8F5E08" weight="duotone" />}
                  selected={activeFilter === 'warning'}
                  onPress={() =>
                    setActiveFilter(activeFilter === 'warning' ? 'all' : 'warning')
                  }
                />
                <MetricTile
                  count={stats.overdueCount}
                  label="Vencidos"
                  type="error"
                  icon={<WarningCircle size={18} color="#AE3434" weight="duotone" />}
                  selected={activeFilter === 'error'}
                  onPress={() =>
                    setActiveFilter(activeFilter === 'error' ? 'all' : 'error')
                  }
                />
                <MetricTile
                  count={stats.onTrackCount}
                  label="Em dia"
                  type="success"
                  icon={<CheckCircle size={18} color="#296946" weight="duotone" />}
                  selected={activeFilter === 'success'}
                  onPress={() =>
                    setActiveFilter(activeFilter === 'success' ? 'all' : 'success')
                  }
                />
              </View>

              {/* Calm Contextual Callout */}
              <View style={[styles.calloutRow, { borderTopColor: colors.outlineVariant }]}>
                <BellRinging size={16} color={statusColors.warning} weight="duotone" />
                <Text style={[styles.calloutText, { color: colors.onSurfaceVariant }]}>
                  {calloutText}
                </Text>
              </View>
            </Card>
          )}
        </Animated.View>

        {/* Horizontal 7-Day Calendar Strip (Seleciona o dia na própria tela inicial) */}
        <Animated.View entering={FadeInDown.delay(60).duration(320)} style={styles.calendarStripSection}>
          <View style={styles.stripHeader}>
            <Text style={[styles.stripMonth, { color: colors.onSurface }]}>
              {currentMonthName}
            </Text>
            <AnimatedPressable onPress={() => goToTab('calendar')}>
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Abrir calendário
              </Text>
            </AnimatedPressable>
          </View>

          <View style={styles.stripGrid}>
            {sevenDaysStrip.map((day) => {
              const isSelected = selectedStripKey
                ? selectedStripKey === day.key
                : day.isToday;

              return (
                <AnimatedPressable
                  key={day.key}
                  onPress={() => handleStripDayPress(day.key)}
                  style={[
                    styles.stripDay,
                    isSelected
                      ? { backgroundColor: colors.primary }
                      : {
                          backgroundColor: colors.surfaceContainerLowest,
                          borderColor: colors.outlineVariant,
                          borderWidth: 1,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.stripWeekday,
                      {
                        color: isSelected
                          ? 'rgba(255,255,255,0.82)'
                          : colors.onSurfaceVariant,
                      },
                    ]}
                  >
                    {day.weekday}
                  </Text>
                  <Text
                    style={[
                      styles.stripDayNum,
                      { color: isSelected ? colors.onPrimary : colors.onSurface },
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                  <View
                    style={[
                      styles.stripDot,
                      {
                        backgroundColor: day.hasItems
                          ? day.hasUrgent
                            ? statusColors.warning
                            : isSelected
                            ? '#FFFFFF'
                            : colors.primary
                          : 'transparent',
                      },
                    ]}
                  />
                </AnimatedPressable>
              );
            })}
          </View>
        </Animated.View>

        {/* Section: Próximos vencimentos */}
        <View style={styles.itemsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
              {selectedDayObj
                ? `Vencimentos em ${selectedDayObj.labelDate}`
                : activeFilter === 'all'
                ? 'Próximos vencimentos'
                : activeFilter === 'warning'
                ? 'A vencer em breve'
                : activeFilter === 'error'
                ? 'Vencidos'
                : 'Em dia'}
            </Text>
            {selectedStripKey || activeFilter !== 'all' ? (
              <AnimatedPressable
                onPress={() => {
                  setSelectedStripKey(null);
                  setActiveFilter('all');
                }}
              >
                <Text style={[styles.linkText, { color: colors.primary }]}>
                  Ver todos
                </Text>
              </AnimatedPressable>
            ) : (
              <AnimatedPressable onPress={() => router.push('/items')}>
                <Text style={[styles.linkText, { color: colors.primary }]}>
                  Todos ({stats.totalActive})
                </Text>
              </AnimatedPressable>
            )}
          </View>

          {filteredItems.length === 0 ? (
            <Card radius={20} padding={20} style={styles.emptyDayCard}>
              <CalendarBlank size={24} color={colors.onSurfaceVariant} weight="duotone" />
              <Text style={[styles.emptyDayText, { color: colors.onSurfaceVariant }]}>
                {selectedDayObj
                  ? `Nenhum vencimento agendado para ${selectedDayObj.labelDate}.`
                  : 'Nenhum vencimento cadastrado ainda.'}
              </Text>
            </Card>
          ) : (
            filteredItems.slice(0, 6).map((item, index) => (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(index * 45).duration(260)}
              >
                <ItemCard
                  item={item}
                  onPress={() => router.push(`/item/${item.id}`)}
                />
              </Animated.View>
            ))
          )}
        </View>

        {/* Section: Resumo financeiro mensal */}
        <Animated.View entering={FadeInDown.delay(140).duration(320)} style={styles.financialSection}>
          <Text style={[styles.sectionTitle, { color: colors.onSurface, marginBottom: 12 }]}>
            Resumo financeiro mensal
          </Text>
          <Card radius={24} padding={20}>
            <View style={styles.financialTop}>
              <View>
                <Text style={[styles.financialLabel, { color: colors.onSurfaceVariant }]}>
                  Previsto em {currentMonthName.toLowerCase()}
                </Text>
                <Text style={[styles.financialTotal, { color: colors.onSurface }]}>
                  {formatCurrencyBRL(financialSummary.totalExpected) || 'R$ 0,00'}
                </Text>
              </View>
              <Text style={[styles.paidText, { color: statusColors.successText }]}>
                {formatCurrencyBRL(financialSummary.paidMonth) || 'R$ 0,00'} pagos
              </Text>
            </View>

            <View
              style={[
                styles.progressTrack,
                { backgroundColor: colors.surfaceContainer },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.round(financialSummary.paidRatio * 100)}%`,
                  },
                ]}
              />
            </View>

            <View style={styles.breakdownRow}>
              <Text style={[styles.breakdownText, { color: colors.onSurfaceVariant }]}>
                Contas: {formatCurrencyBRL(financialSummary.billsTotal) || 'R$ 0,00'}
              </Text>
              <Text style={[styles.breakdownText, { color: colors.onSurfaceVariant }]}>
                Assinaturas: {formatCurrencyBRL(financialSummary.subsTotal) || 'R$ 0,00'}
              </Text>
            </View>
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 6,
  },
  headlineLg: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: -0.2,
    flex: 1,
    paddingRight: 8,
  },
  summaryCard: {
    marginBottom: 24,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summarySubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  healthBarWrapper: {
    marginBottom: 14,
  },
  metricGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  calloutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },
  calloutText: {
    fontSize: 13,
    flex: 1,
  },
  emptyBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  emptyBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyCardTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 6,
  },
  emptyCardBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  calendarStripSection: {
    marginBottom: 24,
  },
  stripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  stripMonth: {
    fontSize: 17,
    fontWeight: '600',
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  stripGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  stripDay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 16,
  },
  stripWeekday: {
    fontSize: 11,
    fontWeight: '500',
  },
  stripDayNum: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  stripDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 4,
  },
  itemsSection: {
    marginBottom: 20,
  },
  emptyDayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emptyDayText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  financialSection: {
    marginTop: 4,
  },
  financialTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  financialLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  financialTotal: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  paidText: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 9999,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 9999,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  breakdownText: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
});
