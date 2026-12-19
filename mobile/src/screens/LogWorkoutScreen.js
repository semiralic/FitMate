import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { api } from '../api';
import { Button, Chip } from '../components/UI';
import { colors } from '../theme';

export default function LogWorkoutScreen({ navigation }) {
  const [exercises, setExercises] = useState([]);
  const [picked, setPicked] = useState(null);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [sets, setSets] = useState([]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.exercises().then(setExercises).catch((e) => Alert.alert('Greška', e.message)); }, []);

  const addSet = () => {
    const r = parseInt(reps, 10);
    const w = parseFloat(weight.replace(',', '.') || '0');
    if (!picked) return Alert.alert('Odaberi vježbu', 'Prvo odaberi vježbu iz liste.');
    if (!Number.isFinite(r) || r < 1 || !Number.isFinite(w) || w < 0) return Alert.alert('Provjeri unos', 'Unesi broj ponavljanja i težinu (0 za vježbe bez tega).');
    setSets((p) => [...p, { exercise_id: picked.id, name: picked.name, reps: r, weight_kg: w }]);
  };

  const save = async () => {
    if (sets.length === 0) return Alert.alert('Nema serija', 'Dodaj bar jednu seriju.');
    setSaving(true);
    try {
      await api.createWorkout({ note: note.trim() || null, sets: sets.map(({ exercise_id, reps, weight_kg }) => ({ exercise_id, reps, weight_kg })) });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Trening nije sačuvan', e.message);
      setSaving(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Text style={s.label}>Vježba</Text>
      <View style={s.wrap}>
        {exercises.map((e) => <Chip key={e.id} label={e.name} active={picked?.id === e.id} onPress={() => setPicked(e)} />)}
      </View>

      <View style={s.inputs}>
        <View style={{ flex: 1 }}>
          <Text style={s.label}>Ponavljanja</Text>
          <TextInput style={s.input} keyboardType="numeric" value={reps} onChangeText={setReps} placeholder="8" placeholderTextColor={colors.muted} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.label}>Težina (kg)</Text>
          <TextInput style={s.input} keyboardType="decimal-pad" value={weight} onChangeText={setWeight} placeholder="60" placeholderTextColor={colors.muted} />
        </View>
      </View>
      <Button title="Dodaj seriju" kind="outline" onPress={addSet} style={{ marginTop: 12 }} />

      {sets.length > 0 && <Text style={[s.label, { marginTop: 22 }]}>Dodano ({sets.length})</Text>}
      {sets.map((x, i) => (
        <View key={i} style={s.setRow}>
          <Text style={s.setText}>{x.name}: {x.reps} × {x.weight_kg} kg</Text>
          <Pressable onPress={() => setSets((p) => p.filter((_, j) => j !== i))}><Text style={s.remove}>Ukloni</Text></Pressable>
        </View>
      ))}

      <Text style={[s.label, { marginTop: 22 }]}>Bilješka (nije obavezna)</Text>
      <TextInput style={s.input} value={note} onChangeText={setNote} placeholder="npr. Push dan" placeholderTextColor={colors.muted} maxLength={300} />
      <Button title="Sačuvaj trening" onPress={save} disabled={saving} style={{ marginTop: 20 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  label: { color: colors.muted, fontWeight: '600', fontSize: 14, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  inputs: { flexDirection: 'row', gap: 12, marginTop: 8 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 14, fontSize: 16, color: colors.ink },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: colors.line },
  setText: { color: colors.ink, flex: 1, fontSize: 15 },
  remove: { color: colors.high, fontWeight: '700' },
});
