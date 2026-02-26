import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    Share,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const DonorCards: React.FC = () => {
    const router = useRouter();
    const [showInviteFeedback, setShowInviteFeedback] = useState(false);

    const donationHistory = [
        {
            id: 'DON-2024-001',
            date: '10 Feb 2024',
            type: 'Sangre Total',
            location: 'Sede Principal',
            icon: 'bloodtype' as const,
            color: 'red'
        },
        {
            id: 'DON-2023-045',
            date: '15 Nov 2023',
            type: 'Plaquetas (Aféresis)',
            location: 'Sede Norte',
            icon: 'layers' as const,
            color: 'orange'
        },
        {
            id: 'DON-2023-012',
            date: '20 Jul 2023',
            type: 'Sangre Total',
            location: 'Unidad Móvil',
            icon: 'bloodtype' as const,
            color: 'red'
        }
    ];

    const handleInvite = async () => {
        try {
            const result = await Share.share({
                message: '¡Hola! Te invito a salvar vidas con EasyLab. Donar sangre es regalar una oportunidad más a quien lo necesita. Únete al programa de donantes aquí: https://www.higueraescalante.com/banco-de-sangre/',
            });
            if (result.action === Share.sharedAction) {
                setShowInviteFeedback(true);
                setTimeout(() => setShowInviteFeedback(false), 3000);
            }
        } catch (error: any) {
            console.log(error.message);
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
                <View className="items-center">
                    <Text className="text-lg font-bold text-slate-900 dark:text-white">Donante de Vida</Text>
                    <Text className="text-[9px] font-black text-red-600 uppercase tracking-widest mt-0.5">EasyLab Oficial</Text>
                </View>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}>

                {/* Banner de Referidos */}
                <View className="bg-red-600 rounded-[32px] p-8 relative overflow-hidden mb-8 shadow-xl shadow-red-600/20">
                    <View className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full" />
                    <View className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full" />

                    <View className="items-center">
                        <View className="w-16 h-16 bg-white/20 rounded-2xl items-center justify-center mb-4">
                            <MaterialIcons name="diversity-1" size={32} color="white" />
                        </View>

                        <Text className="text-2xl font-black text-white text-center mb-2">Salva Vidas con Amigos</Text>
                        <Text className="text-xs text-white/80 text-center mb-8 max-w-[240px]">
                            Invita a tus conocidos y juntos multipliquen las oportunidades de vida.
                        </Text>

                        <TouchableOpacity
                            onPress={handleInvite}
                            className="w-full bg-white py-4 rounded-2xl flex-row items-center justify-center gap-3 shadow-lg"
                        >
                            <MaterialIcons name="share" size={20} color="#ef4444" />
                            <Text className="text-red-600 font-black uppercase tracking-widest text-[11px]">Compartir Invitación</Text>
                        </TouchableOpacity>

                        <View className="flex-row items-center justify-center gap-2 mt-4 opacity-80">
                            <MaterialIcons name="workspace-premium" size={14} color="white" />
                            <Text className="text-[10px] font-black text-white uppercase tracking-widest">8 Vidas Salvadas</Text>
                        </View>
                    </View>
                </View>

                {/* Tarjeta de Próxima Donación */}
                <View className="bg-white dark:bg-slate-900 rounded-[32px] p-6 border border-slate-100 dark:border-slate-800 shadow-sm items-center mb-8">
                    <View className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl items-center justify-center mb-4">
                        <MaterialIcons name="calendar-month" size={32} color="#ef4444" />
                    </View>
                    <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Próxima Fecha Hábil</Text>
                    <Text className="text-xl font-bold text-slate-900 dark:text-white">10 de Mayo, 2024</Text>

                    <TouchableOpacity
                        onPress={() => router.push('/donation-requirements')}
                        className="mt-4 px-6 py-2 rounded-full border border-slate-100 dark:border-slate-800"
                    >
                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revisar Requisitos</Text>
                    </TouchableOpacity>
                </View>

                {/* Historial */}
                <View className="space-y-4">
                    <View className="flex-row items-center justify-between px-1 mb-2">
                        <Text className="text-[11px] font-black uppercase tracking-widest text-slate-400">Historial de Aportes</Text>
                        <View className="flex-row items-center gap-2">
                            <Text className="text-[10px] font-bold text-slate-500">RH:</Text>
                            <View className="bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-lg border border-red-100 dark:border-red-950">
                                <Text className="text-[10px] font-black text-red-600">O+ Positivo</Text>
                            </View>
                        </View>
                    </View>

                    <View className="gap-y-3">
                        {donationHistory.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                onPress={() => router.push(`/donation-detail/${item.id}`)}
                                className="bg-white dark:bg-slate-900 p-4 rounded-[24px] flex-row items-center justify-between border border-slate-100 dark:border-slate-800 shadow-sm"
                            >
                                <View className="flex-row items-center gap-4">
                                    <View className={`w-12 h-12 rounded-2xl items-center justify-center ${item.color === 'red' ? 'bg-red-50 dark:bg-red-900/20' : 'bg-orange-50 dark:bg-orange-900/20'}`}>
                                        <MaterialIcons name={item.icon as any} size={24} color={item.color === 'red' ? '#ef4444' : '#f97316'} />
                                    </View>
                                    <View>
                                        <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{item.date}</Text>
                                        <Text className="font-bold text-slate-800 dark:text-white text-sm">{item.type}</Text>
                                        <View className="flex-row items-center gap-1 mt-0.5">
                                            <MaterialIcons name="location-on" size={12} color="#94a3b8" />
                                            <Text className="text-[10px] text-slate-500 font-medium">{item.location}</Text>
                                        </View>
                                    </View>
                                </View>
                                <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View className="mt-12 mb-8 bg-slate-50 dark:bg-slate-900 p-6 rounded-[24px] items-center border border-dashed border-slate-200 dark:border-slate-800">
                    <Text className="text-xs text-slate-500 dark:text-slate-400 text-center italic font-medium leading-relaxed">
                        "Donar sangre es regalar una oportunidad más a quien lo necesita. Gracias por ser parte de este cambio."
                    </Text>
                </View>
                <Text className="text-center text-[9px] text-slate-300 font-black uppercase tracking-[0.3em] mb-10">EasyLab Digital 2.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DonorCards;
