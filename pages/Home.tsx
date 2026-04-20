import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    StatusBar,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { APP_ASSETS } from '../constants/Config';

const { width } = Dimensions.get('window');

const Home: React.FC = () => {
    const router = useRouter();
    const { user } = useAuth();
    const [activeBanner, setActiveBanner] = useState(0);
    const [isFabVisible, setIsFabVisible] = useState(true);
    const lastScrollY = React.useRef(0);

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
        blue: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600' },
        indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-600' },
        orange: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600' },
        purple: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600' },
        pink: { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-600' },
        red: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600' },
        rose: { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600' },
        emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600' },
        amber: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600' },
    };

    const labServices = [
        { label: 'Resultados', icon: 'analytics', color: 'blue', path: '/history' },
        { label: 'Domicilios', icon: 'motorcycle', color: 'emerald', path: '/home-service-history' },
        { label: 'Familia', icon: 'people', color: 'indigo', path: '/family' },
        { label: 'Sedes', icon: 'location-on', color: 'purple', path: '/lab-sedes' },
        { label: 'Preparación', icon: 'menu-book', color: 'orange', path: '/guide' },
        { label: 'Contacto', icon: 'support-agent', color: 'amber', path: '/support' },
    ];

    const bloodBankServices = [
        { label: 'Donación', icon: 'volunteer-activism', color: 'pink', path: '/cards' },
        { label: 'Carnets', icon: 'vignette', color: 'indigo', path: '/donor-card-selector' },
        { label: 'Puntos', icon: 'map', color: 'red', path: '/map' },
        { label: 'Requisitos', icon: 'rule', color: 'rose', path: '/donation-requirements' },
    ];

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
            <StatusBar barStyle={Platform.OS === 'ios' ? 'dark-content' : 'default'} />

            {/* Header + Banner Area */}
            <View className="bg-white dark:bg-slate-900 shadow-sm z-10 pb-4 border-b border-slate-100 dark:border-slate-800">
                {/* Header Superior */}
                <View className="flex-row items-center justify-between px-6 py-3">
                    <View className="flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 items-center justify-center border border-slate-100 dark:border-slate-700">
                            <Image
                                source={APP_ASSETS.LOGO_CIRCULAR}
                                className="w-7 h-7"
                                resizeMode="contain"
                            />
                        </View>
                        <View>
                            <Text className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[2px]">
                                Bienvenido a EasyLab
                            </Text>
                            <Text className="text-lg font-black text-slate-800 dark:text-white leading-tight">
                                {user?.firstName || 'Invitado'} 👋
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.push('/notifications')}
                        className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 items-center justify-center relative border border-slate-100 dark:border-slate-700"
                    >
                        <MaterialIcons name="notifications-none" size={24} color="#64748b" />
                        <View className="absolute top-2 right-2.5 w-3 h-3 bg-red-600 rounded-full border-2 border-white dark:border-slate-900" />
                    </TouchableOpacity>
                </View>

                {/* Banner Carousel */}
                <View className="px-6 mt-2">
                    <View className="relative h-48 rounded-[32px] overflow-hidden shadow-xl bg-slate-800">
                        <Image
                            source={{ uri: promotionalBanners[activeBanner].image }}
                            className="absolute inset-0 w-full h-full opacity-80"
                            resizeMode="cover"
                        />
                        <View className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 justify-end">
                            <View className="bg-red-600 px-3 py-1 rounded-lg mb-2 self-start">
                                <Text className="text-white text-[10px] font-black uppercase tracking-widest">
                                    {promotionalBanners[activeBanner].tag}
                                </Text>
                            </View>
                            <Text className="text-white text-xl font-black leading-tight shadow-sm">
                                {promotionalBanners[activeBanner].title}
                            </Text>
                        </View>

                        {/* Indicators */}
                        <View className="absolute top-6 right-6 flex-row gap-2">
                            {promotionalBanners.map((_, i) => (
                                <View
                                    key={i}
                                    className={`h-1.5 rounded-full transition-all ${i === activeBanner ? 'w-6 bg-white' : 'w-2 bg-white/30'}`}
                                />
                            ))}
                        </View>
                    </View>
                </View>
            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120, paddingTop: 20 }}
                scrollEventThrottle={16}
                onScroll={(event) => {
                    const currentY = event.nativeEvent.contentOffset.y;
                    if (currentY > lastScrollY.current && currentY > 100 && isFabVisible) {
                        setIsFabVisible(false);
                    } else if (currentY < lastScrollY.current && !isFabVisible) {
                        setIsFabVisible(true);
                    }
                    lastScrollY.current = currentY;
                }}
            >
                {/* Sección 1: Laboratorio */}
                <View className="px-6 mb-8">
                    <View className="flex-row items-center gap-2 mb-5 ml-1">
                        <View className="w-1 h-4 bg-blue-500 rounded-full" />
                        <Text className="text-[12px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">
                            Servicios Laboratorio
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between">
                        {labServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                className="w-[48%] bg-white dark:bg-slate-900 p-5 rounded-[24px] mb-4 border border-slate-100 dark:border-slate-800 shadow-sm active:scale-95 transition-transform"
                            >
                                <View className={`w-12 h-12 rounded-2xl items-center justify-center mb-3 ${colorStyles[service.color].bg}`}>
                                    <MaterialIcons name={service.icon as any} size={26} className={colorStyles[service.color].text} />
                                </View>
                                <Text className="text-[15px] font-bold text-slate-800 dark:text-white leading-tight">
                                    {service.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Sección 2: Banco de Sangre */}
                <View className="px-6">
                    <View className="flex-row items-center gap-2 mb-5 ml-1">
                        <View className="w-1 h-4 bg-red-500 rounded-full" />
                        <Text className="text-[12px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">
                            Banco de Sangre
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between">
                        {bloodBankServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                className="w-[48%] bg-white dark:bg-slate-900 p-5 rounded-[24px] mb-4 border border-slate-100 dark:border-slate-800 shadow-sm active:scale-95"
                            >
                                <View className={`w-12 h-12 rounded-2xl items-center justify-center mb-3 ${colorStyles[service.color].bg}`}>
                                    <MaterialIcons name={service.icon as any} size={26} className={colorStyles[service.color].text} />
                                </View>
                                <Text className="text-[15px] font-bold text-slate-800 dark:text-white leading-tight">
                                    {service.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* FAB - Call to Action */}
            {isFabVisible && (
                <TouchableOpacity
                    onPress={() => router.push('/new-order-1')}
                    activeOpacity={0.9}
                    style={{
                        shadowColor: '#dc2626',
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.3,
                        shadowRadius: 20,
                        elevation: 12,
                    }}
                    className="absolute bottom-8 right-6 left-6 flex-row items-center justify-center py-5 bg-red-600 rounded-[24px] border border-white/10"
                >
                    <Ionicons name="add-circle" size={24} color="white" />
                    <Text className="text-white font-black text-base ml-3 uppercase tracking-widest">
                        Nueva Orden
                    </Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
};

export default Home;