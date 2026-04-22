import React, { useState, useEffect } from 'react';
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
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { API_BASE_URL } from '../constants/Config';
import { Alert } from 'react-native';

const DonationDetail: React.FC = () => {
    const router = useRouter();
    const { data } = useLocalSearchParams();
    const [isGenerating, setIsGenerating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [donationData, setDonationData] = useState<any>(null);

    useEffect(() => {
        if (data) {
            try {
                const parsedData = JSON.parse(data as string);
                setDonationData(parsedData);
            } catch (e) {
                console.error("Error parsing donation data", e);
            }
        }
    }, [data]);

    const handleDownload = async () => {
        if (!donationData || !donationData.donorInfo) {
            Alert.alert('Información Incompleta', 'No se encontraron datos del donante para generar el certificado.');
            return;
        }

        setIsGenerating(true);
        try {
            // Determinar tipo de carnet basado en el tipo de donación
            let type = 'clasico';
            const donationTypeLower = donationData.type.toLowerCase();
            if (donationTypeLower.includes('oro')) type = 'oro';
            if (donationTypeLower.includes('hemoclasifica')) type = 'hemoclasificacion';

            const response = await fetch(`${API_BASE_URL}/certificates/donation`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    donorInfo: donationData.donorInfo,
                    donationInfo: {
                        fecha: donationData.date,
                        id: donationData.id
                    },
                    type: type
                })
            });

            if (!response.ok) throw new Error('Error al generar el PDF en el servidor');

            const blob = await response.blob();
            
            // Convertir blob a base64 para guardarlo con FileSystem
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve, reject) => {
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
            
            const base64 = await base64Promise;
            const fileBase64 = base64.split(',')[1];
            const fileUri = `${FileSystem.documentDirectory}certificado_donacion_${donationData.id}.pdf`;

            await FileSystem.writeAsStringAsync(fileUri, fileBase64, {
                encoding: 'base64',
            });

            setIsGenerating(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);

            // Abrir el menú de compartir nativo
            await Sharing.shareAsync(fileUri, {
                mimeType: 'application/pdf',
                dialogTitle: 'Tu Certificado de Donación',
                UTI: 'com.adobe.pdf'
            });

        } catch (error) {
            console.error("Error descargando certificado:", error);
            Alert.alert('Error', 'No se pudo generar o descargar el certificado en este momento.');
            setIsGenerating(false);
        }
    };

    const handleShare = async () => {
        if (!donationData) return;
        try {
            await Share.share({
                message: `¡Acabo de intentar salvar vidas en EasyLab! #DonanteEasyLab`,
            });
        } catch (error) {
            console.log(error);
        }
    };

    if (!donationData) {
        return (
            <SafeAreaView className="flex-1 bg-white dark:bg-slate-950 items-center justify-center">
                <ActivityIndicator size="large" color="#ef4444" />
            </SafeAreaView>
        );
    }

    const isPlaquetas = donationData.type?.toLowerCase().includes('plaqueta');
    const isPreDonation = donationData.isPreDonation;

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 shadow-sm"
                >
                    <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900 dark:text-white">
                    {isPreDonation ? 'Detalle Rechazo' : 'Detalle Aporte'}
                </Text>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false}>
                <View className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm mb-8">
                    <View className="flex-row justify-between items-start mb-8">
                        <View>
                            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Referencia</Text>
                            <Text className="text-3xl font-black text-slate-900 dark:text-white">#{donationData.id}</Text>
                        </View>
                        <View className={`w-14 h-14 rounded-2xl items-center justify-center ${isPreDonation ? 'bg-slate-100 dark:bg-slate-800' : isPlaquetas ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                            <MaterialIcons name={isPreDonation ? 'cancel' : isPlaquetas ? 'layers' : 'bloodtype'} size={32} color={isPreDonation ? '#64748b' : isPlaquetas ? '#f97316' : '#ef4444'} />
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
                                <Text className="font-bold text-slate-800 dark:text-white">{donationData.location}</Text>
                            </View>
                        </View>
                        
                        <View className="flex-row">
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tipo</Text>
                                <Text className="font-bold text-slate-800 dark:text-white">{donationData.type}</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estado</Text>
                                <View className={`${isPreDonation ? 'bg-slate-100 dark:bg-slate-800' : 'bg-green-100 dark:bg-green-900/20'} px-2 py-0.5 rounded-lg self-start`}>
                                    <Text className={`text-[9px] font-black ${isPreDonation ? 'text-slate-500' : 'text-green-700'} uppercase tracking-tighter`}>{donationData.status}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                {isPreDonation ? (
                    <View className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[32px] border border-dashed border-slate-200 dark:border-slate-800 mb-8">
                        <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Motivo de Rechazo</Text>
                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {donationData.observation || 'No se especificó un motivo para el rechazo.'}
                        </Text>
                    </View>
                ) : (
                    <View className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[32px] border border-dashed border-slate-200 dark:border-slate-800 mb-8">
                        <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Análisis del Donante</Text>
                        <View className="gap-y-4">
                            {[
                                { label: 'Volumen', value: isPlaquetas ? '250 ml' : '450 ml' },
                                { label: 'Hemoglobina', value: 'Consultar Resultados' },
                                { label: 'Observaciones', value: donationData.observation || 'Sin observaciones' }
                            ].map((item, i) => (
                                <View key={i} className="flex-row justify-between items-center">
                                    <Text className="text-sm font-medium text-slate-500">{item.label}</Text>
                                    <Text className="text-sm font-bold text-slate-900 dark:text-white max-w-[60%] text-right">{item.value}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                <View className="gap-y-4 mb-20">
                    {!isPreDonation && (
                        <TouchableOpacity
                            onPress={handleDownload}
                            disabled={isGenerating}
                            className="w-full bg-red-600 py-5 rounded-2xl flex-row items-center justify-center gap-3 shadow-xl shadow-red-600/20"
                        >
                            <MaterialIcons name="picture-as-pdf" size={24} color="white" />
                            <Text className="text-white font-black uppercase tracking-widest text-sm">Certificado de Donación</Text>
                        </TouchableOpacity>
                    )}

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
