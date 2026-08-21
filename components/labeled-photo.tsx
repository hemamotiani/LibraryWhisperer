import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { IdentifiedBook } from '@/types/scan';

type Props = { books: IdentifiedBook[]; highlightedTitles?: string[]; imageHeight: number; imageUri: string; imageWidth: number; onBookPress?: (book: IdentifiedBook) => void };
const normalize = (value: string) => value.trim().toLocaleLowerCase();

export function LabeledPhoto({ books, highlightedTitles = [], imageHeight, imageUri, imageWidth, onBookPress }: Props) {
  const highlighted = new Set(highlightedTitles.map(normalize));
  return (
    <View style={[styles.frame, { aspectRatio: imageWidth / imageHeight }]}>
      <Image contentFit="contain" source={{ uri: imageUri }} style={StyleSheet.absoluteFill} />
      {books.map((book, index) => {
        const active = highlighted.has(normalize(book.title));
        return (
          <Pressable disabled={!active || !onBookPress} key={`${book.title}-${index}`} onPress={() => onBookPress?.(book)}
            style={[styles.label, { left: `${Math.max(0, Math.min(.9, book.boundingBoxHint.x)) * 100}%`, top: `${Math.max(0, Math.min(.93, book.boundingBoxHint.y)) * 100}%` }, active && styles.highlighted]}>
            {active && <View style={styles.dot} />}
            <Text numberOfLines={1} style={styles.labelText}>{book.genre}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  frame: { backgroundColor: '#191b18', overflow: 'hidden', width: '100%' },
  label: { backgroundColor: 'rgba(24,28,24,.72)', borderColor: 'rgba(255,255,255,.34)', borderRadius: 5, borderWidth: StyleSheet.hairlineWidth, flexDirection: 'row', maxWidth: 100, paddingHorizontal: 5, paddingVertical: 3, position: 'absolute' },
  highlighted: { backgroundColor: 'rgba(49,83,68,.92)', borderColor: '#f3c978', borderWidth: 1 },
  dot: { backgroundColor: '#f3c978', borderRadius: 4, height: 7, marginRight: 4, marginTop: 3, width: 7 },
  labelText: { color: '#fff', fontSize: 10, fontWeight: '600' },
});
