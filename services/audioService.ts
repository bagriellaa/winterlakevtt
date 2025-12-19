// services/audioService.ts - Advanced audio management with Tone.js

import * as Tone from 'tone';

interface AudioTrack {
  name: string;
  url: string;
  type: 'music' | 'ambient' | 'sfx';
  volume?: number;
  loop?: boolean;
}

class AudioService {
  private musicPlayer: Tone.Player | null = null;
  private ambientPlayers: Map<string, Tone.Player> = new Map();
  private masterVolume: Tone.Volume;
  private musicVolume: Tone.Volume;
  private ambientVolume: Tone.Volume;
  private sfxVolume: Tone.Volume;
  private musicCrossfadeDuration = 2; // seconds

  constructor() {
    // Create master volume chain
    this.masterVolume = new Tone.Volume(0).connect(Tone.Destination);
    this.musicVolume = new Tone.Volume(0).connect(this.masterVolume);
    this.ambientVolume = new Tone.Volume(-6).connect(this.masterVolume);
    this.sfxVolume = new Tone.Volume(0).connect(this.masterVolume);
  }

  async initialize(): Promise<void> {
    if (Tone.started) return;
    await Tone.start();
  }

  async playMusic(trackUrl: string, options: { fade?: boolean; loop?: boolean; volume?: number } = {}): Promise<void> {
    try {
      await this.initialize();

      const { fade = true, loop = true, volume = 0 } = options;

      // Stop existing music with fade
      if (this.musicPlayer && fade) {
        await this.fadeOut(this.musicVolume, 2);
      }

      // Clean up old player
      if (this.musicPlayer) {
        this.musicPlayer.stop();
        this.musicPlayer.dispose();
      }

      // Create new player
      this.musicPlayer = new Tone.Player(trackUrl, () => {
        this.musicPlayer?.start();
      }).connect(this.musicVolume);

      this.musicPlayer.loop = loop;

      // Fade in
      if (fade) {
        this.musicVolume.volume.setValueAtTime(-40, Tone.now());
        this.musicVolume.volume.linearRampToValueAtTime(volume, Tone.now() + this.musicCrossfadeDuration);
      } else {
        this.musicVolume.volume.value = volume;
      }
    } catch (error) {
      console.error('Error playing music:', error);
    }
  }

  async playAmbient(trackUrl: string, options: { volume?: number; fadeIn?: number } = {}): Promise<string> {
    try {
      await this.initialize();

      const { volume = -12, fadeIn = 2 } = options;
      const ambientId = `ambient-${Date.now()}`;

      const player = new Tone.Player(trackUrl, () => {
        player.start();
      }).connect(this.ambientVolume);

      player.loop = true;

      // Fade in
      player.volume.setValueAtTime(-40, Tone.now());
      player.volume.linearRampToValueAtTime(volume, Tone.now() + fadeIn);

      this.ambientPlayers.set(ambientId, player);
      return ambientId;
    } catch (error) {
      console.error('Error playing ambient:', error);
      return '';
    }
  }

  async playSFX(trackUrl: string, options: { volume?: number; speed?: number } = {}): Promise<void> {
    try {
      await this.initialize();

      const { volume = 0, speed = 1 } = options;

      const sfxPlayer = new Tone.Player(trackUrl, () => {
        sfxPlayer.start();
      }).connect(this.sfxVolume);

      sfxPlayer.playbackRate = speed;
      sfxPlayer.volume.value = volume;

      // Auto-cleanup after playing
      sfxPlayer.onstop = () => {
        sfxPlayer.dispose();
      };
    } catch (error) {
      console.error('Error playing SFX:', error);
    }
  }

  stopAmbient(ambientId: string): void {
    const player = this.ambientPlayers.get(ambientId);
    if (player) {
      player.stop();
      player.dispose();
      this.ambientPlayers.delete(ambientId);
    }
  }

  stopAllAmbient(): void {
    this.ambientPlayers.forEach((player) => {
      player.stop();
      player.dispose();
    });
    this.ambientPlayers.clear();
  }

  stopMusic(): void {
    if (this.musicPlayer) {
      this.musicPlayer.stop();
      this.musicPlayer.dispose();
      this.musicPlayer = null;
    }
  }

  async crossfadeMusic(fromUrl: string, toUrl: string, duration: number = 2): Promise<void> {
    this.musicCrossfadeDuration = duration;
    await this.playMusic(toUrl, { fade: true, volume: 0 });
  }

  setMusicVolume(value: number): void {
    this.musicVolume.volume.value = value;
  }

  setAmbientVolume(value: number): void {
    this.ambientVolume.volume.value = value;
  }

  setSFXVolume(value: number): void {
    this.sfxVolume.volume.value = value;
  }

  setMasterVolume(value: number): void {
    this.masterVolume.volume.value = value;
  }

  mute(): void {
    this.masterVolume.mute = true;
  }

  unmute(): void {
    this.masterVolume.mute = false;
  }

  isMuted(): boolean {
    return this.masterVolume.mute;
  }

  private fadeOut(volume: Tone.Volume, duration: number): Promise<void> {
    return new Promise((resolve) => {
      volume.volume.linearRampToValueAtTime(-40, Tone.now() + duration);
      setTimeout(resolve, duration * 1000);
    });
  }

  dispose(): void {
    this.musicPlayer?.dispose();
    this.ambientPlayers.forEach((player) => player.dispose());
    this.ambientPlayers.clear();
    this.musicVolume.dispose();
    this.ambientVolume.dispose();
    this.sfxVolume.dispose();
    this.masterVolume.dispose();
  }
}

export const audioService = new AudioService();
