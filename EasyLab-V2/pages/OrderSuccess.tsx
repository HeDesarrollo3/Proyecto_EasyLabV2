import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useService } from '../context/ServiceContext';
import { MaterialIcons } from '@expo/vector-icons';

const OrderSuccess: React.FC = () => {
    const router = useRouter();
    const { orders } = useService();
    const [latestOrder, setLatestOrder] = useState<any | null>(null);

    useEffect(() => {
        if (orders.length > 0) {
            setLatestOrder(orders[0]);
        }
    }, [orders]);

    if (!latestOrder) return null;

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="flex-1 items-center justify-center p-6">
                <View className="mb-6 relative">
                    <View className="w-24 h-24 bg-blue-600 rounded-full items-center justify-center shadow-lg shadow-blue-600/20">
                        <MaterialIcons name="check" size={50} color="white" />
                    </View>
                </View>

                <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">¡Orden Creada con Éxito!</Text>

                <View className="bg-slate-100 dark:bg-slate-800 px-6 py-2 rounded-full mb-8">
                    <Text className="text-sm font-bold text-slate-700 dark:text-slate-300">Orden #{latestOrder.id}</Text>
                </View>

                <View className="w-full bg-slate-50 dark:bg-slate-900 rounded-[32px] p-6 border border-slate-100 dark:border-slate-800 space-y-5 mb-8">
                    <View className="flex-row items-start gap-4 mb-4">
                        <MaterialIcons name="person" size={24} color="#3b82f6" />
                        <View>
                            <Text className="text-xs text-slate-500 uppercase">Paciente</Text>
                            <Text className="text-base font-bold text-slate-900 dark:text-white">{latestOrder.patientName}</Text>
                        </View>
                    </View>
                    <View className="flex-row items-start gap-4">
                        <MaterialIcons name="calendar-today" size={24} color="#3b82f6" />
                        <View>
                            <Text className="text-xs text-slate-500 uppercase">Fecha y Hora</Text>
                            <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                                {latestOrder.date instanceof Date ? latestOrder.date.toLocaleString() : latestOrder.date}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            <View className="p-6 pb-12">
                <TouchableOpacity
                    onPress={() => router.push('/home')}
                    className="w-full bg-blue-600 py-5 rounded-2xl items-center shadow-lg shadow-blue-600/20"
                >
                    <Text className="text-white font-black text-base uppercase tracking-widest">IR AL INICIO</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default OrderSuccess;
