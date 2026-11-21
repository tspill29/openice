// The card artwork.
//
// Nobody has photographed these rinks yet, so a card that leaves a photo-shaped
// hole looks broken and a card with the same grey block on every row looks like
// it is still loading. This draws a scene instead, picked from the rink's id so
// a rink always looks like itself, and shaped by what kind of ice it is — a
// boarded sheet reads differently from a frozen lake, and that is information.
//
// It is replaced the moment a real photo exists: `photo` wins over the drawing.
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop, Circle, Line } from 'react-native-svg';
import { scenes, type Scene } from '@/theme';
import type { Boards, RinkKind } from '@/data/types';

/** Stable across runs and platforms: the same rink draws the same scene forever. */
function pick(id: string): Scene {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return scenes[hash % scenes.length];
}

type Props = {
  id: string;
  kind: RinkKind;
  /** No boards means open ice, whatever froze it — draw it that way. */
  boards?: Boards;
  /** A real photo, once one exists. Anything here beats the drawing. */
  photo?: string | null;
  height: number;
  radius?: number;
};

export const RinkPhoto = memo(function RinkPhoto({ id, kind, boards, photo, height, radius = 0 }: Props) {
  if (photo) {
    return (
      <Image
        source={{ uri: photo }}
        style={[styles.fill, { height, borderRadius: radius }]}
        contentFit="cover"
        transition={160}
      />
    );
  }

  const s = pick(id);
  const open = kind === 'pond' || kind === 'lake' || kind === 'natural' || boards === 'none';

  return (
    <View style={[styles.fill, { height, borderRadius: radius, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={s.sky} />
            <Stop offset="1" stopColor={s.far} />
          </LinearGradient>
          <LinearGradient id={`ice-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={s.near} />
            <Stop offset="1" stopColor={s.ice} />
          </LinearGradient>
        </Defs>

        <Rect width="320" height="180" fill={`url(#sky-${id})`} />

        {open ? (
          <>
            {/* Open water: a ridgeline, a treeline, and ice running to the edge. */}
            <Path d="M0 96 L54 64 L92 86 L140 52 L196 88 L244 70 L320 100 L320 180 L0 180 Z" fill={s.far} />
            <Path d="M0 116 L48 104 L96 118 L150 102 L212 120 L268 106 L320 118 L320 180 L0 180 Z" fill={s.near} />
            <Rect x="0" y="118" width="320" height="62" fill={`url(#ice-${id})`} />
            {/* Wind-scoured streaks, the way lake ice actually looks. */}
            <Line x1="24" y1="140" x2="128" y2="136" stroke={s.near} strokeWidth="1.5" opacity="0.5" />
            <Line x1="150" y1="156" x2="286" y2="150" stroke={s.near} strokeWidth="1.5" opacity="0.4" />
          </>
        ) : (
          <>
            {/* A sheet: boards in perspective, a centre line, a face-off circle. */}
            <Path d="M0 108 L72 86 L140 100 L210 82 L268 98 L320 88 L320 180 L0 180 Z" fill={s.far} />
            <Rect x="0" y="104" width="320" height="76" fill={`url(#ice-${id})`} />
            <Path
              d="M44 170 L96 112 L224 112 L276 170 Z"
              fill="none"
              stroke={s.near}
              strokeWidth="2.5"
              strokeLinejoin="round"
              opacity="0.85"
            />
            <Line x1="70" y1="141" x2="250" y2="141" stroke={s.near} strokeWidth="2" opacity="0.6" />
            <Circle cx="160" cy="141" r="17" fill="none" stroke={s.near} strokeWidth="2" opacity="0.6" />
          </>
        )}

        {/* A low sun, kept to the left: the save control sits top-right. */}
        <G opacity="0.45">
          <Circle cx="52" cy="38" r="12" fill={s.ice} />
        </G>
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  fill: {
    width: '100%',
  },
});
