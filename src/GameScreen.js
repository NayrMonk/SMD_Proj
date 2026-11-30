// The table: 4 seats (top, left, right = bots; bottom = you) around a centre square holding the draw and discard piles.
import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Modal, Pressable, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { newGame, nextRound, play, drawCard, botMove, legal, SUITS, RANKS, LIMIT } from './game';
import { saveGame } from './firebase';
import { C, Btn, Card, Pip, Swirl, font, panel } from './ui';

const sortHand = (h) => [...h].sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || RANKS.indexOf(a.r) - RANKS.indexOf(b.r));

export default function GameScreen({ onExit }) {
  const [g, setG] = useState(newGame);
  const [jack, setJack] = useState(null); // Jack waiting for a suit choice
  const [note, setNote] = useState(''); // warning for invalid taps
  const [saveErr, setSaveErr] = useState(false);
  const [ask, setAsk] = useState(null); // 'restart' | 'exit' confirmation
  const saved = useRef(false);
  const myTurn = g.phase === 'play' && g.turn === 0;
  const top = g.discard[g.discard.length - 1];
  const pen = g.pending;

  // Bots move automatically after a short pause.
  useEffect(() => {
    if (g.phase !== 'play' || g.turn === 0) return;
    const t = setTimeout(() => {
      let n; try { n = botMove(g); } catch { n = g; }
      setG(n === g ? drawCard(g) : n); // a bot can never freeze the game: if its move fails it just draws
    }, 1000);
    return () => clearTimeout(t);
  }, [g]);

  useEffect(() => setNote(''), [g]);

  // Save the finished game to Firebase once.
  useEffect(() => {
    if (g.phase === 'over' && !saved.current) { saved.current = true; save(); }
  }, [g.phase]);

  const save = () => { setSaveErr(false); saveGame(g).catch(() => setSaveErr(true)); };
  const tap = (c) => {
    if (!myTurn) return setNote('Wait for your turn!');
    if (!legal(g, c)) return setNote(pen ? 'Answer the penalty or take it!' : "That card doesn't match!");
    c.r === 'J' ? setJack(c) : setG(play(g, c));
  };
  const restart = () => { saved.current = false; setSaveErr(false); setG(newGame()); };

  // One bot seat. Players are seated clockwise from you: 1 = left, 2 = top, 3 = right.
  const seat = (i) => {
    const p = g.players[i], active = g.turn === i && g.phase === 'play';
    return (
      <Animatable.View animation={active ? 'pulse' : undefined} iterationCount="infinite" style={[s.seat, active && { borderColor: C.gold }, p.out && { opacity: 0.35 }]}>
        <Text style={s.name}>{p.name}</Text>
        <Card faceDown scale={0.85} />
        <Text style={s.sub}>{p.out ? 'OUT' : p.hand.length + ' cards'}</Text>
        <Text style={[s.sub, { color: C.gold }]}>{p.score}</Text>
      </Animatable.View>
    );
  };

  return (
    <View style={s.root}>
      <Swirl a="#1f6b50" b="#0b3b2e" />
      <View style={s.wrap}>
        <View style={s.bar}>
          <Btn label="✕" color={C.blue} onPress={() => setAsk('exit')} style={s.small} />
          <Btn label="↻" color={C.orange} onPress={() => setAsk('restart')} style={s.small} />
          <Text style={s.title}>ROUND {g.round}  ·  OUT AT {LIMIT}</Text>
        </View>

        <View style={{ alignItems: "center" }}>{seat(2)}</View>

        <View style={s.midRow}>
          {seat(1)}
          {/* centre square: draw pile + discard pile */}
          <View style={s.center}>
            <View style={s.piles}>
              <View style={s.slot}>
                <Card faceDown scale={1.15} onPress={() => (myTurn ? setG(drawCard(g)) : setNote('Wait for your turn!'))} />
                <Text style={s.label}>{pen ? (pen.type === 'skip' ? 'ACCEPT SKIP' : 'TAKE ' + pen.n) : 'DRAW & PASS'}</Text>
              </View>
              <View style={s.slot}>
                <Animatable.View key={g.discard.length} animation="bounceIn" duration={600}><Card card={top} scale={1.15} /></Animatable.View>
                <Text style={s.label}>DISCARD</Text>
              </View>
            </View>
            <View style={s.badges}>
              {g.suit && <Pip s={g.suit} size={52} color={'SC'.includes(g.suit) ? C.cream : undefined} />}
              {pen && <Animatable.Text animation="flash" iterationCount="infinite" style={s.pen}>{pen.type === 'skip' ? 'SKIP!' : '+' + pen.n}</Animatable.Text>}
            </View>
          </View>
          {seat(3)}
        </View>

        <Text style={s.msg}>{note || g.msg}</Text>

        {/* Your seat */}
        <View style={[s.seat, s.me, myTurn && { borderColor: C.gold }]}>
          <Text style={[s.name, { color: myTurn ? C.gold : C.cream, fontSize: 26 }]}>{myTurn ? 'YOUR TURN' : g.players[0].out ? 'YOU ARE OUT' : 'WAITING…'}   ·   SCORE {g.players[0].score}</Text>
          <ScrollView horizontal contentContainerStyle={s.hand} showsHorizontalScrollIndicator={false}>
            {sortHand(g.players[0].hand).map((c) => (
              <Animatable.View key={c.r + c.s} animation="fadeInUp" duration={400} style={{ marginRight: -34 }}>
                <Card card={c} scale={1.5} onPress={tap} playable={myTurn && legal(g, c)} style={myTurn && legal(g, c) && { marginTop: -24 }} />
              </Animatable.View>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Jack: choose a suit */}
      <Modal transparent visible={!!jack} animationType="fade" onRequestClose={() => setJack(null)}>
        <View style={s.modal}>
          <View style={s.box}>
            <Text style={s.title}>NAME A SUIT</Text>
            <View style={s.suitRow}>
              {SUITS.map((x) => (
                <Pressable key={x} onPress={() => { setG(play(g, jack, x)); setJack(null); }} style={s.suitBtn}>
                  <Pip s={x} size={48} />
                </Pressable>
              ))}
            </View>
            <Btn label="CANCEL" color={C.blue} onPress={() => setJack(null)} style={s.wide} />
          </View>
        </View>
      </Modal>

      {/* Confirm restart / exit so a stray tap can't throw the game away */}
      <Modal transparent visible={!!ask} animationType="fade" onRequestClose={() => setAsk(null)}>
        <View style={s.modal}>
          <View style={s.box}>
            <Text style={s.title}>{ask === 'exit' ? 'LEAVE THE GAME?' : 'RESTART THE GAME?'}</Text>
            <Text style={s.line}>Your progress in this game will be lost.</Text>
            <Btn label="YES" onPress={() => { const a = ask; setAsk(null); a === 'exit' ? onExit() : restart(); }} style={s.wide} />
            <Btn label="NO" color={C.blue} onPress={() => setAsk(null)} style={s.wide} />
          </View>
        </View>
      </Modal>

      {/* Round / game end */}
      <Modal transparent visible={g.phase !== 'play'} animationType="fade">
        <View style={s.modal}>
          <Animatable.View animation="zoomIn" style={s.box}>
            {g.phase === 'over' ? (
              <Animatable.Text animation="tada" iterationCount="infinite" style={[s.title, { fontSize: 34 }]}>
                {g.champ === 0 ? 'YOU WIN!' : g.players[g.champ].name + ' WINS'}
              </Animatable.Text>
            ) : <Text style={s.title}>{g.msg}</Text>}
            {g.players.map((p) => (
              <Text key={p.name} style={[s.line, p.out && { opacity: 0.4 }]}>{p.name.padEnd(8)} +{String(p.last).padEnd(4)} = {p.score}{p.out ? '  OUT' : ''}</Text>
            ))}
            {saveErr && g.phase === 'over' && <>
              <Text style={[s.label, { color: C.red }]}>History not saved (check internet / Firebase)</Text>
              <Btn label="SAVE AGAIN" color={C.orange} onPress={save} style={s.wide} />
            </>}
            {g.phase === 'over' ? (
              <>
                <Btn label="PLAY AGAIN" onPress={restart} style={s.wide} />
                <Btn label="HOME" color={C.blue} onPress={onExit} style={s.wide} />
              </>
            ) : <Btn label="NEXT ROUND" onPress={() => setG(nextRound(g))} style={s.wide} />}
          </Animatable.View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  wrap: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingTop: 44, paddingBottom: 14, paddingHorizontal: 10 }, // maxWidth keeps the table phone-shaped on desktop
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  small: { paddingVertical: 6, paddingHorizontal: 16 },
  title: { ...font, color: C.cream, fontSize: 28, textAlign: 'center' },
  midRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8, flex: 1 },
  seat: { alignItems: 'center', padding: 8, borderRadius: 14, borderWidth: 3, borderColor: 'transparent', backgroundColor: 'rgba(55,70,73,0.85)', minWidth: 86 },
  me: { alignSelf: 'stretch', paddingTop: 10 },
  center: { flex: 1, marginHorizontal: 8, padding: 8, borderRadius: 16, borderWidth: 3, borderStyle: 'dashed', borderColor: 'rgba(244,236,216,0.45)', backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center' },
  piles: { flexDirection: 'row', justifyContent: 'space-evenly', width: '100%' },
  slot: { alignItems: 'center' },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  name: { ...font, color: C.cream, fontSize: 21, marginBottom: 4, textAlign: 'center' },
  sub: { ...font, color: C.cream, fontSize: 19, marginTop: 2 },
  label: { ...font, color: C.cream, fontSize: 17, marginTop: 6, textAlign: 'center' },
  pen: { ...font, color: C.red, fontSize: 42, textShadowColor: C.ink, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
  msg: { ...font, color: C.gold, textAlign: 'center', fontSize: 26, marginVertical: 12, minHeight: 32 },
  hand: { paddingTop: 34, paddingBottom: 20, paddingHorizontal: 18, flexGrow: 1, justifyContent: 'center' },
  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 },
  box: { ...panel, gap: 10, width: '100%', maxWidth: 480, alignSelf: 'center' },
  suitRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  suitBtn: { backgroundColor: C.cream, borderRadius: 12, padding: 10, borderWidth: 3, borderColor: C.ink },
  line: { ...font, color: C.cream, fontSize: 24 },
  wide: { marginTop: 8 },
});
