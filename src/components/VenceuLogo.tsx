import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '../theme/tokens';

interface VenceuLogoProps {
  size?: number;
  showText?: boolean;
  color?: string;
  textColor?: string;
  animate?: boolean;
}

export const VenceuLogo: React.FC<VenceuLogoProps> = ({
  size = 64,
  showText = false,
  color = '#FFFFFF',
  textColor = '#FFFFFF',
  animate = true,
}) => {
  const scale = useSharedValue(animate ? 0.9 : 1);
  const opacity = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (animate) {
      opacity.value = withTiming(1, {
        duration: 400,
        easing: Easing.bezier(0.2, 0.9, 0.3, 1),
      });
      scale.value = withSpring(1, {
        damping: 14,
        stiffness: 200,
      });
    }
  }, [animate]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <Path d="M5.5 9.5H12.5L9 17.5L5.5 9.5Z" fill={color} />
        <Path
          d="M12.5 9.5L16.5 20.5L13.5 23.5L9.5 13.5L12.5 9.5Z"
          fill={color}
          opacity={0.65}
        />
        <Path
          d="M13.5 25.5L19.5 13C20.7 10.5 22.8 9.5 26.5 9.5C24.2 11.2 23.2 13.2 22 15.8L17.5 25.5H13.5Z"
          fill={color}
        />
        <Circle cx="23.5" cy="5.5" r="2.3" fill={Colors.warning} />
      </Svg>
      {showText && (
        <Text style={[styles.logoText, { color: textColor }]}>Venceu?</Text>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginTop: 12,
  },
});
