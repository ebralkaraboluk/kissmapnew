import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Heart } from 'lucide-react-native';

interface KissMapProps {
  location: any;
  kisses: any[];
}

export default function KissMap({ location, kisses }: KissMapProps) {
  return (
    <View style={styles.container}>
      <View style={styles.loadingContainer}>
        <Heart size={64} color="#A72761" />
        <Text style={[styles.loadingText, { marginTop: 20, textAlign: 'center' }]}>
          Harita özelliği sadece mobil cihazlarda çalışır.
        </Text>
        <Text style={[styles.loadingText, { fontSize: 16, marginTop: 10, color: '#666' }]}>
          Lütfen iOS veya Android simülatöründe test edin.
        </Text>
        <Text style={{marginTop: 20, color: '#999', fontFamily: 'Inter_400Regular'}}>
          ({kisses.length} öpücük yüklendi)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFD3E7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Gurajada_400Regular',
    fontSize: 24,
    color: '#A72761',
  },
});
