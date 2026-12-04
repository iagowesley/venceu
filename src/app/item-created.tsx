import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from '../components/SafeScreen';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle } from 'phosphor-react-native';
import Animated, { ZoomIn, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export default function ItemCreatedScreen() {
  const { colors } = useTheme();
  const { title, date, category, amount } = useLocalSearchParams<{
    id?: string;
    title?: string;
    date?: string;
    category?: string;
    amount?: string;
  }>();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={{ height: 24 }} />

      <View style={styles.center}>
        <Animated.View entering={ZoomIn.springify().damping(14).stiffness(180)}>
          <CheckCircle size={52} color={colors.primary} weight="duotone" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(280)} style={styles.texts}>
          <Text style={[styles.title, { color: colors.onSurface }]}>
            Vencimento salvo
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Seus lembretes já estão agendados.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(140).duration(280)}
          style={{ width: '100%', marginTop: 16 }}
        >
          <Card radius={24} padding={20} style={styles.summaryCard}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: colors.onSurface }]}>
                {title || 'Novo vencimento'}
              </Text>
              <Text style={[styles.itemMeta, { color: colors.onSurfaceVariant }]}>
                {[date, category].filter(Boolean).join(' · ')}
              </Text>
            </View>
            {amount ? (
              <Text style={[styles.itemAmount, { color: colors.onSurface }]}>
                {amount}
              </Text>
            ) : null}
          </Card>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Concluir"
          variant="primary"
          size="lg"
          onPress={() => router.replace('/(tabs)')}
        />

        <Button
          title="Adicionar outro"
          variant="outline"
          size="lg"
          onPress={() => router.replace('/add')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  center: {
    alignItems: 'center',
    gap: 12,
  },
  texts: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: '500',
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: 13,
  },
  itemAmount: {
    fontSize: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    gap: 10,
  },
});
