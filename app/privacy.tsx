import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { i18n } from '../src/i18n/translations';

const SECTIONS: { heading: string; body: string }[] = [
  {
    heading: 'Introduction',
    body:
      'Fair Magic Card Match (“we”, “our”, or “the app”) is an arcade runner themed around eastern talismans and spirit cards. This policy explains what happens on your device when you play.',
  },
  {
    heading: 'Data we collect',
    body:
      'Progress is stored only on your device (e.g. via AsyncStorage): scores, spirit coins, equipped sigils and realm boards, oracle-seal achievements, daily ink missions, and settings such as music volume and language. This build has no sign-in; we do not deliberately collect personal identifiers inside the game.',
  },
  {
    heading: 'How we use data',
    body:
      'Local data runs the experience: saving your path, restoring sigils and realms you unlocked with in-game currency, and remembering preferences. Background music comes from bundled assets; loudness follows your in-app control.',
  },
  {
    heading: 'Third parties',
    body:
      'Apple App Store and Google Play may process data under their own rules. Tools such as Expo / React Native may log diagnostics in development; release builds follow whatever your published binary is configured to send.',
  },
  {
    heading: 'Children',
    body:
      'The game is meant for a wide audience. We do not knowingly collect personal data from children. To wipe local progress, use “Clear statistics” in Settings or remove the app.',
  },
  {
    heading: 'Changes',
    body:
      'We may revise this notice. The “Last updated” line will change when we do. Continuing to play means you accept the updated wording.',
  },
  {
    heading: 'Contact',
    body:
      'Questions about privacy for Fair Magic Card Match should go to the developer or publisher contact shown on your store listing.',
  },
];

export default function PrivacyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ImageBackground
      source={require('../assets/bg.png')}
      style={styles.bgRoot}
      resizeMode="cover"
    >
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('privacy_policy')}</Text>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
          <X color="#FFF" size={28} />
        </TouchableOpacity>
      </View>
      <Text style={styles.meta}>{i18n.t('legal_last_updated')}</Text>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
      >
        {SECTIONS.map((s) => (
          <View key={s.heading} style={styles.block}>
            <Text style={styles.h2}>{s.heading}</Text>
            <Text style={styles.p}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgRoot: { flex: 1, backgroundColor: '#020617' },
  root: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  title: { color: '#FFF', fontSize: 22, fontFamily: 'Orbitron_700Bold', flex: 1, marginRight: 12 },
  meta: {
    color: '#64748B',
    fontSize: 13,
    fontFamily: 'Exo2_400Regular',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  scroll: { flex: 1 },
  block: { marginBottom: 22 },
  h2: { color: '#10B981', fontFamily: 'Orbitron_700Bold', fontSize: 16, marginBottom: 8 },
  p: { color: '#CBD5E1', fontFamily: 'Exo2_400Regular', fontSize: 15, lineHeight: 22 },
});
