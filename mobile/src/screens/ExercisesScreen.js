import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Chip } from '../components/UI';
import { colors } from '../theme';

const GROUPS = ['Sve', 'Grudi', 'Leđa', 'Noge', 'Ramena', 'Ruke', 'Trbuh', 'Cijelo tijelo'];

export default function ExercisesScreen({ navigation }) {
  const [group, setGroup] = useState('Sve');
  const [items, setItems] = useState([]);

  useFocusEffect(useCallback(() => {
    api.exercises(group === 'Sve' ? null : group).then(setItems).catch((e) => Alert.alert('Greška', e.message));
  }, [group]));

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {GROUPS.map((g) => <Chip key={g} label={g} active={g === group} onPress={() => setGroup(g)} />)}
      </View>
      {items.map((e) => (
        <Pressable key={e.id} style={s.card} onPress={() => navigation.navigate('ExerciseDetail', { id: e.id })}>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{e.name}</Text>
            <Text style={s.meta}>{e.muscle_group} · {e.difficulty}{e.equipment_name ? ` · ${e.equipment_name}` : ''}</Text>
          </View>
          <Text style={s.arrow}>›</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 17, fontWeight: '800', color: colors.ink },
  meta: { color: colors.muted, marginTop: 3, fontSize: 14 },
  arrow: { fontSize: 28, color: colors.muted },
});
