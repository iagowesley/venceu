import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CaretLeft, Bell } from 'phosphor-react-native';
import { useTheme } from '../theme/ThemeContext';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showNotificationBell?: boolean;
  hasUnreadNotifications?: boolean;
  onNotificationPress?: () => void;
  avatarText?: string;
  onAvatarPress?: () => void;
  rightAction?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  showNotificationBell = false,
  hasUnreadNotifications = false,
  onNotificationPress,
  avatarText,
  onAvatarPress,
  rightAction,
  style,
}) => {
  const router = useRouter();
  const { colors, statusColors } = useTheme();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftContainer}>
        {showBack && (
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.iconButton}
          >
            <CaretLeft size={22} color={colors.onSurface} weight="bold" />
          </TouchableOpacity>
        )}
        <View style={styles.textContainer}>
          {subtitle && (
            <Text
              numberOfLines={1}
              style={[
                styles.subtitle,
                { color: colors.onSurfaceVariant },
              ]}
            >
              {subtitle}
            </Text>
          )}
          {title && (
            <Text
              numberOfLines={1}
              style={[styles.title, { color: colors.onSurface }]}
            >
              {title}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.rightContainer}>
        {showNotificationBell && (
          <TouchableOpacity
            onPress={onNotificationPress}
            activeOpacity={0.7}
            hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            style={styles.iconButton}
          >
            <View pointerEvents="none">
              <Bell size={23} color={colors.onSurface} />
            </View>
            {hasUnreadNotifications && (
              <View
                pointerEvents="none"
                style={[
                  styles.notificationDot,
                  { backgroundColor: statusColors.warning },
                ]}
              />
            )}
          </TouchableOpacity>
        )}

        {avatarText && (
          <TouchableOpacity
            onPress={onAvatarPress}
            activeOpacity={0.7}
            hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            style={[
              styles.avatarButton,
              {
                backgroundColor: colors.primaryContainer,
              },
            ]}
          >
            <Text
              style={[
                styles.avatarText,
                { color: colors.onPrimaryContainer },
              ]}
            >
              {avatarText}
            </Text>
          </TouchableOpacity>
        )}

        {rightAction}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 12,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    flex: 1,
  },
  subtitle: {
    fontSize: 13,
    letterSpacing: 0,
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    top: 10,
    right: 10,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
