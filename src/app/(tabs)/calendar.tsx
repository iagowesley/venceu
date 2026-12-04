import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, CaretRight } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { useExpirations } from '../../contexts/ExpirationsContext';
import { Card } from '../../components/Card';
import { ItemCard } from '../../components/ItemCard';
import { CategoryIcon } from '../../components/CategoryIcon';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getCategoryMeta } from '../../constants/categories';
import { formatCurrencyBRL, getExpirationStatus } from '../../utils/formatters';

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

export default function CalendarScreen() {
  const { colors, statusColors } = useTheme();
  const { activeExpirations } = useExpirations();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const itemsInMonth = useMemo(() => {
    return activeExpirations.filter(
      (item) =>
        item.dueDate.getFullYear() === viewYear &&
        item.dueDate.getMonth() === viewMonth
    );
  }, [activeExpirations, viewYear, viewMonth]);

  const dayIndicators = useMemo(() => {
    const map: Record<number, 'error' | 'warning' | 'success'> = {};
    for (const item of itemsInMonth) {
      const day = item.dueDate.getDate();
      const { badgeStatus } = getExpirationStatus(item.dueDate, item.status);
      const current = map[day];
      if (badgeStatus === 'error') {
        map[day] = 'error';
      } else if (badgeStatus === 'warning' && current !== 'error') {
        map[day] = 'warning';
      } else if (!current) {
        map[day] = 'success';
      }
    }
    return map;
  }, [itemsInMonth]);

  const itemsForSelectedDay = useMemo(() => {
    return itemsInMonth
      .filter((item) => item.dueDate.getDate() === selectedDay)
      .map((record) => {
        const meta = getCategoryMeta(record.category);
        const statusInfo = getExpirationStatus(record.dueDate, record.status);
        return {
          id: record.id,
          title: record.title,
          category: meta.shortLabel,
          dueDate: statusInfo.relativeDate,
          daysRemaining: statusInfo.daysRemaining,
          amount: formatCurrencyBRL(record.amount),
          status: statusInfo.badgeStatus,
          statusLabel: statusInfo.statusLabel,
          icon: <CategoryIcon category={record.category} color={colors.primary} />,
        };
      });
  }, [itemsInMonth, selectedDay, colors.primary]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            Calendário
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.onSurfaceVariant }]}>
            {MONTH_NAMES[viewMonth]} de {viewYear}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <AnimatedPressable
            onPress={goToPrevMonth}
            style={styles.iconButton}
          >
            <CaretLeft size={20} color={colors.onSurface} weight="bold" />
          </AnimatedPressable>
          <AnimatedPressable
            onPress={goToNextMonth}
            style={styles.iconButton}
          >
            <CaretRight size={20} color={colors.onSurface} weight="bold" />
          </AnimatedPressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(350)}>
          <Card radius={28} padding={16} style={styles.calendarCard}>
            <View style={styles.weekDaysRow}>
              {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, idx) => (
                <Text
                  key={idx}
                  style={[styles.weekDayText, { color: colors.onSurfaceVariant }]}
                >
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {Array.from({ length: firstWeekday }).map((_, idx) => (
                <View key={`empty-${idx}`} style={styles.dayCellSpacer} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, index) => {
                const dayNum = index + 1;
                const isSelected = selectedDay === dayNum;
                const indicator = dayIndicators[dayNum];

                return (
                  <View key={dayNum} style={styles.dayCellWrapper}>
                    <AnimatedPressable
                      onPress={() => setSelectedDay(dayNum)}
                      style={[
                        styles.dayCell,
                        isSelected && {
                          backgroundColor: colors.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          {
                            color: isSelected ? colors.onPrimary : colors.onSurface,
                            fontWeight: isSelected ? '600' : '400',
                          },
                        ]}
                      >
                        {dayNum}
                      </Text>
                      {indicator && !isSelected && (
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor:
                                indicator === 'error'
                                  ? statusColors.error
                                  : indicator === 'warning'
                                  ? statusColors.warning
                                  : statusColors.success,
                            },
                          ]}
                        />
                      )}
                    </AnimatedPressable>
                  </View>
                );
              })}
            </View>
          </Card>
        </Animated.View>

        <View style={styles.agendaSection}>
          <Text style={[styles.agendaTitle, { color: colors.onSurface }]}>
            {selectedDay} de {MONTH_NAMES[viewMonth]} · {itemsForSelectedDay.length}{' '}
            {itemsForSelectedDay.length === 1 ? 'vencimento' : 'vencimentos'}
          </Text>

          {itemsForSelectedDay.length > 0 ? (
            itemsForSelectedDay.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onPress={() => router.push(`/item/${item.id}`)}
              />
            ))
          ) : (
            <Card radius={20} padding={24} style={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
                Nenhum vencimento agendado para este dia.
              </Text>
            </Card>
          )}
        </View>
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  calendarCard: {
    marginBottom: 24,
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  weekDayText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 6,
  },
  dayCellSpacer: {
    width: '14.285%',
    height: 42,
  },
  dayCellWrapper: {
    width: '14.285%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayText: {
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    position: 'absolute',
    bottom: 4,
  },
  agendaSection: {
    marginTop: 4,
  },
  agendaTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 12,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
