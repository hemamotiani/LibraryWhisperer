import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { supabase } from '@/lib/supabase';

type AuthFormProps = {
  mode: 'login' | 'signup';
};

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isLogin = mode === 'login';

  async function submit() {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Enter both your email and password.');
      return;
    }

    setIsSubmitting(true);
    const credentials = { email: email.trim(), password };
    const { data, error } = isLogin
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp(credentials);
    setIsSubmitting(false);

    if (error) {
      Alert.alert(isLogin ? 'Could not log in' : 'Could not sign up', error.message);
      return;
    }

    if (!isLogin && !data.session) {
      Alert.alert('Check your email', 'Open the confirmation link, then return here to log in.');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.page}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>SHELF WHISPER</Text>
        <Text style={styles.title}>{isLogin ? 'Welcome back' : 'Make an account'}</Text>
        <Text style={styles.subtitle}>
          Quiet help finding the books that might be waiting for you.
        </Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          editable={!isSubmitting}
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="you@example.com"
          style={styles.input}
          value={email}
        />
        <Text style={styles.label}>Password</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          editable={!isSubmitting}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        <Pressable
          disabled={isSubmitting}
          onPress={submit}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isLogin ? 'Log in' : 'Sign up'}</Text>
          )}
        </Pressable>

        <Link href={isLogin ? '/signup' : '/login'} asChild>
          <Pressable style={styles.linkButton}>
            <Text style={styles.linkText}>
              {isLogin ? 'New here? Sign up' : 'Already have an account? Log in'}
            </Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#f5f1e8', flex: 1, justifyContent: 'center' },
  content: { paddingHorizontal: 28 },
  eyebrow: { color: '#8a6546', fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  title: { color: '#20251f', fontSize: 34, fontWeight: '600', marginTop: 12 },
  subtitle: { color: '#62665f', fontSize: 16, lineHeight: 23, marginBottom: 34, marginTop: 8 },
  label: { color: '#31362f', fontSize: 14, fontWeight: '600', marginBottom: 7 },
  input: {
    backgroundColor: '#fffdf8',
    borderColor: '#d7d0c3',
    borderRadius: 12,
    borderWidth: 1,
    color: '#20251f',
    fontSize: 16,
    marginBottom: 18,
    paddingHorizontal: 15,
    paddingVertical: 14,
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#36594b',
    borderRadius: 12,
    marginTop: 8,
    paddingVertical: 15,
  },
  buttonPressed: { opacity: 0.85 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkButton: { alignItems: 'center', paddingVertical: 20 },
  linkText: { color: '#36594b', fontSize: 14, fontWeight: '600' },
});
