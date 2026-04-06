import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { i18n } from '../src/i18n/translations';

const SECTIONS: { heading: string; body: string }[] = [
  {
    heading: 'Agreement',
    body:
      'By installing or playing Fair Magic Card Match you accept these Terms. If you disagree, please do not use the app.',
  },
  {
    heading: 'License',
    body:
      'We grant a personal, non-exclusive, non-transferable license to enjoy the game on devices you own, subject to the store’s rules (Apple App Store, Google Play, etc.).',
  },
  {
    heading: 'Acceptable use',
    body:
      'Do not cheat, reverse engineer, or disrupt the service. Do not use the app unlawfully. Spirit coins, scores, and sigils are virtual; they have no cash value except where a platform or law says otherwise.',
  },
  {
    heading: 'Updates and availability',
    body:
      'Features may change or the app may be retired. The experience is provided “as is” without a promise of uninterrupted or error-free play.',
  },
  {
    heading: 'Limitation of liability',
    body:
      'Where the law allows, we are not liable for indirect or consequential loss from using Fair Magic Card Match. Some regions do not permit certain limits; there, our liability is capped as far as those laws allow.',
  },
  {
    heading: 'User content',
    body:
      'This version has no sharing of user-made content. If a future update adds social features, extra rules may apply.',
  },
  {
    heading: 'Termination',
    body:
      'You may stop anytime. We may suspend access for serious breaches of these terms. Clearing data or uninstalling removes local progress unless the OS backs it up.',
  },
  {
    heading: 'Changes to these terms',
    body:
      'We may revise these terms. The “Last updated” date will move when we do. Playing after that means you accept the new wording.',
  },
  {
    heading: 'Contact',
    body:
      'For legal or support questions, use the contact channel provided on your app store page.',
  },
];

export default function TermsScreen() {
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
        <Text style={styles.title}>{i18n.t('terms_of_use')}</Text>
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
