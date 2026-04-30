import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    FlatList,
    Keyboard,
    Alert,
    Platform,
    KeyboardAvoidingView,
    StatusBar
} from 'react-native';
import MapView, { UrlTile, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { MAP_SERVICES } from '../constants/Config';

const INITIAL_REGION = {
    latitude: 4.570868,
    longitude: -74.297333,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

const AddFamilyStep2: React.FC = () => {
    const router = useRouter();
    const { familyRegisterData, updateFamilyRegisterData } = useAuth();

    const [region, setRegion] = useState(INITIAL_REGION);
    const [address, setAddress] = useState(familyRegisterData.address || '');
    const [addressDetail, setAddressDetail] = useState(familyRegisterData.addressDetail || '');
    const [isLoading, setIsLoading] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);

    const mapRef = useRef<MapView>(null);
    const searchTimeout = useRef<any>(null);

    useEffect(() => {
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                getCurrentLocation();
            }
        })();
    }, []);

    const getCurrentLocation = async () => {
        setIsLoading(true);
        try {
            const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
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
        } catch (error) {
            console.error("Error GPS:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const reverseGeocode = async (lat: number, lon: number) => {
        try {
            const response = await fetch(`${MAP_SERVICES.NOMINATIM_URL}/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`, {
                headers: { 'User-Agent': MAP_SERVICES.USER_AGENT }
            });
            const data = await response.json();
            if (data.display_name) {
                const shortAddress = data.display_name.split(',').slice(0, 3).join(',');
                setAddress(shortAddress);
            }
        } catch (error) {
            console.error("Error geocoding:", error);
        }
    };

    const handleSearch = (text: string) => {
        setQuery(text);
        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        if (text.length > 2) {
            setIsSearching(true);
            searchTimeout.current = setTimeout(async () => {
                try {
                    const url = `${MAP_SERVICES.PHOTON_URL}/api/?q=${encodeURIComponent(text)}&lat=${region.latitude}&lon=${region.longitude}&limit=5`;
                    const response = await fetch(url);
                    const data = await response.json();
                    setSearchResults(data.features || []);
                } catch (e) {
                    console.error(e);
                } finally {
                    setIsSearching(false);
                }
            }, 600);
        } else {
            setSearchResults([]);
        }
    };

    const selectResult = (item: any) => {
        const [lon, lat] = item.geometry.coordinates;
        const newRegion = { ...region, latitude: lat, longitude: lon, latitudeDelta: 0.005, longitudeDelta: 0.005 };
        setRegion(newRegion);
        setAddress(item.properties?.name || item.properties?.street || "Ubicación");
        setSearchResults([]);
        setQuery('');
        Keyboard.dismiss();
        mapRef.current?.animateToRegion(newRegion, 1000);
    };


    const handleRegionChangeComplete = (newRegion: any) => {
        setRegion(newRegion);
        reverseGeocode(newRegion.latitude, newRegion.longitude);
    };

    const handleConfirm = () => {
        if (!address) {
            Alert.alert("Atención", "Por favor selecciona una ubicación en el mapa.");
            return;
        }

        // --- CORRECCIÓN: Enviar coordenadas numéricas al estado global ---
        updateFamilyRegisterData({
            address,
            addressDetail,
            latitude: region.latitude,
            longitude: region.longitude
        });

        router.push('/add-family-3');
    };

    return (
        <View className="flex-1 bg-white dark:bg-slate-950">
            <StatusBar barStyle="dark-content" />

            <View className="flex-1">
                <MapView
                    ref={mapRef}
                    style={{ flex: 1 }}
                    provider={PROVIDER_GOOGLE}
                    initialRegion={INITIAL_REGION}
                    onRegionChangeComplete={handleRegionChangeComplete}
                    showsPointsOfInterest={false}
                >
                    <UrlTile urlTemplate={MAP_SERVICES.TILE_URL_TEMPLATE} maximumZ={19} />
                </MapView>

                {/* Pin de Ubicación (Estatico en el centro) - Estilo EasyLab Original */}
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

                {/* GPS Button */}
                <TouchableOpacity
                    onPress={getCurrentLocation}
                    className="absolute right-6 bottom-80 w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl items-center justify-center shadow-xl border border-slate-100"
                >
                    {isLoading ? <ActivityIndicator size="small" color="#dc2626" /> : <MaterialIcons name="my-location" size={24} color="#dc2626" />}
                </TouchableOpacity>
            </View>

            {/* Overlays */}
            <View className="absolute top-12 left-0 right-0 z-50 px-6 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 items-center justify-center shadow-lg">
                    <MaterialIcons name="arrow-back-ios" size={20} color="#dc2626" style={{ marginLeft: 8 }} />
                </TouchableOpacity>
                <View className="bg-white/90 dark:bg-slate-900/90 px-4 py-2 rounded-full shadow-lg">
                    <Text className="text-[10px] font-black uppercase text-red-600">Paso 2 de 2</Text>
                </View>
                <View className="w-10" />
            </View>

            {/* Search Box */}
            <View className="absolute top-32 left-6 right-6 z-40">
                <View className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-4 flex-row items-center gap-3 border border-slate-100">
                    <MaterialIcons name="search" size={24} color="#dc2626" />
                    <TextInput
                        className="flex-1 text-slate-800 dark:text-white font-medium"
                        placeholder="Buscar dirección..."
                        value={query}
                        onChangeText={handleSearch}
                    />
                    {isSearching && <ActivityIndicator size="small" color="#dc2626" />}
                </View>

                {searchResults.length > 0 && (
                    <View className="bg-white dark:bg-slate-900 mt-2 rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
                        <FlatList
                            data={searchResults}
                            keyExtractor={(_, i) => i.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity onPress={() => selectResult(item)} className="p-4 border-b border-slate-50 flex-row items-center gap-3">
                                    <MaterialIcons name="location-city" size={18} color="#94a3b8" />
                                    <View className="flex-1">
                                        <Text className="text-sm font-bold text-slate-900 dark:text-white">{item.properties?.name || item.properties?.street}</Text>
                                        <Text className="text-[10px] text-slate-500">{item.properties?.city}, {item.properties?.country}</Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}
            </View>

            {/* Bottom Panel */}
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="absolute bottom-0 left-0 right-0 p-6">
                <View className="bg-white/95 dark:bg-slate-900/95 rounded-[32px] p-6 shadow-2xl border border-slate-100">
                    <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-6" />

                    <View className="flex-row items-center gap-4 mb-6">
                        <View className="w-12 h-12 bg-red-50 rounded-2xl items-center justify-center">
                            <MaterialIcons name="location-on" size={24} color="#dc2626" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-[10px] font-bold text-slate-400 uppercase">Familiar - Dirección</Text>
                            <Text className="text-sm font-bold text-slate-900 dark:text-white mt-1" numberOfLines={1}>{address || "Calculando..."}</Text>
                        </View>
                    </View>

                    <View className="mb-6">
                        <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Detalles (Torre, Apto, etc.)</Text>
                        <View className="relative">
                            <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="post-add" size={20} color="#94a3b8" /></View>
                            <TextInput
                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100"
                                placeholder="Ej: Torre A, Apto 101"
                                value={addressDetail}
                                onChangeText={setAddressDetail}
                            />
                        </View>
                    </View>

                    <TouchableOpacity onPress={handleConfirm} className="w-full bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-3">
                        <Text className="text-white font-bold text-lg">Confirmar Registro</Text>
                        <MaterialIcons name="check-circle" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

export default AddFamilyStep2;
