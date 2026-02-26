import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const PasswordRecoveryStep3: React.FC = () => {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
                    <View className="items-center mb-10">
                        <Text className="text-4xl font-bold text-red-600">EasyLab</Text>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800">
                        <View className="items-center mb-8">
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white">Nueva Clave</Text>
                            <Text className="text-sm text-slate-500 mt-1">Establezca su nueva contraseña.</Text>
                        </View>

                        <View className="gap-y-6">
                            <View className="relative">
                                <View className="absolute left-4 top-4 z-10"><MaterialIcons name="lock" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="Nueva contraseña"
                                    secureTextEntry
                                    value={password}
                                    onChangeText={setPassword}
                                />
                            </View>
                            <View className="relative">
                                <View className="absolute left-4 top-4 z-10"><MaterialIcons name="lock-reset" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="Confirmar nueva contraseña"
                                    secureTextEntry
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                />
                            </View>

                            <TouchableOpacity
                                onPress={() => router.push('/recover-success' as any)}
                                className="w-full bg-red-600 py-5 rounded-2xl items-center shadow-lg shadow-red-600/20"
                            >
                                <Text className="text-white font-bold text-lg">Restablecer contraseña</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default PasswordRecoveryStep3;
