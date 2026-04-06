import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    Dimensions,
    StatusBar,
    ActivityIndicator,
    FlatList,
    Keyboard,
    Alert,
    Platform,
    KeyboardAvoidingView
} from 'react-native';
import MapView, { UrlTile, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { MAP_SERVICES } from '../constants/Config';

// Configuración inicial del mapa (Colombia por defecto)
const INITIAL_REGION = {
    latitude: 4.570868,
    longitude: -74.297333,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

const RegisterStep2: React.FC = () => {
    const router = useRouter();
    const { registerData, updateRegisterData } = useAuth();

    // Estados para la ubicación y el mapa
    const [region, setRegion] = useState(INITIAL_REGION);
    const [address, setAddress] = useState(registerData.address || '');
    const [addressDetail, setAddressDetail] = useState(registerData.addressDetail || '');
    const [isLoading, setIsLoading] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);

    const mapRef = useRef<MapView>(null);
    const searchTimeout = useRef<any>(null);

    // Efecto inicial: Solicitar permisos y obtener ubicación actual (Optimización: Solo una vez al montar)
    useEffect(() => {
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            setHasPermission(status === 'granted');

            if (status === 'granted') {
                getCurrentLocation();
            }
        })();
    }, []);

    // Función para obtener la ubicación actual del GPS (Optimización: Bajo demanda)
    const getCurrentLocation = async () => {
        setIsLoading(true);
        try {
            // Verificamos si los servicios de localización están activados
            const isEnabled = await Location.hasServicesEnabledAsync();
            if (!isEnabled) {
                Alert.alert("GPS Desactivado", "Por favor activa el GPS para detectarte automáticamente.");
                setIsLoading(false);
                return;
            }

            let location = null;
            try {
                // Intentamos obtener posición actual con timeout
                location = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
            } catch (e) {
                // Fallback a última ubicación conocida
                location = await Location.getLastKnownPositionAsync({});
            }

            if (location) {
                const newRegion = {
                    ...region,
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                };

                setRegion(newRegion);
                mapRef.current?.animateToRegion(newRegion, 1000);
                reverseGeocode(location.coords.latitude, location.coords.longitude);
            }
        } catch (error: any) {
            console.error("Error obteniendo ubicación:", error);
            if (error.message?.includes('unavailable')) {
                Alert.alert("Ubicación no disponible", "No pudimos obtener señal GPS. Puedes mover el mapa manualmente.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Función para convertir coordenadas en dirección de texto (Nominatim API)
    const reverseGeocode = async (lat: number, lon: number) => {
        try {
            const response = await fetch(
                `${MAP_SERVICES.NOMINATIM_URL}/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
                { headers: { 'User-Agent': MAP_SERVICES.USER_AGENT } }
            );
            const data = await response.json();
            if (data.display_name) {
                // Limpiamos la dirección para la vista (calle, número, barrio)
                const shortAddress = data.display_name.split(',').slice(0, 3).join(',');
                setAddress(shortAddress);
            }
        } catch (error) {
            console.error("Error en reverse geocoding:", error);
        }
    };

    // Buscador de direcciones (Photon API - Optimización: Debounce para evitar muchas peticiones)
    const handleSearch = (text: string) => {
        setQuery(text);
        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        if (text.length > 2) {
            setIsSearching(true);
            searchTimeout.current = setTimeout(async () => {
                try {
                    const { latitude, longitude } = region;

                    // Construcción robusta de la URL para evitar errores 400
                    let searchUrl = `${MAP_SERVICES.PHOTON_URL}/api/?q=${encodeURIComponent(text)}&limit=10`;

                    // Solo agregamos coordenadas si son números válidos (evita NaN o undefined)
                    if (typeof latitude === 'number' && typeof longitude === 'number' && !isNaN(latitude) && !isNaN(longitude)) {
                        searchUrl += `&lat=${latitude.toFixed(6)}&lon=${longitude.toFixed(6)}`;
                    }

                    console.log("--- INICIANDO BÚSQUEDA ---");
                    console.log("URL:", searchUrl);

                    const response = await fetch(searchUrl);
                    if (!response.ok) {
                        const errorBody = await response.text();
                        console.error("Error Detalle:", errorBody);
                        throw new Error(`HTTP Error: ${response.status}`);
                    }

                    const data = await response.json();
                    console.log("Respuesta Recibida. Features:", data.features?.length);

                    setSearchResults(data.features || []);
                } catch (error: any) {
                    console.error("DEBUG - Error en búsqueda:", error.message);
                } finally {
                    setIsSearching(false);
                }
            }, 600);
        } else {
            setSearchResults([]);
            setIsSearching(false);
        }
    };

    // Al seleccionar un resultado de la búsqueda
    const selectResult = (item: any) => {
        if (!item.geometry || !item.geometry.coordinates) return;

        const [lon, lat] = item.geometry.coordinates;
        const newRegion = {
            ...region,
            latitude: lat,
            longitude: lon,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
        };

        setRegion(newRegion);
        const name = item.properties?.name || item.properties?.street || "Ubicación seleccionada";
        setAddress(name);

        setSearchResults([]);
        setQuery('');
        Keyboard.dismiss();
        mapRef.current?.animateToRegion(newRegion, 1000);
    };

    // Al terminar de mover el mapa manualmente (Actualiza la dirección del pin central)
    const onRegionChangeComplete = (newRegion: any) => {
        setRegion(newRegion);
        reverseGeocode(newRegion.latitude, newRegion.longitude);
    };

    const handleNext = async () => {
        if (!address) {
            Alert.alert("Atención", "Por favor selecciona una ubicación válida en el mapa.");
            return;
        }
        await updateRegisterData({
            address,
            addressDetail,
            latitude: region.latitude,
            longitude: region.longitude
        });
        router.push('/register-3');
    };

    return (
        <View className="flex-1 bg-white dark:bg-slate-950">
            <StatusBar barStyle="dark-content" />

            {/* 1. Capa Base: El Mapa */}
            <View className="flex-1">
                <View className="flex-1 overflow-hidden">
                    <MapView
                        ref={mapRef}
                        style={{ flex: 1 }}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={INITIAL_REGION}
                        onRegionChangeComplete={onRegionChangeComplete}
                        showsPointsOfInterest={false}
                        showsBuildings={false}
                        pitchEnabled={false}
                    >
                        <UrlTile
                            urlTemplate={MAP_SERVICES.TILE_URL_TEMPLATE}
                            maximumZ={19}
                            flipY={false}
                        />
                    </MapView>
                </View>

                {/* Pin de Ubicación (Estatico en el centro) */}
                <View className="absolute inset-0 items-center justify-center pointer-events-none">
                    <View className="mb-8 items-center">
                        <View className="bg-red-600/10 p-4 rounded-full">
                            <View className="bg-red-600 p-2 rounded-full shadow-2xl border-2 border-white">
                                <MaterialIcons name="location-on" size={32} color="white" />
                            </View>
                        </View>
                        <View className="w-1.5 h-1.5 bg-black/40 rounded-full mt-[-4px]" />
                    </View>
                </View>

                {/* Botón Mi Ubicación */}
                <TouchableOpacity
                    onPress={getCurrentLocation}
                    className="absolute right-6 bottom-52 w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl items-center justify-center shadow-2xl border border-slate-100 dark:border-slate-800"
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#dc2626" />
                    ) : (
                        <MaterialIcons name="my-location" size={24} color="#dc2626" />
                    )}
                </TouchableOpacity>
            </View>

            {/* 2. Capas Superiores (Overlays) */}

            {/* Cabecera Overlay */}
            <View className="absolute top-12 left-0 right-0 z-50 px-6 flex-row items-center justify-between">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 items-center justify-center shadow-lg"
                >
                    <MaterialIcons name="arrow-back-ios" size={20} color="#dc2626" style={{ marginLeft: 8 }} />
                </TouchableOpacity>
                <View className="bg-white/90 dark:bg-slate-900/90 px-4 py-2 rounded-full shadow-lg border border-red-100">
                    <Text className="text-[10px] font-black uppercase text-red-600">Paso 2 de 3</Text>
                </View>
                <View className="w-10" />
            </View>

            {/* Buscador de Direcciones */}
            <View className="absolute top-32 left-6 right-6 z-40">
                <View className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-4 flex-row items-center gap-3 border border-slate-100 dark:border-slate-800">
                    <MaterialIcons name="search" size={24} color="#dc2626" />
                    <TextInput
                        className="flex-1 text-slate-800 dark:text-white font-medium"
                        placeholder="Escribe calle, barrio..."
                        placeholderTextColor="#94a3b8"
                        value={query}
                        onChangeText={handleSearch}
                    />
                    {isSearching && <ActivityIndicator size="small" color="#dc2626" />}
                </View>

                {/* Lista de Resultados de Búsqueda */}
                {(searchResults.length > 0 || (query.length > 2 && !isSearching && searchResults.length === 0)) && (
                    <View className="bg-white dark:bg-slate-900 mt-2 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden max-h-60">
                        {searchResults.length > 0 ? (
                            <FlatList
                                data={searchResults}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => selectResult(item)}
                                        className="p-4 border-b border-slate-50 dark:border-slate-800 flex-row items-center gap-3"
                                    >
                                        <MaterialIcons name="location-city" size={18} color="#94a3b8" />
                                        <View className="flex-1">
                                            <Text className="text-sm font-bold text-slate-900 dark:text-white">
                                                {item.properties?.name || item.properties?.street || "S/N"}
                                            </Text>
                                            <Text className="text-[10px] text-slate-500">
                                                {item.properties?.city || item.properties?.state || ""}, {item.properties?.country || ""}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                )}
                            />
                        ) : (
                            <View className="p-6 items-center">
                                <MaterialIcons name="search-off" size={24} color="#94a3b8" />
                                <Text className="text-slate-500 text-xs mt-2">No encontramos resultados para tu búsqueda.</Text>
                            </View>
                        )}
                    </View>
                )}
            </View>

            {/* Panel Inferior de Confirmación */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="absolute bottom-0 left-0 right-0 p-6"
            >
                <View className="bg-white/95 dark:bg-slate-900/95 rounded-[32px] p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
                    <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-6" />

                    <View className="flex-row items-center gap-4 mb-6">
                        <View className="w-12 h-12 bg-red-50 dark:bg-red-950/30 rounded-2xl items-center justify-center">
                            <MaterialIcons name="location-on" size={24} color="#dc2626" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dirección Detectada</Text>
                            <Text className="text-sm font-bold text-slate-900 dark:text-white leading-tight mt-1" numberOfLines={1}>
                                {address || "Mueve el mapa para fijar..."}
                            </Text>
                        </View>
                    </View>

                    <View className="mb-6">
                        <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Detalles de la Dirección (Apto, Torre, etc.)</Text>
                        <View className="relative">
                            <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="post-add" size={20} color="#94a3b8" /></View>
                            <TextInput
                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                placeholder="Ej: Apto 402, Torre B..."
                                placeholderTextColor="#94a3b8"
                                maxLength={100}
                                value={addressDetail}
                                onChangeText={setAddressDetail}
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={handleNext}
                        className="w-full bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-3 shadow-lg"
                    >
                        <Text className="text-white font-bold text-lg">Confirmar Ubicación</Text>
                        <MaterialIcons name="check-circle" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

export default RegisterStep2;
