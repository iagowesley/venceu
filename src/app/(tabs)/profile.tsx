import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from '../../components/SafeScreen';
import { router } from 'expo-router';
import {
  Sparkle,
  ChartBar,
  Moon,
  BellRinging,
  CaretRight,
  Gear,
  Television,
  ClockCounterClockwise,
  UsersThree,
  LockKey,
  Crown,
} from 'phosphor-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useExpirations } from '../../contexts/ExpirationsContext';
import { FREE_PLAN_MAX_ITEMS } from '../../types/models';
import { updateUserProfile } from '../../services/firestore';
import { Card } from '../../components/Card';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getInitials } from '../../utils/formatters';

export default function ProfileTabScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, profile, isPlus } = useAuth();
  const { stats } = useExpirations();

  const rawName =
    (profile?.displayName && profile.displayName !== 'Usuário' ? profile.displayName : null) ||
    (user?.displayName && user.displayName !== 'Usuário' ? user.displayName : null) ||
    (user?.email ? user.email.split('@')[0].replace(/[._-]+/g, ' ') : null) ||
    'Visitante';
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const email = profile?.email || user?.email || '';
  const initials = getInitials(displayName);
  const cycleLabel = profile?.billingCycle === 'monthly' ? 'Mensal' : 'Anual';

  const handleToggleDark = async () => {
    const nextDark = !isDark;
    toggleTheme();
    if (user) {
      try {
        await updateUserProfile(user.uid, { theme: nextDark ? 'dark' : 'light' });
      } catch {}
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Perfil</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <View style={styles.identitySection}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: colors.primaryContainer },
              ]}
            >
              <Text style={[styles.avatarText, { color: colors.onPrimaryContainer }]}>
                {initials}
              </Text>
            </View>

            <View style={styles.identityText}>
              <Text numberOfLines={1} style={[styles.userName, { color: colors.onSurface }]}>
                {displayName}
              </Text>
              <Text numberOfLines={1} style={[styles.userEmail, { color: colors.onSurfaceVariant }]}>
                {email}
              </Text>
              <AnimatedPressable
                onPress={() => router.push(isPlus ? '/manage-plan' : '/plus')}
                style={styles.planPill}
              >
                {isPlus ? (
                  <Crown size={14} color={colors.primary} weight="fill" />
                ) : null}
                <Text
                  style={[
                    styles.planPillText,
                    { color: colors.primary },
                  ]}
                >
                  {isPlus
                    ? `Venceu? Plus ${cycleLabel} · Ilimitado`
                    : `Plano Gratuito · ${stats.totalActive}/${FREE_PLAN_MAX_ITEMS} itens`}
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          {/* Visão geral */}
          <Text style={[styles.groupTitle, { color: colors.onSurfaceVariant }]}>
            Visão geral
          </Text>
          <Card radius={24} padding={0} style={styles.groupCard}>
            <AnimatedPressable
              onPress={() => router.push('/subscriptions')}
              style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
            >
              <View style={styles.rowLeft}>
                <Television size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Assinaturas
                </Text>
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => router.push('/reports')}
              style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
            >
              <View style={styles.rowLeft}>
                <ChartBar size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Relatórios
                </Text>
                {!isPlus && (
                  <View style={styles.plusBadge}>
                    <LockKey size={13} color={colors.primary} weight="bold" />
                    <Text style={[styles.plusBadgeText, { color: colors.primary }]}>
                      Plus
                    </Text>
                  </View>
                )}
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => router.push('/family')}
              style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
            >
              <View style={styles.rowLeft}>
                <UsersThree size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Espaço familiar
                </Text>
                {!isPlus && (
                  <View style={styles.plusBadge}>
                    <LockKey size={13} color={colors.primary} weight="bold" />
                    <Text style={[styles.plusBadgeText, { color: colors.primary }]}>
                      Plus
                    </Text>
                  </View>
                )}
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => router.push('/history')}
              style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
            >
              <View style={styles.rowLeft}>
                <ClockCounterClockwise size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Histórico
                </Text>
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => router.push(isPlus ? '/manage-plan' : '/plus')}
              style={styles.row}
            >
              <View style={styles.rowLeft}>
                <Sparkle size={22} color={colors.primary} weight={isPlus ? 'fill' : 'regular'} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  {isPlus ? 'Minha assinatura Plus' : 'Venceu? Plus'}
                </Text>
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>
          </Card>

          {/* Preferências */}
          <Text style={[styles.groupTitle, { color: colors.onSurfaceVariant }]}>
            Preferências
          </Text>
          <Card radius={24} padding={0} style={styles.groupCard}>
            <View
              style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
            >
              <View style={styles.rowLeft}>
                <Moon size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Modo escuro
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={handleToggleDark}
                trackColor={{ false: colors.outlineVariant, true: colors.primary }}
              />
            </View>

            <AnimatedPressable
              onPress={() => router.push('/notifications')}
              style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
            >
              <View style={styles.rowLeft}>
                <BellRinging size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Notificações
                </Text>
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => router.push('/settings')}
              style={styles.row}
            >
              <View style={styles.rowLeft}>
                <Gear size={22} color={colors.onSurfaceVariant} />
                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                  Configurações e conta
                </Text>
              </View>
              <CaretRight size={18} color={colors.outline} />
            </AnimatedPressable>
          </Card>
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
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
  },
  identitySection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 28,
    marginTop: 4,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '600',
  },
  identityText: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  planPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  planPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  groupCard: {
    marginBottom: 24,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  plusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  plusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
