// Entry point: loads the pixel font, then switches between home / game / history (no navigation library needed).
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Animatable from 'react-native-animatable';
import { useFonts, PixelifySans_700Bold } from '@expo-google-fonts/pixelify-sans';
import GameScreen from './src/GameScreen';
import HistoryScreen from './src/HistoryScreen';
import { C, Btn, Card, Swirl, font } from './src/ui';

const FAN = [{ r: 'A', s: 'S', rot: '-14deg' }, { r: '7', s: 'H', rot: '0deg' }, { r: 'J', s: 'D', rot: '14deg' }];

// Shown while the font loads (and for at least 1.5s): same swirl as the icon, with a wobbling ace.
const WOBBLE = { 0: { rotate: '-12deg', scale: 1 }, 0.5: { rotate: '12deg', scale: 1.1 }, 1: { rotate: '-12deg', scale: 1 } };
const Loading = ({ fontReady }) => (
  <View style={s.root}>
    <Swirl />
    <Animatable.View animation={WOBBLE} iterationCount="infinite" duration={1800}>
      <Card card={FAN[0]} style={s.big} />
    </Animatable.View>
    {fontReady && <Animatable.Text animation="flash" iterationCount="infinite" duration={1800} style={[s.tag, { marginTop: 30 }]}>LOADING...</Animatable.Text>}
  </View>
);

export default function App() {
  const [loaded] = useFonts({ PixelifySans_700Bold });
  const [screen, setScreen] = useState('home');
  const [wait, setWait] = useState(true);
  useEffect(() => { const t = setTimeout(() => setWait(false), 1500); return () => clearTimeout(t); }, []);
  const home = () => setScreen('home');
  if (!loaded || wait) return <Loading fontReady={loaded} />;
  return (
    <>
      <StatusBar style="light" />
      {screen === 'game' ? <GameScreen onExit={home} />
        : screen === 'history' ? <HistoryScreen onExit={home} />
        : (
          <View style={s.root}>
            <Swirl />
            <Animatable.View animation="bounceIn" style={s.fan}>
              {FAN.map((c, i) => (
                <Animatable.View key={c.r} animation="pulse" iterationCount="infinite" duration={2600} delay={i * 400} style={{ transform: [{ rotate: c.rot }], marginHorizontal: -8 }}>
                  <Card card={c} style={s.big} />
                </Animatable.View>
              ))}
            </Animatable.View>
            <Text style={s.logo}>502</Text>
            <Text style={s.tag}>DON'T HIT THE LIMIT</Text>
            <Animatable.View animation="fadeInUp" delay={300} style={s.btns}>
              <Btn label="PLAY" color={C.blue} onPress={() => setScreen('game')} />
              <Btn label="HISTORY" color={C.green} onPress={() => setScreen('history')} />
            </Animatable.View>
          </View>
        )}
    </>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fan: { flexDirection: 'row', marginBottom: 10 },
  big: { width: 100, height: 144 },
  logo: { ...font, fontSize: 120, color: C.cream, textShadowColor: C.ink, textShadowOffset: { width: 6, height: 8 }, textShadowRadius: 0 },
  tag: { ...font, color: C.cream, fontSize: 18, letterSpacing: 3, textShadowColor: C.ink, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
  btns: { gap: 14, marginTop: 40, width: 240 },
});
