import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ImageBackground } from 'react-native';
import { useAppDispatch, useAppSelector } from '../src/store/hooks';
import { buySkin, equipSkin, buyTheme, equipTheme, toCoinInt } from '../src/store/gameSlice';
import { SKINS, THEMES, getSkinPrice, getThemePrice } from '../src/constants/gameData';
import { i18n } from '../src/i18n/translations';
import { Coins, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NEON, neonGlow } from '../src/constants/uiTheme';

export default function ShopScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'skins' | 'worlds'>('skins');
  const dispatch = useAppDispatch();
  const totalCoins = useAppSelector((s) => s.game.totalCoins);
  const unlockedSkins = useAppSelector((s) => s.game.unlockedSkins);
  const selectedSkin = useAppSelector((s) => s.game.selectedSkin);
  const unlockedThemes = useAppSelector((s) => s.game.unlockedThemes);
  const selectedTheme = useAppSelector((s) => s.game.selectedTheme);

  const renderTheme = ({ item }: { item: (typeof THEMES)[number] }) => {
    const isUnlocked = unlockedThemes.includes(item.id);
    const isSelected = selectedTheme === item.id;
    const price = getThemePrice(item.id);
    return (
      <TouchableOpacity
        style={[styles.card, isSelected && styles.cardSelected]}
        onPress={() =>
          isUnlocked
            ? dispatch(equipTheme(item.id))
            : dispatch(buyTheme({ id: item.id, price }))
        }
        activeOpacity={0.88}
      >
        <View style={[styles.previewRing, { borderColor: item.colors.neon }]}>
          <View style={[styles.skinPreview, { backgroundColor: item.colors.neon }]} />
        </View>
        <Text style={styles.cardName}>{item.name}</Text>
        <View style={styles.priceRow}>
          {isUnlocked ? (
            <Text style={styles.unlockedText}>{isSelected ? 'ACTIVE' : 'OWNED'}</Text>
          ) : (
            <>
              <Coins color={NEON.amber} size={14} />
              <Text style={styles.priceText}>{price}</Text>
            </>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSkin = ({ item }: { item: (typeof SKINS)[number] }) => {
    const isUnlocked = unlockedSkins.includes(item.id);
    const isSelected = selectedSkin === item.id;
    const price = getSkinPrice(item.id);

    return (
      <TouchableOpacity
        style={[styles.card, isSelected && styles.cardSelected]}
        onPress={() =>
          isUnlocked ? dispatch(equipSkin(item.id)) : dispatch(buySkin({ id: item.id, price }))
        }
        activeOpacity={0.88}
      >
        <View style={[styles.previewRing, { borderColor: item.color }]}>
          <View style={[styles.skinPreview, { backgroundColor: item.color }]} />
        </View>
        <Text style={styles.cardName}>{item.name}</Text>
        <View style={styles.priceRow}>
          {isUnlocked ? (
            <Text style={styles.unlockedText}>{isSelected ? 'EQUIPPED' : 'OWNED'}</Text>
          ) : (
            <>
              <Coins color={NEON.amber} size={14} />
              <Text style={styles.priceText}>{price}</Text>
            </>
          )}
        </View>
      </TouchableOpacity>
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
        <Text style={styles.title}>{i18n.t('shop')}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={12}>
          <X color={NEON.cyan} size={30} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <View style={styles.coinBar}>
        <View style={styles.coinInner}>
          <Coins color={NEON.amber} size={22} />
          <Text style={styles.coinCount}>{toCoinInt(totalCoins)}</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'skins' && styles.tabActive]}
          onPress={() => setTab('skins')}
        >
          <Text style={[styles.tabText, tab === 'skins' && styles.tabTextActive]}>{i18n.t('skins')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'worlds' && styles.tabActiveAlt]}
          onPress={() => setTab('worlds')}
        >
          <Text style={[styles.tabText, tab === 'worlds' && styles.tabTextActive]}>{i18n.t('worlds')}</Text>
        </TouchableOpacity>
      </View>

      {tab === 'skins' ? (
        <FlatList
          data={SKINS}
          renderItem={renderSkin}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.list}
        />
      ) : (
        <FlatList
          data={THEMES}
          renderItem={renderTheme}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgRoot: { flex: 1, backgroundColor: '#020617' },
  container: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167, 139, 250, 0.2)',
  },
  title: {
    color: NEON.text,
    fontSize: 26,
    fontFamily: 'Orbitron_700Bold',
    textShadowColor: NEON.fuchsia,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: NEON.borderGlow,
    backgroundColor: NEON.surface,
    ...neonGlow(NEON.cyan, 10, 0.35),
  },
  coinBar: { paddingHorizontal: 20, marginBottom: 18, marginTop: 4 },
  coinInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: NEON.surface,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    ...neonGlow(NEON.amber, 12, 0.4),
  },
  coinCount: { color: NEON.text, fontSize: 22, fontFamily: 'Orbitron_700Bold' },
  tabs: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 8 },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: NEON.surface,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  tabActive: {
    borderColor: NEON.cyan,
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    ...neonGlow(NEON.cyan, 10, 0.4),
  },
  tabActiveAlt: {
    borderColor: NEON.fuchsia,
    backgroundColor: 'rgba(232, 121, 249, 0.1)',
    ...neonGlow(NEON.fuchsia, 10, 0.4),
  },
  tabText: { color: NEON.textMuted, fontFamily: 'Orbitron_700Bold', fontSize: 13 },
  tabTextActive: { color: NEON.text },
  list: { padding: 14, paddingBottom: 32 },
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: NEON.surface,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.22)',
  },
  cardSelected: {
    borderColor: NEON.mint,
    borderWidth: 2,
    backgroundColor: 'rgba(45, 212, 191, 0.08)',
    ...neonGlow(NEON.mint, 14, 0.45),
  },
  previewRing: {
    padding: 3,
    borderRadius: 14,
    borderWidth: 2,
    marginBottom: 10,
  },
  skinPreview: { width: 56, height: 56, borderRadius: 10 },
  cardName: {
    color: NEON.text,
    fontFamily: 'Exo2_700Bold',
    fontSize: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceText: { color: NEON.amber, fontFamily: 'Orbitron_700Bold', fontSize: 15 },
  unlockedText: { color: NEON.mint, fontSize: 10, fontFamily: 'Orbitron_700Bold', letterSpacing: 0.5 },
});
