import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    ActivityIndicator,
    Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const DonorCardSelector: React.FC = () => {
    const router = useRouter();
    const [isGenerating, setIsGenerating] = useState<string | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleGenerate = (type: string) => {
        setIsGenerating(type);

        // Simulación de generación
        setTimeout(() => {
            setIsGenerating(null);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }, 2000);
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-900"
                >
                    <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                </TouchableOpacity>
                <View className="items-center">
                    <Image
                        source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCaMvW_CVbBcKR6zIfSfkH6r3Ph47utg5EHQJCDJqB3a4TP6sXFFATY9eztfAOB2JTvXq8XgGW4FD2WawTJaO_aVp99ET7umbymqHG_wMRHJXJZ6ZqOPvKbPM_IsvmDaw7vPRh8VqwNjIBRwv8spZ1DqjM1hsP3C-UPNlf0GeFLYWGKT1kBADcsfkOEi3OrKaPzoN98LwAEJuiDuStkYnrnbrnhce3I2f2r0d77zmGGzrYxsTr9ZNskWg7ahMiEegkAOkOCucsKkRlM' }}
                        className="h-6 w-20"
                        resizeMode="contain"
                    />
                    <Text className="text-[8px] font-black text-red-600 uppercase tracking-widest mt-0.5">EasyLab</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/profile')}
                    className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-900"
                >
                    <MaterialIcons name="account-circle" size={24} color="#94a3b8" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false}>
                <View className="mb-10">
                    <Text className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Tarjetas de Donante</Text>
                    <Text className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium leading-relaxed">
                        Seleccione su credencial digital para visualizarla o descargar el PDF oficial para presentar en sedes.
                    </Text>
                </View>

                <View className="gap-y-6">
                    <TouchableOpacity
                        onPress={() => handleGenerate('Plaquetas')}
                        disabled={isGenerating !== null}
                        className="bg-white dark:bg-slate-900 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden"
                    >
                        <View className="absolute -right-10 -top-10 w-32 h-32 bg-orange-500/5 rounded-full" />
                        <View className="flex-row items-center gap-5">
                            <View className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-2xl items-center justify-center">
                                <MaterialIcons name="layers" size={32} color="#f97316" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xl font-bold text-slate-900 dark:text-white">Donante de Plaquetas</Text>
                                <Text className="text-xs text-slate-400 font-medium">Ver credencial de aféresis</Text>
                            </View>
                            {isGenerating === 'Plaquetas' ? (
                                <ActivityIndicator color="#f97316" />
                            ) : (
                                <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                            )}
                        </View>
                        <View className="flex-row items-center mt-6 gap-2">
                            <MaterialIcons name="description" size={14} color="#94a3b8" />
                            <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Documento PDF disponible</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => handleGenerate('Sangre')}
                        disabled={isGenerating !== null}
                        className="bg-white dark:bg-slate-900 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden"
                    >
                        <View className="absolute -right-10 -top-10 w-32 h-32 bg-red-500/5 rounded-full" />
                        <View className="flex-row items-center gap-5">
                            <View className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-2xl items-center justify-center">
                                <MaterialIcons name="bloodtype" size={32} color="#ef4444" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xl font-bold text-slate-900 dark:text-white">Donante de Sangre</Text>
                                <Text className="text-xs text-slate-400 font-medium">Ver credencial de sangre total</Text>
                            </View>
                            {isGenerating === 'Sangre' ? (
                                <ActivityIndicator color="#ef4444" />
                            ) : (
                                <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                            )}
                        </View>
                        <View className="flex-row items-center mt-6 gap-2">
                            <MaterialIcons name="qr-code-2" size={14} color="#94a3b8" />
                            <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Acceso rápido con QR</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View className="mt-12 mb-20 bg-red-50 dark:bg-red-900/20 p-5 rounded-2xl border border-red-100 dark:border-red-900/30 flex-row gap-4">
                    <MaterialIcons name="info" size={24} color="#3b82f6" />
                    <Text className="flex-1 text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                        ¿No ve su tarjeta? Asegúrese de que sus datos estén actualizados o <Text className="text-red-600 font-bold underline">contáctenos</Text>.
                    </Text>
                </View>
            </ScrollView>

            <Modal transparent visible={!!isGenerating} animationType="fade">
                <View className="flex-1 bg-slate-950/60 items-center justify-center p-8">
                    <View className="bg-white dark:bg-slate-900 p-10 rounded-[40px] items-center w-full max-w-xs shadow-2xl">
                        <ActivityIndicator size="large" color="#ef4444" className="mb-6" />
                        <Text className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Generando PDF</Text>
                        <Text className="text-sm text-slate-400 text-center mt-2">Preparando tu credencial digital...</Text>
                    </View>
                </View>
            </Modal>

            {showSuccess && (
                <View className="absolute top-12 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white px-6 py-3 rounded-full shadow-2xl flex-row items-center gap-3">
                    <MaterialIcons name="verified" size={20} color="#22c55e" />
                    <Text className="text-white dark:text-slate-900 text-[10px] font-black uppercase tracking-widest">Documento Guardado</Text>
                </View>
            )}
        </SafeAreaView>
    );
};

export default DonorCardSelector;
