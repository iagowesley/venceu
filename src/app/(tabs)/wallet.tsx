import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../../components/SafeScreen';
import { router } from 'expo-router';
import { Plus, Wallet } from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { useExpirations } from '../../contexts/ExpirationsContext';
import { CategoryIcon } from '../../components/CategoryIcon';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Card } from '../../components/Card';
import { getCategoryMeta, getRecurrenceLabel } from '../../constants/categories';
import { formatShortDate, getExpirationStatus } from '../../utils/formatters';

export default function WalletScreen() {
  const { colors, isDark } = useTheme();
  const { activeExpirations } = useExpirations();

  const walletItems = useMemo(() => {
    return activeExpirations.filter(
      (item) =>
        item.showInWallet ||
        item.category === 'documents' ||
        item.category === 'insurance' ||
        item.category === 'warranties'
    );
  }, [activeExpirations]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            Carteira Digital
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.onSurfaceVariant }]}>
            Documentos, seguros e garantias
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {walletItems.length === 0 ? (
          <Card radius={24} padding={24} style={styles.emptyCard}>
            <Wallet size={32} color={colors.primary} weight="duotone" style={{ marginBottom: 8 }} />
            <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>
              Sua carteira está vazia
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.onSurfaceVariant }]}>
              Cadastre documentos (CNH, passaporte), seguros ou garantias para tê-los sempre à mão.
            </Text>
          </Card>
        ) : (
          walletItems.map((card, idx) => {
            const isPrimary = idx === 0;
            const meta = getCategoryMeta(card.category);
            const statusInfo = getExpirationStatus(card.dueDate, card.status);

            return (
              <Animated.View
                key={card.id}
                entering={FadeInDown.delay(idx * 70).duration(320)}
              >
                <AnimatedPressable
                  onPress={() => router.push(`/item/${card.id}`)}
                  style={[
                    styles.walletCard,
                    {
                      backgroundColor: isPrimary
                        ? isDark
                          ? colors.primaryContainer
                          : colors.primary
                        : colors.surfaceContainerLowest,
                      borderColor: isPrimary ? 'transparent' : colors.outlineVariant,
                    },
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardHeaderInfo}>
                      <CategoryIcon
                        category={card.category}
                        size={26}
                        color={isPrimary ? '#FFFFFF' : colors.primary}
                      />
                      <View style={styles.cardTitles}>
                        <Text
                          style={[
                            styles.cardSubtitle,
                            {
                              color: isPrimary
                                ? 'rgba(255, 255, 255, 0.8)'
                                : colors.onSurfaceVariant,
                            },
                          ]}
                        >
                          {meta.label}
                        </Text>
                        <Text
                          style={[
                            styles.cardTitle,
                            { color: isPrimary ? '#FFFFFF' : colors.onSurface },
                          ]}
                        >
                          {card.title}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor: isPrimary
                            ? 'rgba(255, 255, 255, 0.2)'
                            : colors.surfaceContainerLow,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          { color: isPrimary ? '#FFFFFF' : colors.primary },
                        ]}
                      >
                        {statusInfo.statusLabel}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardBottom}>
                    <View>
                      <Text
                        style={[
                          styles.metaLabel,
                          {
                            color: isPrimary
                              ? 'rgba(255, 255, 255, 0.7)'
                              : colors.onSurfaceVariant,
                          },
                        ]}
                      >
                        Renovação
                      </Text>
                      <Text
                        style={[
                          styles.metaValueText,
                          { color: isPrimary ? '#FFFFFF' : colors.onSurface },
                        ]}
                      >
                        {getRecurrenceLabel(card.recurrence)}
                      </Text>
                    </View>

                    <View style={styles.rightMeta}>
                      <Text
                        style={[
                          styles.metaLabel,
                          {
                            color: isPrimary
                              ? 'rgba(255, 255, 255, 0.7)'
                              : colors.onSurfaceVariant,
                          },
                        ]}
                      >
                        Validade
                      </Text>
                      <Text
                        style={[
                          styles.metaValueDate,
                          { color: isPrimary ? '#FFFFFF' : colors.onSurface },
                        ]}
                      >
                        {formatShortDate(card.dueDate)}
                      </Text>
                    </View>
                  </View>
                </AnimatedPressable>
              </Animated.View>
            );
          })
        )}

        <AnimatedPressable
          onPress={() =>
            router.push({ pathname: '/add', params: { category: 'documents' } })
          }
          style={[
            styles.addCardButton,
            {
              borderColor: colors.outlineVariant,
              backgroundColor: colors.surfaceContainerLow,
            },
          ]}
        >
          <Plus size={22} color={colors.primary} weight="bold" />
          <Text style={[styles.addCardText, { color: colors.primary }]}>
            Adicionar documento ou garantia
          </Text>
        </AnimatedPressable>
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
    paddingTop: 16,
    paddingBottom: 16,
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  emptyCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  walletCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
    minHeight: 164,
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardHeaderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  cardTitles: {
    flex: 1,
  },
  cardSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    marginLeft: 8,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  metaLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  metaValueText: {
    fontSize: 14,
    fontWeight: '500',
  },
  rightMeta: {
    alignItems: 'flex-end',
  },
  metaValueDate: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  addCardButton: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  addCardText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
