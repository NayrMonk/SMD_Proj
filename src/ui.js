// Shared Balatro-style look: colours, pixel font, swirl background, panel, 3D button, playing card.
import { useRef } from 'react';
import { Text, View, Pressable, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Path, Ellipse, Defs, RadialGradient, Stop } from 'react-native-svg';
import { SYM } from './game';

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

// Playing card. faceDown = card back. playable=false dims it and shakes when tapped.
export function Card({ card, onPress, playable = true, faceDown, small, style }) {
  const ref = useRef(null);
  const w = small ? 36 : 64, h = small ? 52 : 92;
  const tap = () => { if (!playable) ref.current?.shake(400); onPress?.(card); };
  const color = card ? C.suit[card.s] : C.red;
  return (
    <Pressable onPress={tap} disabled={!onPress}>
      <Animatable.View ref={ref} style={[s.card, { width: w, height: h, backgroundColor: faceDown ? C.red : C.cream, opacity: playable ? 1 : 0.5 }, style]}>
        {faceDown ? <CardBack /> : (
          <>
            <Text style={[s.rank, { color, fontSize: small ? 11 : 18 }]}>{card.r}</Text>
            <Text style={{ color, fontSize: small ? 18 : 36, textAlign: 'center' }}>{SYM[card.s]}</Text>
          </>
        )}
      </Animatable.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { paddingVertical: 12, paddingHorizontal: 28, borderRadius: 12, borderBottomColor: 'rgba(0,0,0,0.4)', borderTopWidth: 2, borderTopColor: 'rgba(255,255,255,0.35)', alignItems: 'center' },
  btnTxt: { ...font, color: '#fff', fontSize: 22, letterSpacing: 1, textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  card: { borderRadius: 8, borderWidth: 3, borderColor: C.ink, padding: 3, justifyContent: 'space-between', elevation: 4, overflow: 'hidden' },
  rank: { ...font },
});
