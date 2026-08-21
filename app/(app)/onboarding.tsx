import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';

import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

export default function OnboardingScreen() {
  const { refreshProfile, session } = useAuth();
  const [taste, setTaste] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function saveTasteProfile() {
    const cleanTaste = taste.trim();
    if (!cleanTaste || !session) return;

    setIsSaving(true);
    const { error } = await supabase.from('profiles').upsert({
      id: session.user.id,
      taste_profile: cleanTaste,
    });

    if (error) {
      setIsSaving(false);
      Alert.alert('Could not save your taste', error.message);
      return;
    }

    await refreshProfile();
    setIsSaving(false);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>ONE SMALL INTRODUCTION</Text>
        <Text style={styles.title}>What pulls you toward a book?</Text>
        <Text style={styles.prompt}>
          Describe your taste in books — favorite authors, genres, what you&apos;ve loved or hated
          recently.
        </Text>
        <TextInput
          autoFocus
          editable={!isSaving}
          multiline
          onChangeText={setTaste}
          placeholder="I love thoughtful science fiction, quiet character studies, Ursula K. Le Guin…"
          placeholderTextColor="#98968e"
          style={styles.input}
          textAlignVertical="top"
          value={taste}
        />
        <Text style={styles.note}>You can edit this later from your profile.</Text>
        <Pressable
          disabled={!taste.trim() || isSaving}
          onPress={saveTasteProfile}
          style={({ pressed }) => [
            styles.button,
            (!taste.trim() || isSaving) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}>
          {isSaving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Continue to my shelf</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#f5f1e8', flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  eyebrow: { color: '#8a6546', fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  title: { color: '#20251f', fontSize: 32, fontWeight: '600', lineHeight: 39, marginTop: 12 },
  prompt: { color: '#62665f', fontSize: 16, lineHeight: 24, marginTop: 14 },
  input: {
    backgroundColor: '#fffdf8',
    borderColor: '#d7d0c3',
    borderRadius: 14,
    borderWidth: 1,
    color: '#20251f',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 28,
    minHeight: 180,
    padding: 16,
  },
  note: { color: '#77786f', fontSize: 13, marginTop: 10 },
  button: {
    alignItems: 'center',
    backgroundColor: '#36594b',
    borderRadius: 12,
    marginTop: 26,
    paddingVertical: 15,
  },
  buttonDisabled: { opacity: 0.45 },
  buttonPressed: { opacity: 0.82 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
