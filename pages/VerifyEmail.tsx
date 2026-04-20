import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    Image,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { APP_ASSETS } from '../constants/Config';

const VerifyEmail: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id?: string }>(); // Para cuando viene de Login
    const { registerData, verifyEmail, forgotPassword } = useAuth();
    
    // El ID numérico puede venir por URL (desde Login) o desde el estado de registro
    const patientIdStr = id || String(registerData.patientId || '');
    const finalPatientId = patientIdStr ? Number(patientIdStr) : null;
    const email = registerData.email || "tu correo";

    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(30);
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

    const handleInput = (text: string, index: number) => {
        const newCode = [...code];
        newCode[index] = text;
        setCode(newCode);

        // Mover al siguiente input si hay texto
        if (text.length === 1 && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        // Mover al anterior si borra
        if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        if (isLoading) return;

        const fullCode = code.join('');
        if (fullCode.length < 6) {
            Alert.alert("Código incompleto", "Por favor ingresa los 6 dígitos enviados a tu correo.");
            return;
        }

        if (!finalPatientId) {
            Alert.alert("Error de sesión", "No pudimos identificar tu cuenta. Por favor intenta iniciar sesión de nuevo.");
            router.replace('/login');
            return;
        }

        setIsLoading(true);
        const result = await verifyEmail(finalPatientId, fullCode);
        setIsLoading(false);

        if (result.success) {
            Alert.alert(
                "¡Cuenta Verificada!", 
                "Tu correo ha sido validado con éxito. Ya puedes iniciar sesión.",
                [{ text: "OK", onPress: () => router.replace('/login') }]
            );
        } else {
            // Manejo de intentos agotados
            if (result.message?.toLowerCase().includes("demasiados") || result.message?.toLowerCase().includes("solicita un nuevo")) {
                setCode(['', '', '', '', '', '']);
                Alert.alert("Código Bloqueado", result.message, [
                    { text: "Solicitar Nuevo", onPress: handleResend }
                ]);
            } else {
                Alert.alert("Verificación Fallida", result.message || "El código ingresado no es correcto.");
            }
        }
    };

    const handleResend = async () => {
        if (timer > 0 || isLoading) return;

        // Si tenemos el email disponible lo usamos para reenviar
        if (registerData.email) {
            setIsLoading(true);
            // Reutilizamos forgotPassword ya que internamente genera y envía un OTP
            // O podrías tener un endpoint específico si el API lo permite
            await forgotPassword(registerData.email);
            setIsLoading(false);
            
            setTimer(60);
            setCode(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
            Alert.alert("Código Reenviado", "Hemos enviado un nuevo código a tu correo electrónico.");
        } else {
            Alert.alert("Error", "No pudimos encontrar tu correo. Por favor intenta registrarte de nuevo.");
            router.replace('/register-1');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
                    <View className="items-center mb-10">
                        <View className="w-24 h-24 bg-red-50 dark:bg-red-950/20 rounded-[35px] items-center justify-center shadow-sm mb-6">
                            <MaterialIcons name="mark-email-read" size={48} color="#dc2626" />
                        </View>
                        <Text className="text-3xl font-black text-slate-900 dark:text-white text-center">Verifica tu correo</Text>
                        <Text className="text-slate-500 text-center mt-3 px-4 leading-relaxed">
                            Ingresa el código de 6 dígitos que enviamos a: {"\n"}
                            <Text className="font-bold text-slate-800 dark:text-slate-200">{email}</Text>
                        </Text>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800">
                        {/* Inputs de Código */}
                        <View className="flex-row justify-between mb-10">
                            {code.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={(el) => { inputRefs.current[index] = el; }}
                                    className="w-11 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl text-center text-2xl font-bold text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    maxLength={1}
                                    keyboardType="number-pad"
                                    value={digit}
                                    onChangeText={(text) => handleInput(text, index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                />
                            ))}
                        </View>

                        <TouchableOpacity
                            onPress={handleVerify}
                            disabled={isLoading}
                            className={`w-full py-5 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl ${isLoading ? 'bg-red-400' : 'bg-red-600'}`}
                        >
                            {isLoading ? (
                                <>
                                    <Text className="text-white font-bold text-lg">Verificando...</Text>
                                    <ActivityIndicator color="white" />
                                </>
                            ) : (
                                <>
                                    <Text className="text-white font-bold text-lg">Validar Identidad</Text>
                                    <MaterialIcons name="verified" size={20} color="white" />
                                </>
                            )}
                        </TouchableOpacity>

                        <View className="items-center mt-8">
                            <Text className="text-slate-400 text-sm mb-2">¿No recibiste el código?</Text>
                            <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
                                <Text className={`font-bold uppercase tracking-widest text-xs ${timer > 0 ? 'text-slate-300' : 'text-red-600'}`}>
                                    {timer > 0 ? `Reenviar en ${timer}s` : "Reenviar Código"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.replace('/login')}
                        className="mt-8 self-center flex-row items-center gap-2"
                    >
                        <MaterialIcons name="arrow-back" size={20} color="#64748b" />
                        <Text className="text-slate-500 font-medium">Volver al inicio de sesión</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default VerifyEmail;
