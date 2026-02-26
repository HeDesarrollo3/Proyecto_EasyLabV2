import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const Notifications: React.FC = () => {
    const router = useRouter();

    const notifications = [
        {
            id: 1,
            title: '¡Orden Completada!',
            description: 'Tus resultados del examen de Glucosa ya están disponibles.',
            time: 'Hace 2 horas',
            type: 'success',
            icon: 'check-circle'
        },
        {
            id: 2,
            title: 'Recordatorio de Cita',
            description: 'Recuerda tu cita de mañana a las 8:00 AM. No olvides el ayuno.',
            time: 'Hace 5 horas',
            type: 'info',
            icon: 'event'
        },
        {
            id: 3,
            title: 'Nueva Promoción',
            description: 'Aprovecha un 20% de descuento en perfiles lipídicos esta semana.',
            time: 'Ayer',
            type: 'promo',
            icon: 'local-offer'
        }
    ];

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-4 py-4 border-b border-slate-100 dark:border-slate-800 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => router.back()} className="size-12 items-center justify-center">
                    <MaterialIcons name="arrow-back-ios" size={24} color="#181111" className="dark:text-white" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-slate-900 dark:text-white flex-1 text-center mr-12">
                    Notificaciones
                </Text>
            </View>

            <ScrollView className="flex-1 px-6 mt-6">
                {notifications.length > 0 ? (
                    notifications.map((notif) => (
                        <TouchableOpacity
                            key={notif.id}
                            className="mb-4 bg-slate-50 dark:bg-slate-900 p-5 rounded-[24px] border border-slate-100 dark:border-slate-800 flex-row items-start gap-4"
                        >
                            <View className={`w-12 h-12 rounded-2xl items-center justify-center ${notif.type === 'success' ? 'bg-green-100 dark:bg-green-900/20' : notif.type === 'info' ? 'bg-blue-100 dark:bg-blue-900/20' : 'bg-orange-100 dark:bg-orange-900/20'}`}>
                                <MaterialIcons name={notif.icon as any} size={24} color={notif.type === 'success' ? '#10b981' : notif.type === 'info' ? '#3b82f6' : '#f59e0b'} />
                            </View>
                            <View className="flex-1">
                                <View className="flex-row justify-between items-center mb-1">
                                    <Text className="text-sm font-bold text-slate-900 dark:text-white">{notif.title}</Text>
                                    <Text className="text-[10px] text-slate-400 font-bold uppercase">{notif.time}</Text>
                                </View>
                                <Text className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    {notif.description}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))
                ) : (
                    <View className="flex-1 items-center justify-center py-20">
                        <MaterialIcons name="notifications-none" size={64} color="#cbd5e1" />
                        <Text className="text-slate-400 font-bold mt-4">No tienes notificaciones</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Notifications;
