import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Pressable,
  TouchableOpacity,
  Share,
} from 'react-native';
import { SafeAreaView } from '../../components/SafeScreen';
import { router, useLocalSearchParams } from 'expo-router';
import {
  CaretLeft,
  PencilSimple,
  CheckCircle,
  Trash,
  X,
  ShareNetwork,
} from 'phosphor-react-native';
import Animated, { FadeIn, FadeInDown, SlideInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { useExpirations } from '../../contexts/ExpirationsContext';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { StatusBadge } from '../../components/StatusBadge';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import {
  REMINDER_OPTIONS,
  getCategoryMeta,
  getRecurrenceLabel,
} from '../../constants/categories';
import {
  computeNextDueDate,
  formatCurrencyBRL,
  formatShortDate,
  getExpirationStatus,
  parseDateInputBR,
} from '../../utils/formatters';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, statusColors, isDark } = useTheme();
  const { expirations, completeItem, updateItem, removeItem } = useExpirations();
  const [busy, setBusy] = useState(false);
  const [renewSheetOpen, setRenewSheetOpen] = useState(false);

  const item = expirations.find((e) => e.id === id);

  const suggestedNext = item
    ? computeNextDueDate(item.dueDate, item.recurrence) ||
      new Date(item.dueDate.getFullYear() + 1, item.dueDate.getMonth(), item.dueDate.getDate())
    : new Date();

  const [customNextDate, setCustomNextDate] = useState(formatShortDate(suggestedNext));

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  if (!item) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <AnimatedPressable
            onPress={handleBack}
            style={styles.iconButton}
          >
            <CaretLeft size={22} color={colors.onSurface} weight="bold" />
          </AnimatedPressable>
        </View>
        <View style={styles.missingBox}>
          <Text style={[styles.missingTitle, { color: colors.onSurface }]}>
            Item não encontrado
          </Text>
          <Button title="Voltar" variant="secondary" onPress={handleBack} />
        </View>
      </SafeAreaView>
    );
  }

  const meta = getCategoryMeta(item.category);
  const statusInfo = getExpirationStatus(item.dueDate, item.status);
  const reminderLabels =
    item.reminders
      .map((r) => REMINDER_OPTIONS.find((opt) => opt.id === r)?.label)
      .filter(Boolean)
      .join(', ') || 'Nenhum';

  const handleConfirmRenewSheet = async () => {
    setBusy(true);
    try {
      const parsedCustom = parseDateInputBR(customNextDate);
      await completeItem(item, 'renew');
      if (parsedCustom) {
        await updateItem(item.id, {
          dueDate: parsedCustom,
        });
      }
      setRenewSheetOpen(false);
      handleBack();
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível concluir a renovação.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir vencimento',
      `Tem certeza de que deseja excluir "${item.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeItem(item.id);
              handleBack();
            } catch (err: any) {
              Alert.alert('Erro', err?.message || 'Não foi possível excluir.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.iconButton}
          >
            <CaretLeft size={22} color={colors.onSurface} weight="bold" />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            Detalhes
          </Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            onPress={() => {
              Share.share({
                title: item.title,
                message: `${item.title} (${meta.shortLabel}) — Vencimento: ${formatShortDate(
                  item.dueDate
                )}${item.amount ? ` · Valor: ${formatCurrencyBRL(item.amount)}` : ''}`,
              }).catch(() => {});
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            style={styles.iconButton}
          >
            <View pointerEvents="none">
              <ShareNetwork size={21} color={colors.onSurface} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <View style={styles.heroSection}>
            <View style={styles.badgeRow}>
              <Text style={[styles.categoryTag, { color: colors.onSurfaceVariant }]}>
                {meta.shortLabel} ·
              </Text>
              <StatusBadge status={statusInfo.badgeStatus} label={statusInfo.statusLabel} />
            </View>

            <Text style={[styles.heroTitle, { color: colors.onSurface }]}>
              {item.title}
            </Text>
          </View>

          <Card radius={24} padding={0} style={styles.detailsCard}>
            <View style={[styles.attributeRow, { borderBottomColor: colors.outlineVariant }]}>
              <Text style={[styles.attrLabel, { color: colors.onSurfaceVariant }]}>
                Vencimento
              </Text>
              <Text style={[styles.attrValue, { color: colors.onSurface }]}>
                {formatShortDate(item.dueDate)}
              </Text>
            </View>

            {item.amount !== null && (
              <View style={[styles.attributeRow, { borderBottomColor: colors.outlineVariant }]}>
                <Text style={[styles.attrLabel, { color: colors.onSurfaceVariant }]}>
                  Valor
                </Text>
                <Text style={[styles.attrValue, { color: colors.onSurface }]}>
                  {formatCurrencyBRL(item.amount)}
                </Text>
              </View>
            )}

            <View style={[styles.attributeRow, { borderBottomColor: colors.outlineVariant }]}>
              <Text style={[styles.attrLabel, { color: colors.onSurfaceVariant }]}>
                Repetição
              </Text>
              <Text style={[styles.attrValue, { color: colors.onSurface }]}>
                {getRecurrenceLabel(item.recurrence)}
              </Text>
            </View>

            <View style={[styles.attributeRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.attrLabel, { color: colors.onSurfaceVariant }]}>
                Lembretes
              </Text>
              <Text
                style={[
                  styles.attrValue,
                  { color: colors.onSurface, maxWidth: '58%', textAlign: 'right' },
                ]}
              >
                {reminderLabels}
              </Text>
            </View>
          </Card>

          <View style={styles.actionsSection}>
            {item.status === 'active' && (
              <Button
                title="Concluir e renovar"
                size="lg"
                onPress={() => {
                  setCustomNextDate(formatShortDate(suggestedNext));
                  setRenewSheetOpen(true);
                }}
                icon={<CheckCircle size={22} color={colors.onPrimary} weight="bold" />}
              />
            )}

            <Button
              title="Editar vencimento"
              variant="outline"
              size="lg"
              onPress={() =>
                router.push({ pathname: '/add', params: { editId: item.id } })
              }
              icon={<PencilSimple size={20} color={colors.primary} weight="bold" />}
            />
          </View>

          <AnimatedPressable onPress={handleDelete} style={styles.deleteButton}>
            <Trash size={18} color={statusColors.error} />
            <Text style={[styles.deleteText, { color: statusColors.error }]}>
              Excluir vencimento
            </Text>
          </AnimatedPressable>
        </Animated.View>
      </ScrollView>

      {/* Bottom Sheet enxuto: Concluir e renovar */}
      {renewSheetOpen && (
        <View style={styles.overlayRoot} pointerEvents="box-none">
          <Pressable
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: isDark
                  ? 'rgba(17, 20, 18, 0.72)'
                  : 'rgba(24, 33, 29, 0.35)',
              },
            ]}
            onPress={() => setRenewSheetOpen(false)}
          >
            <Animated.View
              entering={FadeIn.duration(160)}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          </Pressable>

          <Animated.View
            entering={SlideInDown.springify().damping(22).stiffness(260)}
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.outlineVariant }]} />

            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.onSurface }]}>
                Concluir e renovar
              </Text>
              <AnimatedPressable
                onPress={() => setRenewSheetOpen(false)}
                style={styles.closeBtn}
              >
                <X size={20} color={colors.onSurfaceVariant} />
              </AnimatedPressable>
            </View>

            <Input
              label={`Próximo vencimento (${getRecurrenceLabel(item.recurrence)})`}
              placeholder="DD/MM/AAAA"
              value={customNextDate}
              onChangeText={setCustomNextDate}
            />

            <Button
              title="Confirmar"
              size="lg"
              loading={busy}
              onPress={handleConfirmRenewSheet}
            />
          </Animated.View>
        </View>
      )}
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 10,
  },
  missingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  missingTitle: { fontSize: 18, fontWeight: '600' },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  heroSection: {
    marginTop: 8,
    marginBottom: 24,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  categoryTag: {
    fontSize: 14,
    fontWeight: '500',
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  detailsCard: {
    marginBottom: 24,
    overflow: 'hidden',
  },
  attributeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  attrLabel: { fontSize: 14 },
  attrValue: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  actionsSection: {
    marginTop: 4,
    gap: 12,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    marginTop: 12,
  },
  deleteText: { fontSize: 15, fontWeight: '500' },
  overlayRoot: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    zIndex: 100,
    elevation: 100,
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
