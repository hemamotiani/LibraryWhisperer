import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LabeledPhoto } from '@/components/labeled-photo';
import { invokeFunction } from '@/lib/functions';
import { useAuth } from '@/providers/auth-provider';
import { useScan } from '@/providers/scan-provider';
import type { HighlightPick, IdentifiedBook, RecommendationMode } from '@/types/scan';

export default function ResultScreen() {
  const { scan, setScan } = useScan();
  const { tasteProfile } = useAuth();
  const [identifying, setIdentifying] = useState(!scan?.books.length);
  const [identifyError, setIdentifyError] = useState('');
  const [showChooser, setShowChooser] = useState(false);
  const [highlighting, setHighlighting] = useState(false);
  const scanImageBase64 = scan?.imageBase64;
  const scanHasBooks = Boolean(scan?.books.length);

  useEffect(() => {
    if (!scanImageBase64 || scanHasBooks) return;
    let active = true;
    invokeFunction<{ books: IdentifiedBook[] }>('identify-shelf', { imageBase64: scanImageBase64, mimeType: 'image/jpeg' })
      .then(({ books }) => { if (active) setScan((current) => current ? { ...current, books } : null); })
      .catch((error) => { if (active) setIdentifyError(error instanceof Error ? error.message : 'Could not read this shelf.'); })
      .finally(() => { if (active) setIdentifying(false); });
    return () => { active = false; };
  }, [scanHasBooks, scanImageBase64, setScan]);

  if (!scan) return (
    <SafeAreaView style={styles.empty}><Text style={styles.title}>This scan has faded.</Text><Pressable onPress={() => router.replace('/')} style={styles.primaryButton}><Text style={styles.primaryText}>Open camera</Text></Pressable></SafeAreaView>
  );
  const currentScan = scan;

  function setMode(mode: RecommendationMode) { setScan((current) => current ? { ...current, mode, picks: [] } : null); }
  async function findPicks() {
    if (!currentScan.books.length) return;
    if (currentScan.mode === 'mood' && !currentScan.mood.trim()) { Alert.alert('Add a mood', 'Describe what you feel like reading right now.'); return; }
    setHighlighting(true);
    try {
      const { picks } = await invokeFunction<{ picks: HighlightPick[] }>('highlight-picks', { books: currentScan.books, tasteProfile, mode: currentScan.mode, mood: currentScan.mood.trim() });
      setScan((current) => current ? { ...current, picks } : null);
      setShowChooser(false);
    } catch (error) { Alert.alert('Could not choose a book', error instanceof Error ? error.message : 'Please try again.'); }
    finally { setHighlighting(false); }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <View style={styles.header}><Pressable onPress={() => router.back()}><Text style={styles.headerAction}>Retake</Text></Pressable><Text style={styles.headerTitle}>Your shelf</Text><View style={styles.headerSpacer} /></View>
      <ScrollView contentContainerStyle={styles.content}>
        <LabeledPhoto books={scan.books} highlightedTitles={scan.picks.map((pick) => pick.title)} imageHeight={scan.imageHeight} imageUri={scan.imageUri} imageWidth={scan.imageWidth}
          onBookPress={(book) => router.push({ pathname: '/book/[title]', params: { title: book.title } })} />
        {identifying && <View style={styles.status}><ActivityIndicator color="#36594b" /><Text style={styles.statusText}>Reading the clear spines…</Text></View>}
        {!!identifyError && <View style={styles.message}><Text style={styles.error}>{identifyError}</Text><Text style={styles.muted}>Try another photo with steadier light or a straighter angle.</Text></View>}
        {!identifying && !identifyError && !scan.books.length && <View style={styles.message}><Text style={styles.title}>Nothing clear enough to label.</Text><Text style={styles.muted}>No guesses—try moving closer or changing the angle.</Text></View>}
        {!identifying && scan.books.length > 0 && <>
          <Text style={styles.caption}>{scan.books.length} readable {scan.books.length === 1 ? 'spine' : 'spines'} · unlabeled books were left uncertain</Text>
          {scan.picks.length > 0 && <View style={styles.picks}>{scan.picks.map((pick) => <View key={pick.title} style={styles.pick}><Text style={styles.pickTitle}>{pick.title}</Text><Text style={styles.pickWhy}>{pick.why}</Text></View>)}</View>}
          <Pressable onPress={() => setShowChooser((value) => !value)} style={styles.primaryButton}><Text style={styles.primaryText}>What&apos;s here for me?</Text></Pressable>
          {showChooser && <View style={styles.chooser}>
            <View style={styles.toggle}><Pressable onPress={() => setMode('taste')} style={[styles.toggleOption, scan.mode === 'taste' && styles.toggleActive]}><Text style={[styles.toggleText, scan.mode === 'taste' && styles.toggleTextActive]}>Taste</Text></Pressable><Pressable onPress={() => setMode('mood')} style={[styles.toggleOption, scan.mode === 'mood' && styles.toggleActive]}><Text style={[styles.toggleText, scan.mode === 'mood' && styles.toggleTextActive]}>Mood</Text></Pressable></View>
            {scan.mode === 'taste' ? <Text style={styles.contextText}>Using your saved taste profile.</Text> : <TextInput multiline onChangeText={(mood) => setScan((current) => current ? { ...current, mood } : null)} placeholder="What are you in the mood for right now?" placeholderTextColor="#8a8d85" style={styles.moodInput} value={scan.mood} />}
            <Pressable disabled={highlighting} onPress={findPicks} style={styles.chooseButton}>{highlighting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Highlight 1–2 books</Text>}</Pressable>
          </View>}
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#f5f1e8', flex: 1 }, empty: { alignItems: 'center', backgroundColor: '#f5f1e8', flex: 1, justifyContent: 'center', padding: 28 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 12 }, headerAction: { color: '#36594b', fontSize: 15, fontWeight: '700' }, headerTitle: { color: '#20251f', fontSize: 16, fontWeight: '700' }, headerSpacer: { width: 48 }, content: { paddingBottom: 42 },
  status: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', padding: 22 }, statusText: { color: '#62665f', marginLeft: 10 }, message: { padding: 24 }, title: { color: '#20251f', fontSize: 22, fontWeight: '600', textAlign: 'center' }, muted: { color: '#62665f', lineHeight: 22, marginTop: 8, textAlign: 'center' }, error: { color: '#8d3e33', fontSize: 16, fontWeight: '700', textAlign: 'center' }, caption: { color: '#77786f', fontSize: 12, paddingHorizontal: 20, paddingTop: 12, textAlign: 'center' },
  primaryButton: { alignItems: 'center', backgroundColor: '#36594b', borderRadius: 12, marginHorizontal: 20, marginTop: 20, paddingVertical: 15 }, primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  picks: { gap: 10, paddingHorizontal: 20, paddingTop: 20 }, pick: { backgroundColor: '#fffaf0', borderColor: '#dfd4bf', borderRadius: 12, borderWidth: 1, padding: 14 }, pickTitle: { color: '#20251f', fontSize: 16, fontWeight: '700' }, pickWhy: { color: '#5f625c', lineHeight: 20, marginTop: 5 },
  chooser: { backgroundColor: '#ebe5d9', borderRadius: 14, marginHorizontal: 20, marginTop: 12, padding: 14 }, toggle: { backgroundColor: '#ddd6c9', borderRadius: 9, flexDirection: 'row', padding: 3 }, toggleOption: { alignItems: 'center', borderRadius: 7, flex: 1, paddingVertical: 9 }, toggleActive: { backgroundColor: '#fffdf8' }, toggleText: { color: '#77786f', fontWeight: '700' }, toggleTextActive: { color: '#36594b' }, contextText: { color: '#62665f', padding: 16, textAlign: 'center' }, moodInput: { backgroundColor: '#fffdf8', borderColor: '#d1c8b9', borderRadius: 10, borderWidth: 1, color: '#20251f', marginTop: 12, minHeight: 90, padding: 12, textAlignVertical: 'top' }, chooseButton: { alignItems: 'center', backgroundColor: '#36594b', borderRadius: 10, marginTop: 12, paddingVertical: 13 },
});
