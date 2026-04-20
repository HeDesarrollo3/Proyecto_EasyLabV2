import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
    Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { APP_ASSETS } from '../constants/Config';

const PasswordRecoveryStep2: React.FC = () => {
    const router = useRouter();
    const { recoveryData, forgotPassword, verifyResetCode } = useAuth();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(60);
    const inputRefs = useRef<Array<TextInput | null>>([]);

    // Contador para reenvío de código
    useEffect(() => {
        let interval: any;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleResend = async () => {
        if (timer > 0 || isLoading) return;
        
        setIsLoading(true);
        const result = await forgotPassword(recoveryData.email || "");
        setIsLoading(false);

        if (result.success) {
            setTimer(60); // Reiniciar contador
            setOtp(['', '', '', '', '', '']); // Limpiar campos
            inputRefs.current[0]?.focus(); // Volver al inicio
            Alert.alert("Código Enviado", "Hemos enviado un nuevo código a tu correo electrónico.");
        } else {
            Alert.alert("Error", result.message || "No se pudo reenviar el código");
        }
    };

    const handleVerify = async () => {
        const fullCode = otp.join('');
        if (fullCode.length < 6 || isLoading) {
            if (!isLoading) Alert.alert("Error", "Por favor ingresa el código completo");
            return;
        }

        setIsLoading(true);
        const result = await verifyResetCode(recoveryData.email || "", fullCode);
        setIsLoading(false);

        if (result.success) {
            router.push('/recover-3');
        } else {
            // Manejo de intentos agotados según respuesta del API
            if (result.message?.toLowerCase().includes("demasiados") || result.message?.toLowerCase().includes("solicita un nuevo")) {
                setOtp(['', '', '', '', '', '']);
                Alert.alert("Código Bloqueado", result.message, [
                    { text: "Solicitar Nuevo", onPress: handleResend }
                ]);
            } else {
                Alert.alert("Código Inválido", result.message || "El código ingresado no es correcto");
            }
        }
    };

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto focus al siguiente
        if (value.length === 1 && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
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
                        <View className="flex-row items-center justify-between mb-8">
                            <View className="flex-row items-center gap-2">
                                <View className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700" />
                                <View className="w-8 h-2 rounded-full bg-red-600" />
                                <View className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700" />
                            </View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Paso 2 de 3</Text>
                        </View>

                        <View className="mb-8">
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white">Verificar Código</Text>
                            <Text className="text-slate-500 mt-2">Hemos enviado un código a tu correo electrónico</Text>
                        </View>

                        <View className="flex-row justify-between mb-10">
                            {otp.map((digit, i) => (
                                <TextInput
                                    key={i}
                                    ref={(el) => { inputRefs.current[i] = el; }}
                                    className="w-11 h-16 text-center text-2xl font-bold bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    maxLength={1}
                                    keyboardType="number-pad"
                                    value={digit}
                                    onChangeText={(val) => handleOtpChange(val, i)}
                                    onKeyPress={(e) => handleKeyPress(e, i)}
                                    placeholder="-"
                                    placeholderTextColor="#cbd5e1"
                                />
                            ))}
                        </View>

                        <TouchableOpacity
                            onPress={handleVerify}
                            disabled={isLoading}
                            className={`w-full py-5 rounded-2xl items-center flex-row justify-center gap-2 shadow-lg ${isLoading ? 'bg-red-400' : 'bg-red-600'}`}
                        >
                            <Text className="text-white font-bold text-lg">
                                {isLoading ? 'Verificando...' : 'Validar Código'}
                            </Text>
                            {isLoading && <ActivityIndicator color="white" size="small" />}
                        </TouchableOpacity>

                        <TouchableOpacity 
                            onPress={handleResend} 
                            disabled={timer > 0 || isLoading} 
                            className="mt-8 items-center"
                        >
                            <Text className={`font-bold uppercase tracking-widest text-xs ${timer > 0 || isLoading ? 'text-slate-300' : 'text-red-600'}`}>
                                {timer > 0 ? `Reenviar en ${timer}s` : "Reenviar Código"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="mt-8 self-center flex-row items-center gap-2"
                    >
                        <MaterialIcons name="arrow-back" size={20} color="#64748b" />
                        <Text className="text-slate-500 font-medium">Volver</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default PasswordRecoveryStep2;
