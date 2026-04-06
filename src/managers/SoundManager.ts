import { Audio } from 'expo-av';
import { store } from '../store/store';

const BGM_SOURCE = require('../../assets/sounds/block-run.mp3');

class SoundManager {
  private sounds: Record<string, Audio.Sound> = {};
  private bgm: Audio.Sound | null = null;
  private bgmLoadPromise: Promise<void> | null = null;

  async init() {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      staysActiveInBackground: false,
    });
  }

  async loadBgm() {
    if (this.bgm) return;
    if (this.bgmLoadPromise) return this.bgmLoadPromise;
    this.bgmLoadPromise = (async () => {
      try {
        const { sound } = await Audio.Sound.createAsync(
          BGM_SOURCE,
          { isLooping: true, volume: 0, shouldPlay: false },
          undefined,
          false
        );
        this.bgm = sound;
      } catch (e) {
        console.warn('SoundManager: failed to load BGM', e);
      }
    })();
    return this.bgmLoadPromise;
  }

  /** Sync loop volume and play/pause with music volume from settings. */
  async updateBgmFromStore() {
    await this.loadBgm();
    if (!this.bgm) return;
    const { musicVolume } = store.getState().game;
    try {
      await this.bgm.setVolumeAsync(musicVolume);
      const status = await this.bgm.getStatusAsync();
      if (!status.isLoaded) return;
      if (musicVolume > 0) {
        await this.bgm.playAsync();
      } else {
        await this.bgm.pauseAsync();
      }
    } catch (e) {
      console.warn('SoundManager: BGM update failed', e);
    }
  }

  async play(name: string) {
    const volume = store.getState().game.musicVolume;
    if (volume <= 0) return;
    console.log(`SoundManager: Play ${name} at volume ${volume}`);
  }

  async stopMusic() {
    if (this.bgm) {
      try {
        await this.bgm.stopAsync();
      } catch {
        /* ignore */
      }
    }
  }
}

export const sounds = new SoundManager();
