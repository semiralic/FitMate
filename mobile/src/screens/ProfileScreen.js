import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { colors, fmtDate, fmtDateTime, parseDate } from '../theme';

const statusText = { active: 'Aktivna', upcoming: 'Predstoji', expired: 'Istekla' };

const duration = (v) => {
  if (!v.check_out) return 'u toku';
  const min = Math.round((parseDate(v.check_out) - parseDate(v.check_in)) / 60000);
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [memberships, setMemberships] = useState([]);
  const [visits, setVisits] = useState([]);

  useFocusEffect(useCallback(() => {
    Promise.all([api.myMemberships(), api.myVisits()]).then(([m, v]) => { setMemberships(m); setVisits(v); }).catch(() => {});
  }, []));

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text style={s.name}>{user.full_name}</Text>
      <Text style={s.muted}>{user.email}</Text>

      <Text style={s.h}>Moje članarine</Text>
      {memberships.length === 0 && <Text style={s.muted}>Još nemaš nijednu članarinu.</Text>}
      {memberships.map((m) => (
        <View key={m.id} style={s.item}>
          <Text style={s.itemTitle}>{m.plan.name}</Text>
          <Text style={s.muted}>{fmtDate(m.start_date)} – {fmtDate(m.end_date)} · {statusText[m.status]}</Text>
        </View>
      ))}

      <Text style={s.h}>Historija posjeta</Text>
      {visits.length === 0 && <Text style={s.muted}>Nema posjeta. Skeniraj QR kod pri sljedećem dolasku.</Text>}
      {visits.map((v) => (
        <View key={v.id} style={s.item}>
          <Text style={s.itemTitle}>{fmtDateTime(v.check_in)}</Text>
          <Text style={s.muted}>Trajanje: {duration(v)}</Text>
        </View>
      ))}

      <Pressable style={s.logout} onPress={logout}><Text style={s.logoutText}>Odjavi se</Text></Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  name: { fontSize: 28, fontWeight: '900', color: colors.ink, letterSpacing: -0.5 },
  muted: { color: colors.muted, fontSize: 15, marginTop: 2 },
  h: { fontSize: 18, fontWeight: '800', color: colors.ink, marginTop: 28, marginBottom: 10 },
  item: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.line },
  itemTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  logout: { marginTop: 32, borderWidth: 1.5, borderColor: colors.high, borderRadius: 10, padding: 14, alignItems: 'center' },
  logoutText: { color: colors.high, fontWeight: '800', fontSize: 16 },
});
