import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, MagnifyingGlass, CalendarBlank, Plus } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { ItemCard } from '../components/ItemCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { Button } from '../components/Button';
import { getCategoryMeta } from '../constants/categories';
import { formatCurrencyBRL, getExpirationStatus } from '../utils/formatters';

export default function AllItemsScreen() {
  const { colors } = useTheme();
  const { expirations } = useExpirations();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<
    'todos' | 'proximos' | 'vencidos' | 'em-dia' | 'recorrentes' | 'concluidos'
  >('todos');

  const mappedItems = useMemo(() => {
    return expirations.map((record) => {
      const meta = getCategoryMeta(record.category);
      const statusInfo = getExpirationStatus(record.dueDate, record.status);
      let group = 'Próximas semanas';
      if (record.status === 'completed') group = 'Concluídos';
      else if (statusInfo.daysRemaining < 0) group = 'Vencidos';
      else if (statusInfo.daysRemaining <= 7) group = 'Esta semana';

      return {
        record,
        group,
        cardItem: {
          id: record.id,
          title: record.title,
          category: meta.shortLabel,
          dueDate: statusInfo.relativeDate,
          daysRemaining: statusInfo.daysRemaining,
          amount: formatCurrencyBRL(record.amount),
          status: statusInfo.badgeStatus,
          statusLabel: statusInfo.statusLabel,
          icon: <CategoryIcon category={record.category} color={colors.primary} />,
        },
      };
    });
  }, [expirations, colors.primary]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mappedItems.filter(({ record, cardItem }) => {
      const matchesSearch =
        !q ||
        record.title.toLowerCase().includes(q) ||
        cardItem.category.toLowerCase().includes(q) ||
        (record.provider?.toLowerCase().includes(q) ?? false);

      if (!matchesSearch) return false;

      switch (activeFilter) {
        case 'proximos':
          return record.status === 'active' && cardItem.status === 'warning';
        case 'vencidos':
          return record.status === 'active' && cardItem.status === 'error';
        case 'em-dia':
          return record.status === 'active' && cardItem.status === 'success';
        case 'recorrentes':
          return record.status === 'active' && record.recurrence !== 'none';
        case 'concluidos':
          return record.status === 'completed';
        case 'todos':
        default:
          return record.status === 'active';
      }
    });
  }, [mappedItems, search, activeFilter]);

  const groups = useMemo(() => {
    const order = ['Vencidos', 'Esta semana', 'Próximas semanas', 'Concluídos'];
    const present = new Set(filtered.map((f) => f.group));
    return order.filter((g) => present.has(g));
  }, [filtered]);

  const filters = [
    { key: 'todos', label: 'Ativos' },
    { key: 'proximos', label: 'Próximos' },
    { key: 'vencidos', label: 'Vencidos' },
    { key: 'em-dia', label: 'Em dia' },
    { key: 'recorrentes', label: 'Recorrentes' },
    { key: 'concluidos', label: 'Concluídos' },
  ] as const;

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
            Todos os vencimentos
          </Text>
        </View>
        <View style={styles.headerActions}>
          <AnimatedPressable
            onPress={() => router.navigate('/(tabs)/calendar')}
            style={styles.iconButton}
          >
            <View pointerEvents="none">
              <CalendarBlank size={22} color={colors.onSurface} />
            </View>
          </AnimatedPressable>
          <AnimatedPressable
            onPress={() => router.push('/add')}
            style={styles.iconButton}
          >
            <View pointerEvents="none">
              <Plus size={22} color={colors.primary} weight="bold" />
            </View>
          </AnimatedPressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <MagnifyingGlass size={20} color={colors.onSurfaceVariant} style={styles.searchIcon} />
          <TextInput
            placeholder="Buscar por nome, categoria ou emissor"
            placeholderTextColor={colors.onSurfaceVariant}
            value={search}
            onChangeText={setSearch}
            style={[styles.searchInput, { color: colors.onSurface }]}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsRow}
        >
          {filters.map((f) => {
            const isSelected = activeFilter === f.key;
            return (
              <AnimatedPressable
                key={f.key}
                onPress={() => setActiveFilter(f.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.surfaceContainerLowest,
                    borderColor: isSelected ? colors.primary : colors.outlineVariant,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: isSelected ? colors.onPrimary : colors.onSurfaceVariant,
                      fontWeight: isSelected ? '600' : '500',
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>

        {groups.map((groupName, groupIdx) => {
          const groupItems = filtered.filter((i) => i.group === groupName);
          return (
            <View key={groupName} style={styles.groupSection}>
              <Text style={[styles.groupTitle, { color: colors.onSurfaceVariant }]}>
                {groupName} · {groupItems.length}
              </Text>
              {groupItems.map(({ cardItem }, itemIdx) => (
                <Animated.View
                  key={cardItem.id}
                  entering={FadeInDown.delay((groupIdx * 2 + itemIdx) * 50).duration(280)}
                >
                  <ItemCard
                    item={cardItem}
                    onPress={() => router.push(`/item/${cardItem.id}`)}
                  />
                </Animated.View>
              ))}
            </View>
          );
        })}

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>
              Nenhum vencimento encontrado
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.onSurfaceVariant }]}>
              Tente outro termo de busca ou adicione um novo item.
            </Text>
          </View>
        )}

        <Button
          title="Adicionar vencimento"
          size="lg"
          icon={<Plus size={20} color={colors.onPrimary} weight="bold" />}
          onPress={() => router.push('/add')}
          style={{ marginTop: 8 }}
        />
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
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filterChipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
  },
  groupSection: {
    marginBottom: 20,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
