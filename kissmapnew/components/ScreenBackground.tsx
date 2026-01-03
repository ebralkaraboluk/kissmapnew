import React from 'react';
import { View, StyleSheet, ImageBackground, ImageSourcePropType } from 'react-native';

// Tasarımdaki dudak desenine benzer bir arka plan
// Not: Figma'dan alınan görsel referansını kullanıyoruz.
const BACKGROUND_IMAGE = { uri: 'https://i.pinimg.com/736x/2e/03/6e/2e036e5350c3829031d59f715b7468ae.jpg' }; 

export const ScreenBackground = ({ children }: { children: React.ReactNode }) => {
  return (
    <View style={styles.container}>
      <ImageBackground 
        source={BACKGROUND_IMAGE} 
        style={styles.backgroundImage}
        imageStyle={{ opacity: 0.15, resizeMode: 'cover' }} // Deseni hafifletiyoruz
      >
        {children}
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFD3E7', // Ana pembe renk
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  }
});
