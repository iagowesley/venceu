import React, { createContext, useCallback, useContext, useRef } from 'react';
import { router, Tabs } from 'expo-router';
import { LiquidGlassTabBar } from '../../components/LiquidGlassTabBar';

type TabName = 'index' | 'calendar' | 'wallet' | 'profile';

interface TabNavContextType {
  jumpToTab: (tabName: TabName) => void;
}

const TabNavContext = createContext<TabNavContextType>({
  jumpToTab: (tabName: TabName) => {
    router.navigate(tabName === 'index' ? '/(tabs)' : (`/(tabs)/${tabName}` as any));
  },
});

export function useTabNav() {
  return useContext(TabNavContext);
}

export default function TabsLayout() {
  const tabBarPropsRef = useRef<any>(null);

  const jumpToTab = useCallback((tabName: TabName) => {
    const props = tabBarPropsRef.current;
    if (props?.state?.routes) {
      const targetRoute = props.state.routes.find((r: any) => r.name === tabName);
      if (targetRoute) {
        if (typeof props.navigateToTab === 'function') {
          props.navigateToTab(targetRoute.key);
          return;
        }
        if (typeof props.navigation?.navigate === 'function') {
          props.navigation.navigate(targetRoute.name);
          return;
        }
      }
    }
    router.navigate(tabName === 'index' ? '/(tabs)' : (`/(tabs)/${tabName}` as any));
  }, []);

  return (
    <TabNavContext.Provider value={{ jumpToTab }}>
      <Tabs
        tabBar={(props) => {
          tabBarPropsRef.current = props;
          return (
            <LiquidGlassTabBar
              {...props}
              onAddPress={() => router.push('/add')}
            />
          );
        }}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Início' }} />
        <Tabs.Screen name="calendar" options={{ title: 'Calendário' }} />
        <Tabs.Screen name="wallet" options={{ title: 'Carteira' }} />
        <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
      </Tabs>
    </TabNavContext.Provider>
  );
}
