import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '../theme/tokens';

interface HealthBarProps {
  successRatio: number; // e.g. 0.68
  warningRatio: number; // e.g. 0.24
  errorRatio: number; // e.g. 0.08
  height?: number;
}

export const HealthBar: React.FC<HealthBarProps> = ({
  successRatio,
  warningRatio,
  errorRatio,
  height = 8,
}) => {
  const successWidth = useSharedValue(0);
  const warningWidth = useSharedValue(0);
  const errorWidth = useSharedValue(0);

  useEffect(() => {
    const config = {
      duration: 600,
      easing: Easing.bezier(0.2, 0.9, 0.3, 1),
    };

    successWidth.value = withTiming(Math.max(successRatio, 0), config);
    warningWidth.value = withDelay(100, withTiming(Math.max(warningRatio, 0), config));
    errorWidth.value = withDelay(200, withTiming(Math.max(errorRatio, 0), config));
  }, [successRatio, warningRatio, errorRatio]);

  const successStyle = useAnimatedStyle(() => ({
    flex: successWidth.value,
  }));

  const warningStyle = useAnimatedStyle(() => ({
    flex: warningWidth.value,
  }));

  const errorStyle = useAnimatedStyle(() => ({
    flex: errorWidth.value,
  }));

  return (
    <View style={[styles.container, { height }]}>
      {successRatio > 0 && (
        <Animated.View
          style={[
            styles.segment,
            { backgroundColor: Colors.success },
            successStyle,
          ]}
        />
      )}
      {warningRatio > 0 && (
        <Animated.View
          style={[
            styles.segment,
            { backgroundColor: Colors.warning },
            warningStyle,
          ]}
        />
      )}
      {errorRatio > 0 && (
        <Animated.View
          style={[
            styles.segment,
            { backgroundColor: Colors.error },
            errorStyle,
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    borderRadius: 9999,
    overflow: 'hidden',
    gap: 4,
  },
  segment: {
    height: '100%',
    borderRadius: 9999,
  },
});
