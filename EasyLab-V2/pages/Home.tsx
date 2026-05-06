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
    StyleSheet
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
        blue: { bg: '#dbeafe', text: '#2563eb' },
        indigo: { bg: '#e0e7ff', text: '#4f46e5' },
        orange: { bg: '#ffedd5', text: '#ea580c' },
        purple: { bg: '#f3e8ff', text: '#9333ea' },
        pink: { bg: '#fce7f3', text: '#db2777' },
        red: { bg: '#fee2e2', text: '#dc2626' },
        rose: { bg: '#ffe4e6', text: '#e11d48' },
        emerald: { bg: '#d1fae5', text: '#059669' },
        amber: { bg: '#fef3c7', text: '#d97706' },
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
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
            <StatusBar barStyle={Platform.OS === 'ios' ? 'dark-content' : 'default'} />

            {/* Header */}
            <View style={{ backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#f1f5f9', paddingBottom: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#f1f5f9' }}>
                            <Image source={APP_ASSETS.LOGO_CIRCULAR} style={{ width: 28, height: 28 }} resizeMode="contain" />
                        </View>
                        <View>
                            <Text style={{ fontSize: 11, color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 }}>Bienvenido a EasyLab</Text>
                            <Text style={{ fontSize: 18, fontWeight: '900', color: '#1e293b' }}>{user?.firstName || 'Invitado'} 👋</Text>
                        </View>
                    </View>
                    <TouchableOpacity 
                        onPress={() => router.push('/notifications')}
                        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#f1f5f9' }}
                    >
                        <MaterialIcons name="notifications-none" size={24} color="#64748b" />
                        {unreadCount > 0 && (
                            <View style={{ position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, backgroundColor: '#dc2626', borderRadius: 9, borderWidth: 2, borderColor: 'white', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 }}>
                                <Text style={{ color: 'white', fontSize: 8, fontWeight: 'bold' }}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Banners Pro */}
                <View style={{ paddingHorizontal: 24, marginTop: 12 }}>
                    {loading ? (
                        <View style={{ height: 180, borderRadius: 28, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' }}>
                            <ActivityIndicator color="#dc2626" />
                        </View>
                    ) : (
                        <View>
                            <View style={{ height: 180, borderRadius: 28, overflow: 'hidden', backgroundColor: '#1e293b', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 }}>
                                <Image
                                    source={{ uri: banners[activeBanner]?.imageUrl.startsWith('http') ? banners[activeBanner].imageUrl : `${API_BASE_URL}${banners[activeBanner]?.imageUrl}` }}
                                    style={{ width: '100%', height: '100%' }}
                                    resizeMode="cover"
                                />
                                <LinearGradient
                                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                                    style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '40%', padding: 20, justifyContent: 'flex-end' }}
                                >
                                    {banners[activeBanner]?.tag && (
                                        <View style={{ backgroundColor: '#dc2626', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 8, alignSelf: 'flex-start' }}>
                                            <Text style={{ color: 'white', fontSize: 9, fontVariant: ['small-caps'], fontWeight: '900', letterSpacing: 1 }}>{banners[activeBanner].tag}</Text>
                                        </View>
                                    )}
                                    <Text style={{ color: 'white', fontSize: 18, fontWeight: '900', letterSpacing: -0.5 }}>{banners[activeBanner]?.title}</Text>
                                </LinearGradient>
                            </View>
                            
                            {/* Indicadores (Dots) */}
                            {banners.length > 1 && (
                                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 }}>
                                    {banners.map((_, i) => (
                                        <View 
                                            key={i} 
                                            style={{ 
                                                width: i === activeBanner ? 18 : 6, 
                                                height: 6, 
                                                borderRadius: 3, 
                                                backgroundColor: i === activeBanner ? '#dc2626' : '#e2e8f0',
                                            }} 
                                        />
                                    ))}
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 120, paddingTop: 20 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#dc2626']} />}
                onScroll={(e) => {
                    const currentY = e.nativeEvent.contentOffset.y;
                    if (currentY > lastScrollY.current && currentY > 100 && isFabVisible) setIsFabVisible(false);
                    else if (currentY < lastScrollY.current && !isFabVisible) setIsFabVisible(true);
                    lastScrollY.current = currentY;
                }}
            >
                {/* Servicios */}
                <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                        <View style={{ width: 4, height: 16, backgroundColor: '#3b82f6', borderRadius: 2 }} />
                        <Text style={{ fontSize: 12, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 2 }}>Servicios Laboratorio</Text>
                    </View>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                        {labServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                style={{ width: '48%', backgroundColor: 'white', padding: 20, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: '#f1f5f9' }}
                            >
                                <View style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12, backgroundColor: colorStyles[service.color].bg }}>
                                    <MaterialIcons name={service.icon as any} size={26} color={colorStyles[service.color].text} />
                                </View>
                                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#1e293b' }}>{service.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Publicidad */}
                <View style={{ marginBottom: 32 }}>
                    <View style={{ paddingHorizontal: 24, marginBottom: 20 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <View style={{ width: 4, height: 16, backgroundColor: '#f59e0b', borderRadius: 2 }} />
                            <Text style={{ fontSize: 12, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 2 }}>Publicidad y Ofertas</Text>
                        </View>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 24, paddingRight: 8 }}>
                        {[1, 2, 3].map((item) => (
                            <TouchableOpacity key={item} style={{ marginRight: 16, width: 280, height: 140, borderRadius: 24, overflow: 'hidden', backgroundColor: 'white', borderWidth: 1, borderColor: '#f1f5f9' }}>
                                <Image source={{ uri: `https://picsum.photos/seed/lab${item}/400/200` }} style={{ width: '100%', height: '100%' }} />
                                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.4)']} style={{ position: 'absolute', inset: 0, padding: 16, justifyContent: 'flex-end' }}>
                                    <Text style={{ color: 'white', fontWeight: '900', fontSize: 18 }}>Promo Especial {item}</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Banco de Sangre */}
                <View style={{ paddingHorizontal: 24 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                        <View style={{ width: 4, height: 16, backgroundColor: '#ef4444', borderRadius: 2 }} />
                        <Text style={{ fontSize: 12, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 2 }}>Banco de Sangre</Text>
                    </View>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                        {bloodBankServices.map((service) => (
                            <TouchableOpacity
                                key={service.label}
                                onPress={() => router.push(service.path as any)}
                                style={{ width: '48%', backgroundColor: 'white', padding: 20, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: '#f1f5f9' }}
                            >
                                <View style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12, backgroundColor: colorStyles[service.color].bg }}>
                                    <MaterialIcons name={service.icon as any} size={26} color={colorStyles[service.color].text} />
                                </View>
                                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#1e293b' }}>{service.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* FAB */}
            {isFabVisible && (
                <TouchableOpacity
                    onPress={() => router.push('/new-order-1')}
                    style={{ position: 'absolute', bottom: 32, right: 24, left: 24, height: 64, backgroundColor: '#dc2626', borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, shadowColor: '#dc2626', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 }}
                >
                    <Ionicons name="add-circle" size={24} color="white" />
                    <Text style={{ color: 'white', fontWeight: '900', fontSize: 16, textTransform: 'uppercase', letterSpacing: 2 }}>Nueva Orden</Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
};

export default Home;