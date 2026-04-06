import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { APP_ASSETS } from '../constants/Config';

const { width } = Dimensions.get('window');

const Home: React.FC = () => {
    const router = useRouter();
    const { user } = useAuth();
    const [activeBanner, setActiveBanner] = useState(0);

    const promotionalBanners = [
        {
            title: 'Check-up Familiar 20% OFF',
            tag: 'Oferta Especial',
            image: APP_ASSETS.BANNER_CHECKUP,
        },
        {
            title: 'Donación de Sangre: Salva 3 Vidas',
            tag: 'Campaña Social',
            image: APP_ASSETS.BANNER_DONATION,
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveBanner((prev) => (prev + 1) % promotionalBanners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [promotionalBanners.length]);

    const colorStyles: Record<string, { bg: string, text: string }> = {
        blue: { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-600' },
        indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/20', text: 'text-indigo-600' },
        orange: { bg: 'bg-orange-100 dark:bg-orange-900/20', text: 'text-orange-600' },
        purple: { bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-600' },
        pink: { bg: 'bg-pink-100 dark:bg-pink-900/20', text: 'text-pink-600' },
        red: { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-600' },
        rose: { bg: 'bg-rose-100 dark:bg-rose-900/20', text: 'text-red-600' },
        emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/20', text: 'text-emerald-600' },
        amber: { bg: 'bg-amber-100 dark:bg-amber-900/20', text: 'text-amber-600' },
    };

    const labServices = [
        { label: 'Resultados', icon: 'history', color: 'blue', path: '/history' },
        { label: 'Domicilios', icon: 'motorcycle', color: 'emerald', path: '/home-service-history' },
        { label: 'Familia', icon: 'group', color: 'indigo', path: '/family' },
        { label: 'Sedes', icon: 'map', color: 'purple', path: '/lab-sedes' },
        { label: 'Preparación', icon: 'assignment', color: 'orange', path: '/guide' },
        { label: 'Contacto', icon: 'help-center', color: 'amber', path: '/support' },
    ];

    const bloodBankServices = [
        { label: 'Donación', icon: 'volunteer-activism', color: 'pink', path: '/cards' },
        { label: 'Carnets', icon: 'badge', color: 'indigo', path: '/donor-card-selector' },
        { label: 'Puntos', icon: 'location-on', color: 'red', path: '/map' },
        { label: 'Requisitos', icon: 'fact-check', color: 'rose', path: '/donation-requirements' },
    ];

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View className="flex-row items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80">
                <View className="flex-row items-center gap-3">
                    <View className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 items-center justify-center overflow-hidden">
                        <Image
                            source={APP_ASSETS.LOGO_CIRCULAR}
                            className="w-7 h-7"
                            resizeMode="contain"
                        />
                    </View>
                    <View>
                        <Text className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">
                            Bienvenido
                        </Text>
                        <Text className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                            {user?.firstName || 'Invitado'}
                        </Text>
                    </View>
                </View>

                <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                        onPress={() => router.push('/notifications')}
                        className="p-2 rounded-full bg-slate-50 dark:bg-slate-800 relative"
                    >
                        <MaterialIcons name="notifications" size={20} color="#475569" />
                        <View className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-white dark:border-slate-900" />
                    </TouchableOpacity>

                </View>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Banner Carousel */}
                <View className="px-6 py-4">
                    <View className="relative h-48 rounded-[40px] overflow-hidden shadow-lg bg-slate-200">
                        <Image
                            source={{ uri: promotionalBanners[activeBanner].image }}
                            className="absolute inset-0 w-full h-full"
                            resizeMode="cover"
                        />
                        <View className="absolute inset-0 bg-black/40 p-6 justify-end">
                            <View className="bg-red-600 px-3 py-1 rounded-full w-fit mb-2">
                                <Text className="text-white text-[9px] font-black uppercase tracking-widest">
                                    {promotionalBanners[activeBanner].tag}
                                </Text>
                            </View>
                            <Text className="text-white text-lg font-bold">
                                {promotionalBanners[activeBanner].title}
                            </Text>
                        </View>

                        <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-1.5">
                            {promotionalBanners.map((_, i) => (
                                <View
                                    key={i}
                                    className={`h-1.5 rounded-full ${i === activeBanner ? 'w-6 bg-white' : 'w-1.5 bg-white/40'}`}
                                />
                            ))}
                        </View>
                    </View>
                </View>

                {/* Section 1: Laboratorio */}
                <View className="px-6 mt-4">
                    <View className="flex-row items-center gap-2 mb-4">
                        <MaterialIcons name="science" size={18} color="#3b82f6" />
                        <Text className="text-xs font-black text-slate-400 uppercase tracking-widest">
                            Servicios Médicos
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between">
                        {labServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                className="w-[48%] bg-white dark:bg-slate-900 p-4 rounded-2xl flex-row items-center gap-3 mb-3 border border-slate-100 dark:border-slate-800 shadow-sm"
                            >
                                <View className={`w-10 h-10 rounded-xl items-center justify-center ${colorStyles[service.color].bg}`}>
                                    <MaterialIcons name={service.icon as any} size={20} className={colorStyles[service.color].text} />
                                </View>
                                <Text className="text-[13px] font-bold text-slate-800 dark:text-white flex-1" numberOfLines={1}>
                                    {service.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Section 2: Banco de Sangre */}
                <View className="px-6 mt-6">
                    <View className="flex-row items-center gap-2 mb-4">
                        <MaterialIcons name="favorite" size={18} color="#ef4444" />
                        <Text className="text-xs font-black text-slate-400 uppercase tracking-widest">
                            Banco de Sangre
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between">
                        {bloodBankServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                className="w-[48%] bg-white dark:bg-slate-900 p-4 rounded-2xl flex-row items-center gap-3 mb-3 border border-slate-100 dark:border-slate-800 shadow-sm"
                            >
                                <View className={`w-10 h-10 rounded-xl items-center justify-center ${colorStyles[service.color].bg}`}>
                                    <MaterialIcons name={service.icon as any} size={20} className={colorStyles[service.color].text} />
                                </View>
                                <Text className="text-[13px] font-bold text-slate-800 dark:text-white flex-1" numberOfLines={1}>
                                    {service.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity
                onPress={() => router.push('/new-order-1')}
                className="absolute bottom-24 right-6 w-16 h-16 bg-red-600 rounded-full shadow-2xl items-center justify-center border-4 border-white/20"
            >
                <MaterialIcons name="add" size={32} color="white" />
            </TouchableOpacity>
        </SafeAreaView>
    );
};

export default Home;
