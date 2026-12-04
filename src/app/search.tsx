import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, MagnifyingGlass } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { ItemCard } from '../components/ItemCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { getCategoryMeta } from '../constants/categories';
import { formatCurrencyBRL, getExpirationStatus } from '../utils/formatters';

const RECENT_CHIPS = ['Seguro', 'CNH', 'Netflix'];

export default function GlobalSearchScreen() {
  const { colors } = useTheme();
  const { expirations } = useExpirations();
  const [queryText, setQueryText] = useState('');

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return [];
    return expirations.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        getCategoryMeta(item.category).label.toLowerCase().includes(q) ||
        (item.provider?.toLowerCase().includes(q) ?? false) ||
        (item.documentNumber?.toLowerCase().includes(q) ?? false)
    );
  }, [expirations, queryText]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.iconButton}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Buscar
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <MagnifyingGlass size={20} color={colors.outline} />
          <TextInput
            autoFocus
            placeholder="Nome, categoria, nota ou data"
            placeholderTextColor={colors.outline}
            value={queryText}
            onChangeText={setQueryText}
            style={[styles.input, { color: colors.onSurface }]}
          />
        </View>

        <View style={styles.recentSection}>
          <Text style={[styles.recentTitle, { color: colors.onSurfaceVariant }]}>
            Pesquisas recentes
          </Text>
          <View style={styles.chipsRow}>
            {RECENT_CHIPS.map((term) => (
              <AnimatedPressable
                key={term}
                onPress={() => setQueryText(term)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: colors.onSurface }]}>
                  {term}
                </Text>
              </AnimatedPressable>
            ))}
          </View>
        </View>

        {queryText.trim().length > 0 && (
          <View style={{ marginTop: 20 }}>
            {results.length === 0 ? (
              <Text style={[styles.empty, { color: colors.onSurfaceVariant }]}>
                Nenhum resultado encontrado para &ldquo;{queryText}&rdquo;.
              </Text>
            ) : (
              results.map((record) => {
                const meta = getCategoryMeta(record.category);
                const info = getExpirationStatus(record.dueDate, record.status);
                return (
                  <ItemCard
                    key={record.id}
                    item={{
                      id: record.id,
                      title: record.title,
                      category: meta.shortLabel,
                      dueDate: info.relativeDate,
                      daysRemaining: info.daysRemaining,
                      amount: formatCurrencyBRL(record.amount),
                      status: info.badgeStatus,
                      statusLabel: info.statusLabel,
                      icon: <CategoryIcon category={record.category} color={colors.primary} />,
                    }}
                    onPress={() => router.push(`/item/${record.id}`)}
                  />
                );
              })
            )}
          </View>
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    marginBottom: 20,
  },
  input: { flex: 1, fontSize: 15 },
  recentSection: { gap: 10 },
  recentTitle: { fontSize: 13, fontWeight: '500' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 20,
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, fontWeight: '500' },
  empty: { textAlign: 'center', marginTop: 24, fontSize: 14 },
});
