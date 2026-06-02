import React, { useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    Switch,
    Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const Profile: React.FC = () => {
    const router = useRouter();

    const {
        user,
        logout,
        isBiometricSupported,
        isBiometricEnabled,
        purgeBiometrics,
        refreshProfileData
    } = useAuth();

    const { unreadCount } = useNotifications();

    useEffect(() => {
        refreshProfileData();
    }, []);

    const menuItems = [
        {
            id: 'help',
            title: 'Centro de Ayuda',
            subtitle: 'ASISTENCIA Y SOPORTE',
            icon: 'support-agent',
            color: '#64748b',
            path: '/support'
        },
        {
            id: 'notify',
            title: 'Notificaciones',
            subtitle: 'CENTRO DE AVISOS',
            icon: 'notifications-active',
            color: '#64748b',
            path: '/notifications'
        }
    ];

    const personalInfo = [
        {
            label: 'Nombre Completo',
            value:
                user?.fullName ||
                `${user?.firstName || ''} ${user?.middleName || ''} ${user?.lastName || ''} ${user?.surName || ''}`
                    .replace(/\s+/g, ' ')
                    .trim() ||
                'No registrado',
            icon: 'person-outline'
        },
        {
            label: 'Correo Electrónico',
            value: user?.email || 'No registrado',
            icon: 'alternate-email'
        },
        {
            label: 'Teléfono Celular',
            value: user?.mobile || user?.phone || 'No registrado',
            icon: 'smartphone'
        },
        {
            label: 'Entidad de Salud (EPS)',
            value: user?.eps || 'No registrada',
            icon: 'health-and-safety'
        }
    ];

    const handleLogout = async () => {
        Alert.alert(
            'Cerrar Sesión',
            '¿Estás seguro de que deseas salir de forma segura?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Sí, salir',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        router.replace('/login');
                    }
                }
            ]
        );
    };

    const toggleBiometrics = async () => {
        if (isBiometricEnabled) {
            await purgeBiometrics();
            Alert.alert('Seguridad', 'Acceso biométrico desactivado.');
        } else {
            Alert.alert(
                'Activar Biometría',
                'Por seguridad, la biometría se activa automáticamente al iniciar sesión con tu contraseña.'
            );
        }
    };

    const getInitials = () => {
        const firstLetter = user?.firstName?.trim().charAt(0) || '';
        const lastLetter = user?.lastName?.trim().charAt(0) || '';

        const initials = (firstLetter + lastLetter).toUpperCase();

        return initials || 'HE';
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 z-10">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="p-2 -ml-2"
                >
                    <MaterialIcons
                        name="arrow-back-ios"
                        size={18}
                        color="#64748b"
                    />
                </TouchableOpacity>

                <Text className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[4px]">
                    Mi Perfil
                </Text>

                <View className="w-10" />
            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 150 }}
            >
                {/* Hero */}
                <View className="items-center pt-12 pb-8 bg-white dark:bg-slate-900 rounded-b-[60px] shadow-sm">
                    <View className="relative">
                        <View className="w-36 h-36 rounded-[55px] bg-white dark:bg-slate-800 items-center justify-center overflow-hidden border-[4px] border-slate-50 dark:border-slate-800 shadow-2xl">
                            {user?.photo ? (
                                <Image
                                    source={{ uri: user.photo }}
                                    className="w-full h-full"
                                    resizeMode="cover"
                                />
                            ) : (
                                <LinearGradient
                                    colors={['#ef4444', '#b91c1c']}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <Text
                                        style={{ includeFontPadding: false }}
                                        className="text-white text-5xl font-black tracking-tighter"
                                    >
                                        {getInitials()}
                                    </Text>
                                </LinearGradient>
                            )}
                        </View>

                        <TouchableOpacity
                            onPress={() => router.push('/edit-profile')}
                            className="absolute bottom-1 right-1 bg-red-600 w-11 h-11 rounded-2xl items-center justify-center border-4 border-white dark:border-slate-900 shadow-xl"
                        >
                            <MaterialIcons
                                name="edit"
                                size={18}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>

                    <Text className="mt-6 text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                        {`${user?.firstName || ''} ${user?.middleName || ''} ${user?.lastName || ''} ${user?.surName || ''}`
                            .replace(/\s+/g, ' ')
                            .trim() || 'Paciente EasyLab'}
                    </Text>

                    <View className="mt-3 flex-row items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-full">
                        <View className="w-2 h-2 rounded-full bg-green-500" />

                        <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">
                            Estado: Verificado
                        </Text>
                    </View>
                </View>

                {/* Seguridad */}
                <View className="px-6 mt-10">
                    <Text className="text-[10px] font-black uppercase tracking-[2px] text-slate-400 mb-4 ml-4">
                        Seguridad Avanzada
                    </Text>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-3 border border-slate-100 dark:border-slate-800 shadow-sm">

                        {isBiometricSupported && (
                            <View className="flex-row items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/30 rounded-[30px] mb-2">

                                <View className="flex-row items-center gap-4">

                                    <View className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 items-center justify-center shadow-sm">
                                        <Ionicons
                                            name="finger-print"
                                            size={24}
                                            color={
                                                isBiometricEnabled
                                                    ? '#ef4444'
                                                    : '#cbd5e1'
                                            }
                                        />
                                    </View>

                                    <View>
                                        <Text className="text-sm font-black text-slate-800 dark:text-white">
                                            Acceso Biométrico
                                        </Text>

                                        <Text
                                            className={`text-[9px] font-black uppercase tracking-widest ${
                                                isBiometricEnabled
                                                    ? 'text-green-500'
                                                    : 'text-slate-400'
                                            }`}
                                        >
                                            {isBiometricEnabled
                                                ? 'Activo'
                                                : 'Desactivado'}
                                        </Text>
                                    </View>
                                </View>

                                <Switch
                                    value={isBiometricEnabled}
                                    onValueChange={toggleBiometrics}
                                    trackColor={{
                                        false: '#cbd5e1',
                                        true: '#fecaca'
                                    }}
                                    thumbColor={
                                        isBiometricEnabled
                                            ? '#ef4444'
                                            : '#f1f5f9'
                                    }
                                />
                            </View>
                        )}

                        <TouchableOpacity
                            onPress={() => router.push('/change-password')}
                            className="flex-row items-center justify-between p-4"
                        >
                            <View className="flex-row items-center gap-4">

                                <View className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 items-center justify-center">
                                    <Ionicons
                                        name="shield-checkmark-outline"
                                        size={24}
                                        color="#64748b"
                                    />
                                </View>

                                <View>
                                    <Text className="text-sm font-black text-slate-800 dark:text-white">
                                        Configurar Contraseña
                                    </Text>

                                    <Text className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                                        Seguridad de la cuenta
                                    </Text>
                                </View>
                            </View>

                            <MaterialIcons
                                name="arrow-forward-ios"
                                size={14}
                                color="#cbd5e1"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Información */}
                <View className="px-6 mt-10">
                    <Text className="text-[10px] font-black uppercase tracking-[2px] text-slate-400 mb-4 ml-4">
                        Información de Contacto
                    </Text>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-2 border border-slate-100 dark:border-slate-800 shadow-sm">

                        {personalInfo.map((info, index) => (
                            <React.Fragment key={info.label}>

                                <View className="flex-row items-center gap-5 p-4">

                                    <View className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 items-center justify-center">
                                        <MaterialIcons
                                            name={info.icon as any}
                                            size={22}
                                            color="#94a3b8"
                                        />
                                    </View>

                                    <View className="flex-1">
                                        <Text className="text-[9px] text-slate-400 font-black uppercase tracking-widest">
                                            {info.label}
                                        </Text>

                                        <Text className="text-sm font-black text-slate-700 dark:text-white mt-0.5">
                                            {info.value}
                                        </Text>
                                    </View>
                                </View>

                                {index < personalInfo.length - 1 && (
                                    <View className="h-[1px] bg-slate-50 dark:bg-slate-800 mx-6" />
                                )}
                            </React.Fragment>
                        ))}

                        {/* Direcciones */}
                        <View className="h-[1px] bg-slate-50 dark:bg-slate-800 mx-6" />

                        <View className="p-4 ml-1">

                            <View className="flex-row items-center gap-2 mb-4">
                                <MaterialIcons
                                    name="location-on"
                                    size={16}
                                    color="#ef4444"
                                />

                                <Text className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                                    Direcciones de Servicio
                                </Text>
                            </View>

                            {user?.addresses && user.addresses.length > 0 ? (
                                user.addresses.map((addr) => (
                                    <View
                                        key={addr.id}
                                        className="mb-4 last:mb-0 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-slate-100 dark:border-slate-800"
                                    >
                                        <Text className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                                            {addr.address}
                                        </Text>

                                        {addr.detail && (
                                            <Text className="text-[11px] text-slate-400 italic mt-0.5">
                                                {addr.detail}
                                            </Text>
                                        )}
                                    </View>
                                ))
                            ) : (
                                <View className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl items-center border border-dashed border-slate-200 dark:border-slate-800">
                                    <MaterialIcons
                                        name="add-location"
                                        size={24}
                                        color="#cbd5e1"
                                    />

                                    <Text className="text-xs text-slate-400 font-bold mt-2">
                                        No hay direcciones registradas
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>

                {/* Ayuda */}
                <View className="px-6 mt-10">
                    <Text className="text-[10px] font-black uppercase tracking-[2px] text-slate-400 mb-4 ml-4">
                        Ayuda y Soporte
                    </Text>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-2 border border-slate-100 dark:border-slate-800 shadow-sm">

                        {menuItems.map((item, index) => (
                            <React.Fragment key={item.id}>

                                <TouchableOpacity
                                    onPress={() => router.push(item.path as any)}
                                    className="flex-row items-center justify-between p-4"
                                >
                                    <View className="flex-row items-center gap-5">

                                        <View className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 items-center justify-center">
                                            <MaterialIcons
                                                name={item.icon as any}
                                                size={22}
                                                color={item.color}
                                            />
                                        </View>

                                        <View>
                                            <Text className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                                                {item.title}
                                            </Text>

                                            <Text className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                                                {item.subtitle}
                                            </Text>
                                        </View>
                                    </View>

                                    <View className="flex-row items-center gap-2">

                                        {item.id === 'notify' &&
                                            unreadCount > 0 && (
                                                <View className="bg-red-600 px-2 py-0.5 rounded-full">
                                                    <Text className="text-[10px] text-white font-black">
                                                        {unreadCount}
                                                    </Text>
                                                </View>
                                            )}

                                        <MaterialIcons
                                            name="arrow-forward-ios"
                                            size={14}
                                            color="#cbd5e1"
                                        />
                                    </View>
                                </TouchableOpacity>

                                {index < menuItems.length - 1 && (
                                    <View className="h-[1px] bg-slate-50 dark:bg-slate-800 mx-6" />
                                )}
                            </React.Fragment>
                        ))}
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    onPress={handleLogout}
                    className="mx-12 mt-12 mb-20 py-5 bg-slate-100 dark:bg-slate-900 rounded-[30px] items-center border border-slate-200 dark:border-slate-800 shadow-sm"
                >
                    <View className="flex-row items-center gap-3">
                        <Ionicons
                            name="power"
                            size={18}
                            color="#ef4444"
                        />

                        <Text className="text-slate-800 dark:text-white font-black tracking-[2px] text-[10px] uppercase">
                            Cerrar Sesión Segura
                        </Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default Profile;
