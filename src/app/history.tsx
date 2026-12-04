import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, CheckCircle } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { Card } from '../components/Card';
import { CategoryIcon } from '../components/CategoryIcon';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { formatCurrencyBRL, formatShortDate } from '../utils/formatters';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const { history } = useExpirations();

  const actionLabel = (action: string) => {
    if (action === 'renewed') return 'Renovado';
    if (action === 'paid') return 'Pago';
    return 'Concluído';
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AnimatedPressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.iconButton}
          >
            <CaretLeft size={22} color={colors.onSurface} weight="bold" />
          </AnimatedPressable>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            Histórico
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {history.length === 0 ? (
          <Card radius={24} padding={24} style={styles.emptyCard}>
            <CheckCircle size={32} color={colors.primary} weight="duotone" />
            <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>
              Ainda sem registros
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.onSurfaceVariant }]}>
              Quando você pagar ou renovar um vencimento, ele aparecerá aqui.
            </Text>
          </Card>
        ) : (
          history.map((entry, idx) => (
            <Animated.View
              key={entry.id}
              entering={FadeInDown.delay(idx * 50).duration(280)}
            >
              <Card radius={20} padding={16} style={styles.entryCard}>
                <View style={styles.entryRow}>
                  <View style={styles.iconCircle}>
                    <CategoryIcon category={entry.category} color={colors.primary} />
                  </View>
                  <View style={styles.entryInfo}>
                    <Text style={[styles.entryTitle, { color: colors.onSurface }]}>
                      {entry.title}
                    </Text>
                    <Text style={[styles.entryMeta, { color: colors.onSurfaceVariant }]}>
                      {actionLabel(entry.action)} em {formatShortDate(entry.createdAt)}
                    </Text>
                  </View>
                  {entry.amount !== null && (
                    <Text style={[styles.entryAmount, { color: colors.primary }]}>
                      {formatCurrencyBRL(entry.amount)}
                    </Text>
                  )}
                </View>
              </Card>
            </Animated.View>
          ))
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
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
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
    textAlign: 'center',
    lineHeight: 20,
  },
  entryCard: {
    marginBottom: 10,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryInfo: {
    flex: 1,
  },
  entryTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  entryMeta: {
    fontSize: 13,
  },
  entryAmount: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
