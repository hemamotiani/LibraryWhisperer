import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

export default function ProfileScreen() {
  const { refreshProfile, session, tasteProfile } = useAuth();
  const [taste, setTaste] = useState(tasteProfile ?? '');
  const [saving, setSaving] = useState(false);
  useEffect(() => setTaste(tasteProfile ?? ''), [tasteProfile]);

  async function save() {
    if (!session || !taste.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({ taste_profile: taste.trim() }).eq('id', session.user.id);
    if (error) Alert.alert('Could not save', error.message); else { await refreshProfile(); Alert.alert('Saved', 'Your taste profile is up to date.'); }
    setSaving(false);
  }
  async function logOut() { const { error } = await supabase.auth.signOut(); if (error) Alert.alert('Could not log out', error.message); }

  return (
    <SafeAreaView style={styles.page}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.page}>
      <View style={styles.header}><Text style={styles.headerTitle}>Your taste</Text><Pressable onPress={() => router.back()}><Text style={styles.close}>Close</Text></Pressable></View>
      <View style={styles.content}><Text style={styles.prompt}>Describe favorite authors, genres, and what you&apos;ve loved or hated recently.</Text><TextInput multiline onChangeText={setTaste} style={styles.input} textAlignVertical="top" value={taste} /><Pressable disabled={saving || !taste.trim()} onPress={save} style={styles.save}>{saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save profile</Text>}</Pressable><Text style={styles.email}>{session?.user.email}</Text><Pressable onPress={logOut} style={styles.logout}><Text style={styles.logoutText}>Log out</Text></Pressable></View>
    </KeyboardAvoidingView></SafeAreaView>
  );
}
const styles = StyleSheet.create({
  page: { backgroundColor: '#f5f1e8', flex: 1 }, header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', padding: 18 }, headerTitle: { color: '#20251f', fontSize: 18, fontWeight: '700' }, close: { color: '#36594b', fontSize: 16, fontWeight: '700' }, content: { flex: 1, padding: 24 }, prompt: { color: '#62665f', fontSize: 15, lineHeight: 22 }, input: { backgroundColor: '#fffdf8', borderColor: '#d7d0c3', borderRadius: 14, borderWidth: 1, color: '#20251f', fontSize: 16, lineHeight: 24, marginTop: 18, minHeight: 190, padding: 15 }, save: { alignItems: 'center', backgroundColor: '#36594b', borderRadius: 12, marginTop: 18, padding: 15 }, saveText: { color: '#fff', fontSize: 16, fontWeight: '700' }, email: { color: '#77786f', marginTop: 'auto', textAlign: 'center' }, logout: { alignItems: 'center', borderColor: '#b8b0a2', borderRadius: 12, borderWidth: 1, marginTop: 14, padding: 13 }, logoutText: { color: '#6e4337', fontWeight: '700' },
});
