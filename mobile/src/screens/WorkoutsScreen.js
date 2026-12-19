import React, { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Button } from '../components/UI';
import { colors, fmtDateTime } from '../theme';

// grupiše serije po vježbi: "Potisak sa ravne klupe: 8×60, 8×62.5"
const summarize = (sets) => {
  const g = {};
  sets.forEach((x) => { (g[x.exercise_name] = g[x.exercise_name] || []).push(`${x.reps}×${x.weight_kg}`); });
  return Object.entries(g).map(([n, v]) => `${n}: ${v.join(', ')}`);
};

export default function WorkoutsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await api.workouts()); } catch (e) { Alert.alert('Greška', e.message); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const remove = (w) => Alert.alert('Obriši trening', 'Ovo se ne može poništiti.', [
    { text: 'Odustani', style: 'cancel' },
    { text: 'Obriši', style: 'destructive', onPress: async () => { try { await api.deleteWorkout(w.id); load(); } catch (e) { Alert.alert('Greška', e.message); } } },
  ]);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
      <Button title="Novi trening" onPress={() => navigation.navigate('LogWorkout')} />
      {items.length === 0 && <Text style={s.empty}>Još nemaš zabilježenih treninga. Dodaj prvi i prati napredak po vježbama.</Text>}
      {items.map((w) => (
        <Pressable key={w.id} style={s.card} onLongPress={() => remove(w)}>
          <View style={s.top}>
            <Text style={s.date}>{fmtDateTime(w.performed_at)}</Text>
            <Text style={s.vol}>{Math.round(w.total_volume)} kg ukupno</Text>
          </View>
          {w.note ? <Text style={s.note}>{w.note}</Text> : null}
          {summarize(w.sets).map((line, i) => <Text key={i} style={s.line}>{line}</Text>)}
        </Pressable>
      ))}
      {items.length > 0 && <Text style={s.hint}>Zadrži prst na treningu da ga obrišeš.</Text>}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  empty: { color: colors.muted, marginTop: 24, textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, marginTop: 12, borderWidth: 1, borderColor: colors.line },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontWeight: '800', color: colors.ink, fontSize: 16 },
  vol: { color: colors.accent, fontWeight: '700' },
  note: { color: colors.muted, marginTop: 4, fontStyle: 'italic' },
  line: { color: colors.ink, marginTop: 6, fontSize: 14 },
  hint: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 14 },
});
