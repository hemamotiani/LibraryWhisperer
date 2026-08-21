import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { invokeFunction } from '@/lib/functions';
import { useAuth } from '@/providers/auth-provider';
import { useScan } from '@/providers/scan-provider';

type Details = { summary: string; why: string };
const normalize = (value: string) => value.trim().toLocaleLowerCase();

export default function BookDetailsScreen() {
  const { title: rawTitle } = useLocalSearchParams<{ title: string }>();
  const title = Array.isArray(rawTitle) ? rawTitle[0] : rawTitle;
  const { scan } = useScan();
  const { tasteProfile } = useAuth();
  const book = useMemo(() => scan?.books.find((item) => normalize(item.title) === normalize(title ?? '')), [scan?.books, title]);
  const [details, setDetails] = useState<Details | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!book || !scan) return;
    let active = true;
    invokeFunction<Details>('book-details', { title: book.title, author: book.author, tasteProfile, mode: scan.mode, mood: scan.mood })
      .then((value) => { if (active) setDetails(value); }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load details.'); });
    return () => { active = false; };
  }, [book, scan, tasteProfile]);

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.close}>Close</Text></Pressable></View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>A CLOSER LOOK</Text><Text style={styles.title}>{book?.title ?? title}</Text>{book?.author && <Text style={styles.author}>by {book.author}</Text>}
        {!details && !error && <ActivityIndicator color="#36594b" size="large" style={styles.loader} />}
        {!!error && <Text style={styles.error}>{error}</Text>}
        {details && <><Text style={styles.heading}>What it&apos;s about</Text><Text style={styles.body}>{details.summary}</Text><View style={styles.divider} /><Text style={styles.heading}>Why this fits</Text><Text style={styles.body}>{details.why}</Text></>}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  page: { backgroundColor: '#f5f1e8', flex: 1 }, header: { alignItems: 'flex-end', padding: 18 }, close: { color: '#36594b', fontSize: 16, fontWeight: '700' }, content: { padding: 28, paddingBottom: 50 }, eyebrow: { color: '#8a6546', fontSize: 12, fontWeight: '700', letterSpacing: 2 }, title: { color: '#20251f', fontSize: 32, fontWeight: '600', lineHeight: 39, marginTop: 12 }, author: { color: '#62665f', fontSize: 17, marginTop: 7 }, loader: { marginTop: 55 }, heading: { color: '#36594b', fontSize: 14, fontWeight: '800', letterSpacing: .5, marginTop: 36, textTransform: 'uppercase' }, body: { color: '#30352f', fontSize: 17, lineHeight: 27, marginTop: 10 }, divider: { backgroundColor: '#d8d0c1', height: 1, marginTop: 34 }, error: { color: '#8d3e33', lineHeight: 23, marginTop: 36 },
});
