import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput,
    Dimensions
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useService, Order } from '../context/ServiceContext';
import { MaterialIcons } from '@expo/vector-icons';

const ReprogramHomeService: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { getOrderById, updateOrder } = useService();
    const [order, setOrder] = useState<Order | undefined>(undefined);

    useEffect(() => {
        if (id) {
            const foundOrder = getOrderById(id as string);
            if (foundOrder) {
                setOrder(foundOrder);
            }
        }
    }, [id, getOrderById]);

    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
    const [reprogramReason, setReprogramReason] = useState<string>('');
    const [additionalNotes, setAdditionalNotes] = useState<string>('');
    const [step, setStep] = useState(1);
    const [viewDate, setViewDate] = useState(new Date());

    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const daysOfWeek = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const reasons = [
        { id: 'schedule', label: 'Conflicto de horario', icon: 'schedule' as const },
        { id: 'fasting', label: 'Ayuno incompleto', icon: 'emergency' as const },
        { id: 'location', label: 'No estaré en la dirección', icon: 'home' as const },
        { id: 'health', label: 'Malestar imprevisto', icon: 'healing' as const },
        { id: 'other', label: 'Otro motivo', icon: 'more-horiz' as const }
    ];

    const getDaysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (month: number, year: number) => {
        let day = new Date(year, month, 1).getDay();
        return day === 0 ? 6 : day - 1;
    };

    const currentMonth = viewDate.getMonth();
    const currentYear = viewDate.getFullYear();
    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const today = new Date();
    const isPastMonth = currentYear < today.getFullYear() || (currentYear === today.getFullYear() && currentMonth < today.getMonth());

    const handlePrevMonth = () => setViewDate(new Date(currentYear, currentMonth - 1, 1));
    const handleNextMonth = () => setViewDate(new Date(currentYear, currentMonth + 1, 1));

    const handleReprogram = () => {
        if (!order || !selectedDay) return;
        const newDateStr = `${selectedDay} ${monthNames[selectedMonth].substring(0, 3)} ${selectedYear}, 07:00 AM`;
        updateOrder(order.id, {
            date: newDateStr,
            timestamp: new Date(selectedYear, selectedMonth, selectedDay).getTime(),
            status: 'Agendado'
        });
        setStep(2);
        setTimeout(() => {
            router.replace('/home-service-history');
        }, 3000);
    };

    if (step === 2) {
        return (
            <View className="flex-1 bg-white dark:bg-slate-950 items-center justify-center p-8">
                <View className="w-24 h-24 bg-green-50 dark:bg-green-900/20 rounded-full items-center justify-center mb-6 shadow-xl shadow-green-500/10">
                    <MaterialIcons name="event-available" size={56} color="#22c55e" />
                </View>
                <Text className="text-3xl font-black text-slate-900 dark:text-white mb-2 text-center">¡Visita Reprogramada!</Text>
                <Text className="text-slate-500 text-center leading-relaxed">
                    Tu cita para el <Text className="font-bold text-slate-900 dark:text-white">{selectedDay} de {monthNames[selectedMonth]}</Text> ha sido actualizada.
                </Text>
                <View className="mt-12 items-center">
                    <Text className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] animate-pulse">Sincronizando calendario...</Text>
                </View>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm">
                    <MaterialIcons name="close" size={24} color="#475569" className="dark:text-white" />
                </TouchableOpacity>
                <View className="items-center">
                    <Text className="text-lg font-bold text-slate-900 dark:text-white">Reprogramar Visita</Text>
                    <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Servicio {id}</Text>
                </View>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
                <View className="mb-8">
                    <View className="flex-row items-center justify-between mb-4 px-1">
                        <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest">1. Nueva Fecha de Atención</Text>
                        <View className="flex-row items-center gap-2">
                            <TouchableOpacity disabled={isPastMonth} onPress={handlePrevMonth} className={`w-8 h-8 rounded-lg border border-slate-100 dark:border-slate-800 items-center justify-center ${isPastMonth ? 'opacity-20' : ''}`}>
                                <MaterialIcons name="chevron-left" size={20} color="#475569" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleNextMonth} className="w-8 h-8 rounded-lg border border-slate-100 dark:border-slate-800 items-center justify-center">
                                <MaterialIcons name="chevron-right" size={20} color="#475569" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View className="bg-white dark:bg-slate-900 p-5 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm">
                        <Text className="text-center text-xs font-bold text-slate-500 mb-6 uppercase tracking-widest">{monthNames[currentMonth]} {currentYear}</Text>
                        <View className="flex-row justify-between mb-4">
                            {daysOfWeek.map(day => <Text key={day} className="w-8 text-center text-[10px] font-black text-slate-300 uppercase">{day}</Text>)}
                        </View>
                        <View className="flex-row flex-wrap">
                            {Array.from({ length: firstDay }).map((_, i) => <View key={`empty-${i}`} className="w-[14.28%] aspect-square" />)}
                            {Array.from({ length: daysInMonth }).map((_, i) => {
                                const day = i + 1;
                                const isPastDay = new Date(currentYear, currentMonth, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                                const isSelected = selectedDay === day && selectedMonth === currentMonth && selectedYear === currentYear;
                                return (
                                    <TouchableOpacity
                                        key={day}
                                        disabled={isPastDay}
                                        onPress={() => { setSelectedDay(day); setSelectedMonth(currentMonth); setSelectedYear(currentYear); }}
                                        className={`w-[14.28%] aspect-square rounded-xl items-center justify-center ${isPastDay ? 'bg-transparent' : isSelected ? 'bg-blue-600 shadow-lg' : 'bg-transparent'}`}
                                    >
                                        <Text className={`font-bold text-sm ${isPastDay ? 'text-slate-200 dark:text-slate-800' : isSelected ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                                            {day}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </View>

                <View className="mb-8">
                    <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">2. Motivo de la Reprogramación</Text>
                    <View className="flex-row flex-wrap gap-3">
                        {reasons.map((reason) => (
                            <TouchableOpacity
                                key={reason.id}
                                onPress={() => setReprogramReason(reason.id)}
                                className={`w-[47%] p-4 rounded-2xl border-2 ${reprogramReason === reason.id ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-600' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}
                            >
                                <MaterialIcons name={reason.icon as any} size={24} color={reprogramReason === reason.id ? '#2563eb' : '#cbd5e1'} className="mb-2" />
                                <Text className={`text-[10px] font-bold leading-tight ${reprogramReason === reason.id ? 'text-blue-600' : 'text-slate-500'}`}>
                                    {reason.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View className="mb-8">
                    <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">3. Observaciones Adicionales</Text>
                    <TextInput
                        multiline
                        numberOfLines={4}
                        value={additionalNotes}
                        onChangeText={setAdditionalNotes}
                        placeholder="Describe brevemente por qué necesitas el cambio de fecha..."
                        placeholderTextColor="#cbd5e1"
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 text-sm text-slate-900 dark:text-white min-h-[100px]"
                        textAlignVertical="top"
                    />
                </View>

                <TouchableOpacity
                    disabled={!selectedDay || !reprogramReason}
                    onPress={handleReprogram}
                    className={`w-full py-5 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl ${(!selectedDay || !reprogramReason) ? 'bg-slate-200 dark:bg-slate-800' : 'bg-blue-600 shadow-blue-600/20'}`}
                >
                    <Text className="text-white font-black uppercase tracking-widest text-sm">GUARDAR CAMBIOS</Text>
                    <MaterialIcons name="check-circle" size={20} color="white" />
                </TouchableOpacity>

                <Text className="text-center text-[10px] text-slate-400 font-bold mt-6 uppercase tracking-tighter max-w-[280px] mx-auto leading-tight">
                    Recuerda que el ayuno debe cumplirse para la nueva fecha seleccionada.
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ReprogramHomeService;
