// Shared Balatro-style look: colours, pixel font, swirl background, panel, 3D button, playing card.
import { useRef } from 'react';
import { Text, View, Image, Pressable, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Path, Ellipse, Defs, RadialGradient, Stop } from 'react-native-svg';

export const C = {
  slate: '#374649', cream: '#f4ecd8', ink: '#1b1f3b', red: '#e5484d', blue: '#2a6fdb', green: '#3f9b72', orange: '#f59e0b', gold: '#fbbf24',
  suit: { S: '#1b1f3b', H: '#e5484d', D: '#f59e0b', C: '#2563eb' },
};
export const font = { fontFamily: 'PixelifySans_700Bold' }; // loaded in App.js

// Dark slate panel with a light rounded border (Balatro menus / pop-ups).
export const panel = { backgroundColor: C.slate, borderRadius: 16, borderWidth: 4, borderColor: C.cream, padding: 16 };

// Marbled background: soft colour blobs on a base colour that slowly rotate. a = base, b = second colour.
export const Swirl = ({ a = '#c2272d', b = '#1c58c9' }) => (
  <View style={[StyleSheet.absoluteFill, { backgroundColor: a, overflow: 'hidden' }]} pointerEvents="none">
    <Animatable.View animation={{ from: { rotate: '0deg' }, to: { rotate: '360deg' } }} duration={60000} easing="linear" iterationCount="infinite" useNativeDriver
      style={{ position: 'absolute', width: '220%', height: '220%', left: '-60%', top: '-60%' }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          {[['b', b], ['l', '#ffffff'], ['d', '#150a25']].map(([id, col]) => (
            <RadialGradient key={id} id={id}><Stop offset="0" stopColor={col} stopOpacity={id === 'l' ? 0.35 : 1} /><Stop offset="1" stopColor={col} stopOpacity="0" /></RadialGradient>
          ))}
        </Defs>
        <Ellipse cx="38" cy="58" rx="22" ry="12" fill="url(#b)" transform="rotate(-30 38 58)" />
        <Ellipse cx="64" cy="40" rx="20" ry="9" fill="url(#b)" transform="rotate(35 64 40)" />
        <Ellipse cx="50" cy="30" rx="16" ry="5" fill="url(#l)" transform="rotate(-15 50 30)" />
        <Ellipse cx="55" cy="68" rx="14" ry="5" fill="url(#l)" transform="rotate(20 55 68)" />
        <Ellipse cx="50" cy="50" rx="10" ry="18" fill="url(#d)" transform="rotate(50 50 50)" />
      </Svg>
    </Animatable.View>
    <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} style={StyleSheet.absoluteFill} />
  </View>
);

// Chunky button that "presses down" like Balatro's Play / Options / Quit buttons.
export const Btn = ({ label, color = C.red, onPress, style }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [s.btn, { backgroundColor: color, borderBottomWidth: pressed ? 2 : 6, marginTop: pressed ? 4 : 0 }, style]}>
    <Text style={s.btnTxt}>{label}</Text>
  </Pressable>
);

// Red card back with a diamond lattice (drawn as SVG so it stays sharp at any size).
const lattice = Array.from({ length: 10 }, (_, i) => `M${i * 8 - 32} 0L${i * 8 + 20} 52M${i * 8 + 20} 0L${i * 8 - 32} 52`).join('');
const CardBack = () => (
  <Svg width="100%" height="100%" viewBox="0 0 36 52">
    <Rect width="36" height="52" fill={C.red} />
    <Path d={lattice} stroke={C.cream} strokeOpacity="0.4" strokeWidth="1.2" />
    <Rect x="3" y="3" width="30" height="46" rx="2" fill="none" stroke={C.cream} strokeWidth="1.5" />
    <Path d="M18 17L26 26L18 35L10 26Z" fill={C.cream} />
  </Svg>
);

// Pixel suit pips: 7x7 bitmaps drawn as SVG squares (same chunky look as the face-card art).
const PIX = {
  S: ['...#...', '..###..', '.#####.', '#######', '#######', '...#...', '..###..'],
  H: ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
  D: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  C: ['..###..', '..###..', '#######', '#######', '#.###.#', '...#...', '..###..'],
};
export const Pip = ({ s: suit, size, style, color }) => (
  <Svg width={size} height={size} viewBox="0 0 7 7" style={style}>
    <Path fill={color || C.suit[suit]} d={PIX[suit].flatMap((row, y) => [...row].map((ch, x) => (ch === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('')} />
  </Svg>
);

// Face-card portraits (cropped from the "Balatro Court" reference art) shared by all four suits.
const FACE = { J: require('../assets/cards/J.png'), Q: require('../assets/cards/Q.png'), K: require('../assets/cards/K.png') };
// Pip positions for number cards: [column 0-2, row 0-4].
const L = { 2: [[1, 0], [1, 4]], 3: [[1, 0], [1, 2], [1, 4]], 4: [[0, 0], [2, 0], [0, 4], [2, 4]], 5: [[0, 0], [2, 0], [1, 2], [0, 4], [2, 4]], 6: [[0, 0], [2, 0], [0, 2], [2, 2], [0, 4], [2, 4]] };
L[7] = [...L[6], [1, 1]]; L[8] = [...L[7], [1, 3]];
L[9] = [[0, 0], [2, 0], [0, 4 / 3], [2, 4 / 3], [0, 8 / 3], [2, 8 / 3], [0, 4], [2, 4], [1, 2]];
L[10] = [...L[9].slice(0, 8), [1, 2 / 3], [1, 10 / 3]];

// Corner index: rank over suit pip.
const Corner = ({ card, w, h, flip }) => (
  <View style={[{ position: 'absolute', alignItems: 'center', width: 0.24 * w }, flip ? { right: 0.04 * w, bottom: 0.03 * h, transform: [{ rotate: '180deg' }] } : { left: 0.04 * w, top: 0.03 * h }]}>
    <Text style={[s.rank, { color: C.suit[card.s], fontSize: 0.24 * w, letterSpacing: card.r === '10' ? -2 : 0 }]}>{card.r}</Text>
    <Pip s={card.s} size={0.2 * w} />
  </View>
);

// Centre of the card: portrait for J/Q/K (fills the frame, never spills out), big pip for A, pip grid for 2-10.
const Centre = ({ card, w, h }) => {
  const bw = 0.56 * w, bh = 0.8 * h, p = 0.2 * w;
  const box = { position: 'absolute', left: 0.22 * w, top: 0.1 * h, width: bw, height: bh };
  if (FACE[card.r]) return <Image source={FACE[card.r]} resizeMode="cover" style={box} />;
  if (card.r === 'A') return <View style={[box, { alignItems: 'center', justifyContent: 'center' }]}><Pip s={card.s} size={0.5 * w} /></View>;
  return (
    <View style={box}>
      {L[card.r].map(([cx, cy], i) => <Pip key={i} s={card.s} size={p} style={{ position: 'absolute', left: (cx / 2) * (bw - p), top: (cy / 4) * (bh - p) }} />)}
    </View>
  );
};

// Playing card. faceDown = card back. playable=false dims it and shakes when tapped. Wild cards (J, 7 of hearts) get a gold edge.
export function Card({ card, onPress, playable = true, faceDown, scale = 1.2, style }) {
  const ref = useRef(null);
  const w = 64 * scale, h = 92 * scale;
  const tap = () => { if (!playable) ref.current?.shake(400); onPress?.(card); };
  const wild = card && (card.r === 'J' || (card.r === '7' && card.s === 'H'));
  return (
    <Pressable onPress={tap} disabled={!onPress}>
      <Animatable.View ref={ref} style={[s.card, { width: w, height: h, backgroundColor: faceDown ? C.red : '#f8f5ea', borderColor: wild ? C.gold : C.ink, opacity: playable ? 1 : 0.5 }, style]}>
        {faceDown ? <CardBack /> : (
          <>
            <Centre card={card} w={w} h={h} />
            <Corner card={card} w={w} h={h} />
            <Corner card={card} w={w} h={h} flip />
          </>
        )}
      </Animatable.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { paddingVertical: 12, paddingHorizontal: 28, borderRadius: 12, borderBottomColor: 'rgba(0,0,0,0.4)', borderTopWidth: 2, borderTopColor: 'rgba(255,255,255,0.35)', alignItems: 'center' },
  btnTxt: { ...font, color: '#fff', fontSize: 26, letterSpacing: 1, textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  card: { borderRadius: 8, borderWidth: 3, borderColor: C.ink, elevation: 4, overflow: 'hidden' },
  rank: { ...font },
});
