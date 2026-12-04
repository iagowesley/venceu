import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import {
  X,
  PencilSimple,
  Scan,
  Camera,
  Sparkle,
} from 'phosphor-react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedPressable } from './AnimatedPressable';

interface AddExpirationSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const AddExpirationSheet: React.FC<AddExpirationSheetProps> = ({
  visible,
  onClose,
}) => {
  const { colors, isDark } = useTheme();

  if (!visible) return null;

  const navigateToAdd = (presetCategory?: string, presetTitle?: string) => {
    onClose();
    router.push({
      pathname: '/add',
      params: {
        ...(presetCategory ? { category: presetCategory } : {}),
        ...(presetTitle ? { title: presetTitle } : {}),
      },
    });
  };

  const openCategoryPicker = () => {
    onClose();
    router.push('/select-category');
  };

  const options = [
    {
      id: 'manual',
      title: 'Cadastro manual',
      subtitle: 'Preencha nome, categoria, data e lembretes',
      icon: <PencilSimple size={24} color={colors.primary} />,
      onPress: openCategoryPicker,
    },
    {
      id: 'doc',
      title: 'Digitalizar documento',
      subtitle: 'Leitura automática de boletos, CNH e apólices',
      icon: <Scan size={24} color={colors.primary} />,
      onPress: () => navigateToAdd('documents'),
    },
    {
      id: 'photo',
      title: 'Fotografar produto',
      subtitle: 'Capture a validade de alimentos e remédios',
      icon: <Camera size={24} color={colors.primary} />,
      onPress: () => navigateToAdd('groceries'),
    },
    {
      id: 'template',
      title: 'Utilizar um modelo',
      subtitle: 'Modelos prontos de contas, seguros e assinaturas',
      icon: <Sparkle size={24} color={colors.primary} />,
      onPress: () => navigateToAdd('subscriptions', 'Netflix'),
    },
  ];

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      <Pressable
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isDark
              ? 'rgba(17, 20, 18, 0.72)'
              : 'rgba(24, 33, 29, 0.35)',
          },
        ]}
        onPress={onClose}
      >
        <Animated.View
          entering={FadeIn.duration(160)}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      </Pressable>

      <Animated.View
        entering={SlideInDown.springify().damping(22).stiffness(260)}
        style={[
          styles.sheet,
          {
            backgroundColor: colors.surfaceContainerLowest,
            borderColor: colors.outlineVariant,
          },
        ]}
      >
        <View
          style={[styles.handle, { backgroundColor: colors.outlineVariant }]}
        />

        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.onSurface }]}>
            Adicionar vencimento
          </Text>
          <AnimatedPressable
            onPress={onClose}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.surfaceContainerLow },
            ]}
            accessibilityLabel="Fechar"
          >
            <X size={20} color={colors.onSurfaceVariant} />
          </AnimatedPressable>
        </View>

        <View style={styles.optionsList}>
          {options.map((opt) => (
            <AnimatedPressable
              key={opt.id}
              onPress={opt.onPress}
              scaleTarget={0.99}
              style={[
                styles.optionRow,
                { backgroundColor: colors.surfaceContainerLow },
              ]}
            >
              {opt.icon}
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { color: colors.onSurface }]}>
                  {opt.title}
                </Text>
                <Text
                  style={[
                    styles.optionSubtitle,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {opt.subtitle}
                </Text>
              </View>
            </AnimatedPressable>
          ))}
        </View>

        <AnimatedPressable
          onPress={onClose}
          style={[
            styles.cancelBtn,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <Text style={[styles.cancelText, { color: colors.onSurface }]}>
            Cancelar
          </Text>
        </AnimatedPressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    zIndex: 100,
    elevation: 100,
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    gap: 12,
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 24,
    gap: 14,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 13,
  },
  cancelBtn: {
    minHeight: 56,
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
