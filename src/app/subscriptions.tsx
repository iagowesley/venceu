import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, Plus, Television } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { getRecurrenceLabel } from '../constants/categories';
import { Card } from '../components/Card';
import { ItemCard } from '../components/ItemCard';
import { Button } from '../components/Button';
import { CategoryIcon } from '../components/CategoryIcon';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { formatCurrencyBRL, getExpirationStatus } from '../utils/formatters';

export default function SubscriptionsScreen() {
  const { colors } = useTheme();
  const { activeExpirations } = useExpirations();

  const subs = useMemo(
    () => activeExpirations.filter((i) => i.category === 'subscriptions'),
    [activeExpirations]
  );

  const monthlyEquivalent = useMemo(() => {
    return subs.reduce((acc, item) => {
      const val = item.amount || 0;
      if (item.recurrence === 'yearly') return acc + val / 12;
      if (item.recurrence === 'quarterly') return acc + val / 3;
      if (item.recurrence === 'weekly') return acc + val * 4.33;
      return acc + val;
    }, 0);
  }, [subs]);

  const nextSub = subs[0];
  const nextSubStatus = nextSub ? getExpirationStatus(nextSub.dueDate, nextSub.status) : null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AnimatedPressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.backBtn}
          >
            <CaretLeft size={22} color={colors.onSurface} weight="bold" />
          </AnimatedPressable>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            Assinaturas
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card radius={24} padding={24} style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                Total mensal
              </Text>
              <Text style={[styles.bigAmount, { color: colors.onSurface }]}>
                {formatCurrencyBRL(monthlyEquivalent) || 'R$ 0,00'}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                Estimativa anual
              </Text>
              <Text style={[styles.annualAmount, { color: colors.onSurface }]}>
                {formatCurrencyBRL(monthlyEquivalent * 12) || 'R$ 0,00'}
              </Text>
            </View>
          </View>

          {nextSub && nextSubStatus && (
            <View
              style={[
                styles.nextChargeRow,
                { borderTopColor: colors.outlineVariant },
              ]}
            >
              <Text
                style={[styles.nextChargeText, { color: colors.onSurfaceVariant }]}
                numberOfLines={1}
              >
                Próxima cobrança: {nextSub.title}
              </Text>
              <Text style={[styles.nextChargeDate, { color: colors.primary }]}>
                {nextSubStatus.statusLabel}
              </Text>
            </View>
          )}
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
            Ativas ({subs.length})
          </Text>
        </View>

        {subs.length === 0 ? (
          <Card radius={24} padding={24} style={styles.emptyCard}>
            <Television size={32} color={colors.primary} weight="duotone" />
            <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>
              Nenhuma assinatura cadastrada
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.onSurfaceVariant }]}>
              Cadastre serviços como Netflix, Spotify, iCloud ou academia para acompanhar o custo mensal e anual.
            </Text>
          </Card>
        ) : (
          subs.map((record, idx) => {
            const info = getExpirationStatus(record.dueDate, record.status);
            return (
              <Animated.View
                key={record.id}
                entering={FadeInDown.delay(idx * 50).duration(280)}
              >
                <ItemCard
                  item={{
                    id: record.id,
                    title: record.title,
                    category: getRecurrenceLabel(record.recurrence),
                    dueDate: info.relativeDate,
                    daysRemaining: info.daysRemaining,
                    amount: formatCurrencyBRL(record.amount),
                    status: info.badgeStatus,
                    statusLabel: info.statusLabel,
                    icon: <CategoryIcon category="subscriptions" color={colors.primary} />,
                  }}
                  onPress={() => router.push(`/item/${record.id}`)}
                />
              </Animated.View>
            );
          })
        )}

        <Button
          title="Adicionar assinatura"
          size="lg"
          icon={<Plus size={20} color={colors.onPrimary} weight="bold" />}
          onPress={() =>
            router.push({ pathname: '/add', params: { category: 'subscriptions' } })
          }
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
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
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '600', letterSpacing: -0.2 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  summaryCard: { marginBottom: 24 },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: { fontSize: 13, marginBottom: 4 },
  bigAmount: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  annualAmount: {
    fontSize: 17,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  nextChargeRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nextChargeText: {
    fontSize: 13,
    flex: 1,
  },
  nextChargeDate: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  emptyCard: { alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '600', marginTop: 6 },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
