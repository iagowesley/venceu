import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, PencilSimple, Plus } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { CATEGORIES } from '../constants/categories';
import { CategoryIcon } from '../components/CategoryIcon';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { formatCurrencyBRL } from '../utils/formatters';

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const { activeExpirations } = useExpirations();

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = activeExpirations.filter((e) => e.category === cat.id);
      const total = items.reduce((acc, i) => acc + (i.amount || 0), 0);
      return { ...cat, count: items.length, total };
    });
  }, [activeExpirations]);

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
          Categorias
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View
          entering={FadeInDown.duration(300)}
          style={[
            styles.listContainer,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          {categoryStats.map((cat, idx) => (
            <React.Fragment key={cat.id}>
              {idx > 0 && (
                <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />
              )}
              <AnimatedPressable
                onPress={() =>
                  router.push({ pathname: '/add', params: { category: cat.id } })
                }
                style={styles.row}
              >
                <View style={styles.rowLeft}>
                  <CategoryIcon category={cat.id} size={22} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.catTitle, { color: colors.onSurface }]}>
                      {cat.label}
                    </Text>
                    <Text style={[styles.catMeta, { color: colors.onSurfaceVariant }]}>
                      {cat.count} {cat.count === 1 ? 'item ativo' : 'itens ativos'}
                      {cat.total > 0 ? ` · ${formatCurrencyBRL(cat.total)}` : ''}
                    </Text>
                  </View>
                </View>
                <PencilSimple size={18} color={colors.outline} />
              </AnimatedPressable>
            </React.Fragment>
          ))}
        </Animated.View>

        <Button
          title="Nova categoria"
          size="lg"
          onPress={() => router.push('/select-category')}
          icon={<Plus size={20} color={colors.onPrimary} weight="bold" />}
          style={styles.newBtn}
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
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: { fontSize: 20, fontWeight: '600' },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 20,
  },
  listContainer: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  catTitle: { fontSize: 16, fontWeight: '500', marginBottom: 2 },
  catMeta: { fontSize: 13, fontVariant: ['tabular-nums'] },
  divider: { height: 1 },
  newBtn: { marginTop: 8 },
});
