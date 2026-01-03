import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { Calendar as RNCalendar, LocaleConfig } from 'react-native-calendars';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../ctx/AuthContext';
import { useFocusEffect } from 'expo-router';
import { ScreenBackground } from '../../components/ScreenBackground';

LocaleConfig.locales['tr'] = {
  monthNames: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  monthNamesShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  dayNames: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  dayNamesShort: ['p', 's', 'ç', 'p', 'c', 'c', 'p'], // Tasarımdaki gibi küçük harf
  today: 'Bugün'
};
LocaleConfig.defaultLocale = 'tr';

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [markedDates, setMarkedDates] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [monthlyCount, setMonthlyCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      fetchKisses();
    }, [user])
  );

  async function fetchKisses() {
    if (!user) return;
    
    const { data } = await supabase.from('kisses').select('created_at');

    if (data) {
      const marks: any = {};
      let currentMonthCount = 0;
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();

      data.forEach((kiss) => {
        const dateObj = new Date(kiss.created_at);
        const dateStr = kiss.created_at.split('T')[0];
        
        // Bu ayki öpücükleri say
        if (dateObj.getMonth() === currentMonth && dateObj.getFullYear() === currentYear) {
          currentMonthCount++;
        }

        // Tasarımdaki gibi kalp ikonu yerine bordo daire içinde beyaz yazı efekti veriyoruz (Calendar kütüphanesi sınırlı)
        // Ancak custom component ile kalp yapılabilir. Şimdilik stil ile yaklaşıyoruz.
        marks[dateStr] = {
          customStyles: {
            container: {
              backgroundColor: '#A72761',
              borderRadius: 20,
              elevation: 2
            },
            text: {
              color: 'white',
              fontFamily: 'Gurajada_400Regular',
            }
          }
        };
      });
      
      setMarkedDates(marks);
      setMonthlyCount(currentMonthCount);
    }
    setLoading(false);
  }

  // Custom Header Render
  const renderHeader = (date: any) => {
    const d = new Date(date);
    const month = d.toLocaleString('tr-TR', { month: 'long' });
    const year = d.getFullYear();
    
    return (
      <View style={styles.headerContainer}>
        <View style={styles.headerPill}>
          <Text style={styles.headerText}>{month}</Text>
        </View>
        <View style={styles.headerPill}>
          <Text style={styles.headerText}>{year}</Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>KISSMAP</Text>
        
        <View style={styles.calendarWrapper}>
          {loading ? (
            <ActivityIndicator color="#A72761" style={{ padding: 40 }} />
          ) : (
            <RNCalendar
              markingType={'custom'}
              markedDates={markedDates}
              renderHeader={renderHeader}
              theme={{
                backgroundColor: '#ffffff',
                calendarBackground: '#ffffff',
                textSectionTitleColor: '#FFD3E7', // Gün başlıkları (p, s, ç...)
                dayTextColor: '#FFD3E7', // Normal günler açık pembe
                todayTextColor: '#A72761',
                textDisabledColor: '#f0f0f0',
                arrowColor: '#A72761',
                textDayFontFamily: 'Gurajada_400Regular',
                textDayHeaderFontFamily: 'Gurajada_400Regular',
                textDayFontSize: 24,
                textDayHeaderFontSize: 20,
                'stylesheet.calendar.header': {
                  header: {
                    flexDirection: 'row',
                    justifyContent: 'center',
                    paddingLeft: 10,
                    paddingRight: 10,
                    marginTop: 6,
                    alignItems: 'center'
                  }
                }
              }}
              style={styles.calendar}
            />
          )}
        </View>

        <Text style={styles.infoText}>
          Öpüştüğünüz günleri takvim sayesinde görebilirsiniz
        </Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryText}>
            BU AY {monthlyCount} KEZ ÖPÜŞTÜNÜZ!
          </Text>
        </View>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 64,
    fontFamily: 'Gurajada_400Regular',
    color: '#A72761',
    textAlign: 'center',
    marginBottom: 20,
  },
  calendarWrapper: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 10,
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  calendar: {
    borderRadius: 15,
  },
  headerContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  headerPill: {
    backgroundColor: '#A72761',
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  headerText: {
    color: '#fff',
    fontFamily: 'Gurajada_400Regular',
    fontSize: 20,
  },
  infoText: {
    fontFamily: 'Gurajada_400Regular',
    fontSize: 24,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(167, 39, 97, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  summaryCard: {
    backgroundColor: '#fff',
    width: '100%',
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#A72761',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  summaryText: {
    fontFamily: 'Gurajada_400Regular',
    fontSize: 28,
    color: '#A72761',
    textTransform: 'uppercase',
  },
});
