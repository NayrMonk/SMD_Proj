// Past games, loaded from Firestore (bonus task).
import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { loadGames } from './firebase';
import { C, Btn, Swirl, font, panel } from './ui';

export default function HistoryScreen({ onExit }) {
  const [games, setGames] = useState(null);
  const [err, setErr] = useState(false);
  const load = () => { setErr(false); setGames(null); loadGames().then(setGames).catch(() => setErr(true)); };
  useEffect(load, []);

  return (
    <View style={s.root}>
      <Swirl />
      <Text style={s.title}>HISTORY</Text>
      {err ? <View style={{ alignItems: 'center' }}><Text style={s.empty}>Could not load history. Check your internet / Firebase config.</Text><Btn label="RETRY" color={C.orange} onPress={load} style={{ marginTop: 16 }} /></View>
        : !games ? <ActivityIndicator size="large" color={C.gold} style={{ marginTop: 40 }} />
        : <FlatList data={games} keyExtractor={(g) => g.id} ListEmptyComponent={<Text style={s.empty}>No games yet. Go play!</Text>}
            renderItem={({ item: g, index }) => (
              <Animatable.View animation="fadeInUp" delay={index * 60} style={[s.card, { borderColor: g.won ? C.gold : C.red }]}>
                <Text style={[s.result, { color: g.won ? C.gold : C.red }]}>{g.won ? 'WIN' : 'LOSS'} · {g.rounds} rounds</Text>
                <Text style={s.line}>{(g.scores || []).map((p) => p.name + ' ' + p.score).join('  ·  ')}</Text>
                <Text style={s.date}>{g.at ? new Date(g.at).toLocaleString() : ''}</Text>
              </Animatable.View>
            )} />}
      <Btn label="BACK" color={C.blue} onPress={onExit} style={{ marginVertical: 16 }} />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingTop: 60, paddingHorizontal: 16 },
  title: { ...font, color: C.cream, fontSize: 30, textAlign: 'center', marginBottom: 16 },
  empty: { ...font, color: C.cream, textAlign: 'center', marginTop: 40 },
  card: { ...panel, borderWidth: 3, borderRadius: 12, marginBottom: 10 },
  result: { ...font, fontSize: 18 },
  line: { ...font, color: C.cream, fontSize: 12, marginTop: 6 },
  date: { ...font, color: '#b8c4c7', fontSize: 11, marginTop: 6 },
});
