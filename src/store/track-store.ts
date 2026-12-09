'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TypingTrack = 'BN' | 'EN';

interface TrackState {
  track: TypingTrack;
  setTrack: (track: TypingTrack) => void;
}

export const useTrackStore = create<TrackState>()(
  persist(
    (set) => ({
      track: 'BN',
      setTrack: (track) => set({ track }),
    }),
    {
      name: 'bt_typing_track',
    }
  )
);
