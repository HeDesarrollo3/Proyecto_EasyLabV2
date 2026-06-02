import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    StatusBar,
    Platform,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { APP_ASSETS, API_BASE_URL } from '../constants/Config';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface Banner {
    id: number;
    title: string;
    imageUrl: string;
    linkUrl?: string;
    tag?: string;
}

const Home: React.FC = () => {
    const router = useRouter();
    const { user } = useAuth();
    const { unreadCount } = useNotifications();

    const [activeBanner, setActiveBanner] = useState(0);
    const [isFabVisible, setIsFabVisible] = useState(true);
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const lastScrollY = useRef(0);

    const fetchBanners = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/banners`);
            const result = await response.json();

            const data = result.data || result;

            if (Array.isArray(data)) {
                setBanners(data);
            }
        } catch (error) {
            console.error("Error fetching banners:", error);

            setBanners([
                {
                    id: 1,
                    title: 'Check-up Familiar 20% OFF',
                    tag: 'Oferta Especial',
                    imageUrl: APP_ASSETS.BANNER_CHECKUP,
                },
                {
                    id: 2,
                    title: 'Donación de Sangre: Salva 3 Vidas',
                    tag: 'Campaña Social',
                    imageUrl: APP_ASSETS.BANNER_DONATION,
                }
            ]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchBanners();
    }, [fetchBanners]);

    useEffect(() => {
        if (banners.length > 0) {
            const timer = setInterval(() => {
                setActiveBanner((prev) => (prev + 1) % banners.length);
            }, 5000);

            return () => clearInterval(timer);
        }
    }, [banners.length]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchBanners();
    }, [fetchBanners]);

    const colorStyles: Record<string, { bg: string, text: string }> = {
        blue: { bg: 'bg-blue-100', text: '#2563eb' },
        indigo: { bg: 'bg-indigo-100', text: '#4f46e5' },
        orange: { bg: 'bg-orange-100', text: '#ea580c' },
        purple: { bg: 'bg-purple-100', text: '#9333ea' },
        pink: { bg: 'bg-pink-100', text: '#db2777' },
        red: { bg: 'bg-red-100', text: '#dc2626' },
        rose: { bg: 'bg-rose-100', text: '#e11d48' },
        emerald: { bg: 'bg-emerald-100', text: '#059669' },
        amber: { bg: 'bg-amber-100', text: '#d97706' },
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
        { label: 'Puntos', icon: 'map', color: 'red', path: '/map' },
        { label: 'Requisitos', icon: 'rule', color: 'rose', path: '/donation-requirements' },
    ];

    return (
        <SafeAreaView className="flex-1 bg-slate-50">
            <StatusBar barStyle={Platform.OS === 'ios' ? 'dark-content' : 'default'} />

            {/* HEADER */}
            <View className="bg-white border-b border-slate-100 pb-4">
                <View className="flex-row items-center justify-between px-6 py-3">

                    <View className="flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-xl bg-slate-50 items-center justify-center border border-slate-100">
                            <Image
                                source={APP_ASSETS.LOGO_CIRCULAR}
                                className="w-7 h-7"
                                resizeMode="contain"
                            />
                        </View>

                        <View>
                            <Text className="text-[11px] text-slate-400 font-bold uppercase tracking-[2px]">
                                Bienvenido a EasyLab
                            </Text>

                            <Text className="text-lg font-black text-slate-800">
                                {user?.firstName || 'Invitado'} 👋
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.push('/notifications')}
                        className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center relative border border-slate-100"
                    >
                        <MaterialIcons
                            name="notifications-none"
                            size={24}
                            color="#64748b"
                        />

                        {unreadCount > 0 && (
                            <View className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-600 rounded-full border-2 border-white items-center justify-center px-1">
                                <Text className="text-white text-[8px] font-bold">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* BANNERS */}
                <View className="px-6 mt-2">

                    {loading ? (
                        <View className="h-48 rounded-[28px] bg-slate-100 items-center justify-center">
                            <ActivityIndicator color="#dc2626" />
                        </View>
                    ) : (
                        <View>

                            <View className="relative h-48 rounded-[28px] overflow-hidden bg-slate-800">

                                <Image
                                    source={{
                                        uri:
                                            banners[activeBanner]?.imageUrl?.startsWith('http')
                                                ? banners[activeBanner].imageUrl
                                                : `${API_BASE_URL}${banners[activeBanner]?.imageUrl}`
                                    }}
                                    className="w-full h-full"
                                    resizeMode="cover"
                                />

                                <LinearGradient
                                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                                    start={{ x: 0.5, y: 0.4 }}
                                    end={{ x: 0.5, y: 1 }}
                                    className="absolute inset-0 justify-end p-5"
                                >
                                    {banners[activeBanner]?.tag && (
                                        <View className="bg-red-600 px-3 py-1 rounded-lg mb-2 self-start">
                                            <Text className="text-white text-[10px] font-black uppercase tracking-widest">
                                                {banners[activeBanner].tag}
                                            </Text>
                                        </View>
                                    )}

                                    <Text className="text-white text-xl font-black">
                                        {banners[activeBanner]?.title}
                                    </Text>
                                </LinearGradient>
                            </View>

                            {banners.length > 1 && (
                                <View className="flex-row justify-center gap-2 mt-3">
                                    {banners.map((_, i) => (
                                        <View
                                            key={i}
                                            className={`h-1.5 rounded-full ${
                                                i === activeBanner
                                                    ? 'w-6 bg-red-600'
                                                    : 'w-2 bg-slate-300'
                                            }`}
                                        />
                                    ))}
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120, paddingTop: 20 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#dc2626']}
                    />
                }
                scrollEventThrottle={16}
                onScroll={(event) => {
                    const currentY = event.nativeEvent.contentOffset.y;

                    if (
                        currentY > lastScrollY.current &&
                        currentY > 100 &&
                        isFabVisible
                    ) {
                        setIsFabVisible(false);
                    } else if (
                        currentY < lastScrollY.current &&
                        !isFabVisible
                    ) {
                        setIsFabVisible(true);
                    }

                    lastScrollY.current = currentY;
                }}
            >

                {/* SERVICIOS */}
                <View className="px-6 mb-8">

                    <View className="flex-row items-center gap-2 mb-5">
                        <View className="w-1 h-4 bg-blue-500 rounded-full" />

                        <Text className="text-[12px] font-black text-slate-400 uppercase tracking-[2px]">
                            Servicios Laboratorio
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between">
                        {labServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                className="w-[48%] bg-white p-5 rounded-[24px] mb-4 border border-slate-100"
                            >
                                <View className={`w-12 h-12 rounded-2xl items-center justify-center mb-3 ${colorStyles[service.color].bg}`}>
                                    <MaterialIcons
                                        name={service.icon as any}
                                        size={26}
                                        color={colorStyles[service.color].text}
                                    />
                                </View>

                                <Text className="text-[15px] font-bold text-slate-800">
                                    {service.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* BANCO DE SANGRE */}
                <View className="px-6">

                    <View className="flex-row items-center gap-2 mb-5">
                        <View className="w-1 h-4 bg-red-500 rounded-full" />

                        <Text className="text-[12px] font-black text-slate-400 uppercase tracking-[2px]">
                            Banco de Sangre
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between">
                        {bloodBankServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                className="w-[48%] bg-white p-5 rounded-[24px] mb-4 border border-slate-100"
                            >
                                <View className={`w-12 h-12 rounded-2xl items-center justify-center mb-3 ${colorStyles[service.color].bg}`}>
                                    <MaterialIcons
                                        name={service.icon as any}
                                        size={26}
                                        color={colorStyles[service.color].text}
                                    />
                                </View>

                                <Text className="text-[15px] font-bold text-slate-800">
                                    {service.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* FAB */}
            {isFabVisible && (
                <TouchableOpacity
                    onPress={() => router.push('/new-order-1')}
                    activeOpacity={0.9}
                    className="absolute bottom-8 right-6 left-6 flex-row items-center justify-center py-5 bg-red-600 rounded-[24px]"
                    style={{
                        shadowColor: '#dc2626',
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.3,
                        shadowRadius: 20,
                        elevation: 12,
                    }}
                >
                    <Ionicons
                        name="add-circle"
                        size={24}
                        color="white"
                    />

                    <Text className="text-white font-black text-base ml-3 uppercase tracking-widest">
                        Nueva Orden
                    </Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
};

export default Home;