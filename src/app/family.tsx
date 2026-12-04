import React from 'react';
import { View, Text, StyleSheet, ScrollView, Share, Alert } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, LinkSimple, LockKey, Sparkle } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function FamilyScreen() {
  const { colors } = useTheme();
  const { profile, user, isPlus } = useAuth();

  const displayName = profile?.displayName || user?.displayName || 'Você';
  const lastName = displayName.split(' ').slice(-1)[0] || 'Família';

  const handleShareInvite = async () => {
    if (!isPlus) {
      router.push('/plus');
      return;
    }
    try {
      await Share.share({
        title: 'Convite para o Espaço Familiar — Venceu?',
        message: `Olá! ${displayName} convidou você para acompanhar contas, documentos e garantias no Espaço Familiar "Casa ${lastName}" no app Venceu?: https://venceu-3990f.web.app/convite`,
      });
    } catch {
      Alert.alert('Convite', 'Não foi possível abrir o compartilhamento.');
    }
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
          Espaço familiar
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!isPlus ? (
          <Card radius={24} padding={24} style={styles.lockedCard}>
            <LockKey size={34} color={colors.primary} weight="duotone" />
            <Text style={[styles.plusTagText, { color: colors.primary }]}>
              Exclusivo Venceu? Plus
            </Text>
            <Text style={[styles.lockedTitle, { color: colors.onSurface }]}>
              Compartilhe vencimentos com a família
            </Text>
            <Text style={[styles.lockedDesc, { color: colors.onSurfaceVariant }]}>
              No Venceu? Plus você cria um espaço familiar compartilhado para organizar contas da casa, documentos e garantias em conjunto.
            </Text>
            <Button
              title="Desbloquear com Venceu? Plus"
              size="lg"
              icon={<Sparkle size={20} color={colors.onPrimary} weight="fill" />}
              onPress={() => router.push('/plus')}
              style={{ width: '100%', marginTop: 12 }}
            />
          </Card>
        ) : (
          <>
            <View style={{ gap: 20 }}>
              <Card radius={24} padding={20}>
                <Text style={[styles.spaceLabel, { color: colors.onSurfaceVariant }]}>
                  Nome do espaço
                </Text>
                <Text style={[styles.spaceTitle, { color: colors.onSurface }]}>
                  Casa {lastName}
                </Text>
              </Card>

              <View style={{ gap: 8 }}>
                <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>
                  Membros (1)
                </Text>
                <Card radius={24} padding={0} style={{ overflow: 'hidden' }}>
                  <View style={styles.memberRow}>
                    <View>
                      <Text style={[styles.memberName, { color: colors.onSurface }]}>
                        {displayName}
                      </Text>
                      <Text style={[styles.memberEmail, { color: colors.onSurfaceVariant }]}>
                        {profile?.email || user?.email}
                      </Text>
                    </View>
                    <Text style={[styles.roleTag, { color: colors.primary }]}>
                      Administrador
                    </Text>
                  </View>
                </Card>
              </View>
            </View>

            <Button
              title="Convidar por link"
              size="lg"
              onPress={handleShareInvite}
              icon={<LinkSimple size={20} color={colors.onPrimary} weight="bold" />}
            />
          </>
        )}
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
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '600', letterSpacing: -0.2 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    justifyContent: 'space-between',
    gap: 24,
  },
  lockedCard: {
    alignItems: 'center',
    gap: 10,
  },
  lockIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  plusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  plusTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  lockedTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  lockedDesc: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  spaceLabel: { fontSize: 12, marginBottom: 4 },
  spaceTitle: { fontSize: 20, fontWeight: '600' },
  sectionLabel: { fontSize: 13, fontWeight: '500', paddingHorizontal: 4 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  memberName: { fontSize: 16, fontWeight: '500' },
  memberEmail: { fontSize: 13, marginTop: 2 },
  roleTag: { fontSize: 13, fontWeight: '500' },
});
