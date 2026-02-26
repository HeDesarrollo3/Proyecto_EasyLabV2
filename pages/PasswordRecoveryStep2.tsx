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

const PasswordRecoveryStep2: React.FC = () => {
    const router = useRouter();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
                    <View className="w-full items-center mb-10">
                        <View className="w-full flex-row items-center justify-between mb-8">
                            <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800">
                                <MaterialIcons name="arrow-back-ios" size={20} color="#1e293b" style={{ marginLeft: 8 }} />
                            </TouchableOpacity>
                            <Text className="text-xl font-bold text-red-600">EasyLab</Text>
                            <View className="w-10" />
                        </View>
                        <View className="items-center">
                            <Text className="text-3xl font-bold text-slate-900 dark:text-white">Verificar Código</Text>
                            <Text className="text-slate-500 text-center mt-2 max-w-[280px]">Hemos enviado un código a su correo electrónico</Text>
                        </View>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800">
                        <View className="flex-row justify-between mb-8">
                            {otp.map((digit, i) => (
                                <TextInput
                                    key={i}
                                    className="w-11 h-14 text-center text-2xl font-bold bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    maxLength={1}
                                    keyboardType="number-pad"
                                    value={digit}
                                    onChangeText={(val) => handleOtpChange(val, i)}
                                    placeholder="-"
                                    placeholderTextColor="#cbd5e1"
                                />
                            ))}
                        </View>

                        <TouchableOpacity
                            onPress={() => router.push('/recover-3')}
                            className="w-full bg-red-600 py-5 rounded-2xl items-center shadow-lg shadow-red-600/20"
                        >
                            <Text className="text-white font-bold text-lg">Verificar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="mt-8 items-center">
                            <Text className="text-red-600 font-bold">Reenviar código</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default PasswordRecoveryStep2;
