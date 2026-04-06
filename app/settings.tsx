import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../src/store/hooks';
import { setMusic, setLanguage, clearStatistics } from '../src/store/gameSlice';
import { i18n } from '../src/i18n/translations';
import { X, Volume2, Globe } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NEON, neonGlow } from '../src/constants/uiTheme';

const LANGUAGES: { code: string; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'de', label: 'DE' },
  { code: 'pl', label: 'PL' },
  { code: 'fr', label: 'FR' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const musicVolume = useAppSelector((s) => s.game.musicVolume);
  const language = useAppSelector((s) => s.game.language);

  const onClearStatistics = () => {
    Alert.alert(
      i18n.t('clear_statistics_title'),
      i18n.t('clear_statistics_message'),
      [
        { text: i18n.t('action_cancel'), style: 'cancel' },
        {
          text: i18n.t('action_clear'),
          style: 'destructive',
          onPress: () => dispatch(clearStatistics()),
        },
      ]
    );
  };

  return (
    <ImageBackground
      source={require('../assets/bg.png')}
      style={styles.bgRoot}
      resizeMode="cover"
    >
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('settings')}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={12}>
          <X color={NEON.cyan} size={30} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.panel}>
          <View style={styles.settingHeader}>
            <Volume2 color={NEON.violet} size={22} strokeWidth={2.1} />
            <Text style={styles.settingLabel}>
              {i18n.t('settings_music_volume')}: {Math.round(musicVolume * 100)}%
            </Text>
          </View>
          <View style={styles.sliderPlaceholder}>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.step, musicVolume === v && styles.stepActive]}
                onPress={() => dispatch(setMusic(v))}
              />
            ))}
          </View>
        </View>

        <View style={styles.panel}>
          <View style={styles.settingHeader}>
            <Globe color={NEON.fuchsia} size={22} strokeWidth={2.1} />
            <Text style={styles.settingLabel}>{i18n.t('settings_language')}</Text>
          </View>
          <View style={styles.langRow}>
            {LANGUAGES.map(({ code, label }) => (
              <TouchableOpacity
                key={code}
                style={[styles.langBtn, language === code && styles.langBtnActive]}
                onPress={() => {
                  dispatch(setLanguage(code));
                  i18n.locale = code;
                }}
              >
                <Text style={[styles.langText, language === code && styles.langTextActive]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.footerBlock}>
          <TouchableOpacity style={styles.legalBtn} onPress={() => router.push('/privacy')}>
            <Text style={styles.legalBtnText}>{i18n.t('privacy_policy')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.legalBtnAlt} onPress={() => router.push('/terms')}>
            <Text style={styles.legalBtnTextAlt}>{i18n.t('terms_of_use')}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.clearBtn} onPress={onClearStatistics}>
          <Text style={styles.clearBtnText}>{i18n.t('clear_statistics')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgRoot: { flex: 1, backgroundColor: '#020617' },
  container: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34, 211, 238, 0.18)',
  },
  title: {
    color: NEON.text,
    fontSize: 26,
    fontFamily: 'Orbitron_700Bold',
    textShadowColor: NEON.violet,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: NEON.borderGlow,
    backgroundColor: NEON.surface,
    ...neonGlow(NEON.cyan, 10, 0.35),
  },
  content: { padding: 20 },
  panel: {
    marginBottom: 20,
    padding: 18,
    borderRadius: 18,
    backgroundColor: NEON.surface,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.28)',
    ...neonGlow(NEON.violet, 8, 0.2),
  },
  settingHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  settingLabel: { color: NEON.text, fontFamily: 'Exo2_700Bold', fontSize: 16 },
  sliderPlaceholder: { flexDirection: 'row', gap: 8 },
  step: {
    flex: 1,
    height: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  stepActive: {
    backgroundColor: 'rgba(34, 211, 238, 0.35)',
    borderColor: NEON.cyan,
    ...neonGlow(NEON.cyan, 6, 0.55),
  },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  langBtn: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(232, 121, 249, 0.25)',
  },
  langBtnActive: {
    borderColor: NEON.fuchsia,
    backgroundColor: 'rgba(232, 121, 249, 0.12)',
    ...neonGlow(NEON.fuchsia, 8, 0.45),
  },
  langText: { color: NEON.textMuted, fontFamily: 'Orbitron_700Bold' },
  langTextActive: { color: NEON.text },
  footerBlock: {
    marginTop: 12,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: 'rgba(167, 139, 250, 0.2)',
    gap: 12,
  },
  legalBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: NEON.mint,
    alignItems: 'center',
    backgroundColor: 'rgba(45, 212, 191, 0.06)',
    ...neonGlow(NEON.mint, 8, 0.3),
  },
  legalBtnText: { color: NEON.mint, fontFamily: 'Orbitron_700Bold', fontSize: 14 },
  legalBtnAlt: {
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: NEON.violet,
    alignItems: 'center',
    backgroundColor: 'rgba(167, 139, 250, 0.06)',
    ...neonGlow(NEON.violet, 8, 0.28),
  },
  legalBtnTextAlt: { color: NEON.violet, fontFamily: 'Orbitron_700Bold', fontSize: 14 },
  clearBtn: {
    marginTop: 22,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(251, 113, 133, 0.65)',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 113, 133, 0.06)',
    ...neonGlow(NEON.rose, 10, 0.35),
  },
  clearBtnText: { color: NEON.rose, fontFamily: 'Orbitron_700Bold', fontSize: 15 },
});
