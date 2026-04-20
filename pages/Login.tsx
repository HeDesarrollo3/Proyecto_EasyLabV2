import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { APP_ASSETS } from '../constants/Config';

const Login: React.FC = () => {
    const router = useRouter();
    const { 
        login, 
        resetRegisterData, 
        isBiometricSupported, 
        isBiometricEnabled, 
        enableBiometrics, 
        loginWithBiometrics 
    } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password || isLoading) {
            if (!isLoading && (!email || !password)) {
                Alert.alert("Error", "Por favor completa todos los campos");
            }
            return;
        }
    
        setIsLoading(true);
        const result = await login(email, password);
        setIsLoading(false);
    
        if (result.success) {
            // --- NUEVO: INVITAR A BIOMETRÍA ---
            if (isBiometricSupported && !isBiometricEnabled) {
                Alert.alert(
                    "¿Activar Biometría?",
                    "Hemos detectado que tu dispositivo soporta huella/FaceID. ¿Deseas activarlo para futuros ingresos?",
                    [
                        { text: "Ahora no", onPress: () => router.push('/home') },
                        { 
                            text: "Sí, activar", 
                            onPress: async () => {
                                const bioResult = await enableBiometrics(email, password);
                                if (bioResult.success) {
                                    Alert.alert("Éxito", "Acceso rápido activado correctamente.");
                                } else {
                                    Alert.alert("Aviso", "No se pudo activar la biometría. Podrás hacerlo más tarde desde tu perfil.");
                                }
                                router.push('/home');
                            } 
                        }
                    ]
                );
            } else {
                router.push('/home');
            }
        } else if (result.message === 'UNVERIFIED') {
            Alert.alert(
                "Cuenta no verificada",
                "Tu correo electrónico aún no ha sido validado. Te redirigiremos para que ingreses tu código.",
                [{ text: "Validar ahora", onPress: () => router.push(`/verify-email?id=${result.identification}` as any) }]
            );
        } else {
            Alert.alert("Error", result.message || "Usuario o contraseña inválidos");
        }
    };

    /**
     * Limpia los datos de registro previos y navega al paso 1
     * para asegurar que el usuario comience con el formulario vacío.
     */
    const handleGoToRegister = () => {
        resetRegisterData();
        router.push('/register-1');
    };

    const handleBiometricLogin = async () => {
        if (!isBiometricSupported) {
            Alert.alert("No soportado", "Tu dispositivo no cuenta con biometría configurada.");
            return;
        }
        if (!isBiometricEnabled) {
            Alert.alert("No activado", "Primero debes ingresar con tu contraseña una vez para activar esta función.");
            return;
        }

        setIsLoading(true);
        const result = await loginWithBiometrics();
        setIsLoading(false);

        if (result.success) {
            router.push('/home');
        } else {
            Alert.alert("Error Biométrico", result.message || "No se pudo autenticar");
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 32, paddingVertical: 16 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header Section */}
                    <View className="items-center mt-8 mb-8">
                        <View className="w-28 h-28 bg-white rounded-3xl items-center justify-center shadow-2xl overflow-hidden p-2">
                            <Image
                                source={APP_ASSETS.LOGO_CIRCULAR}
                                className="w-full h-full"
                                resizeMode="contain"
                            />
                        </View>
                        <Text className="text-4xl font-bold tracking-tight mt-6">
                            <Text className="text-red-600">Easy</Text><Text className="text-slate-800 dark:text-white">lab</Text>
                        </Text>
                    </View>

                    {/* Form Container */}
                    <View className="w-full bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800">
                        <View>
                            {/* Email Input */}
                            <View className="relative mb-8">
                                <View className="absolute left-4 top-4 z-10">
                                    <MaterialIcons name="mail" size={24} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-700"
                                    placeholder="Email"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>

                            {/* Password Input */}
                            <View className="relative mb-8">
                                <View className="absolute left-4 top-4 z-10">
                                    <MaterialIcons name="lock" size={24} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full pl-12 pr-12 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-700"
                                    placeholder="Contraseña"
                                    placeholderTextColor="#94a3b8"
                                    secureTextEntry={!showPassword}
                                    value={password}
                                    onChangeText={setPassword}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-4"
                                >
                                    <MaterialIcons
                                        name={showPassword ? 'visibility' : 'visibility-off'}
                                        size={24}
                                        color="#94a3b8"
                                    />
                                </TouchableOpacity>
                            </View>

                            {/* Remember Me */}
                            <TouchableOpacity
                                onPress={() => setRememberMe(!rememberMe)}
                                className="flex-row items-center space-x-3 px-1 mb-4"
                            >
                                <View className={`w-6 h-6 border-2 rounded-lg items-center justify-center ${rememberMe ? 'bg-red-600 border-red-600' : 'border-slate-200 dark:border-slate-700'}`}>
                                    {rememberMe && <MaterialIcons name="check" size={18} color="white" />}
                                </View>
                                <Text className="text-sm font-medium text-slate-500 dark:text-slate-400">Recordar cuenta</Text>
                            </TouchableOpacity>

                            {/* Submit Button */}
                            <TouchableOpacity
                                onPress={handleLogin}
                                disabled={isLoading}
                                className={`w-full py-5 rounded-2xl shadow-xl shadow-red-600/20 active:opacity-90 flex-row items-center justify-center gap-2 ${isLoading ? 'bg-red-400' : 'bg-red-600'}`}
                            >
                                <Text className="text-center text-white font-bold text-lg">
                                    {isLoading ? 'Ingresando...' : 'Ingresar'}
                                </Text>
                                {isLoading && <ActivityIndicator color="white" size="small" />}
                            </TouchableOpacity>
                        </View>

                        {/* Biometric & Recovery */}
                        <View className="items-center mt-7">
                            <TouchableOpacity 
                                onPress={handleBiometricLogin}
                                className={`items-center mb-5 ${!isBiometricSupported ? 'opacity-30' : ''}`}
                            >
                                <View className="p-3.5 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm">
                                    <MaterialIcons 
                                        name={Platform.OS === 'ios' ? 'face' : 'fingerprint'} 
                                        size={36} 
                                        color={isBiometricEnabled ? "#dc2626" : "#475569"} 
                                    />
                                </View>
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">
                                    {isBiometricEnabled ? "Acceso Rápido" : "Activar Biometría"}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={() => router.push('/recover-1')}>
                                <Text className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                                    ¿Olvidó su contraseña?
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Footer Contact */}
                        <View className="mt-5 pt-5 border-t border-slate-50 dark:border-slate-800 items-center">
                            <TouchableOpacity className="flex-row items-center space-x-2">
                                <MaterialIcons name="contact-support" size={20} color="#cbd5e1" />
                                <Text className="text-sm font-bold text-slate-400 uppercase tracking-tighter">Contáctenos</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                </ScrollView>

                {/* Register Link (Sticky Footer) */}
                <View className="flex-row justify-center py-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <Text className="text-slate-500 dark:text-slate-400 font-medium">
                        ¿Aún no tiene cuenta?
                    </Text>
                    <TouchableOpacity onPress={handleGoToRegister}>
                        <Text className="text-red-600 font-black ml-2 uppercase text-sm">Regístrese</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default Login;
