import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import MapView, { Marker, UrlTile, PROVIDER_GOOGLE, Callout } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { API_BASE_URL, MAP_SERVICES } from '../constants/Config';
import { StatusBar } from 'expo-status-bar';

const INITIAL_REGION = {
  latitude: 7.119,
  longitude: -73.122,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

interface DonationPoint {
  id: string | number;
  name: string;
  address: string;
  phone?: string;
  hours: string;
  status: 'Abierto' | 'Cerrado';
  latitude: number;
  longitude: number;
  type: 'FIXED' | 'MOBILE';
  isActive?: boolean;
}

const DonationPoints: React.FC = () => {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);

  const [points, setPoints] = useState<DonationPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPoint, setSelectedPoint] = useState<DonationPoint | null>(null);

  const fetchPoints = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/points/map`);
      const json = await res.json();
      const data = json.data || json;

      if (Array.isArray(data)) {
        const activePoints = data
          .filter((p: any) => p.isActive !== false && (p.type === 'MOBILE' || p.type === 'FIXED'))
          .map((p: any) => ({
            ...p,
            status: 'Abierto',
          }));
        setPoints(activePoints);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPoints();
  }, []);

  const openDirections = (point: DonationPoint) => {
    const scheme = Platform.select({
      ios: 'maps:0,0?q=',
      android: 'geo:0,0?q=',
    });

    const latLng = `${point.latitude},${point.longitude}`;
    const url = Platform.select({
      ios: `${scheme}${point.name}@${latLng}`,
      android: `${scheme}${latLng}(${point.name})`,
    });

    if (url) Linking.openURL(url);
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} />
        </TouchableOpacity>

        <View style={styles.titleBox}>
          <Text style={styles.title}>PUNTOS DE DONACIÓN</Text>
        </View>
      </View>

      {/* LOADING */}
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#dc2626" />
          <Text>Cargando...</Text>
        </View>
      ) : (
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFillObject}
          provider={PROVIDER_GOOGLE}
          initialRegion={INITIAL_REGION}
        >
          {MAP_SERVICES.TILE_URL_TEMPLATE && (
            <UrlTile urlTemplate={MAP_SERVICES.TILE_URL_TEMPLATE} maximumZ={19} />
          )}

          {points
            .filter(p => p.type === 'MOBILE' || p.type === 'FIXED')
            .map((point) => (
              <Marker
                key={point.id}
                coordinate={{
                  latitude: point.latitude,
                  longitude: point.longitude,
                }}
                onPress={() => setSelectedPoint(point)}
                onCalloutPress={() => setSelectedPoint(point)}
              >
                <View style={{ padding: 5 }}>
                  {point.type === 'MOBILE' ? (
                    <MaterialIcons name="directions-bus" size={45} color="#2563eb" />
                  ) : (
                    <MaterialIcons name="location-pin" size={30} color="#dc2626" />
                  )}
                </View>
                <Callout tooltip>
                  <View style={styles.callout}>
                    <Text style={styles.calloutTitle}>{point.name}</Text>
                    <Text style={styles.calloutText}>{point.address}</Text>
                  </View>
                </Callout>
              </Marker>
  ))}
        </MapView>
      )}

      {/* MODAL */}
      <Modal visible={!!selectedPoint} transparent animationType="slide">
        {/* OVERLAY */}
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setSelectedPoint(null)}
        />

        {selectedPoint && (
          <View style={styles.modal}>
            
            {/* HANDLE */}
            <View style={styles.handle} />

            {/* HEADER */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedPoint.name}</Text>

              <TouchableOpacity onPress={() => setSelectedPoint(null)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* INFO */}
            <View style={{ gap: 16 }}>

              {/* DIRECCIÓN */}
              <View style={styles.row}>
                <MaterialIcons name="location-on" size={22} color="#2563eb" />
                <View style={styles.textBlock}>
                  <Text style={styles.label}>DIRECCIÓN</Text>
                  <Text style={styles.value}>{selectedPoint.address}</Text>
                </View>
              </View>

              {/* TELÉFONO */}
              <View style={styles.row}>
                <MaterialIcons name="phone" size={22} color="#16a34a" />
                <View style={styles.textBlock}>
                  <Text style={styles.label}>TELÉFONO</Text>
                  <TouchableOpacity
                    onPress={() =>
                      selectedPoint.phone &&
                      Linking.openURL(`tel:${selectedPoint.phone}`)
                    }
                  >
                    <Text style={[styles.value, { color: '#16a34a' }]}>
                      {selectedPoint.phone || 'No disponible'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* HORARIO */}
              <View style={styles.row}>
                <MaterialIcons name="access-time" size={22} color="#dc2626" />
                <View style={styles.textBlock}>
                  <Text style={styles.label}>HORARIO</Text>
                  {selectedPoint.hours?.split(',').map((line, i) => (
                    <Text key={i} style={styles.value}>
                      {line.trim()}
                    </Text>
                  ))}
                </View>
              </View>

            </View>

            {/* BOTÓN */}
            <TouchableOpacity
              onPress={() => openDirections(selectedPoint)}
              style={styles.button}
            >
              <MaterialIcons name="directions" size={20} color="white" />
              <Text style={styles.buttonText}>CÓMO LLEGAR</Text>
            </TouchableOpacity>

          </View>
        )}
      </Modal>
    </View>
  );
};

export default DonationPoints;

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    zIndex: 10,
    alignItems: 'center',
  },
  backBtn: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 10,
  },
  titleBox: {
    flex: 1,
    backgroundColor: 'white',
    marginLeft: 10,
    padding: 10,
    borderRadius: 10,
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callout: {
    width: 200,
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  calloutTitle: {
    fontWeight: 'bold',
  },
  calloutText: {
    fontSize: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    width: 50,
    height: 5,
    backgroundColor: '#e2e8f0',
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {
    fontWeight: '900',
    fontSize: 18,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  textBlock: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '700',
  },
  value: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '600',
  },
  button: {
    marginTop: 24,
    backgroundColor: '#dc2626',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: '900',
  },
});