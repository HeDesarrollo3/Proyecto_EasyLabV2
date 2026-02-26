import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    Alert,
    FlatList,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useService } from '../context/ServiceContext';
import { MaterialIcons } from '@expo/vector-icons';

const NewOrderStep2: React.FC = () => {
    const router = useRouter();
    const { updateNewOrderData, addOrder } = useService();

    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
    const [viewDate, setViewDate] = useState(new Date());

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedExams, setSelectedExams] = useState<string[]>([]);
    const [attachments, setAttachments] = useState<string[]>([]); // Strings for mock UI
    const [showExamList, setShowExamList] = useState(false);

    const AVAILABLE_EXAMS = [
        "Hemograma Completo", "Glucosa en Ayunas", "Colesterol Total", "Triglicéridos",
        "Creatinina", "Urea", "Ácido Úrico", "Perfil Lipídico", "Perfil Hepático",
        "TSH", "T4 Libre", "Examen General de Orina", "Coprológico", "Vitamin B12", "Vitamina D"
    ];

    const filteredExams = AVAILABLE_EXAMS.filter(exam =>
        exam.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !selectedExams.includes(exam)
    );

    const handleAddExam = (exam: string) => {
        setSelectedExams([...selectedExams, exam]);
        setSearchTerm('');
        setShowExamList(false);
    };

    const handleRemoveExam = (exam: string) => {
        setSelectedExams(selectedExams.filter(e => e !== exam));
    };

    const monthNames = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const daysOfWeek = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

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

    const handleConfirm = async () => {
        if (!selectedDay) return;
        const date = new Date(selectedYear, selectedMonth, selectedDay, 7, 0);
        const orderId = await addOrder({
            date,
            exams: selectedExams,
            attachments: attachments
        });
        if (orderId) {
            router.push('/order-success');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-4 py-4 border-b border-slate-100 dark:border-slate-800">
                <View className="flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => router.back()} className="size-12 items-center justify-center rounded-full">
                        <MaterialIcons name="arrow-back-ios" size={24} color="#181111" className="dark:text-white" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold flex-1 text-center mr-12 text-slate-900 dark:text-white">
                        Nueva Orden
                    </Text>
                </View>
                <View className="mt-4 px-2">
                    <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-[11px] font-black uppercase text-red-600">Paso 2 de 3</Text>
                        <Text className="text-[11px] font-bold uppercase text-slate-400">Detalles de Visita</Text>
                    </View>
                    <View className="flex-row h-1.5 w-full gap-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <View className="h-full w-1/3 rounded-full bg-red-600"></View>
                        <View className="h-full w-1/3 rounded-full bg-red-600"></View>
                        <View className="h-full w-1/3 rounded-full bg-slate-200 dark:bg-slate-700"></View>
                    </View>
                </View>
            </View>

            <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 180 }}>
                {/* Sección: Exámenes */}
                <View className="mb-8">
                    <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2">¿Qué exámenes necesitas?</Text>
                    <View className="relative">
                        <View className="absolute left-4 top-4 z-10">
                            <MaterialIcons name="search" size={24} color="#94a3b8" />
                        </View>
                        <TextInput
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white"
                            placeholder="Buscar exámenes..."
                            placeholderTextColor="#94a3b8"
                            value={searchTerm}
                            onChangeText={(text) => {
                                setSearchTerm(text);
                                setShowExamList(true);
                            }}
                            onFocus={() => setShowExamList(true)}
                        />
                    </View>

                    {showExamList && searchTerm !== '' && filteredExams.length > 0 && (
                        <View className="mt-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
                            {filteredExams.map(exam => (
                                <TouchableOpacity
                                    key={exam}
                                    onPress={() => handleAddExam(exam)}
                                    className="px-5 py-4 border-b border-slate-50 dark:border-slate-800"
                                >
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">{exam}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    <View className="flex-row flex-wrap gap-2 mt-4">
                        {selectedExams.map(exam => (
                            <View key={exam} className="bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-full flex-row items-center gap-2">
                                <Text className="text-red-600 dark:text-blue-400 text-xs font-bold">{exam}</Text>
                                <TouchableOpacity onPress={() => handleRemoveExam(exam)}>
                                    <MaterialIcons name="close" size={14} color="#3b82f6" />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Sección: Archivos */}
                <View className="mb-8">
                    <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2">Adjuntar Orden Médica</Text>
                    <View className="flex-row gap-4">
                        <TouchableOpacity className="flex-1 items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            <MaterialIcons name="upload-file" size={32} color="#3b82f6" />
                            <Text className="text-xs font-bold text-slate-500 mt-2">Subir archivo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity className="flex-1 items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            <MaterialIcons name="photo-camera" size={32} color="#3b82f6" />
                            <Text className="text-xs font-bold text-slate-500 mt-2">Tomar foto</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Sección: Calendario */}
                <View className="mb-12">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-lg font-bold text-slate-900 dark:text-white">Fecha de Toma</Text>
                        <View className="bg-blue-50 px-3 py-1 rounded-full">
                            <Text className="text-[10px] font-black text-blue-600 uppercase">5am - 9am</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => setShowCalendar(!showCalendar)}
                        className={`flex-row items-center gap-4 p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border ${showCalendar ? 'border-blue-600 shadow-md' : 'border-slate-100 dark:border-slate-800'}`}
                    >
                        <View className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl items-center justify-center shadow-sm">
                            <MaterialIcons name="calendar-today" size={24} color="#3b82f6" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-[11px] text-slate-400 font-black uppercase tracking-widest">
                                {selectedDay ? 'Fecha Confirmada' : 'Selecciona el día'}
                            </Text>
                            <Text className="text-base font-bold text-slate-800 dark:text-white">
                                {selectedDay ? `${selectedDay} de ${monthNames[selectedMonth]}, ${selectedYear}` : 'Toca para abrir calendario'}
                            </Text>
                        </View>
                        <MaterialIcons name={showCalendar ? 'expand-less' : 'expand-more'} size={24} color="#cbd5e1" />
                    </TouchableOpacity>

                    {showCalendar && (
                        <View className="mt-4 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-xl">
                            <View className="flex-row items-center justify-between mb-6">
                                <Text className="text-sm font-black uppercase text-slate-400 tracking-widest">
                                    {monthNames[currentMonth]} {currentYear}
                                </Text>
                                <View className="flex-row gap-3">
                                    <TouchableOpacity
                                        onPress={() => setViewDate(new Date(currentYear, currentMonth - 1, 1))}
                                        disabled={isPastMonth}
                                        className={`size-10 rounded-xl border border-slate-100 dark:border-slate-800 items-center justify-center ${isPastMonth ? 'opacity-20' : ''}`}
                                    >
                                        <MaterialIcons name="chevron-left" size={24} color="#1e293b" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => setViewDate(new Date(currentYear, currentMonth + 1, 1))}
                                        className="size-10 rounded-xl border border-slate-100 dark:border-slate-800 items-center justify-center"
                                    >
                                        <MaterialIcons name="chevron-right" size={24} color="#1e293b" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View className="flex-row justify-around mb-4">
                                {daysOfWeek.map(d => <Text key={d} className="text-[10px] font-black text-slate-300">{d}</Text>)}
                            </View>

                            {/* Simplificación de la cuadrícula de días para RN */}
                            <View className="flex-row flex-wrap justify-start">
                                {/* Empty offsets */}
                                {Array.from({ length: firstDay }).map((_, i) => <View key={`e-${i}`} className="w-[14.28%] aspect-square" />)}
                                {/* Days */}
                                {Array.from({ length: daysInMonth }).map((_, i) => {
                                    const day = i + 1;
                                    const isSelected = selectedDay === day && selectedMonth === currentMonth && selectedYear === currentYear;
                                    return (
                                        <TouchableOpacity
                                            key={day}
                                            onPress={() => {
                                                setSelectedDay(day);
                                                setSelectedMonth(currentMonth);
                                                setSelectedYear(currentYear);
                                                setShowCalendar(false);
                                            }}
                                            className={`w-[14.28%] aspect-square items-center justify-center rounded-xl ${isSelected ? 'bg-blue-600 shadow-lg' : ''}`}
                                        >
                                            <Text className={`font-bold ${isSelected ? 'text-white' : 'text-slate-800 dark:text-slate-300'}`}>{day}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Footer Summary */}
            <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 p-6 border-t border-slate-100 dark:border-slate-800 pb-10">
                <View className="flex-row justify-between items-center mb-4 px-2">
                    <View>
                        <Text className="text-slate-400 text-[11px] font-black uppercase">Resumen</Text>
                        <Text className="text-slate-500 text-xs font-medium">Exámenes a Domicilio</Text>
                    </View>
                    <Text className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">$85.200</Text>
                </View>
                <TouchableOpacity
                    onPress={handleConfirm}
                    disabled={!selectedDay || (selectedExams.length === 0 && attachments.length === 0)}
                    className={`w-full py-5 rounded-2xl flex-row items-center justify-center gap-3 ${(!selectedDay || (selectedExams.length === 0 && attachments.length === 0)) ? 'bg-slate-300' : 'bg-blue-600 shadow-xl'}`}
                >
                    <Text className="text-white font-black text-lg uppercase tracking-widest">CONFIRMAR Y AGENDAR</Text>
                    <MaterialIcons name="arrow-forward" size={24} color="white" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default NewOrderStep2;
