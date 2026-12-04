import React from 'react';
import { View, ViewProps, StyleProp, ViewStyle } from 'react-native';
import { Edge, useSafeAreaInsets } from 'react-native-safe-area-context';

export interface SafeScreenProps extends ViewProps {
  edges?: readonly Edge[];
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/**
 * Substituto do <SafeAreaView> nativo (RNCSafeAreaView) usando <View> padrão do React Native
 * com useSafeAreaInsets() em JS, evitando o bug de hit-testing/clipping no canto superior direito
 * da Nova Arquitetura (Fabric / RN 0.88).
 */
export const SafeAreaView: React.FC<SafeScreenProps> = ({
  edges = ['top', 'bottom', 'left', 'right'],
  style,
  children,
  ...rest
}) => {
  const insets = useSafeAreaInsets();

  const insetStyle: ViewStyle = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    paddingLeft: edges.includes('left') ? insets.left : 0,
    paddingRight: edges.includes('right') ? insets.right : 0,
  };

  return (
    <View {...rest} style={[insetStyle, style]}>
      {children}
    </View>
  );
};
