import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { APP_ASSETS } from '../constants/Config';
import { useAuth } from '../context/AuthContext';

const PasswordRecoveryStep1: React.FC = () => {
    const router = useRouter();
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSendCode = async () => {
        if (!email || isLoading) return;
        setIsLoading(true);
        
        const result = await forgotPassword(email);
        setIsLoading(false);

        if (result.success) {
            Alert.alert("Código Enviado", result.message || "Revisa tu bandeja de entrada");
            router.push('/recover-2');
        } else {
            Alert.alert("Error", result.message || "No se pudo procesar la solicitud");
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'space-between' }}>
                    <View className="items-center mt-8 gap-y-2">
                        <View className="w-24 h-24 bg-white rounded-3xl items-center justify-center shadow-2xl overflow-hidden p-2">
                            <Image
                                source={APP_ASSETS.LOGO_CIRCULAR}
                                className="w-full h-full"
                                resizeMode="contain"
                            />
                        </View>
                        <Text className="text-4xl font-bold tracking-tight">
                            <Text className="text-red-600">Easy</Text><Text className="text-slate-800 dark:text-white">lab</Text>
                        </Text>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800 mt-10">
                        <View className="items-center mb-8">
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white">¿Olvidó su contraseña?</Text>
                            <View className="mt-2 bg-red-50 dark:bg-red-950/20 px-3 py-1 rounded-full border border-red-100 dark:border-red-900/40">
                                <Text className="text-[10px] font-black text-red-600 uppercase">PASO 1</Text>
                            </View>
                            <Text className="text-sm text-slate-500 text-center mt-3">Ingrese su correo asociado para enviarle un código.</Text>
                        </View>

                        <View className="gap-y-6">
                            <View className="relative">
                                <View className="absolute left-4 top-4 z-10"><MaterialIcons name="mail" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="ejemplo@correo.com"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>

                            <TouchableOpacity
                                onPress={handleSendCode}
                                disabled={isLoading}
                                className={`w-full py-5 rounded-2xl items-center flex-row justify-center gap-2 shadow-lg ${isLoading ? 'bg-red-400' : 'bg-red-600'}`}
                            >
                                <Text className="text-white font-bold text-lg">
                                    {isLoading ? 'Enviando...' : 'Enviar código'}
                                </Text>
                                {isLoading && <ActivityIndicator color="white" size="small" />}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            onPress={() => router.push('/login')}
                            className="mt-8 flex-row items-center justify-center gap-2"
                        >
                            <MaterialIcons name="arrow-back" size={20} color="#64748b" />
                            <Text className="text-slate-500 font-medium">Volver al inicio de sesión</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="h-20" />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default PasswordRecoveryStep1;
