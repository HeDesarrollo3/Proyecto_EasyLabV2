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
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const PasswordRecoveryStep1: React.FC = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'space-between' }}>
                    <View className="items-center mt-8 space-y-4">
                        <Image
                            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAXpBsqVbHHdc5hhUC8khkJ37dAAZRcreSQwbF5MoslsfNp-War_h8AoI1rRou7ky8QQ874izcxDQrXbQVr6KOIeLlV3ZaaplfBPi6ilze9Du7IJmtlohbPPt7I3M-CHV4GxU5fhdRGLNzwllpf0CYvPrTIY5tRNNRVDUlNsuyipYfevUyLFORoOiskOeIimZvX8Asxpi73BMmg9VI5S24b7_u1msSngIsVmZXcXMPdiXbS7aWAN5uCeDlo8nYrhXcgJEl3JJlDmd_M' }}
                            className="w-24 h-24 rounded-3xl"
                            resizeMode="contain"
                        />
                        <Text className="text-4xl font-bold text-red-600">EasyLab</Text>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800 mt-10">
                        <View className="items-center mb-8">
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white">¿Olvidó su contraseña?</Text>
                            <View className="mt-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full border border-blue-100 dark:border-blue-800">
                                <Text className="text-[10px] font-black text-red-600 uppercase">PASO 1</Text>
                            </View>
                            <Text className="text-sm text-slate-500 text-center mt-3">Ingrese su correo asociado para enviarle un código.</Text>
                        </View>

                        <View className="space-y-6">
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
                                onPress={() => router.push('/recover-2')}
                                className="w-full bg-red-600 py-5 rounded-2xl items-center shadow-lg shadow-red-600/20"
                            >
                                <Text className="text-white font-bold text-lg">Enviar código</Text>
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
