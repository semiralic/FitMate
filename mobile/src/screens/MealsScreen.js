import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Button, Chip } from '../components/UI';
import { colors } from '../theme';

const SEX = [['m', 'Muško'], ['f', 'Žensko']];
const ACTIVITY = [['low', 'Slabo aktivan'], ['light', '1-3 treninga sedmično'], ['moderate', '3-5 treninga'], ['high', '6-7 treninga']];
const GOAL = [['lose', 'Mršavljenje'], ['maintain', 'Održavanje'], ['gain', 'Masa']];
const TYPE = { breakfast: 'Doručak', lunch: 'Ručak', dinner: 'Večera', snack: 'Užina' };

export default function MealsScreen() {
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [plan, setPlan] = useState(null);
  const [form, setForm] = useState({ sex: 'm', age: '', height_cm: '', weight_kg: '', activity: 'light', goal: 'maintain' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await api.nutritionProfile();
      if (profile) {
        setForm({ ...profile, age: String(profile.age), height_cm: String(profile.height_cm), weight_kg: String(profile.weight_kg) });
        setPlan(await api.mealPlan());
        setEditing(false);
      } else {
        setEditing(true);
      }
    } catch (e) {
      Alert.alert('Greška', e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    const num = (v) => parseFloat(String(v).replace(',', '.'));
    const body = { ...form, age: parseInt(form.age, 10), height_cm: num(form.height_cm), weight_kg: num(form.weight_kg) };
    if (![body.age, body.height_cm, body.weight_kg].every((n) => Number.isFinite(n))) {
      Alert.alert('Provjeri podatke', 'Unesi godine, visinu i težinu kao brojeve.');
      return;
    }
    try {
      await api.saveNutritionProfile(body);
      await load();
    } catch (e) {
      Alert.alert('Podaci nisu sačuvani', e.message);
    }
  };

  if (loading) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg }}><ActivityIndicator color={colors.accent} /></View>;

  if (editing) {
    return (
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h}>Tvoji podaci</Text>
        <Text style={s.muted}>Koristimo ih samo da izračunamo okvirne dnevne kalorije i predložimo obroke.</Text>
        <Text style={s.label}>Spol</Text>
        <View style={s.wrap}>{SEX.map(([v, l]) => <Chip key={v} label={l} active={form.sex === v} onPress={() => set('sex')(v)} />)}</View>
        <Text style={s.label}>Godine</Text>
        <TextInput style={s.input} keyboardType="numeric" value={form.age} onChangeText={set('age')} placeholder="npr. 25" placeholderTextColor={colors.muted} />
        <Text style={s.label}>Visina (cm)</Text>
        <TextInput style={s.input} keyboardType="numeric" value={form.height_cm} onChangeText={set('height_cm')} placeholder="npr. 180" placeholderTextColor={colors.muted} />
        <Text style={s.label}>Težina (kg)</Text>
        <TextInput style={s.input} keyboardType="numeric" value={form.weight_kg} onChangeText={set('weight_kg')} placeholder="npr. 80" placeholderTextColor={colors.muted} />
        <Text style={s.label}>Aktivnost</Text>
        <View style={s.wrap}>{ACTIVITY.map(([v, l]) => <Chip key={v} label={l} active={form.activity === v} onPress={() => set('activity')(v)} />)}</View>
        <Text style={s.label}>Cilj</Text>
        <View style={s.wrap}>{GOAL.map(([v, l]) => <Chip key={v} label={l} active={form.goal === v} onPress={() => set('goal')(v)} />)}</View>
        <Button title="Sačuvaj i prikaži plan" onPress={save} style={{ marginTop: 20 }} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View style={s.card}>
        <Text style={s.label}>Dnevni cilj</Text>
        <Text style={s.big}>{plan.daily_calories} kcal</Text>
        <Text style={s.muted}>Proteini {plan.target_protein} g · Ugljikohidrati {plan.target_carbs} g · Masti {plan.target_fat} g</Text>
        <Text style={s.note}>Okvirna procjena, ne zamjenjuje savjet nutricioniste.</Text>
      </View>
      {plan.meals.map((m) => (
        <View key={m.id} style={s.card}>
          <Text style={s.label}>{TYPE[m.meal_type]}</Text>
          <Text style={s.name}>{m.name}</Text>
          <Text style={s.muted}>{m.description}</Text>
          <Text style={s.macros}>{m.calories} kcal · P {m.protein} g · UH {m.carbs} g · M {m.fat} g · {m.prep_minutes} min</Text>
        </View>
      ))}
      <Text style={s.muted}>Predloženi obroci: {plan.total_calories} kcal, {plan.total_protein} g proteina.</Text>
      <Button title="Promijeni podatke" kind="outline" onPress={() => setEditing(true)} style={{ marginTop: 16 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 24, fontWeight: '900', color: colors.ink },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  label: { color: colors.muted, fontWeight: '600', fontSize: 14, marginTop: 14, marginBottom: 6 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 14, fontSize: 16, color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: colors.line },
  big: { fontSize: 38, fontWeight: '900', color: colors.ink, letterSpacing: -1 },
  name: { fontSize: 18, fontWeight: '800', color: colors.ink },
  macros: { marginTop: 8, color: colors.accent, fontWeight: '700', fontSize: 14 },
  note: { color: colors.muted, fontSize: 12, marginTop: 8 },
});
