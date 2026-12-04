import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, Check, X, Sparkle, Crown } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { BillingCycle, FREE_PLAN_MAX_ITEMS } from '../types/models';
import { VenceuLogo } from '../components/VenceuLogo';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function PlusScreen() {
  const { colors } = useTheme();
  const { isPlus, profile, subscribeToPlus } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<BillingCycle>(
    profile?.billingCycle || 'yearly'
  );
  const [loading, setLoading] = useState(false);

  const comparisonRows = [
    {
      feature: 'Cadastro de vencimentos',
      free: `Até ${FREE_PLAN_MAX_ITEMS} ativos`,
      plus: 'Ilimitados',
      freeIncluded: true,
    },
    {
      feature: 'Lembretes básicos (no dia, 1, 3 e 7 dias)',
      free: 'Incluso',
      plus: 'Incluso',
      freeIncluded: true,
    },
    {
      feature: 'Lembretes antecipados (15 e 30 dias antes)',
      free: 'Bloqueado',
      plus: 'Incluso',
      freeIncluded: false,
    },
    {
      feature: 'Relatórios e gráficos por categoria',
      free: 'Bloqueado',
      plus: 'Incluso',
      freeIncluded: false,
    },
    {
      feature: 'Espaço familiar compartilhado',
      free: 'Bloqueado',
      plus: 'Incluso',
      freeIncluded: false,
    },
    {
      feature: 'Exportação completa de dados e histórico',
      free: 'Bloqueado',
      plus: 'Incluso',
      freeIncluded: false,
    },
  ];

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      await subscribeToPlus(selectedPlan);
      Alert.alert(
        'Venceu? Plus ativado!',
        `Sua assinatura ${
          selectedPlan === 'yearly' ? 'Anual (R$ 59,90/ano)' : 'Mensal (R$ 6,90/mês)'
        } está ativa e todos os recursos Plus foram liberados.`,
        [
          {
            text: 'Ver minha assinatura',
            onPress: () => router.replace('/manage-plan'),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert(
        'Erro ao ativar plano',
        err?.message || 'Não foi possível ativar o Venceu? Plus.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = () => {
    if (isPlus) {
      Alert.alert(
        'Assinatura ativa',
        'Seu plano Venceu? Plus já está ativo nesta conta.'
      );
    } else {
      Alert.alert(
        'Restaurar compras',
        'Nenhuma assinatura ativa do Venceu? Plus foi encontrada para esta conta.'
      );
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.iconButton}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <AnimatedPressable onPress={handleRestore}>
          <Text style={[styles.restoreText, { color: colors.primary }]}>
            Restaurar compras
          </Text>
        </AnimatedPressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topContent}>
          <View style={styles.brandBadge}>
            <VenceuLogo size={20} color={colors.primary} animate={false} />
            <Text style={[styles.brandBadgeText, { color: colors.primary }]}>
              Venceu? Plus
            </Text>
          </View>

          <Text style={[styles.headline, { color: colors.onSurface }]}>
            Organização sem limites
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Compare o que está incluso no Plano Gratuito e tudo o que você desbloqueia no Venceu? Plus.
          </Text>

          {/* Seletores de Ciclo (Mensal vs Anual) */}
          <View style={styles.plansRow}>
            <AnimatedPressable
              onPress={() => setSelectedPlan('monthly')}
              style={[
                styles.planTile,
                {
                  backgroundColor:
                    selectedPlan === 'monthly'
                      ? colors.primaryContainer
                      : colors.surfaceContainerLowest,
                  borderColor:
                    selectedPlan === 'monthly' ? colors.primary : colors.outlineVariant,
                  borderWidth: selectedPlan === 'monthly' ? 2 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.planLabel,
                  {
                    color:
                      selectedPlan === 'monthly'
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                  },
                ]}
              >
                Plus Mensal
              </Text>
              <Text
                style={[
                  styles.planPrice,
                  {
                    color:
                      selectedPlan === 'monthly'
                        ? colors.onPrimaryContainer
                        : colors.onSurface,
                  },
                ]}
              >
                R$ 6,90
              </Text>
              <Text
                style={[
                  styles.planSub,
                  {
                    color:
                      selectedPlan === 'monthly'
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                  },
                ]}
              >
                por mês
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => setSelectedPlan('yearly')}
              style={[
                styles.planTile,
                {
                  backgroundColor:
                    selectedPlan === 'yearly'
                      ? colors.primaryContainer
                      : colors.surfaceContainerLowest,
                  borderColor:
                    selectedPlan === 'yearly' ? colors.primary : colors.outlineVariant,
                  borderWidth: selectedPlan === 'yearly' ? 2 : 1,
                },
              ]}
            >
              <View style={styles.planBadgeRow}>
                <Text
                  style={[
                    styles.planLabel,
                    {
                      color:
                        selectedPlan === 'yearly'
                          ? colors.onPrimaryContainer
                          : colors.onSurfaceVariant,
                    },
                  ]}
                >
                  Plus Anual
                </Text>
                <View style={[styles.savePill, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.savePillText, { color: colors.onPrimary }]}>
                    -28%
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  styles.planPrice,
                  {
                    color:
                      selectedPlan === 'yearly'
                        ? colors.onPrimaryContainer
                        : colors.onSurface,
                  },
                ]}
              >
                R$ 59,90
              </Text>
              <Text
                style={[
                  styles.planSub,
                  {
                    color:
                      selectedPlan === 'yearly'
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                  },
                ]}
              >
                por ano (R$ 4,99/mês)
              </Text>
            </AnimatedPressable>
          </View>

          {/* Tabela Comparativa Free vs Plus */}
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
            Comparativo de planos
          </Text>
          <Card radius={24} padding={0} style={styles.comparisonCard}>
            {comparisonRows.map((row, idx) => (
              <View
                key={row.feature}
                style={[
                  styles.compRow,
                  idx > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[styles.compFeature, { color: colors.onSurface }]}>
                  {row.feature}
                </Text>
                <View style={styles.compBadgesRow}>
                  <View style={styles.compTag}>
                    {row.freeIncluded ? (
                      <Check size={14} color={colors.onSurfaceVariant} weight="bold" />
                    ) : (
                      <X size={14} color={colors.outline} weight="bold" />
                    )}
                    <Text
                      style={[
                        styles.compTagText,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      Free: {row.free}
                    </Text>
                  </View>

                  <View style={styles.compTag}>
                    <Sparkle size={14} color={colors.primary} weight="fill" />
                    <Text
                      style={[
                        styles.compTagText,
                        { color: colors.primary, fontWeight: '600' },
                      ]}
                    >
                      Plus: {row.plus}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.footer}>
          {isPlus ? (
            <>
              <Button
                title={
                  profile?.billingCycle === selectedPlan
                    ? 'Gerenciar assinatura ativa'
                    : `Mudar para Plus ${selectedPlan === 'yearly' ? 'Anual' : 'Mensal'}`
                }
                variant="primary"
                size="lg"
                loading={loading}
                icon={<Crown size={20} color={colors.onPrimary} weight="bold" />}
                onPress={
                  profile?.billingCycle === selectedPlan
                    ? () => router.replace('/manage-plan')
                    : handleSubscribe
                }
              />
              <Button
                title="Voltar"
                variant="outline"
                size="lg"
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
              />
            </>
          ) : (
            <>
              <Button
                title={`Assinar Venceu? Plus (${
                  selectedPlan === 'yearly' ? 'R$ 59,90/ano' : 'R$ 6,90/mês'
                })`}
                variant="primary"
                size="lg"
                loading={loading}
                onPress={handleSubscribe}
              />

              <Button
                title="Continuar no Plano Gratuito"
                variant="outline"
                size="lg"
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
              />
            </>
          )}
        </View>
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
  restoreText: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 36,
    gap: 24,
  },
  topContent: {
    gap: 8,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  headline: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  plansRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  planTile: {
    flex: 1,
    borderRadius: 22,
    padding: 16,
    gap: 4,
  },
  planBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  savePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  savePillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  planLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  planPrice: {
    fontSize: 22,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  planSub: {
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 4,
  },
  comparisonCard: {
    overflow: 'hidden',
  },
  compRow: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 8,
  },
  compFeature: {
    fontSize: 14,
    fontWeight: '600',
  },
  compBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  compTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  compTagText: {
    fontSize: 12,
  },
  footer: {
    gap: 10,
  },
});
