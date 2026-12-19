import React, { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { colors, fmtDate } from '../theme';

export default function PlansScreen() {
  const [plans, setPlans] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([api.plans(), api.myMemberships()]);
      setPlans(p); setMemberships(m);
    } catch (e) {
      Alert.alert('Greška', e.message);
    }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const choose = (plan) => {
    Alert.alert(plan.name, `Cijena: ${plan.price} KM\nTrajanje: ${plan.duration_days} dana\n\nPlaćanje će biti dodano u sljedećoj fazi, za sada se članarina aktivira odmah.`, [
      { text: 'Odustani', style: 'cancel' },
      {
        text: 'Aktiviraj',
        onPress: async () => {
          try {
            const m = await api.subscribe(plan.id);
            Alert.alert('Gotovo', `Članarina važi do ${fmtDate(m.end_date)}.`);
            load();
          } catch (e) {
            Alert.alert('Greška', e.message);
          }
        },
      },
    ]);
  };

  const current = memberships.find((m) => m.status === 'active');

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
      {current && <Text style={s.current}>Trenutna: {current.plan.name}, do {fmtDate(current.end_date)}. Nova članarina počinje kad ova istekne.</Text>}
      {plans.map((p) => (
        <View key={p.id} style={s.card}>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{p.name}</Text>
            <Text style={s.desc}>{p.description}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={s.price}>{p.price} KM</Text>
            <Pressable style={s.btn} onPress={() => choose(p)}><Text style={s.btnText}>Odaberi</Text></Pressable>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  current: { color: colors.muted, marginBottom: 14, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontSize: 19, fontWeight: '800', color: colors.ink },
  desc: { color: colors.muted, marginTop: 4, fontSize: 14 },
  price: { fontSize: 22, fontWeight: '900', color: colors.ink },
  btn: { backgroundColor: colors.accent, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 16, marginTop: 8 },
  btnText: { color: '#fff', fontWeight: '800' },
});
