import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    ActivityIndicator,
    Modal,
    Share
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const DonationDetail: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [isGenerating, setIsGenerating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const isPlaquetas = (id as string)?.includes('045');
    const donationData = {
        id: id || 'DON-2024-001',
        date: isPlaquetas ? '15 de Noviembre, 2023' : '10 de Febrero, 2024',
        type: isPlaquetas ? 'Plaquetas (Aféresis)' : 'Sangre Total',
        sede: isPlaquetas ? 'Sede Norte' : 'Sede Principal Cabecera',
        volume: isPlaquetas ? '250 ml' : '450 ml',
        hb: '14.5 g/dL',
        professional: 'Dr. Ricardo Mesa',
        status: 'Validado'
    };

    const handleDownload = () => {
        setIsGenerating(true);
        setTimeout(() => {
            setIsGenerating(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }, 2000);
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `¡Acabo de donar ${donationData.type} en EasyLab! Ayudando a salvar vidas. #DonanteEasyLab`,
            });
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 shadow-sm"
                >
                    <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900 dark:text-white">Detalle Aporte</Text>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false}>
                <View className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm mb-8">
                    <View className="flex-row justify-between items-start mb-8">
                        <View>
                            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Referencia Aporte</Text>
                            <Text className="text-3xl font-black text-slate-900 dark:text-white">#{donationData.id}</Text>
                        </View>
                        <View className={`w-14 h-14 rounded-2xl items-center justify-center ${isPlaquetas ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                            <MaterialIcons name={isPlaquetas ? 'layers' : 'bloodtype'} size={32} color={isPlaquetas ? '#f97316' : '#ef4444'} />
                        </View>
                    </View>

                    <View className="gap-y-6 pt-6 border-t border-slate-50 dark:border-slate-800">
                        <View className="flex-row">
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fecha</Text>
                                <Text className="font-bold text-slate-800 dark:text-white">{donationData.date}</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Sede</Text>
                                <Text className="font-bold text-slate-800 dark:text-white">{donationData.sede}</Text>
                            </View>
                        </View>
                        <View className="flex-row">
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Volumen</Text>
                                <Text className="font-bold text-slate-800 dark:text-white">{donationData.volume}</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estado</Text>
                                <View className="bg-green-100 dark:bg-green-900/20 px-2 py-0.5 rounded-lg self-start">
                                    <Text className="text-[9px] font-black text-green-700 uppercase tracking-tighter">{donationData.status}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                <View className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[32px] border border-dashed border-slate-200 dark:border-slate-800 mb-8">
                    <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Análisis del Donante</Text>
                    <View className="gap-y-4">
                        {[
                            { label: 'Hemoglobina', value: donationData.hb },
                            { label: 'Presión Arterial', value: '120/80 mmHg' },
                            { label: 'Frecuencia Cardiaca', value: '72 bpm' }
                        ].map((item, i) => (
                            <View key={i} className="flex-row justify-between items-center">
                                <Text className="text-sm font-medium text-slate-500">{item.label}</Text>
                                <Text className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View className="gap-y-4 mb-20">
                    <TouchableOpacity
                        onPress={handleDownload}
                        disabled={isGenerating}
                        className="w-full bg-red-600 py-5 rounded-2xl flex-row items-center justify-center gap-3 shadow-xl shadow-red-600/20"
                    >
                        <MaterialIcons name="picture-as-pdf" size={24} color="white" />
                        <Text className="text-white font-black uppercase tracking-widest text-sm">Certificado de Donación</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleShare}
                        className="w-full py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 items-center justify-center"
                    >
                        <Text className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Compartir en Redes Sociales</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal transparent visible={isGenerating} animationType="fade">
                <View className="flex-1 bg-slate-950/60 items-center justify-center p-8">
                    <View className="bg-white dark:bg-slate-900 p-10 rounded-[40px] items-center w-full max-w-xs shadow-2xl">
                        <ActivityIndicator size="large" color="#ef4444" className="mb-6" />
                        <Text className="text-xl font-black text-slate-900 dark:text-white text-center uppercase tracking-tighter">Preparando Certificado</Text>
                        <Text className="text-xs text-slate-400 text-center mt-2 leading-relaxed">Firmando digitalmente tu reporte de donación...</Text>
                    </View>
                </View>
            </Modal>

            {showSuccess && (
                <View className="absolute top-12 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white px-6 py-3 rounded-full shadow-2xl flex-row items-center gap-3">
                    <MaterialIcons name="verified" size={20} color="#22c55e" />
                    <Text className="text-white dark:text-slate-900 text-[10px] font-black uppercase tracking-widest">Certificado Descargado</Text>
                </View>
            )}
        </SafeAreaView>
    );
};

export default DonationDetail;
