import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const Profile: React.FC = () => {
    const router = useRouter();
    const { user, logout } = useAuth();

    const menuItems = [
        {
            id: 'help',
            title: 'Centro de Ayuda',
            subtitle: 'FAQs Y PQRS',
            icon: 'help-center',
            color: '#3b82f6',
            path: '/support'
        },
        {
            id: 'notify',
            title: 'Notificaciones',
            subtitle: 'ALERTAS Y AVISOS',
            icon: 'notifications',
            color: '#6366f1',
            path: '/notifications'
        }
    ];

    const personalInfo = [
        { label: 'Nombre Completo', value: `${user?.firstName} ${user?.lastName}`, icon: 'badge' },
        { label: 'Correo Electrónico', value: user?.email, icon: 'mail' },
        { label: 'Teléfono', value: user?.phone, icon: 'call' },
        { label: 'Dirección', value: user?.address || 'Sin registrar', icon: 'location-on' },
    ];

    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-4 h-16 border-b border-slate-100 dark:border-slate-800 items-center justify-center">
                <Text className="text-lg font-bold text-slate-900 dark:text-white">Perfil de Usuario</Text>
            </View>

            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 150 }}>
                {/* Profile Card */}
                <View className="items-center py-8">
                    <View className="relative">
                        <View className="w-32 h-32 rounded-[40px] bg-slate-100 dark:bg-slate-800 items-center justify-center overflow-hidden border-4 border-slate-50 dark:border-white/10 shadow-xl">
                            <MaterialIcons name="person" size={70} color="#94a3b8" />
                        </View>
                        <TouchableOpacity
                            onPress={() => router.push(`/edit-family/${user?.id}` as any)}
                            className="absolute -bottom-2 -right-2 bg-red-600 w-12 h-12 rounded-2xl items-center justify-center border-4 border-white dark:border-slate-950 shadow-lg"
                        >
                            <MaterialIcons name="edit" size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                    <Text className="mt-6 text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                        {user?.firstName} {user?.lastName}
                    </Text>
                    <Text className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">
                        ID: EL-{user?.idNumber?.slice(-5)}
                    </Text>
                </View>

                {/* Menu Items */}
                <View className="px-6 gap-y-4">
                    <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Configuración y Soporte</Text>
                    {menuItems.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            onPress={() => router.push(item.path as any)}
                            className="w-full bg-slate-50 dark:bg-slate-900 p-5 rounded-[24px] flex-row items-center justify-between border border-slate-100 dark:border-slate-800"
                        >
                            <View className="flex-row items-center gap-4">
                                <View className="w-12 h-12 rounded-2xl items-center justify-center" style={{ backgroundColor: `${item.color}10` }}>
                                    <MaterialIcons name={item.icon as any} size={24} color={item.color} />
                                </View>
                                <View>
                                    <Text className="text-sm font-bold text-slate-800 dark:text-white">{item.title}</Text>
                                    <Text className="text-[10px] text-slate-400 font-black uppercase mt-1">{item.subtitle}</Text>
                                </View>
                            </View>
                            <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Personal Info */}
                <View className="px-6 mt-8 gap-y-4">
                    <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Información Personal</Text>
                    {personalInfo.map((info) => (
                        <View key={info.label} className="bg-white dark:bg-slate-900 p-5 rounded-[24px] flex-row items-center gap-4 border border-slate-100 dark:border-slate-800 shadow-sm">
                            <View className="size-11 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl items-center justify-center">
                                <MaterialIcons name={info.icon as any} size={20} color="#94a3b8" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{info.label}</Text>
                                <Text className="text-sm font-bold text-slate-800 dark:text-white mt-1">{info.value}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <TouchableOpacity
                    onPress={handleLogout}
                    className="mx-6 mt-10 py-5 border-2 border-red-500/20 rounded-2xl items-center"
                >
                    <Text className="text-red-500 font-black tracking-widest text-xs uppercase">Cerrar Sesión</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default Profile;
