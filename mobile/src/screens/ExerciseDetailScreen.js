import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { Button } from '../components/UI';
import { colors, fmtDate } from '../theme';

export default function ExerciseDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [ex, setEx] = useState(null);
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    api.exercise(id).then((e) => { setEx(e); navigation.setOptions({ title: e.name }); }).catch((e) => Alert.alert('Greška', e.message));
    api.progress(id).then((p) => setProgress(p.points)).catch(() => {});
  }, [id, navigation]);

  if (!ex) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const maxW = Math.max(1, ...progress.map((p) => p.best_weight_kg));

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text style={s.meta}>{ex.muscle_group} · težina: {ex.difficulty}</Text>
      <Text style={s.desc}>{ex.description}</Text>
      {ex.equipment_name && (
        <View style={s.row}><Ionicons name="barbell" size={18} color={colors.accent} /><Text style={s.rowText}>Sprava: {ex.equipment_name}</Text></View>
      )}
      {ex.video_url && (
        <Button title="Pogledaj snimak vježbe" onPress={() => Linking.openURL(ex.video_url).catch(() => Alert.alert('Greška', 'Ne mogu otvoriti link.'))} style={{ marginTop: 18 }} />
      )}

      <Text style={s.h}>Moj napredak</Text>
      {progress.length === 0 ? (
        <Text style={s.meta}>Još nemaš zabilježenih serija za ovu vježbu. Dodaj ih u kartici Treninzi.</Text>
      ) : progress.slice(-8).map((p, i) => (
        <View key={i} style={s.barRow}>
          <Text style={s.barDate}>{fmtDate(p.date)}</Text>
          <View style={s.barBg}><View style={[s.barFill, { width: `${(p.best_weight_kg / maxW) * 100}%` }]} /></View>
          <Text style={s.barVal}>{p.best_weight_kg} kg</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  meta: { color: colors.muted, fontSize: 15 },
  desc: { color: colors.ink, fontSize: 17, lineHeight: 25, marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  rowText: { color: colors.ink, fontWeight: '600', fontSize: 15 },
  h: { fontSize: 18, fontWeight: '800', color: colors.ink, marginTop: 30, marginBottom: 10 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
  barDate: { width: 78, color: colors.muted, fontSize: 13 },
  barBg: { flex: 1, height: 12, borderRadius: 6, backgroundColor: colors.line, overflow: 'hidden' },
  barFill: { height: 12, borderRadius: 6, backgroundColor: colors.accent },
  barVal: { width: 62, textAlign: 'right', fontWeight: '700', color: colors.ink },
});
