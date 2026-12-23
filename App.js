import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AppProvider, useApp } from './src/store';
import TabBar from './src/components/TabBar';
import Splash from './src/screens/Splash';
import Onboarding from './src/screens/Onboarding';
import Home from './src/screens/Home';
import Progress from './src/screens/Progress';
import History from './src/screens/History';
import Profile from './src/screens/Profile';
import Log from './src/screens/Log';
import Goals from './src/screens/Goals';
import Login from './src/screens/Login';

const TABS = ['home', 'progress', 'history', 'profile'];
const SCREENS = { splash: Splash, onboarding: Onboarding, login: Login, home: Home, progress: Progress, history: History, profile: Profile, log: Log, goals: Goals };

function Root() {
  const { ready, settings, theme, isDark } = useApp();
  const [route, setRoute] = useState('splash');
  const [lastTab, setLastTab] = useState('home');

  const go = useCallback((name) => {
    if (TABS.includes(name)) setLastTab(name);
    setRoute(name);
  }, []);
  const back = useCallback(() => setRoute(lastTab), [lastTab]);
  const nav = useMemo(() => ({ go, back, reset: go }), [go, back]);

  // Android hardware back: close overlays, then return to Home, then exit.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route === 'login') return (settings.onboarded ? back() : go('splash')), true;
      if (route === 'log' || route === 'goals') return back(), true;
      if (TABS.includes(route) && route !== 'home') return go('home'), true;
      return false;
    });
    return () => sub.remove();
  }, [route, back, go, settings.onboarded]);

  // Until onboarding is done (or after "Clear all data"), only splash/login/onboarding are reachable.
  const effective = !settings.onboarded && route !== 'splash' && route !== 'login' ? 'onboarding' : route;
  const Screen = SCREENS[effective];

  return (
    <View style={{ flex: 1, backgroundColor: theme.bgBase }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {ready && <Screen key={effective} nav={nav} />}
      {ready && TABS.includes(effective) && <TabBar active={effective} onChange={go} onAdd={() => go('log')} />}
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  return (
    <SafeAreaProvider>
      <AppProvider>{fontsLoaded ? <Root /> : null}</AppProvider>
    </SafeAreaProvider>
  );
}
