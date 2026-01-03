import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../ctx/AuthContext';
import { supabase } from '../../lib/supabase';
import { ScreenBackground } from '../../components/ScreenBackground';
import { ChevronRight } from 'lucide-react-native';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const [fullName, setFullName] = useState('KULLANICI');

  useEffect(() => {
    if (user) {
      getProfile();
    }
  }, [user]);

  async function getProfile() {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user?.id)
        .single();

      if (data && data.full_name) {
        setFullName(data.full_name.toUpperCase());
      } else {
        setFullName(user?.email?.split('@')[0].toUpperCase() || 'KULLANICI');
      }
    } catch (error) {
      // sessiz hata
    }
  }

  const handleDeleteData = () => {
    Alert.alert(
      "Verileri Sil",
      "Tüm öpücük geçmişiniz silinecek. Bu işlem geri alınamaz.",
      [
        { text: "Vazgeç", style: "cancel" },
        { 
          text: "Sil", 
          style: "destructive", 
          onPress: async () => {
             // Gerçek silme işlemi buraya
             Alert.alert("Bilgi", "Veriler silindi (Simülasyon)");
          }
        }
      ]
    );
  };

  const MenuItem = ({ label, value, isDestructive = false, onPress }: any) => (
    <TouchableOpacity 
      style={styles.menuItem} 
      onPress={onPress}
      activeOpacity={0.7}
      accessible={true}
      accessibilityLabel={value ? `${label}, değer: ${value}` : label}
      accessibilityRole="button"
    >
      <Text style={[styles.menuLabel, isDestructive && styles.destructiveText]}>
        {label}
      </Text>
      <View style={styles.rightContainer}>
        {value && (
          <Text style={[styles.menuValue, isDestructive && styles.destructiveText]}>
            {value}
          </Text>
        )}
        {!value && !isDestructive && (
           <ChevronRight size={20} color="#D48BA9" />
        )}
        {isDestructive && (
           <ChevronRight size={20} color="#FF4444" />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenBackground>
      <ScrollView 
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle} accessibilityRole="header">KISSMAP</Text>
        
        <Text style={styles.usernameText}>{fullName}</Text>

        <View style={styles.menuContainer}>
          <MenuItem 
            label="E-Posta" 
            value={user?.email} 
          />
          
          <MenuItem 
            label="Şifre" 
            value="*********" 
            onPress={() => Alert.alert("Bilgi", "Şifre değiştirme ekranı")}
          />
          
          <MenuItem 
            label="Dil Seçenekleri" 
            value="Türkçe" 
          />
          
          <MenuItem 
            label="Gizlilik Politikası" 
            onPress={() => {}}
          />
          
          <MenuItem 
            label="Reklam Şeridini Kaldır" 
            onPress={() => Alert.alert("Premium", "Satın alma ekranı")}
          />
          
          <MenuItem 
            label="TÜM VERİLERİ SİL" 
            isDestructive={true}
            onPress={handleDeleteData}
          />

           <MenuItem 
            label="ÇIKIŞ YAP" 
            isDestructive={true}
            onPress={signOut}
          />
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
    marginBottom: 10,
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  usernameText: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 30,
    textShadowColor: 'rgba(167, 39, 97, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  menuContainer: {
    gap: 15,
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  menuLabel: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#A72761',
  },
  menuValue: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#D48BA9',
    marginRight: 5,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  destructiveText: {
    color: '#FF4444',
    fontFamily: 'Inter_700Bold',
  }
});
