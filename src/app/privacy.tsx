import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, DownloadSimple, LockKey } from 'phosphor-react-native';
import { deleteUser } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useExpirations } from '../contexts/ExpirationsContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { formatCurrencyBRL, formatShortDate } from '../utils/formatters';

export default function PrivacyScreen() {
  const { colors, statusColors } = useTheme();
  const { signOut, isPlus } = useAuth();
  const { expirations, history } = useExpirations();
  const [biometricsEnabled, setBiometricsEnabled] = useState(true);

  const handleExportData = async () => {
    if (!isPlus) {
      Alert.alert(
        'Recurso Venceu? Plus',
        'A exportação completa de dados e histórico está disponível apenas para assinantes do Venceu? Plus.',
        [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Ver planos Plus', onPress: () => router.push('/plus') },
        ]
      );
      return;
    }
    const lines = [
      '=== VENCEU? — EXPORTAÇÃO DE DADOS ===',
      `Exportado em: ${new Date().toLocaleString('pt-BR')}`,
      '',
      `VENCIMENTOS (${expirations.length}):`,
      ...expirations.map(
        (e) =>
          `- ${e.title} | Vencimento: ${formatShortDate(e.dueDate)} | Valor: ${
            formatCurrencyBRL(e.amount) || 'N/A'
          } | Status: ${e.status}`
      ),
      '',
      `HISTÓRICO (${history.length}):`,
      ...history.map(
        (h) =>
          `- ${h.title} | Ação: ${h.action} | Data: ${formatShortDate(h.createdAt)}`
      ),
    ];

    try {
      await Share.share({
        title: 'Exportação de dados — Venceu?',
        message: lines.join('\n'),
      });
    } catch {
      Alert.alert('Exportação', 'Não foi possível abrir o menu de compartilhamento.');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Solicitar exclusão da conta',
      'Tem certeza de que deseja excluir permanentemente sua conta e seus dados?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir conta',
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
                'Por segurança, saia e entre novamente na sua conta antes de concluir a exclusão permanente.'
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
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
          style={styles.iconButton}
        >
          <CaretLeft size={22} color={colors.onSurface} weight="bold" />
        </AnimatedPressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
          Privacidade e segurança
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card radius={24} padding={0} style={{ overflow: 'hidden' }}>
          <View
            style={[
              styles.row,
              { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant },
            ]}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                Bloqueio por biometria
              </Text>
              <Text style={[styles.rowSub, { color: colors.onSurfaceVariant }]}>
                Exigir Face ID ou digital ao abrir
              </Text>
            </View>
            <Switch
              value={biometricsEnabled}
              onValueChange={setBiometricsEnabled}
              trackColor={{ false: colors.outlineVariant, true: colors.primary }}
            />
          </View>

          <View style={styles.row}>
            <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
              Sessões ativas
            </Text>
            <Text style={[styles.rowSub, { color: colors.onSurfaceVariant }]}>
              Dispositivo atual · Ativo
            </Text>
          </View>
        </Card>

        <View style={styles.footer}>
          <Button
            title={isPlus ? 'Exportar meus dados' : 'Exportar meus dados (Plus)'}
            size="lg"
            onPress={handleExportData}
            icon={
              isPlus ? (
                <DownloadSimple size={20} color={colors.onPrimary} weight="bold" />
              ) : (
                <LockKey size={20} color={colors.onPrimary} weight="bold" />
              )
            }
          />

          <AnimatedPressable onPress={handleDeleteAccount} style={styles.deleteBtn}>
            <Text style={[styles.deleteText, { color: statusColors.errorText }]}>
              Solicitar exclusão da conta
            </Text>
          </AnimatedPressable>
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
    paddingTop: 14,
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    justifyContent: 'space-between',
    gap: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  rowTitle: { fontSize: 16, fontWeight: '500' },
  rowSub: { fontSize: 13, marginTop: 2 },
  footer: { gap: 8 },
  deleteBtn: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { fontSize: 15, fontWeight: '500' },
});
