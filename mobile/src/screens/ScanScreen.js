import React, { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../api';
import { colors } from '../theme';

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();

  const onScan = async ({ data }) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    try {
      const res = await api.checkin(data);
      Alert.alert(res.action === 'checked_in' ? 'Dobrodošao!' : 'Doviđenja!', res.message, [{ text: 'U redu', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Prijava nije uspjela', e.message, [
        { text: 'Nazad', onPress: () => navigation.goBack() },
        { text: 'Pokušaj ponovo', onPress: () => { locked.current = false; setBusy(false); } },
      ]);
    }
  };

  if (!permission) return <View style={s.fill} />;
  if (!permission.granted) {
    return (
      <View style={[s.fill, s.center]}>
        <Text style={s.msg}>Za skeniranje QR koda treba nam pristup kameri.</Text>
        <Pressable style={s.btn} onPress={requestPermission}><Text style={s.btnText}>Dozvoli kameru</Text></Pressable>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 16 }}><Text style={{ color: '#fff' }}>Nazad</Text></Pressable>
      </View>
    );
  }

  return (
    <View style={s.fill}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={busy ? undefined : onScan} />
      <View style={[s.top, { paddingTop: insets.top + 12 }]}>
        <Text style={s.hint}>Usmjeri kameru na QR kod na ulazu</Text>
      </View>
      <View style={s.frameWrap} pointerEvents="none"><View style={s.frame} /></View>
      <Pressable style={[s.close, { bottom: insets.bottom + 32 }]} onPress={() => navigation.goBack()}>
        <Text style={s.btnText}>Zatvori</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  msg: { color: '#fff', fontSize: 17, textAlign: 'center', marginBottom: 20 },
  btn: { backgroundColor: colors.accent, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 28 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  top: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', paddingBottom: 14, alignItems: 'center' },
  hint: { color: '#fff', fontSize: 16, fontWeight: '600' },
  frameWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 240, height: 240, borderWidth: 3, borderColor: '#fff', borderRadius: 20 },
  close: { position: 'absolute', alignSelf: 'center', backgroundColor: colors.ink, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 36 },
});
