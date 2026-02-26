import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const AddFamilyStep2: React.FC = () => {
    const router = useRouter();
    const { familyRegisterData, updateFamilyRegisterData } = useAuth();
    const [address, setAddress] = useState(familyRegisterData.address || 'Av. Principal 123, Sector Los Pinos');

    const handleNext = () => {
        updateFamilyRegisterData({ address });
        router.push('/add-family-3');
    };

    return (
        <View className="flex-1 bg-slate-100">
            <View className="absolute top-12 left-0 right-0 z-20 px-6 flex-row items-center justify-between">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-lg"
                >
                    <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                </TouchableOpacity>
                <View className="bg-white/95 dark:bg-slate-800/95 px-4 py-2 rounded-2xl shadow-xl border border-white/20">
                    <Text className="text-[10px] font-black uppercase text-red-600 tracking-widest">Paso 2 de 3</Text>
                </View>
                <View className="w-10" />
            </View>

            <View className="flex-1 relative bg-slate-200 dark:bg-slate-900">
                <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAP7SvRRKIZMm5SCZlpxhIukp0qLIFR8W2UNOyNMTh_lRPxitS3uEC23qPNRhiLNm4QdOtsXYfEsIgS6z8ZuG9hqWwed94di1mnvvdiNWdkCA5ruiw36OzvplCvy9zm8x-A6aZs8FJydTzBI6G6tM6nWgRI7Aircc_h8WXTScLyOXyDyj6WqpNNHcQsRlXcDOMi92hrXBAKDDZ21IgzH8K1ItAthVj_FIgwmlgC_mbOGe_qJAWJ_9gyAkQTsPQCz_0LoQLNAgtCdG4G' }}
                    className="absolute inset-0 w-full h-full opacity-60 grayscale-[0.5]"
                    resizeMode="cover"
                />

                <View className="absolute top-28 left-6 right-6">
                    <View className="relative">
                        <View className="absolute left-4 top-3.5 z-10">
                            <MaterialIcons name="search" size={20} color="#94a3b8" />
                        </View>
                        <TextInput
                            className="w-full bg-white dark:bg-slate-800 h-14 rounded-2xl pl-12 pr-4 shadow-2xl text-slate-900 dark:text-white font-bold"
                            placeholder="Buscar dirección..."
                            placeholderTextColor="#94a3b8"
                            value={address}
                            onChangeText={setAddress}
                        />
                    </View>
                </View>

                <View className="absolute top-1/2 left-1/2 -translate-x-4 -translate-y-12 items-center">
                    <View className="bg-red-600 p-2 rounded-full shadow-2xl">
                        <MaterialIcons name="location-pin" size={40} color="white" />
                    </View>
                    <View className="w-4 h-1 bg-black/20 rounded-full mt-1" />
                </View>
            </View>

            <View className="absolute bottom-10 left-6 right-6">
                <View className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
                    <View className="w-12 h-1 bg-slate-100 dark:bg-slate-800 rounded-full self-center mb-6" />

                    <View className="flex-row items-start gap-4 mb-8">
                        <View className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 items-center justify-center">
                            <MaterialIcons name="my-location" size={24} color="#3b82f6" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Dirección Seleccionada</Text>
                            <Text className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{address}</Text>
                            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1">Bucaramanga, Santander</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={handleNext}
                        className="bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl shadow-red-600/20"
                    >
                        <Text className="text-white font-black uppercase tracking-widest text-sm">Confirmar Dirección</Text>
                        <MaterialIcons name="arrow-forward" size={18} color="white" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default AddFamilyStep2;
