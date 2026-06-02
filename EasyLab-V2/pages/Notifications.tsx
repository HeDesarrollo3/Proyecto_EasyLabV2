import React, { useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useNotifications } from '../context/NotificationContext';

const Notifications: React.FC = () => {
    const router = useRouter();

    const {
        notifications,
        markAllAsRead,
        clearAll,
        markAsRead
    } = useNotifications();

    // Marcar todas como leídas al entrar
    useEffect(() => {
        if (notifications.length > 0) {
            markAllAsRead();
        }
    }, []);

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            {/* HEADER */}
            <View className="px-4 py-4 border-b border-slate-100 dark:border-slate-800 flex-row items-center justify-between">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="size-12 items-center justify-center"
                >
                    <MaterialIcons
                        name="arrow-back-ios"
                        size={24}
                        color="#181111"
                    />
                </TouchableOpacity>

                <Text className="text-lg font-bold text-slate-900 dark:text-white flex-1 text-center">
                    Notificaciones
                </Text>

                {notifications.length > 0 ? (
                    <TouchableOpacity
                        onPress={clearAll}
                        className="size-12 items-center justify-center"
                    >
                        <MaterialIcons
                            name="delete-sweep"
                            size={24}
                            color="#dc2626"
                        />
                    </TouchableOpacity>
                ) : (
                    <View className="size-12" />
                )}
            </View>

            <ScrollView className="flex-1 px-6 mt-6">
                {notifications.length > 0 ? (
                    notifications.map((notif) => (
                        <TouchableOpacity
                            key={notif.id}
                            onPress={() => markAsRead(notif.id)}
                            className={`mb-4 p-5 rounded-[24px] border flex-row items-start gap-4 ${
                                !notif.read
                                    ? 'bg-blue-50/30 border-blue-200'
                                    : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800'
                            }`}
                        >
                            {/* ICONO */}
                            <View
                                className={`w-12 h-12 rounded-2xl items-center justify-center ${
                                    notif.type === 'success'
                                        ? 'bg-green-100 dark:bg-green-900/20'
                                        : notif.type === 'info'
                                        ? 'bg-blue-100 dark:bg-blue-900/20'
                                        : notif.type === 'warning'
                                        ? 'bg-red-100 dark:bg-red-900/20'
                                        : 'bg-orange-100 dark:bg-orange-900/20'
                                }`}
                            >
                                <MaterialIcons
                                    name={notif.icon as any}
                                    size={24}
                                    color={
                                        notif.type === 'success'
                                            ? '#10b981'
                                            : notif.type === 'info'
                                            ? '#3b82f6'
                                            : notif.type === 'warning'
                                            ? '#dc2626'
                                            : '#f59e0b'
                                    }
                                />
                            </View>

                            {/* CONTENIDO */}
                            <View className="flex-1">
                                <View className="flex-row justify-between items-center mb-1">
                                    <View className="flex-row items-center gap-2">
                                        <Text className="text-sm font-bold text-slate-900 dark:text-white">
                                            {notif.title}
                                        </Text>

                                        {!notif.read && (
                                            <View className="w-2 h-2 rounded-full bg-blue-500" />
                                        )}
                                    </View>

                                    <Text className="text-[10px] text-slate-400 font-bold uppercase">
                                        {notif.time}
                                    </Text>
                                </View>

                                <Text className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    {notif.description}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))
                ) : (
                    <View className="flex-1 items-center justify-center py-20">
                        <MaterialIcons
                            name="notifications-none"
                            size={64}
                            color="#cbd5e1"
                        />

                        <Text className="text-slate-400 font-bold mt-4">
                            No tienes notificaciones
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Notifications;

