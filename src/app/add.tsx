import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router, useLocalSearchParams } from 'expo-router';
import {
  CaretLeft,
  Bell,
  CalendarBlank,
  CurrencyDollar,
  Check,
  ArrowsClockwise,
  LockKey,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import {
  CATEGORIES,
  RECURRENCE_OPTIONS,
  REMINDER_OPTIONS,
} from '../constants/categories';
import { CategoryId, FREE_PLAN_MAX_ITEMS, RecurrenceId, ReminderId } from '../types/models';
import {
  formatShortDate,
  parseCurrencyInput,
  parseDateInputBR,
} from '../utils/formatters';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { CategoryIcon } from '../components/CategoryIcon';
import { AnimatedPressable } from '../components/AnimatedPressable';

const FINANCIAL_CATEGORIES: CategoryId[] = [
  'bills',
  'subscriptions',
  'insurance',
  'vehicle',
];

const WALLET_CATEGORIES: CategoryId[] = [
  'documents',
  'insurance',
  'warranties',
];

const PLUS_ONLY_REMINDERS: ReminderId[] = ['15_days', '30_days'];

export default function AddOrEditExpirationScreen() {
  const { colors } = useTheme();
  const { isPlus } = useAuth();
  const params = useLocalSearchParams<{
    editId?: string;
    category?: string;
    title?: string;
  }>();
  const { expirations, stats, addItem, updateItem } = useExpirations();

  const editingItem = params.editId
    ? expirations.find((e) => e.id === params.editId)
    : undefined;

  const defaultDue = new Date();
  defaultDue.setDate(defaultDue.getDate() + 7);

  const [title, setTitle] = useState(editingItem?.title || params.title || '');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(
    editingItem?.category || ((params.category as CategoryId) || 'bills')
  );
  const [dueDateStr, setDueDateStr] = useState(
    editingItem ? formatShortDate(editingItem.dueDate) : formatShortDate(defaultDue)
  );
  const [amountStr, setAmountStr] = useState(
    editingItem?.amount !== null && editingItem?.amount !== undefined
      ? editingItem.amount.toFixed(2).replace('.', ',')
      : ''
  );
  const [recurrence, setRecurrence] = useState<RecurrenceId>(
    editingItem?.recurrence || 'monthly'
  );
  const [reminders, setReminders] = useState<ReminderId[]>(
    editingItem?.reminders || ['3_days', 'same_day']
  );
  const [loading, setLoading] = useState(false);
  const [prevEditId, setPrevEditId] = useState<string | undefined>(editingItem?.id);

  if (editingItem && editingItem.id !== prevEditId) {
    setPrevEditId(editingItem.id);
    setTitle(editingItem.title);
    setSelectedCategory(editingItem.category);
    setDueDateStr(formatShortDate(editingItem.dueDate));
    setAmountStr(
      editingItem.amount !== null && editingItem.amount !== undefined
        ? editingItem.amount.toFixed(2).replace('.', ',')
        : ''
    );
    setRecurrence(editingItem.recurrence);
    setReminders(editingItem.reminders);
  }

  const showAmountField = FINANCIAL_CATEGORIES.includes(selectedCategory);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleSelectCategory = (catId: CategoryId) => {
    setSelectedCategory(catId);
    if (!FINANCIAL_CATEGORIES.includes(catId)) {
      setAmountStr('');
      if (!editingItem && (catId === 'documents' || catId === 'warranties')) {
        setRecurrence('yearly');
      }
      if (!editingItem && (catId === 'groceries' || catId === 'health')) {
        setRecurrence('none');
      }
    } else if (!editingItem && (catId === 'bills' || catId === 'subscriptions')) {
      setRecurrence('monthly');
    }
  };

  const toggleReminder = (id: ReminderId) => {
    if (!isPlus && PLUS_ONLY_REMINDERS.includes(id)) {
      Alert.alert(
        'Lembrete Venceu? Plus',
        'Os avisos antecipados de 15 e 30 dias antes do vencimento são exclusivos do plano Venceu? Plus.',
        [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Conhecer Plus', onPress: () => router.push('/plus') },
        ]
      );
      return;
    }
    setReminders((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!editingItem && !isPlus && stats.totalActive >= FREE_PLAN_MAX_ITEMS) {
      Alert.alert(
        'Limite do Plano Gratuito atingido',
        `Você atingiu o limite de ${FREE_PLAN_MAX_ITEMS} vencimentos ativos do Plano Gratuito. Faça upgrade para o Venceu? Plus para cadastrar vencimentos ilimitados.`,
        [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Ver Venceu? Plus', onPress: () => router.push('/plus') },
        ]
      );
      return;
    }

    if (!title.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome do vencimento.');
      return;
    }

    const parsedDate = parseDateInputBR(dueDateStr);
    if (!parsedDate) {
      Alert.alert(
        'Data inválida',
        'Informe a data no formato DD/MM/AAAA (ex: 15/12/2026).'
      );
      return;
    }

    const parsedAmount = showAmountField ? parseCurrencyInput(amountStr) : null;
    const autoShowInWallet = WALLET_CATEGORIES.includes(selectedCategory);

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        category: selectedCategory,
        dueDate: parsedDate,
        amount: parsedAmount,
        recurrence,
        reminders,
        provider: null,
        documentNumber: null,
        showInWallet: autoShowInWallet,
        notes: null,
      };

      if (editingItem) {
        await updateItem(editingItem.id, payload);
        handleClose();
      } else {
        const newId = await addItem(payload);
        const catMeta = CATEGORIES.find((c) => c.id === payload.category);
        router.replace({
          pathname: '/item-created',
          params: {
            id: newId,
            title: payload.title,
            date: formatShortDate(payload.dueDate),
            category: catMeta?.shortLabel || '',
            ...(payload.amount !== null && payload.amount !== undefined
              ? {
                  amount: payload.amount.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }),
                }
              : {}),
          },
        });
      }
    } catch (err: any) {
      Alert.alert(
        'Erro ao salvar',
        err?.message || 'Verifique sua conexão e tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AnimatedPressable
            onPress={handleClose}
            style={styles.backBtn}
            accessibilityLabel="Voltar"
          >
            <CaretLeft size={22} color={colors.onSurface} weight="bold" />
          </AnimatedPressable>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
            {editingItem ? 'Editar vencimento' : 'Novo vencimento'}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeInDown.duration(260)}>
            <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>
              Categoria
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <AnimatedPressable
                    key={cat.id}
                    onPress={() => handleSelectCategory(cat.id)}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : colors.surfaceContainerLowest,
                        borderColor: isSelected ? colors.primary : colors.outlineVariant,
                      },
                    ]}
                  >
                    <CategoryIcon
                      category={cat.id}
                      size={18}
                      color={isSelected ? colors.onPrimary : colors.onSurfaceVariant}
                    />
                    <Text
                      style={[
                        styles.categoryLabel,
                        {
                          color: isSelected ? colors.onPrimary : colors.onSurfaceVariant,
                          fontWeight: isSelected ? '600' : '500',
                        },
                      ]}
                    >
                      {cat.shortLabel}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </ScrollView>

            <Input
              label="Nome"
              placeholder="Ex: Conta de luz, Netflix, CNH..."
              value={title}
              onChangeText={setTitle}
            />

            {showAmountField ? (
              <View style={styles.twoColRow}>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Vencimento"
                    placeholder="DD/MM/AAAA"
                    value={dueDateStr}
                    onChangeText={setDueDateStr}
                    leftIcon={<CalendarBlank size={18} color={colors.onSurfaceVariant} />}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Valor (R$)"
                    placeholder="0,00"
                    value={amountStr}
                    onChangeText={setAmountStr}
                    keyboardType="decimal-pad"
                    leftIcon={<CurrencyDollar size={18} color={colors.onSurfaceVariant} />}
                  />
                </View>
              </View>
            ) : (
              <Input
                label="Data de vencimento"
                placeholder="DD/MM/AAAA"
                value={dueDateStr}
                onChangeText={setDueDateStr}
                leftIcon={<CalendarBlank size={18} color={colors.onSurfaceVariant} />}
              />
            )}

            <View style={styles.sectionTitleRow}>
              <ArrowsClockwise size={18} color={colors.primary} />
              <Text style={[styles.fieldLabelInline, { color: colors.onSurface }]}>
                Repetição
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recurrenceRow}
            >
              {RECURRENCE_OPTIONS.map((r) => {
                const isSelected = recurrence === r.id;
                return (
                  <AnimatedPressable
                    key={r.id}
                    onPress={() => setRecurrence(r.id)}
                    style={[
                      styles.recurrenceBtn,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryContainer
                          : colors.surfaceContainerLowest,
                        borderColor: isSelected ? colors.primary : colors.outlineVariant,
                        borderWidth: isSelected ? 1.5 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.recurrenceText,
                        {
                          color: isSelected
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                          fontWeight: isSelected ? '600' : '400',
                        },
                      ]}
                    >
                      {r.label}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </ScrollView>

            <View style={styles.sectionTitleRow}>
              <Bell size={18} color={colors.primary} />
              <Text style={[styles.fieldLabelInline, { color: colors.onSurface }]}>
                Avisar antes
              </Text>
            </View>
            <View style={styles.remindersGrid}>
              {REMINDER_OPTIONS.map((rem) => {
                const isSelected = reminders.includes(rem.id);
                const isLockedPlus = !isPlus && PLUS_ONLY_REMINDERS.includes(rem.id);
                return (
                  <AnimatedPressable
                    key={rem.id}
                    onPress={() => toggleReminder(rem.id)}
                    style={[
                      styles.reminderChip,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryContainer
                          : colors.surfaceContainerLowest,
                        borderColor: isSelected ? colors.primary : colors.outlineVariant,
                        borderWidth: isSelected ? 1.5 : 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.reminderText,
                        {
                          color: isSelected
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                          fontWeight: isSelected ? '600' : '500',
                        },
                      ]}
                    >
                      {rem.label}
                    </Text>
                    {isLockedPlus && (
                      <LockKey size={13} color={colors.primary} weight="bold" />
                    )}
                  </AnimatedPressable>
                );
              })}
            </View>

            <View style={styles.saveBtnWrapper}>
              <Button
                title={editingItem ? 'Salvar alterações' : 'Salvar vencimento'}
                size="lg"
                loading={loading}
                onPress={handleSave}
                icon={<Check size={20} color={colors.onPrimary} weight="bold" />}
              />
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
    marginTop: 4,
  },
  fieldLabelInline: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 18,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  categoryLabel: {
    fontSize: 13,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  recurrenceRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 18,
  },
  recurrenceBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recurrenceText: {
    fontSize: 14,
  },
  remindersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  reminderChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  reminderText: {
    fontSize: 13,
  },
  saveBtnWrapper: {
    marginTop: 4,
    marginBottom: 24,
  },
});
