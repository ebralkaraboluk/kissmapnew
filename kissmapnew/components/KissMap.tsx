import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker, UrlTile, PROVIDER_DEFAULT } from 'react-native-maps';
import { Heart } from 'lucide-react-native';

interface KissMapProps {
  location: any; // LocationObject
  kisses: any[];
}

export default function KissMap({ location, kisses }: KissMapProps) {
  if (!location) return null;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        mapType="none" // Google haritasını gizle, OSM kullanacağız
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.005, // Daha yakın zoom
          longitudeDelta: 0.005,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false} // Custom butonlar eklenebilir
      >
        <UrlTile
          urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
          tileSize={256}
        />

        {kisses.map((kiss) => (
          <Marker
            key={kiss.id}
            coordinate={{
              latitude: kiss.latitude,
              longitude: kiss.longitude,
            }}
          >
            <View style={styles.markerContainer}>
              <View style={styles.heartCircle}>
                <Heart size={16} color="#A72761" fill="#A72761" />
              </View>
              <View style={styles.arrow} />
            </View>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e1e1e1',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#A72761',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 4,
  },
  arrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 0,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#A72761',
    marginTop: -1,
  }
});
