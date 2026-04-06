import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch } from '../../src/store/hooks';
import { completeOnboarding } from '../../src/store/gameSlice';
import { i18n } from '../../src/i18n/translations';
import { neonGlow } from '../../src/constants/uiTheme';

export default function OnboardingTwo() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const finish = () => {
    dispatch(completeOnboarding());
    router.replace('/');
  };

  return (
    <ImageBackground
      source={require('../../assets/bg.png')}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={[styles.inner, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.step}>{i18n.t('onboarding_step', { n: 2 })}</Text>
        <Text style={styles.title}>{i18n.t('onboarding_2_title')}</Text>
        <Text style={styles.body}>{i18n.t('onboarding_2_body')}</Text>
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
        <TouchableOpacity style={styles.btn} onPress={finish}>
          <Text style={styles.btnText}>{i18n.t('onboarding_begin')}</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#020617' },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  step: {
    color: '#64748B',
    fontFamily: 'Orbitron_700Bold',
    fontSize: 13,
    letterSpacing: 2,
    marginBottom: 16,
  },
  title: {
    color: '#FFF',
    fontFamily: 'Orbitron_900Black',
    fontSize: 28,
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: '#10B981',
    textShadowRadius: 12,
  },
  body: {
    color: '#CBD5E1',
    fontFamily: 'Exo2_400Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 36,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 28 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  dotActive: { backgroundColor: '#10B981', width: 24 },
  btn: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 40,
    alignItems: 'center',
    ...neonGlow('#10B981', 16, 0.5),
  },
  btnText: {
    color: '#FFF',
    fontFamily: 'Orbitron_700Bold',
    fontSize: 16,
  },
});
