import React, { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { colors, fmtDate, fmtDateTime } from '../theme';

const levelText = { low: 'Mala gužva', medium: 'Umjerena gužva', high: 'Velika gužva' };

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [crowd, setCrowd] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [status, setStatus] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, m, st] = await Promise.all([api.crowd(), api.myMemberships(), api.checkinStatus()]);
      setCrowd(c); setMemberships(m); setStatus(st);
    } catch (e) {
      Alert.alert('Greška', e.message);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const active = memberships.find((m) => m.status === 'active');
  const crowdColor = crowd ? colors[crowd.level] : colors.line;

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={s.wrap}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      <Text style={s.hello}>Zdravo, {user.full_name.split(' ')[0]}.</Text>

      <View style={s.card}>
        <Text style={s.label}>Trenutno u teretani</Text>
        <View style={s.row}>
          <Text style={[s.big, { color: crowdColor }]}>{crowd ? crowd.current : '–'}</Text>
          <Text style={s.of}> / {crowd ? crowd.capacity : '–'}</Text>
        </View>
        <View style={s.barBg}><View style={[s.barFill, { width: `${crowd?.percent ?? 0}%`, backgroundColor: crowdColor }]} /></View>
        <Text style={[s.level, { color: crowdColor }]}>{crowd ? levelText[crowd.level] : 'Učitavam...'}</Text>
      </View>

      <View style={s.card}>
        <Text style={s.label}>Članarina</Text>
        {active ? (
          <>
            <Text style={s.title}>{active.plan.name}</Text>
            <Text style={s.muted}>Važi do {fmtDate(active.end_date)} · preostalo dana: {active.days_left}</Text>
          </>
        ) : (
          <>
            <Text style={s.title}>Nemaš aktivnu članarinu</Text>
            <Pressable onPress={() => navigation.navigate('Plans')}>
              <Text style={s.link}>Odaberi članarinu</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={s.quickRow}>
        <Pressable style={s.quick} onPress={() => navigation.navigate('Plans')}>
          <Ionicons name="card" size={22} color={colors.accent} /><Text style={s.quickText}>Članarine</Text>
        </Pressable>
        <Pressable style={s.quick} onPress={() => navigation.navigate('GymMap')}>
          <Ionicons name="map" size={22} color={colors.accent} /><Text style={s.quickText}>Mapa teretane</Text>
        </Pressable>
      </View>

      {status?.inside && <Text style={s.inside}>Prijavljen si od {fmtDateTime(status.since)}.</Text>}

      <Pressable style={[s.scan, status?.inside && { backgroundColor: colors.ink }]} onPress={() => navigation.navigate('Scan')}>
        <Ionicons name="qr-code" size={28} color="#fff" />
        <Text style={s.scanText}>{status?.inside ? 'Skeniraj za odjavu' : 'Skeniraj za ulaz'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 40 },
  hello: { fontSize: 30, fontWeight: '900', color: colors.ink, marginBottom: 16, letterSpacing: -0.5 },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 20, marginBottom: 14, borderWidth: 1, borderColor: colors.line },
  label: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4 },
  big: { fontSize: 64, fontWeight: '900', letterSpacing: -2 },
  of: { fontSize: 22, color: colors.muted, fontWeight: '600' },
  barBg: { height: 10, borderRadius: 5, backgroundColor: colors.bg, overflow: 'hidden', marginTop: 8 },
  barFill: { height: 10, borderRadius: 5 },
  level: { marginTop: 10, fontSize: 16, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 4 },
  muted: { color: colors.muted, marginTop: 4, fontSize: 15 },
  link: { color: colors.accent, fontWeight: '700', marginTop: 8, fontSize: 16 },
  inside: { color: colors.low, fontWeight: '700', textAlign: 'center', marginVertical: 8 },
  quickRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  quick: { flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 10 },
  quickText: { fontWeight: '700', color: colors.ink, fontSize: 15 },
  scan: { backgroundColor: colors.accent, borderRadius: 14, padding: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 6 },
  scanText: { color: '#fff', fontSize: 19, fontWeight: '800' },
});
