import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const OrderHistory: React.FC = () => {
    const router = useRouter();
    const [generatingId, setGeneratingId] = useState<string | null>(null);

    const orders = [
        {
            id: '#ORD-2024-8842',
            title: 'Perfil Lipídico, Hemoglobina',
            status: 'Completado',
            date: '12 Oct 2023',
            location: 'Sede Central',
            isHomeService: true,
            homeServiceId: 'DOM-8842',
            statusColor: '#10b981' // Green
        },
        {
            id: '#ORD-2024-9102',
            title: 'Prueba de Glucosa, Tiroides',
            status: 'En Proceso',
            date: 'Hoy, 08:30 AM',
            progress: 65,
            isHomeService: false,
            statusColor: '#3b82f6' // Blue
        },
        {
            id: '#ORD-2024-9155',
            title: 'Análisis de Orina Completo',
            status: 'Muestra Pendiente',
            date: 'Pendiente de entrega',
            isHomeService: false,
            statusColor: '#f59e0b' // Orange
        }
    ];

    const handleDownloadPDF = (orderId: string) => {
        setGeneratingId(orderId);

        // En React Native real usaríamos: expo-print y expo-sharing
        setTimeout(() => {
            setGeneratingId(null);
            Alert.alert("Éxito", `Resultados de la orden ${orderId} generados correctamente. En un entorno real se abriría el selector de compartir.`);
        }, 2000);
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            {/* Header */}
            <View className="px-6 pt-12 pb-4">
                <View className="flex-row items-center justify-between mb-6">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800"
                    >
                        <MaterialIcons name="arrow-back-ios" size={20} color="#475569" style={{ marginLeft: 8 }} />
                    </TouchableOpacity>
                    <MaterialIcons name="person" size={24} color="#94a3b8" />
                </View>

                <Text className="text-3xl font-bold text-slate-900 dark:text-white">Mis Resultados</Text>
                <Text className="text-slate-500 dark:text-slate-400 text-sm mt-1">Historial clínico y reportes PDF</Text>
            </View>

            {/* Search */}
            <View className="px-6 mb-6">
                <View className="relative">
                    <View className="absolute left-3 top-3.5 z-10">
                        <MaterialIcons name="search" size={20} color="#94a3b8" />
                    </View>
                    <TextInput
                        className="w-full bg-slate-50 dark:bg-slate-900 rounded-2xl pl-10 py-3 text-sm text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                        placeholder="Buscar por examen o fecha..."
                        placeholderTextColor="#94a3b8"
                    />
                </View>
            </View>

            <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {orders.map((order) => (
                    <TouchableOpacity
                        key={order.id}
                        onPress={() => router.push(`/order-detail/${order.id.replace('#', '')}` as any)}
                        className="bg-white dark:bg-slate-900 p-5 rounded-3xl mb-4 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden"
                    >
                        {order.isHomeService && (
                            <View className="absolute top-0 right-0 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-bl-xl">
                                <View className="flex-row items-center gap-1">
                                    <MaterialIcons name="home" size={10} color="#3b82f6" />
                                    <Text className="text-[8px] font-black text-red-600 uppercase tracking-widest">Domicilio</Text>
                                </View>
                            </View>
                        )}

                        <View className="flex-row justify-between items-start mb-3">
                            <View className="flex-1 pr-12">
                                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Orden {order.id}</Text>
                                <Text className="font-bold text-lg text-slate-900 dark:text-white leading-tight">{order.title}</Text>
                            </View>
                            {!order.isHomeService && (
                                <View className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full">
                                    <Text className="text-[10px] font-bold uppercase" style={{ color: order.statusColor }}>{order.status}</Text>
                                </View>
                            )}
                        </View>

                        <View className="flex-row items-center gap-4 mb-4">
                            <View className="flex-row items-center gap-1">
                                <MaterialIcons name="calendar-today" size={14} color="#94a3b8" />
                                <Text className="text-xs text-slate-500">{order.date}</Text>
                            </View>
                            <View className="flex-row items-center gap-1">
                                <MaterialIcons name="location-on" size={14} color="#94a3b8" />
                                <Text className="text-xs text-slate-500">{order.location || 'Domicilio'}</Text>
                            </View>
                        </View>

                        {order.status === 'Completado' && (
                            <View className="pt-4 border-t border-slate-50 dark:border-slate-800 flex-row items-center justify-between">
                                {order.isHomeService ? (
                                    <TouchableOpacity onPress={() => router.push(`/home-service-detail/${order.homeServiceId}` as any)}>
                                        <Text className="text-[10px] font-black text-red-600 underline">VER DETALLE VISITA</Text>
                                    </TouchableOpacity>
                                ) : <View />}

                                <TouchableOpacity
                                    onPress={() => handleDownloadPDF(order.id)}
                                    disabled={generatingId === order.id}
                                    className="bg-red-600 px-4 py-2 rounded-xl flex-row items-center gap-2"
                                >
                                    {generatingId === order.id ? (
                                        <ActivityIndicator size="small" color="white" />
                                    ) : (
                                        <MaterialIcons name="picture-as-pdf" size={16} color="white" />
                                    )}
                                    <Text className="text-white text-xs font-bold">Resultados</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};

export default OrderHistory;
