import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Linking
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useService, Order } from '../context/ServiceContext';
import { MaterialIcons } from '@expo/vector-icons';

const HomeServiceDetail: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { getOrderById } = useService();
    const [order, setOrder] = useState<Order | undefined>(undefined);

    useEffect(() => {
        if (id) {
            const foundOrder = getOrderById(id as string);
            setOrder(foundOrder);
        }
    }, [id, getOrderById]);

    if (!order) {
        return (
            <SafeAreaView className="flex-1 bg-white items-center justify-center">
                <Text className="text-slate-500">Cargando información del servicio...</Text>
            </SafeAreaView>
        );
    }

    const dateParts = order.date.split(', ');
    const displayDate = dateParts.length > 1 ? `${dateParts[0]}, ${dateParts[1]}` : order.date;
    const displayTime = dateParts.length > 2 ? dateParts[2] : '07:00 AM';

    const serviceDetail = {
        id: order.id,
        date: displayDate,
        time: displayTime,
        address: order.address,
        patient: order.patientName,
        status: order.status,
        professional: order.status === 'Agendado' ? 'Por Asignar' : 'Ana Beltrán',
        professionalRole: order.status === 'Agendado' ? 'Pendiente' : 'Enfermera Jefe',
        rated: order.rated,
        exams: order.exams || [],
        attachments: order.attachments || []
    };

    const statusStyles: Record<string, { bg: string, text: string }> = {
        'En Camino': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-red-600 dark:text-blue-400' },
        'Completado': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
        'Cancelado': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
        'Agendado': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm"
                >
                    <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900 dark:text-white">Detalle Domicilio</Text>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                <View className="bg-white dark:bg-slate-900 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm mb-6">
                    <View className="flex-row justify-between items-start mb-6">
                        <View>
                            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Referencia</Text>
                            <Text className="text-2xl font-black text-slate-900 dark:text-white">#{serviceDetail.id}</Text>
                        </View>
                        <View className={`px-3 py-1 rounded-lg ${statusStyles[serviceDetail.status]?.bg || 'bg-slate-100'}`}>
                            <Text className={`text-[10px] font-black uppercase tracking-tighter ${statusStyles[serviceDetail.status]?.text || 'text-slate-500'}`}>
                                {serviceDetail.status}
                            </Text>
                        </View>
                    </View>

                    <View className="flex-row pt-4 border-t border-slate-50 dark:border-slate-800">
                        <View className="flex-1">
                            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Fecha</Text>
                            <Text className="font-bold text-slate-800 dark:text-white text-sm">{serviceDetail.date}</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Hora Estimada</Text>
                            <Text className="font-bold text-slate-800 dark:text-white text-sm">{serviceDetail.time}</Text>
                        </View>
                    </View>
                </View>

                {serviceDetail.status !== 'Agendado' && serviceDetail.status !== 'Cancelado' && (
                    <View className="bg-white dark:bg-slate-900 p-5 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-sm mb-6">
                        <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Personal Asignado</Text>
                        <View className="flex-row items-center gap-4">
                            <View className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl items-center justify-center">
                                <MaterialIcons name="person" size={24} color="#2563eb" />
                            </View>
                            <View>
                                <Text className="font-bold text-slate-900 dark:text-white">{serviceDetail.professional}</Text>
                                <Text className="text-xs text-slate-500">{serviceDetail.professionalRole}</Text>
                            </View>
                        </View>
                    </View>
                )}

                <View className="bg-white dark:bg-slate-900 p-5 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-sm mb-6">
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Paciente</Text>
                    <View className="flex-row items-center gap-4">
                        <View className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-full items-center justify-center">
                            <MaterialIcons name="person" size={20} color="#94a3b8" />
                        </View>
                        <Text className="font-bold text-slate-900 dark:text-white">{serviceDetail.patient}</Text>
                    </View>
                </View>

                <View className="bg-slate-50 dark:bg-slate-900 p-5 rounded-[28px] border border-dashed border-slate-200 dark:border-slate-800 mb-6">
                    <View className="flex-row items-start gap-3">
                        <MaterialIcons name="location-pin" size={20} color="#2563eb" />
                        <View>
                            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Dirección de Toma</Text>
                            <Text className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">{serviceDetail.address}</Text>
                        </View>
                    </View>
                </View>

                <View className="space-y-4">
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Detalle de Solicitud</Text>

                    {serviceDetail.exams.length > 0 && (
                        <View className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-100 dark:border-slate-800 p-5 gap-y-3">
                            <Text className="text-xs font-bold text-slate-500 mb-1">Exámenes Solicitados</Text>
                            {serviceDetail.exams.map((exam, idx) => (
                                <View key={idx} className="flex-row items-center gap-3">
                                    <View className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 items-center justify-center">
                                        <MaterialIcons name="biotech" size={16} color="#2563eb" />
                                    </View>
                                    <Text className="text-sm font-bold text-slate-700 dark:text-slate-200">{exam}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {serviceDetail.attachments.length > 0 && (
                        <View className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-100 dark:border-slate-800 p-5 gap-y-3">
                            <Text className="text-xs font-bold text-slate-500 mb-1">Archivos Adjuntos</Text>
                            {serviceDetail.attachments.map((file, idx) => (
                                <View key={idx} className="flex-row items-center gap-3">
                                    <View className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 items-center justify-center">
                                        <MaterialIcons name="description" size={16} color="#94a3b8" />
                                    </View>
                                    <Text className="text-sm font-medium text-slate-600 dark:text-slate-400 truncate flex-1">{file}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            <View className="absolute bottom-8 left-6 right-6 gap-y-3">
                {serviceDetail.status === 'Agendado' && (
                    <TouchableOpacity
                        onPress={() => router.push(`/reprogram-home-service/${serviceDetail.id}`)}
                        className="w-full bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-3 shadow-xl shadow-red-600/20"
                    >
                        <MaterialIcons name="edit-calendar" size={20} color="white" />
                        <Text className="text-white font-black uppercase tracking-widest text-sm">REPROGRAMAR VISITA</Text>
                    </TouchableOpacity>
                )}

                {serviceDetail.status === 'Completado' && (
                    <TouchableOpacity
                        onPress={() => router.push(`/satisfaction-survey/${serviceDetail.id}`)}
                        disabled={serviceDetail.rated}
                        className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-3 shadow-xl ${serviceDetail.rated ? 'bg-slate-200 dark:bg-slate-800' : 'bg-green-500 shadow-green-500/20'}`}
                    >
                        <MaterialIcons name={serviceDetail.rated ? 'verified' : 'star'} size={20} color={serviceDetail.rated ? '#94a3b8' : 'white'} />
                        <Text className={`${serviceDetail.rated ? 'text-slate-400' : 'text-white'} font-black uppercase tracking-widest text-sm`}>
                            {serviceDetail.rated ? 'VISITA YA CALIFICADA' : 'CALIFICAR EXPERIENCIA'}
                        </Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    onPress={() => Linking.openURL('https://www.higueraescalante.com/horarios-de-atencion/')}
                    className="w-full border-2 border-slate-100 dark:border-slate-800 py-3.5 rounded-2xl items-center justify-center"
                >
                    <Text className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Contactar con Soporte</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default HomeServiceDetail;
