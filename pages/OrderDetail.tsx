import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Alert,
    ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const OrderDetail: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [isGenerating, setIsGenerating] = useState(false);

    const isFromHome = (id as string)?.includes('8842');

    const handleDownloadPDF = () => {
        setIsGenerating(true);
        setTimeout(() => {
            setIsGenerating(false);
            Alert.alert("Éxito", "Archivo PDF generado y listo para compartir.");
        }, 2000);
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            {/* Header */}
            <View className="px-4 py-4 border-b border-slate-100 dark:border-slate-800 flex-row items-center gap-4">
                <TouchableOpacity onPress={() => router.back()} className="p-2">
                    <MaterialIcons name="arrow-back-ios" size={24} color="#1e293b" className="dark:text-white" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900 dark:text-white">Detalle de Orden</Text>
            </View>

            <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: 120 }}>
                {isFromHome && (
                    <TouchableOpacity
                        onPress={() => router.push('/home-service-detail/DOM-8842')}
                        className="bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20"
                    >
                        <View className="flex-row items-center gap-3">
                            <View className="w-10 h-10 bg-red-600/20 rounded-xl items-center justify-center">
                                <MaterialIcons name="motorcycle" size={24} color="#3b82f6" />
                            </View>
                            <View>
                                <Text className="text-[10px] font-black text-red-600 uppercase tracking-widest">Toma a Domicilio</Text>
                                <Text className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-1">Ver logística de esta visita</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#3b82f6" />
                    </TouchableOpacity>
                )}

                <View className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm mt-6">
                    <View className="flex-row justify-between items-start mb-4">
                        <View>
                            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Número de Orden</Text>
                            <Text className="text-lg font-bold text-slate-900 dark:text-white">#{id}</Text>
                        </View>
                        <View className="px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                            <Text className="text-green-600 text-[11px] font-bold uppercase">Completado</Text>
                        </View>
                    </View>
                    <View className="flex-row items-center gap-2">
                        <MaterialIcons name="calendar-today" size={18} color="#94a3b8" />
                        <Text className="text-sm text-slate-500">Solicitado el 12 de Octubre, 2023</Text>
                    </View>
                </View>

                <View className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm mt-4">
                    <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Paciente</Text>
                    <View className="flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center">
                            <MaterialIcons name="person" size={24} color="#94a3b8" />
                        </View>
                        <View>
                            <Text className="font-semibold text-slate-900 dark:text-white">María García</Text>
                            <Text className="text-sm text-slate-500">Hija</Text>
                        </View>
                    </View>
                </View>

                <View className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm mt-4">
                    <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Exámenes</Text>
                    <View className="gap-y-3">
                        <View className="flex-row items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800">
                            <Text className="font-medium text-sm text-slate-700 dark:text-slate-300">Perfil Lipídico</Text>
                            <MaterialIcons name="check-circle" size={18} color="#3b82f6" />
                        </View>
                        <View className="flex-row items-center justify-between py-2">
                            <Text className="font-medium text-sm text-slate-700 dark:text-slate-300">Hemoglobina Glicosilada</Text>
                            <MaterialIcons name="check-circle" size={18} color="#3b82f6" />
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Footer Actions */}
            <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-950/95 p-6 border-t border-slate-100 dark:border-slate-800 pb-10">
                <View className="gap-y-3">
                    <TouchableOpacity
                        onPress={handleDownloadPDF}
                        disabled={isGenerating}
                        className="w-full bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg"
                    >
                        {isGenerating ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <MaterialIcons name="picture-as-pdf" size={24} color="white" />
                        )}
                        <Text className="text-white font-black">{isGenerating ? 'GENERANDO ARCHIVO...' : 'VER RESULTADOS (PDF)'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className="w-full bg-transparent py-4 rounded-2xl flex-row items-center justify-center gap-2 border border-slate-200 dark:border-slate-800">
                        <MaterialIcons name="mail" size={20} color="#64748b" />
                        <Text className="text-slate-600 dark:text-slate-300 font-bold">Reenviar a mi correo</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default OrderDetail;
