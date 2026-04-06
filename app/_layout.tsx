import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { 
  useFonts, 
  Exo2_400Regular, 
  Exo2_700Bold 
} from '@expo-google-fonts/exo-2';
import { 
  Orbitron_700Bold, 
  Orbitron_900Black 
} from '@expo-google-fonts/orbitron';
import { Provider } from 'react-redux';
import { GameProvider } from '../src/context/GameContext';
import { sounds } from '../src/managers/SoundManager';
import { store, persistor } from '../src/store/store';
import { i18n } from '../src/i18n/translations';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Exo2_400Regular,
    Exo2_700Bold,
    Orbitron_700Bold,
    Orbitron_900Black
  });

  useEffect(() => {
    let appliedHydration = false;
    const applyLocaleAndBgm = () => {
      i18n.locale = store.getState().game.language;
      void sounds.updateBgmFromStore();
    };
    const tryHydration = () => {
      if (appliedHydration) return;
      if (persistor.getState().bootstrapped) {
        appliedHydration = true;
        applyLocaleAndBgm();
      }
    };
    tryHydration();
    const unsubPersist = persistor.subscribe(tryHydration);
    let prevVol = store.getState().game.musicVolume;
    const unsubStore = store.subscribe(() => {
      const v = store.getState().game.musicVolume;
      if (v !== prevVol) {
        prevVol = v;
        void sounds.updateBgmFromStore();
      }
    });
    return () => {
      unsubPersist();
      unsubStore();
    };
  }, []);

  useEffect(() => {
    if (loaded || error) {
      sounds.init().then(async () => {
        await sounds.updateBgmFromStore();
        SplashScreen.hideAsync();
      });
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <GameProvider>
            <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="shop" options={{ presentation: 'modal' }} />
              <Stack.Screen name="missions" options={{ presentation: 'modal' }} />
              <Stack.Screen name="achievements" options={{ presentation: 'modal' }} />
              <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
              <Stack.Screen name="privacy" options={{ presentation: 'modal' }} />
              <Stack.Screen name="terms" options={{ presentation: 'modal' }} />
            </Stack>
          </GameProvider>
        </View>
      </GestureHandlerRootView>
    </Provider>
  );
}
