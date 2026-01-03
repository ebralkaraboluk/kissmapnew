import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform, ScrollView, Dimensions } from 'react-native';
import * as Location from 'expo-location';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../ctx/AuthContext';
import { Heart } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import KissMap from '../../components/KissMap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenBackground } from '../../components/ScreenBackground';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(false);
  const [kisses, setKisses] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, lastDate: '-' });

  useFocusEffect(
    useCallback(() => {
      getCurrentLocation();
      fetchData();
    }, [user])
  );

  async function getCurrentLocation() {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch (e) {}
  }

  async function fetchData() {
    if (!user) return;
    
    // Öpücükleri çek
    const { data, error } = await supabase.from('kisses').select('*').order('created_at', { ascending: false });
    
    if (data) {
      setKisses(data);
      
      // İstatistikleri hesapla
      let lastDateStr = '-';
      if (data.length > 0) {
        const date = new Date(data[0].created_at);
        lastDateStr = date.toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'numeric',
          year: 'numeric'
        });
      }

      setStats({
        total: data.length,
        lastDate: lastDateStr
      });
    }
  }

  async function handleKiss() {
    if (!user || !location) {
      Alert.alert('Hata', 'Konum bekleniyor...');
      return;
    }

    setLoading(true);
    const { error } = await supabase.from('kisses').insert({
      user_id: user.id,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });

    if (!error) {
      await fetchData();
      if (Platform.OS !== 'web') {
        Alert.alert('Muah! 💋', 'Öpücük kaydedildi!');
      } else {
        alert('Muah! 💋');
      }
    }
    setLoading(false);
  }

  return (
    <ScreenBackground>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>KISSMAP</Text>

        {/* Harita Widget'ı */}
        <View style={styles.mapContainer}>
          <View style={styles.mapWrapper}>
            {location || Platform.OS === 'web' ? (
              <KissMap location={location} kisses={kisses} />
            ) : (
              <View style={styles.mapLoading}>
                <ActivityIndicator color="#A72761" />
                <Text style={styles.loadingText}>Konum alınıyor...</Text>
              </View>
            )}
          </View>
        </View>

        {/* Öpüştüm Butonu */}
        <TouchableOpacity 
          style={styles.kissButton} 
          onPress={handleKiss}
          disabled={loading || (!location && Platform.OS !== 'web')}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>ÖPÜŞTÜM</Text>
          )}
        </TouchableOpacity>

        {/* İstatistik Kartları */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>TOPLAM ÖPÜŞME</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.lastDate}</Text>
            <Text style={styles.statLabel}>SON ÖPÜŞME TARİHİ</Text>
          </View>
        </View>

      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 64,
    fontFamily: 'Gurajada_400Regular',
    color: '#A72761',
    marginBottom: 20,
    textAlign: 'center',
  },
  mapContainer: {
    width: '100%',
    height: 300,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: '#fff',
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 30,
  },
  mapWrapper: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  mapLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  loadingText: {
    marginTop: 10,
    color: '#A72761',
    fontFamily: 'Gurajada_400Regular',
    fontSize: 20,
  },
  kissButton: {
    backgroundColor: '#A72761',
    width: '100%',
    height: 60,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 32,
    fontFamily: 'Gurajada_400Regular',
  },
  statsContainer: {
    width: '100%',
    gap: 15,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontFamily: 'Gurajada_400Regular',
    color: '#A72761',
    minWidth: 50,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 24,
    fontFamily: 'Gurajada_400Regular',
    color: '#A72761',
    flex: 1,
    textAlign: 'right',
  },
});
