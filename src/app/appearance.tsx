import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { updateUserProfile } from '../services/firestore';
import { ThemePreference } from '../types/models';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function AppearanceScreen() {
  const { colors, mode, setMode } = useTheme();
  const { user } = useAuth();

  const options: {
    id: ThemePreference;
    label: string;
    previewBg: string;
    previewBorder: string;
  }[] = [
    {
      id: 'light',
      label: 'Claro',
      previewBg: '#F7F8F5',
      previewBorder: '#E8EBE6',
    },
    {
      id: 'dark',
      label: 'Escuro',
      previewBg: '#111412',
      previewBorder: '#2C322E',
    },
    {
      id: 'system',
      label: 'Sistema',
      previewBg: '#F1F3EE',
      previewBorder: '#E8EBE6',
    },
  ];

  const handleSelect = async (pref: ThemePreference) => {
    setMode(pref);
    if (user) {
      try {
        await updateUserProfile(user.uid, { theme: pref });
      } catch {}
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
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Aparência
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.grid}>
          {options.map((opt) => {
            const active = mode === opt.id;
            return (
              <AnimatedPressable
                key={opt.id}
                onPress={() => handleSelect(opt.id)}
                style={[
                  styles.themeTile,
                  {
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: active ? colors.primary : colors.outlineVariant,
                    borderWidth: active ? 2 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.previewBox,
                    {
                      backgroundColor: opt.previewBg,
                      borderColor: opt.previewBorder,
                    },
                  ]}
                />
                <Text style={[styles.tileLabel, { color: colors.onSurface }]}>
                  {opt.label}
                </Text>
                <View
                  style={[
                    styles.radioOuter,
                    { borderColor: active ? colors.primary : colors.outline },
                  ]}
                >
                  {active && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  )}
                </View>
              </AnimatedPressable>
            );
          })}
        </View>
      </View>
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
  content: { paddingHorizontal: 24, paddingTop: 12 },
  grid: {
    flexDirection: 'row',
    gap: 10,
  },
  themeTile: {
    flex: 1,
    borderRadius: 24,
    padding: 12,
    alignItems: 'center',
    gap: 10,
  },
  previewBox: {
    width: '100%',
    height: 64,
    borderRadius: 16,
    borderWidth: 1,
  },
  tileLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
