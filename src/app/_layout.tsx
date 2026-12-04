import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { ExpirationsProvider } from '../contexts/ExpirationsContext';
import { VenceuLogo } from '../components/VenceuLogo';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { isDark, colors } = useTheme();
  const { user, isEmailVerified, initializing, hasSeenOnboarding } = useAuth();

  if (initializing) {
    return (
      <View
        style={[
          styles.loadingSplash,
          { backgroundColor: isDark ? colors.background : colors.primary },
        ]}
      >
        <StatusBar style="light" />
        <VenceuLogo size={68} showText color="#FFFFFF" textColor="#FFFFFF" animate />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false, animation: 'none' }} />

        <Stack.Protected guard={!hasSeenOnboarding && !user}>
          <Stack.Screen
            name="splash"
            options={{ headerShown: false, animation: 'fade' }}
          />
        </Stack.Protected>

        <Stack.Protected guard={hasSeenOnboarding && !user}>
          <Stack.Screen
            name="welcome"
            options={{ headerShown: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="login"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="register"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="forgot-password"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
        </Stack.Protected>

        <Stack.Protected guard={Boolean(user) && !isEmailVerified}>
          <Stack.Screen
            name="verify-email"
            options={{ headerShown: false, animation: 'fade' }}
          />
        </Stack.Protected>

        <Stack.Protected guard={Boolean(user) && isEmailVerified}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="items"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="history"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="categories"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="subscriptions"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="reports"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="search"
            options={{ headerShown: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="item/[id]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="add"
            options={{ headerShown: false, animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="select-category"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="manage-plan"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="item-created"
            options={{ headerShown: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="setup"
            options={{ headerShown: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="notifications"
            options={{ headerShown: false, animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="settings"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="appearance"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="plus"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="family"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="help"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="privacy"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
        </Stack.Protected>

        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false, animation: 'slide_from_right' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <ExpirationsProvider>
              <RootNavigator />
            </ExpirationsProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingSplash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
