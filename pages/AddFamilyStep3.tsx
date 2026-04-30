import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    StatusBar,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth, FamilyMember } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const AddFamilyStep3: React.FC = () => {
    const router = useRouter();
    const { familyRegisterData, addFamilyMember, updateFamilyRegisterData } = useAuth();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        handleRegister();
    }, []);

    const handleRegister = async () => {
        if (!familyRegisterData.firstName) {
            setStatus('error');
            setErrorMessage('Datos de registro incompletos.');
            return;
        }

        setStatus('loading');
        const result = await addFamilyMember(familyRegisterData as FamilyMember);

        if (result.success) {
            setStatus('success');
        } else {
            setStatus('error');
            setErrorMessage(result.message || 'No se pudo completar el registro.');
        }
    };

    if (status === 'loading') {
        return (
            <SafeAreaView className="flex-1 bg-white dark:bg-slate-950 items-center justify-center p-8">
                <View className="items-center">
                    <ActivityIndicator size="large" color="#dc2626" />
                    <Text className="mt-6 text-lg font-bold text-slate-800 dark:text-white">Procesando registro...</Text>
                    <Text className="mt-2 text-sm text-slate-500 text-center">Estamos vinculando a tu familiar con tu cuenta de EasyLab</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (status === 'error') {
        return (
            <SafeAreaView className="flex-1 bg-white dark:bg-slate-950 items-center justify-center p-8">
                <View className="w-20 h-20 bg-red-100 rounded-full items-center justify-center mb-6">
                    <MaterialIcons name="error-outline" size={48} color="#dc2626" />
                </View>
                <Text className="text-2xl font-black text-slate-900 dark:text-white text-center mb-2">¡Ups! Algo salió mal</Text>
                <Text className="text-base text-slate-500 dark:text-slate-400 text-center mb-10">{errorMessage}</Text>

                <TouchableOpacity
                    onPress={handleRegister}
                    className="w-full bg-red-600 py-4 rounded-2xl items-center justify-center shadow-xl shadow-red-600/20 mb-4"
                >
                    <Text className="text-white font-black uppercase tracking-widest text-sm">Reintentar Registro</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-full bg-slate-100 dark:bg-slate-900 py-4 rounded-2xl items-center justify-center"
                >
                    <Text className="text-slate-600 dark:text-slate-300 font-bold">Corregir Datos</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <StatusBar barStyle="dark-content" />
            
            {/* Elementos Decorativos de Fondo */}
            <View className="absolute top-[-100] right-[-50] w-64 h-64 bg-red-50 dark:bg-red-950/10 rounded-full blur-3xl opacity-50" />
            <View className="absolute bottom-[-50] left-[-50] w-80 h-80 bg-slate-50 dark:bg-slate-900/20 rounded-full blur-3xl opacity-50" />

            <ScrollView 
                contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
                showsVerticalScrollIndicator={false}
            >
                <View className="items-center">
                    {/* Icono Principal con Aura */}
                    <View className="mb-8 items-center justify-center">
                        <View className="absolute w-32 h-32 bg-green-100 dark:bg-green-900/30 rounded-full" />
                        <View className="w-20 h-20 bg-green-500 rounded-full items-center justify-center shadow-xl shadow-green-500/40 border-4 border-white dark:border-slate-950">
                            <MaterialIcons name="check" size={44} color="white" />
                        </View>
                    </View>

                    <Text className="text-3xl font-black text-slate-900 dark:text-white text-center mb-2">¡Todo listo!</Text>
                    <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mb-10 px-4">
                        Has registrado exitosamente a un nuevo integrante de tu grupo familiar.
                    </Text>

                    {/* Tarjeta de Resumen Elite */}
                    <View className="w-full bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm mb-12">
                        <View className="flex-row items-center gap-4 mb-6">
                            <View className="w-14 h-14 bg-red-100 dark:bg-red-900/20 rounded-2xl items-center justify-center">
                                <MaterialIcons name="person" size={28} color="#dc2626" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Nuevo Integrante</Text>
                                <Text className="text-lg font-bold text-slate-900 dark:text-white" numberOfLines={1}>
                                    {familyRegisterData.firstName} {familyRegisterData.lastName}
                                </Text>
                            </View>
                        </View>

                        <View className="space-y-4">
                            <View className="flex-row justify-between items-center py-3 border-b border-slate-200/50 dark:border-slate-800/50">
                                <Text className="text-xs text-slate-500">Parentesco</Text>
                                <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    {familyRegisterData.relationship || 'Hijo(a)'}
                                </Text>
                            </View>
                            <View className="flex-row justify-between items-center py-3">
                                <Text className="text-xs text-slate-500">Identificación</Text>
                                <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    {familyRegisterData.identificationType} {familyRegisterData.identification}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Acciones principales */}
                    <View className="w-full gap-y-4">
                        <TouchableOpacity
                            onPress={() => {
                                updateFamilyRegisterData({});
                                router.push('/home');
                            }}
                            activeOpacity={0.8}
                            className="w-full bg-red-600 py-4 rounded-2xl items-center justify-center shadow-xl shadow-red-600/30"
                        >
                            <Text className="text-white font-black uppercase tracking-widest text-sm">Finalizar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                updateFamilyRegisterData({});
                                router.push('/family');
                            }}
                            activeOpacity={0.6}
                            className="w-full py-4 rounded-2xl items-center justify-center border border-slate-200 dark:border-slate-800"
                        >
                            <Text className="text-slate-600 dark:text-slate-300 font-bold text-sm">Ver mi grupo familiar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Logo de fondo sutil */}
            <View className="absolute bottom-10 left-0 right-0 items-center opacity-10">
                <Text className="text-[10px] font-black uppercase tracking-[8px] text-slate-400">EasyLab</Text>
            </View>
        </SafeAreaView>
    );
};

export default AddFamilyStep3;
