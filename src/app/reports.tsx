import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, LockKey, Sparkle } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { CATEGORIES } from '../constants/categories';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { formatCurrencyBRL } from '../utils/formatters';

export default function ReportsScreen() {
  const { colors, statusColors } = useTheme();
  const { isPlus } = useAuth();
  const { activeExpirations, history, stats } = useExpirations();

  const byCategory = useMemo(() => {
    const maxTotal = Math.max(
      ...CATEGORIES.map((c) =>
        activeExpirations
          .filter((e) => e.category === c.id)
          .reduce((s, e) => s + (e.amount || 0), 0)
      ),
      1
    );

    return CATEGORIES.map((c) => {
      const items = activeExpirations.filter((e) => e.category === c.id);
      const total = items.reduce((s, e) => s + (e.amount || 0), 0);
      return {
        ...c,
        count: items.length,
        total,
        ratio: total / maxTotal,
      };
    }).filter((c) => c.count > 0 || c.total > 0);
  }, [activeExpirations]);

  const totalCount = activeExpirations.length + history.length;
  const onTimePercent = useMemo(() => {
    if (totalCount === 0) return 100;
    const onTimeCount = Math.max(0, totalCount - stats.overdueCount);
    return Math.round((onTimeCount / totalCount) * 100);
  }, [totalCount, stats.overdueCount]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
          style={styles.backBtn}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Relatórios
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {!isPlus ? (
          <Animated.View entering={FadeInDown.duration(300)}>
            <Card radius={24} padding={24} style={styles.lockedCard}>
              <LockKey size={34} color={colors.primary} weight="duotone" />
              <Text style={[styles.plusTagText, { color: colors.primary }]}>
                Exclusivo Venceu? Plus
              </Text>
              <Text style={[styles.lockedTitle, { color: colors.onSurface }]}>
                Relatórios e gráficos por categoria
              </Text>
              <Text style={[styles.lockedDesc, { color: colors.onSurfaceVariant }]}>
                Acompanhe seu percentual de pagamentos em dia e veja a distribuição completa dos seus gastos por categoria assinando o Venceu? Plus.
              </Text>
              <Button
                title="Desbloquear com Venceu? Plus"
                size="lg"
                icon={<Sparkle size={20} color={colors.onPrimary} weight="fill" />}
                onPress={() => router.push('/plus')}
                style={{ width: '100%', marginTop: 12 }}
              />
            </Card>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.duration(300)}>
            <Card radius={24} padding={24}>
              <View style={styles.kpiRow}>
                <View style={styles.kpiCol}>
                  <Text style={[styles.kpiLabel, { color: colors.onSurfaceVariant }]}>
                    No prazo este mês
                  </Text>
                  <Text style={[styles.kpiValue, { color: statusColors.successText }]}>
                    {onTimePercent}%
                  </Text>
                </View>
                <View style={styles.kpiCol}>
                  <Text style={[styles.kpiLabel, { color: colors.onSurfaceVariant }]}>
                    Total no mês
                  </Text>
                  <Text style={[styles.kpiValue, { color: colors.onSurface }]}>
                    {totalCount}
                  </Text>
                </View>
              </View>
            </Card>

            <Card radius={24} padding={24} style={{ marginTop: 18 }}>
              <Text style={[styles.cardTitle, { color: colors.onSurface }]}>
                Distribuição por categoria
              </Text>
              {byCategory.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
                  Cadastre vencimentos para visualizar seu panorama por categoria.
                </Text>
              ) : (
                byCategory.map((cat, idx) => (
                  <View key={cat.id} style={styles.barRow}>
                    <View style={styles.barHeader}>
                      <Text style={[styles.barLabel, { color: colors.onSurface }]}>
                        {cat.shortLabel}
                      </Text>
                      <Text style={[styles.barAmount, { color: colors.onSurfaceVariant }]}>
                        {formatCurrencyBRL(cat.total) || `${cat.count} itens`}
                      </Text>
                    </View>
                    <View style={[styles.track, { backgroundColor: colors.surfaceContainer }]}>
                      <View
                        style={[
                          styles.fill,
                          {
                            backgroundColor: idx % 2 === 0 ? colors.primary : colors.secondary,
                            width: `${Math.max(Math.round(cat.ratio * 100), 10)}%`,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))
              )}
            </Card>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '600', letterSpacing: -0.2 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  lockedCard: {
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  lockIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  plusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  plusTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  lockedTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  lockedDesc: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  kpiRow: { flexDirection: 'row', gap: 16 },
  kpiCol: { flex: 1 },
  kpiLabel: { fontSize: 13, marginBottom: 4 },
  kpiValue: {
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  cardTitle: { fontSize: 17, fontWeight: '600', marginBottom: 16 },
  emptyText: { fontSize: 14, lineHeight: 20 },
  barRow: { marginBottom: 14 },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  barLabel: { fontSize: 13, fontWeight: '500' },
  barAmount: { fontSize: 13, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 9999, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 9999 },
});
