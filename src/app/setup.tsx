import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { updateUserProfile } from '../services/firestore';
import { CATEGORIES } from '../constants/categories';
import { CategoryId } from '../types/models';
import { CategoryIcon } from '../components/CategoryIcon';
import { VenceuLogo } from '../components/VenceuLogo';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function SetupScreen() {
  const { colors } = useTheme();
  const { user, completePostSignupTour } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<CategoryId[]>(['bills', 'subscriptions']);

  const toggleCategory = (id: CategoryId) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const finishSetup = async (enableNotifs = true) => {
    let granted = false;
    if (enableNotifs) {
      try {
        const currentPerm = await Notifications.getPermissionsAsync();
        if (currentPerm.granted) {
          granted = true;
        } else {
          const req = await Notifications.requestPermissionsAsync({
            ios: {
              allowAlert: true,
              allowBadge: true,
              allowSound: true,
            },
          });
          granted = req.granted;
        }
      } catch {
        granted = true;
      }
    }

    await completePostSignupTour();
    if (user) {
      try {
        await updateUserProfile(user.uid, {
          focusCategories: selected,
          notificationsEnabled: enableNotifs ? granted : false,
          onboardingCompleted: true,
        });
      } catch {}
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.stepText, { color: colors.onSurfaceVariant }]}>
            Passo {step} de 2
          </Text>
          {step === 1 && (
            <AnimatedPressable onPress={() => setStep(2)} style={styles.skipBtn}>
              <Text style={[styles.stepText, { color: colors.onSurfaceVariant }]}>
                Pular
              </Text>
            </AnimatedPressable>
          )}
        </View>

        {step === 1 ? (
          <Animated.View
            key="step1"
            entering={FadeInDown.duration(300)}
            style={styles.centerSection}
          >
            <View style={styles.textBlock}>
              <Text style={[styles.title, { color: colors.onSurface }]}>
                O que você deseja acompanhar?
              </Text>
              <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
                Selecione quantas categorias quiser para começar.
              </Text>
            </View>

            <View style={styles.chipsWrap}>
              {CATEGORIES.map((cat) => {
                const isSelected = selected.includes(cat.id);
                return (
                  <AnimatedPressable
                    key={cat.id}
                    onPress={() => toggleCategory(cat.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : colors.surfaceContainerLowest,
                        borderColor: isSelected
                          ? colors.primary
                          : colors.outlineVariant,
                      },
                    ]}
                  >
                    <CategoryIcon
                      category={cat.id}
                      size={18}
                      color={isSelected ? colors.onPrimary : colors.onSurface}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: isSelected ? colors.onPrimary : colors.onSurface },
                      ]}
                    >
                      {cat.shortLabel}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </Animated.View>
        ) : (
          <Animated.View
            key="step2"
            entering={FadeInDown.duration(300)}
            style={styles.centerSection}
          >
            <Card radius={24} padding={20} style={styles.notificationPreview}>
              <View style={styles.previewRow}>
                <VenceuLogo size={26} color={colors.primary} animate={false} />
                <View style={{ flex: 1 }}>
                  <View style={styles.previewHeader}>
                    <Text style={[styles.previewBrand, { color: colors.onSurface }]}>
                      Venceu?
                    </Text>
                    <Text style={[styles.previewTime, { color: colors.onSurfaceVariant }]}>
                      09:00
                    </Text>
                  </View>
                  <Text style={[styles.previewBody, { color: colors.onSurface }]}>
                    Seu seguro vence em 3 dias.
                  </Text>
                </View>
              </View>
            </Card>

            <View style={styles.textBlock}>
              <Text style={[styles.title, { color: colors.onSurface }]}>
                Lembretes no momento certo
              </Text>
              <Text style={[styles.subtitleLarge, { color: colors.onSurfaceVariant }]}>
                Avisamos você antes dos vencimentos importantes para que nada passe
                despercebido. Sem mensagens promocionais.
              </Text>
            </View>
          </Animated.View>
        )}

        <View style={styles.footer}>
          {step === 1 ? (
            <Button
              title="Continuar"
              size="lg"
              onPress={() => setStep(2)}
            />
          ) : (
            <>
              <Button
                title="Ativar notificações"
                size="lg"
                onPress={() => finishSetup(true)}
              />
              <Button
                title="Configurar depois"
                variant="ghost"
                size="md"
                onPress={() => finishSetup(false)}
                style={{ marginTop: 6 }}
              />
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  stepText: {
    fontSize: 13,
    fontWeight: '500',
  },
  skipBtn: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  centerSection: {
    gap: 20,
    marginVertical: 'auto',
  },
  textBlock: {
    gap: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  subtitleLarge: {
    fontSize: 16,
    lineHeight: 24,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 9999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  notificationPreview: {
    marginBottom: 8,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  previewBrand: {
    fontSize: 13,
    fontWeight: '600',
  },
  previewTime: {
    fontSize: 12,
  },
  previewBody: {
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    paddingTop: 16,
  },
});
