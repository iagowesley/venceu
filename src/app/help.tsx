import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router } from 'expo-router';
import { CaretLeft, ChatCircleText } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AnimatedPressable } from '../components/AnimatedPressable';

export default function HelpScreen() {
  const { colors } = useTheme();

  const faqs = [
    {
      q: 'Como funcionam os lembretes?',
      a: 'Você pode configurar múltiplos avisos por item, antes e no dia do vencimento.',
    },
    {
      q: 'Posso exportar meus dados?',
      a: 'Sim, em Privacidade e segurança você exporta ou compartilha todos os seus vencimentos e histórico.',
    },
    {
      q: 'Como funciona a renovação automática?',
      a: 'Ao marcar um item recorrente (mensal, anual, etc.) como concluído, o Venceu? registra no histórico e avança automaticamente para a próxima data.',
    },
  ];

  const handleContactSupport = async () => {
    const mailUrl = 'mailto:suporte@venceu.app?subject=Suporte%20Venceu%3F';
    try {
      const canOpen = await Linking.canOpenURL(mailUrl);
      if (canOpen) {
        await Linking.openURL(mailUrl);
      } else {
        Alert.alert(
          'Falar com o suporte',
          'Envie sua dúvida ou sugestão para suporte@venceu.app — respondemos em até 24h úteis.'
        );
      }
    } catch {
      Alert.alert(
        'Falar com o suporte',
        'Envie sua dúvida ou sugestão para suporte@venceu.app — respondemos em até 24h úteis.'
      );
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
          Ajuda e suporte
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card radius={24} padding={0} style={{ overflow: 'hidden' }}>
          {faqs.map((item, idx) => (
            <View
              key={item.q}
              style={[
                styles.faqItem,
                idx > 0 && {
                  borderTopWidth: 1,
                  borderTopColor: colors.outlineVariant,
                },
              ]}
            >
              <Text style={[styles.q, { color: colors.onSurface }]}>{item.q}</Text>
              <Text style={[styles.a, { color: colors.onSurfaceVariant }]}>{item.a}</Text>
            </View>
          ))}
        </Card>

        <View style={styles.footer}>
          <Button
            title="Falar com o suporte"
            size="lg"
            onPress={handleContactSupport}
            icon={<ChatCircleText size={20} color={colors.onPrimary} weight="bold" />}
          />
          <Text style={[styles.versionText, { color: colors.onSurfaceVariant }]}>
            Venceu? v1.0.0
          </Text>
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
  faqItem: {
    padding: 20,
    gap: 4,
  },
  q: { fontSize: 16, fontWeight: '600' },
  a: { fontSize: 13, lineHeight: 19 },
  footer: { gap: 12 },
  versionText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
