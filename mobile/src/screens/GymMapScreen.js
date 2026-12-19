import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { Button } from '../components/UI';
import { colors } from '../theme';

export default function GymMapScreen() {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.gymMap().then((d) => { setData(d); setSelected(d.zones[0]?.id ?? null); }).catch((e) => Alert.alert('Greška', e.message));
  }, []);

  if (!data) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const { info, zones } = data;
  const zone = zones.find((z) => z.id === selected);

  const openMaps = () => {
    const label = encodeURIComponent(info.name);
    const url = Platform.select({
      ios: `http://maps.apple.com/?ll=${info.latitude},${info.longitude}&q=${label}`,
      default: `https://www.google.com/maps/search/?api=1&query=${info.latitude},${info.longitude}`,
    });
    Linking.openURL(url).catch(() => Alert.alert('Greška', 'Ne mogu otvoriti mape.'));
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View style={s.card}>
        <Text style={s.name}>{info.name}</Text>
        <Text style={s.line}>{info.address}, {info.city}</Text>
        <Text style={s.line}>{info.opening_hours}</Text>
        <Text style={s.line}>{info.phone}</Text>
        <Button title="Otvori lokaciju u mapama" kind="outline" onPress={openMaps} style={{ marginTop: 12 }} />
      </View>

      <Text style={s.h}>Tlocrt teretane</Text>
      <View style={s.plan}>
        {zones.map((z) => (
          <Pressable key={z.id} onPress={() => setSelected(z.id)}
            style={[s.zone, { left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%`, backgroundColor: z.color },
              z.id === selected && s.zoneActive]}>
            <Text style={s.zoneText}>{z.name}</Text>
          </Pressable>
        ))}
        <View style={s.door}><Text style={s.doorText}>Ulaz</Text></View>
      </View>

      {zone && (
        <View style={s.card}>
          <Text style={s.name}>{zone.name}</Text>
          <Text style={s.line}>{zone.description}</Text>
          {zone.equipment.map((e) => (
            <View key={e.id} style={s.eq}>
              <View style={{ flex: 1 }}>
                <Text style={s.eqName}>{e.name}</Text>
                <Text style={s.line}>{e.description}</Text>
              </View>
              {e.video_url && (
                <Pressable onPress={() => Linking.openURL(e.video_url).catch(() => {})}>
                  <Text style={s.video}>Snimak</Text>
                </Pressable>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: colors.line },
  name: { fontSize: 20, fontWeight: '800', color: colors.ink },
  line: { color: colors.muted, marginTop: 4, fontSize: 14, lineHeight: 20 },
  h: { fontSize: 18, fontWeight: '800', color: colors.ink, marginVertical: 8 },
  plan: { height: 300, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 2, borderColor: colors.ink, marginBottom: 14, overflow: 'hidden' },
  zone: { position: 'absolute', borderRadius: 8, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', padding: 4 },
  zoneActive: { borderWidth: 3, borderColor: colors.accent },
  zoneText: { fontWeight: '800', color: colors.ink, fontSize: 13, textAlign: 'center' },
  door: { position: 'absolute', bottom: 0, alignSelf: 'center', backgroundColor: colors.ink, paddingHorizontal: 14, paddingVertical: 3, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  doorText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  eq: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.line, marginTop: 12, paddingTop: 12, gap: 10 },
  eqName: { fontWeight: '700', color: colors.ink, fontSize: 16 },
  video: { color: colors.accent, fontWeight: '800' },
});
