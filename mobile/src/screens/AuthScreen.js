import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../AuthContext';
import { colors } from '../theme';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  const submit = async () => {
    setBusy(true);
    try {
      if (isLogin) await login(email.trim(), password);
      else await register(name.trim(), email.trim(), password);
    } catch (e) {
      Alert.alert(isLogin ? 'Prijava nije uspjela' : 'Registracija nije uspjela', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[s.wrap, { paddingTop: insets.top + 56 }]} keyboardShouldPersistTaps="handled">
        <Text style={s.brand}>FIT{'\n'}MATE</Text>
        <Text style={s.sub}>{isLogin ? 'Prijavi se i uđi u teretanu.' : 'Napravi račun i odaberi članarinu.'}</Text>

        {!isLogin && <TextInput style={s.input} placeholder="Ime i prezime" placeholderTextColor={colors.muted} value={name} onChangeText={setName} />}
        <TextInput style={s.input} placeholder="Email" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Lozinka (min. 6 znakova)" placeholderTextColor={colors.muted} secureTextEntry value={password} onChangeText={setPassword} />

        <Pressable style={[s.btn, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>{isLogin ? 'Prijavi se' : 'Registruj se'}</Text>}
        </Pressable>
        <Pressable onPress={() => setMode(isLogin ? 'register' : 'login')} style={{ padding: 16 }}>
          <Text style={s.link}>{isLogin ? 'Nemaš račun? Registruj se' : 'Već imaš račun? Prijavi se'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingBottom: 40 },
  brand: { fontSize: 56, lineHeight: 54, fontWeight: '900', color: colors.ink, letterSpacing: -2 },
  sub: { fontSize: 16, color: colors.muted, marginTop: 12, marginBottom: 32 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 16, fontSize: 16, color: colors.ink, marginBottom: 12 },
  btn: { backgroundColor: colors.accent, borderRadius: 10, padding: 18, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  link: { color: colors.accent, textAlign: 'center', fontSize: 15, fontWeight: '600' },
});
