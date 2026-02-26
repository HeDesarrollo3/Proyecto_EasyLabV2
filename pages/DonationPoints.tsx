import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    Modal,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

interface DonationPoint {
    id: string;
    name: string;
    address: string;
    phone: string;
    hours: string;
    status: 'Abierto' | 'Cerrado';
    top: number; // percentage
    left: number; // percentage
}

const DonationPoints: React.FC = () => {
    const router = useRouter();
    const [selectedPoint, setSelectedPoint] = useState<DonationPoint | null>(null);

    const points: DonationPoint[] = [
        {
            id: '1',
            name: 'EasyLab Cabecera',
            address: 'Cra. 33 #52-120, Bucaramanga',
            phone: '+57 607 643 0001',
            hours: '06:00 AM - 08:00 PM',
            status: 'Abierto',
            top: 35,
            left: 55,
        },
        {
            id: '2',
            name: 'EasyLab Cañaveral',
            address: 'Calle 30 #25-45, Floridablanca',
            phone: '+57 607 638 1020',
            hours: '07:00 AM - 07:00 PM',
            status: 'Abierto',
            top: 55,
            left: 48,
        },
        {
            id: '3',
            name: 'EasyLab Girón',
            address: 'Calle 12 #24-10, Casco Antiguo',
            phone: '+57 607 646 5500',
            hours: '08:00 AM - 05:00 PM',
            status: 'Cerrado',
            top: 48,
            left: 20,
        },
        {
            id: '4',
            name: 'EasyLab Piedecuesta',
            address: 'Cra. 6 #10-30, Centro Comercial',
            phone: '+57 607 655 8899',
            hours: '07:00 AM - 06:00 PM',
            status: 'Abierto',
            top: 80,
            left: 65,
        },
    ];

    return (
        <View className="flex-1 bg-slate-100">
            <View className="absolute top-12 left-0 right-0 z-20 px-4 flex-row items-center justify-between">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-11 h-11 items-center justify-center rounded-2xl bg-white dark:bg-slate-800 shadow-lg"
                >
                    <MaterialIcons name="arrow-back-ios" size={20} color="#1e293b" style={{ marginLeft: 8 }} className="dark:text-white" />
                </TouchableOpacity>
                <View className="bg-white/95 dark:bg-slate-800/95 px-5 py-2.5 rounded-2xl shadow-xl border border-white/20">
                    <Text className="text-sm font-black uppercase text-slate-800 dark:text-white text-center">Puntos de Donación</Text>
                </View>
                <View className="w-11" />
            </View>

            <View className="flex-1 relative bg-slate-200 dark:bg-slate-900">
                <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAP7SvRRKIZMm5SCZlpxhIukp0qLIFR8W2UNOyNMTh_lRPxitS3uEC23qPNRhiLNm4QdOtsXYfEsIgS6z8ZuG9hqWwed94di1mnvvdiNWdkCA5ruiw36OzvplCvy9zm8x-A6aZs8FJydTzBI6G6tM6nWgRI7Aircc_h8WXTScLyOXyDyj6WqpNNHcQsRlXcDOMi92hrXBAKDDZ21IgzH8K1ItAthVj_FIgwmlgC_mbOGe_qJAWJ_9gyAkQTsPQCz_0LoQLNAgtCdG4G' }}
                    className="absolute inset-0 w-full h-full opacity-60 grayscale-[0.5]"
                    resizeMode="cover"
                />

                {points.map((point) => (
                    <TouchableOpacity
                        key={point.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2"
                        style={{ top: `${point.top}%`, left: `${point.left}%` }}
                        onPress={() => setSelectedPoint(point)}
                    >
                        <View className="items-center justify-center">
                            {selectedPoint?.id === point.id && (
                                <View className="absolute w-12 h-12 bg-red-600/30 rounded-full" />
                            )}
                            <View className={`p-2.5 rounded-full shadow-2xl ${selectedPoint?.id === point.id ? 'bg-red-600' : 'bg-white'}`}>
                                <MaterialIcons name="location-pin" size={24} color={selectedPoint?.id === point.id ? 'white' : '#ef4444'} />
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}

                <View className="absolute right-6 top-1/2 -translate-y-1/2 gap-y-3">
                    <TouchableOpacity className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 shadow-2xl items-center justify-center">
                        <MaterialIcons name="my-location" size={24} color="#64748b" />
                    </TouchableOpacity>
                    <View className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden">
                        <TouchableOpacity className="w-12 h-12 items-center justify-center border-b border-slate-100 dark:border-slate-700">
                            <MaterialIcons name="add" size={24} color="#64748b" />
                        </TouchableOpacity>
                        <TouchableOpacity className="w-12 h-12 items-center justify-center">
                            <MaterialIcons name="remove" size={24} color="#64748b" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <Modal
                animationType="slide"
                transparent={true}
                visible={!!selectedPoint}
                onRequestClose={() => setSelectedPoint(null)}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/40 justify-end"
                    activeOpacity={1}
                    onPress={() => setSelectedPoint(null)}
                >
                    <View className="bg-white dark:bg-slate-900 rounded-t-[32px] p-8 pb-12 shadow-2xl">
                        <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full self-center mb-6" />

                        {selectedPoint && (
                            <View>
                                <View className="flex-row justify-between items-start mb-6">
                                    <View className="flex-1 pr-4">
                                        <View className="flex-row gap-2 mb-2">
                                            <View className={`px-2 py-1 rounded-lg ${selectedPoint.status === 'Abierto' ? 'bg-green-100' : 'bg-red-100'}`}>
                                                <Text className={`text-[9px] font-black uppercase ${selectedPoint.status === 'Abierto' ? 'text-green-700' : 'text-red-700'}`}>{selectedPoint.status}</Text>
                                            </View>
                                            <View className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                <Text className="text-[9px] font-black uppercase text-red-600">Certificado</Text>
                                            </View>
                                        </View>
                                        <Text className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{selectedPoint.name}</Text>
                                        <View className="flex-row items-center gap-1 mt-1">
                                            <MaterialIcons name="location-on" size={14} color="#94a3b8" />
                                            <Text className="text-slate-500 dark:text-slate-400 text-sm">{selectedPoint.address}</Text>
                                        </View>
                                    </View>
                                    <View className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl items-center justify-center">
                                        <MaterialIcons name="volunteer-activism" size={32} color="#ef4444" />
                                    </View>
                                </View>

                                <View className="flex-row gap-3 mb-8">
                                    <View className="flex-1 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                                        <Text className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Teléfono</Text>
                                        <Text className="font-bold text-slate-800 dark:text-white">{selectedPoint.phone}</Text>
                                    </View>
                                    <View className="flex-1 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                                        <Text className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Horario Hoy</Text>
                                        <Text className="font-bold text-slate-800 dark:text-white text-[10px]">{selectedPoint.hours}</Text>
                                    </View>
                                </View>

                                <View className="flex-row gap-3">
                                    <TouchableOpacity
                                        onPress={() => setSelectedPoint(null)}
                                        className="flex-1 bg-red-600 py-4 rounded-2xl items-center justify-center flex-row gap-2 shadow-xl shadow-red-600/20"
                                    >
                                        <MaterialIcons name="directions" size={20} color="white" />
                                        <Text className="text-white font-black uppercase tracking-widest text-sm">CÓMO LLEGAR</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity className="w-16 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl items-center justify-center">
                                        <MaterialIcons name="share" size={24} color="#64748b" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

export default DonationPoints;
