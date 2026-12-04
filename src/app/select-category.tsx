import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import {
  CaretLeft,
  CaretRight,
  Plus,
  Receipt,
  IdentificationCard,
  TelevisionSimple,
  Pill,
  ForkKnife,
  Laptop,
  ShieldCheck,
  Wrench,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { CategoryId } from '../types/models';
import { Card } from '../components/Card';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function SelectCategoryScreen() {
  const { colors } = useTheme();

  const items: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'bills',
      label: 'Contas e boletos',
      icon: <Receipt size={22} color={colors.primary} />,
    },
    {
      id: 'documents',
      label: 'Documentos pessoais',
      icon: <IdentificationCard size={22} color={colors.primary} />,
    },
    {
      id: 'subscriptions',
      label: 'Assinaturas digitais',
      icon: <TelevisionSimple size={22} color={colors.primary} />,
    },
    {
      id: 'health',
      label: 'Medicamentos',
      icon: <Pill size={22} color={colors.primary} />,
    },
    {
      id: 'groceries',
      label: 'Alimentos',
      icon: <ForkKnife size={22} color={colors.primary} />,
    },
    {
      id: 'warranties',
      label: 'Garantias de produtos',
      icon: <Laptop size={22} color={colors.primary} />,
    },
    {
      id: 'insurance',
      label: 'Seguros e contratos',
      icon: <ShieldCheck size={22} color={colors.primary} />,
    },
    {
      id: 'vehicle',
      label: 'Manutenções e parcelamentos',
      icon: <Wrench size={22} color={colors.primary} />,
    },
  ];

  const handleSelect = (category: CategoryId) => {
    router.replace({ pathname: '/add', params: { category } });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.backBtn}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Selecionar categoria
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <Card radius={24} padding={0} style={styles.listCard}>
            {items.map((item, idx) => (
              <AnimatedPressable
                key={item.id}
                onPress={() => handleSelect(item.id)}
                style={[
                  styles.row,
                  idx < items.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.outlineVariant,
                  },
                ]}
              >
                <View style={styles.rowLeft}>
                  {item.icon}
                  <Text style={[styles.rowLabel, { color: colors.onSurface }]}>
                    {item.label}
                  </Text>
                </View>
                <CaretRight size={18} color={colors.outline} />
              </AnimatedPressable>
            ))}
          </Card>

          <AnimatedPressable
            onPress={() => handleSelect('other')}
            style={[
              styles.customBtn,
              {
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Plus size={20} color={colors.primary} />
            <Text style={[styles.customBtnText, { color: colors.primary }]}>
              Criar categoria personalizada
            </Text>
          </AnimatedPressable>
        </Animated.View>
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
  backBtn: {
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
    letterSpacing: -0.2,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  listCard: {
    overflow: 'hidden',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  customBtn: {
    minHeight: 56,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  customBtnText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
