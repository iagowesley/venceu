import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, CheckCircle, Sparkle, ArrowsClockwise } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { FREE_PLAN_MAX_ITEMS } from '../types/models';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { formatShortDate } from '../utils/formatters';

export default function ManagePlanScreen() {
  const { colors, statusColors } = useTheme();
  const { isPlus, profile, subscribeToPlus, cancelPlusSubscription } = useAuth();
  const { stats } = useExpirations();
  const [loading, setLoading] = useState(false);

  const cycle = profile?.billingCycle || 'yearly';
  const renewsAtDate =
    profile?.planRenewsAt ||
    new Date(new Date().setFullYear(new Date().getFullYear() + 1));

  const handleSwitchCycle = async () => {
    const nextCycle = cycle === 'yearly' ? 'monthly' : 'yearly';
    setLoading(true);
    try {
      await subscribeToPlus(nextCycle);
      Alert.alert(
        'Ciclo atualizado',
        `Seu plano foi alterado para Venceu? Plus ${
          nextCycle === 'yearly' ? 'Anual (R$ 59,90/ano)' : 'Mensal (R$ 6,90/mês)'
        }.`
      );
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível alterar o ciclo.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancelar assinatura Plus',
      'Ao cancelar o Venceu? Plus, sua conta voltará para o Plano Gratuito (limite de 20 vencimentos ativos e bloqueio de Relatórios, Espaço Familiar, Exportação e Lembretes de 15/30 dias). Deseja confirmar?',
      [
        { text: 'Manter Plus', style: 'cancel' },
        {
          text: 'Cancelar assinatura',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await cancelPlusSubscription();
              Alert.alert(
                'Assinatura cancelada',
                'Sua conta voltou para o Plano Gratuito.'
              );
            } catch (err: any) {
              Alert.alert('Erro', err?.message || 'Não foi possível cancelar.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
          style={styles.iconButton}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Minha assinatura
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.main} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 18 }}>
          <Card radius={24} padding={0} style={{ overflow: 'hidden' }}>
            <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}>
              <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                Plano atual
              </Text>
              <Text style={[styles.value, { color: colors.primary }]}>
                {isPlus
                  ? `Venceu? Plus ${cycle === 'yearly' ? 'Anual' : 'Mensal'}`
                  : 'Plano Gratuito'}
              </Text>
            </View>

            <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}>
              <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                Status
              </Text>
              <Text style={[styles.value, { color: statusColors.successText }]}>
                Ativo
              </Text>
            </View>

            <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}>
              <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                Uso de vencimentos
              </Text>
              <Text style={[styles.value, { color: colors.onSurface }]}>
                {isPlus
                  ? `${stats.totalActive} ativos (Ilimitado)`
                  : `${stats.totalActive} de ${FREE_PLAN_MAX_ITEMS} ativos`}
              </Text>
            </View>

            {isPlus && (
              <>
                <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}>
                  <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                    Próxima renovação
                  </Text>
                  <Text style={[styles.value, { color: colors.onSurface }]}>
                    {formatShortDate(renewsAtDate)}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
                    Valor
                  </Text>
                  <Text style={[styles.value, { color: colors.onSurface }]}>
                    {cycle === 'yearly' ? 'R$ 59,90 / ano' : 'R$ 6,90 / mês'}
                  </Text>
                </View>
              </>
            )}
          </Card>

          <Card radius={24} padding={20} style={{ gap: 10 }}>
            <Text style={[styles.perksTitle, { color: colors.onSurface }]}>
              {isPlus ? 'Benefícios liberados no seu plano' : 'Incluso no seu Plano Gratuito'}
            </Text>
            {(isPlus
              ? [
                  'Vencimentos ativos ilimitados',
                  'Lembretes antecipados de 15 e 30 dias',
                  'Relatórios completos por categoria',
                  'Espaço familiar compartilhado',
                  'Exportação completa de dados e histórico',
                ]
              : [
                  `Até ${FREE_PLAN_MAX_ITEMS} vencimentos ativos simultâneos`,
                  'Lembretes no dia, 1 dia, 3 dias e 7 dias antes',
                  'Calendário mensal e Carteira Digital de documentos',
                  'Controle de assinaturas recorrentes',
                ]
            ).map((item) => (
              <View key={item} style={styles.perkItem}>
                <CheckCircle size={18} color={colors.primary} weight="fill" />
                <Text style={[styles.perkText, { color: colors.onSurfaceVariant }]}>
                  {item}
                </Text>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.footer}>
          {isPlus ? (
            <>
              <Button
                title={
                  cycle === 'yearly'
                    ? 'Mudar para plano Mensal (R$ 6,90/mês)'
                    : 'Mudar para plano Anual (R$ 59,90/ano)'
                }
                variant="outline"
                size="lg"
                loading={loading}
                icon={<ArrowsClockwise size={20} color={colors.primary} weight="bold" />}
                onPress={handleSwitchCycle}
              />

              <AnimatedPressable
                onPress={handleCancel}
                disabled={loading}
                style={styles.cancelBtn}
              >
                <Text style={[styles.cancelText, { color: statusColors.errorText }]}>
                  Cancelar assinatura Plus
                </Text>
              </AnimatedPressable>
            </>
          ) : (
            <Button
              title="Fazer upgrade para Venceu? Plus"
              variant="primary"
              size="lg"
              icon={<Sparkle size={20} color={colors.onPrimary} weight="fill" />}
              onPress={() => router.push('/plus')}
            />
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
  headerTitle: { fontSize: 20, fontWeight: '600' },
  main: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 28,
    justifyContent: 'space-between',
    gap: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  label: { fontSize: 15 },
  value: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  perksTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  perkText: {
    fontSize: 14,
    flex: 1,
  },
  footer: { gap: 8 },
  cancelBtn: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '500' },
});
