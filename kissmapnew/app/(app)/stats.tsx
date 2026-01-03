import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../ctx/AuthContext';
import { useFocusEffect } from 'expo-router';
import { ScreenBackground } from '../../components/ScreenBackground';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Dinamik veriler
  const [topMonths, setTopMonths] = useState<{label: string, count: number}[]>([]);
  
  // Yer isimleri için Google Maps API Key gerektiğinden, şimdilik statik/örnek veri gösteriyoruz
  // Gerçek uygulamada Reverse Geocoding yapılmalıdır.
  const [topPlaces, setTopPlaces] = useState([
    { label: 'YILDIZ PARKI BEŞİKTAŞ/İSTANBUL', count: 8 },
    { label: 'CANPARK AVM ÜMRANİYE/İSTANBUL', count: 7 },
    { label: 'KADIKÖY MEYDAN KADIKÖY/İSTANBUL', count: 5 },
  ]);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [user])
  );

  async function fetchStats() {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('kisses')
        .select('created_at');

      if (data) {
        // Aylara göre grupla
        const monthMap = new Map<string, number>();
        
        data.forEach(item => {
          const date = new Date(item.created_at);
          // Format: "EYLÜL 2025"
          const monthName = date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }).toUpperCase();
          monthMap.set(monthName, (monthMap.get(monthName) || 0) + 1);
        });

        // Map'i diziye çevir ve sırala
        const sortedMonths = Array.from(monthMap.entries())
          .map(([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 3); // İlk 3 ay

        if (sortedMonths.length > 0) {
            setTopMonths(sortedMonths);
        } else {
            // Veri yoksa boş placeholder
            setTopMonths([{ label: 'HENÜZ VERİ YOK', count: 0 }]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const StatItem = ({ label, count, index }: { label: string, count: number, index: number }) => (
    <View 
      style={styles.statItem}
      accessible={true}
      accessibilityLabel={`${label}, ${count} kez`}
      accessibilityRole="text"
    >
      <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
      <Text style={styles.statCount}>{count}</Text>
    </View>
  );

  return (
    <ScreenBackground>
      <ScrollView 
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle} accessibilityRole="header">KISSMAP</Text>

        {/* BÖLÜM 1: YERLER */}
        <View style={styles.section} accessibilityRole="summary">
          <Text style={styles.sectionTitle}>EN ÇOK ÖPÜŞTÜĞÜNÜZ YERLER</Text>
          {topPlaces.map((item, index) => (
            <StatItem key={index} label={item.label} count={item.count} index={index} />
          ))}
        </View>

        {/* BÖLÜM 2: AYLAR */}
        <View style={styles.section} accessibilityRole="summary">
          <Text style={styles.sectionTitle}>EN ÇOK ÖPÜŞTÜĞÜNÜZ AYLAR</Text>
          {loading ? (
            <ActivityIndicator color="#A72761" />
          ) : (
            topMonths.map((item, index) => (
              <StatItem key={index} label={item.label} count={item.count} index={index} />
            ))
          )}
        </View>

      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 64,
    fontFamily: 'Gurajada_400Regular',
    color: '#A72761',
    textAlign: 'center',
    marginBottom: 40,
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold', // Okunaklılık için Inter
    color: '#FFFFFF',
    marginBottom: 10,
    marginLeft: 5,
    textShadowColor: 'rgba(167, 39, 97, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statLabel: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#A72761',
    flex: 1,
    textTransform: 'uppercase',
  },
  statCount: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#A72761',
    marginLeft: 10,
  },
});
