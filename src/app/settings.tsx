import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, CaretRight } from 'phosphor-react-native';
import { deleteUser } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function SettingsScreen() {
  const { colors, statusColors } = useTheme();
  const { signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sair da conta', 'Tem certeza de que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          signOut().catch(() => {});
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Excluir conta',
      'Tem certeza de que deseja excluir permanentemente sua conta e seus dados?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              if (auth.currentUser) {
                await deleteUser(auth.currentUser);
              }
              await signOut();
            } catch {
              Alert.alert(
                'Reautenticação necessária',
                'Para segurança, saia e entre novamente antes de excluir a conta.'
              );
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
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.iconButton}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Configurações
        </Text>
      </View>

      <View style={styles.main}>
        <Card radius={24} padding={0} style={{ overflow: 'hidden' }}>
          <AnimatedPressable
            onPress={() => router.push('/appearance')}
            style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
          >
            <Text style={[styles.rowLabel, { color: colors.onSurface }]}>
              Aparência
            </Text>
            <CaretRight size={18} color={colors.outline} />
          </AnimatedPressable>

          <AnimatedPressable
            onPress={() => router.push('/privacy')}
            style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
          >
            <Text style={[styles.rowLabel, { color: colors.onSurface }]}>
              Segurança e privacidade
            </Text>
            <CaretRight size={18} color={colors.outline} />
          </AnimatedPressable>

          <AnimatedPressable
            onPress={() => router.push('/help')}
            style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }]}
          >
            <Text style={[styles.rowLabel, { color: colors.onSurface }]}>
              Ajuda e suporte
            </Text>
            <CaretRight size={18} color={colors.outline} />
          </AnimatedPressable>

          <AnimatedPressable
            onPress={() => router.push('/onboarding')}
            style={styles.row}
          >
            <Text style={[styles.rowLabel, { color: colors.onSurface }]}>
              Rever apresentação do app
            </Text>
            <CaretRight size={18} color={colors.outline} />
          </AnimatedPressable>
        </Card>

        <View style={styles.footer}>
          <Button
            title="Sair da conta"
            variant="outline"
            size="lg"
            onPress={handleLogout}
          />

          <AnimatedPressable onPress={handleDeleteAccount} style={styles.deleteBtn}>
            <Text style={[styles.deleteText, { color: statusColors.errorText }]}>
              Excluir conta
            </Text>
          </AnimatedPressable>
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
  main: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 28,
    gap: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  rowLabel: { fontSize: 16, fontWeight: '500' },
  footer: { gap: 8 },
  deleteBtn: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { fontSize: 15, fontWeight: '500' },
});
