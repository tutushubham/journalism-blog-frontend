import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { empty, keyFor, OPERATORS, press } from './calculator.js';

// The React Native calculator from 2021, finished. On this site React Native Web draws it;
// the code only uses React Native's own parts, so it would run on a phone as well.

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '='],
];
const SIDE = ['C', '⌫', ...OPERATORS];
const SPOKEN = { C: 'Clear', '⌫': 'Delete', '+': 'Plus', '−': 'Minus', '×': 'Times', '÷': 'Divided by', '=': 'Equals', '.': 'Point' };

function Key({ label, onPress }) {
  return (
    <Pressable
      role="button"
      aria-label={SPOKEN[label] ?? label}
      onPress={() => onPress(label)}
      style={({ pressed, hovered }) => [styles.key, (pressed || hovered) && styles.keyActive]}
    >
      <Text style={styles.keyText}>{label}</Text>
    </Pressable>
  );
}

export default function Calculator() {
  const [state, setState] = useState(empty);
  const onPress = (key) => setState((s) => press(s, key));

  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Enter on a focused button or link presses that, not equals.
      if (e.key === 'Enter' && e.target.closest?.('a, button, [role="button"]')) return;
      const key = keyFor(e.key);
      if (!key) return;
      e.preventDefault();
      setState((s) => press(s, key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const sum = state.parts.join(' ');
  return (
    <View style={styles.screen}>
      <View style={styles.display}>
        {/* Lines up on the right, so a long sum shows its newest part. */}
        <View style={styles.line}>
          <Text style={[styles.sum, sum.length > 11 && styles.sumLong]}>{sum || '0'}</Text>
        </View>
        <View style={styles.line} role="status">
          <Text style={[styles.answer, state.error && styles.error]}>{state.error || state.answer}</Text>
        </View>
      </View>
      <View style={styles.pad}>
        <View style={styles.numbers}>
          {ROWS.map((row) => (
            <View key={row[0]} style={styles.row}>
              {row.map((k) => (
                <Key key={k} label={k} onPress={onPress} />
              ))}
            </View>
          ))}
        </View>
        <View style={styles.side}>
          {SIDE.map((k) => (
            <Key key={k} label={k} onPress={onPress} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  display: { flex: 3, justifyContent: 'space-evenly', paddingHorizontal: 16, overflow: 'hidden' },
  line: { flexDirection: 'row', justifyContent: 'flex-end', minHeight: 40 },
  sum: { flexShrink: 0, fontSize: 36, color: '#0e0e0c', whiteSpace: 'nowrap' },
  sumLong: { fontSize: 24 },
  answer: { flexShrink: 0, fontSize: 28, color: '#5d5a53', whiteSpace: 'nowrap' },
  error: { fontSize: 20, color: '#b3261e' },
  pad: { flex: 7, flexDirection: 'row' },
  numbers: { flex: 3, backgroundColor: '#434343' },
  side: { flex: 1, backgroundColor: '#636363' },
  row: { flex: 1, flexDirection: 'row' },
  key: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  keyActive: { backgroundColor: 'rgba(255, 255, 255, 0.14)' },
  keyText: { fontSize: 28, color: 'white', userSelect: 'none' },
});
