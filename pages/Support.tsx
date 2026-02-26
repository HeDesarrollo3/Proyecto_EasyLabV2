import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Linking,
    Platform,
    StatusBar
} from 'react-native';
// Reemplazamos react-router-dom por expo-router
import { useRouter } from 'expo-router';
// Reemplazamos Material Symbols por Expo Vector Icons (MaterialIcons)
import { MaterialIcons } from '@expo/vector-icons';

const Support: React.FC = () => {
    const router = useRouter();
    const [activeFaq, setActiveFaq] = useState<number | null>(null);

    const faqs = [
        {
            id: 1,
            category: 'Resultados',
            question: '¿Cuánto tiempo tardan mis resultados?',
            answer: 'La mayoría de los exámenes de rutina (Hemogramas, Glucosa) están listos en 24 horas. Exámenes especializados pueden tardar de 3 a 5 días hábiles.'
        },
        {
            id: 2,
            category: 'Citas',
            question: '¿Puedo cancelar una cita a domicilio?',
            answer: 'Sí, puedes cancelarla o reprogramarla desde la sección "Domicilios" con al menos 12 horas de antelación sin costo adicional.'
        },
        {
            id: 3,
            category: 'Pagos',
            question: '¿Qué métodos de pago aceptan?',
            answer: 'Aceptamos Tarjetas de Crédito, Débito, PSE y pago en efectivo directamente al profesional de salud que te visita.'
        },
        {
            id: 4,
            category: 'Ayuno',
            question: '¿Es obligatorio estar en ayunas?',
            answer: 'Depende del examen. Para perfiles lipídicos y glucosa es obligatorio un ayuno de 8 a 12 horas. Consulta nuestra "Guía de Preparación" para más detalle.'
        }
    ];

    const handleOpenPQRS = () => {
        Linking.openURL('https://www.higueraescalante.com/fqrs/');
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <StatusBar barStyle={Platform.OS === 'ios' ? 'dark-content' : 'default'} />

            {/* Header */}
            <View className="flex-row items-center p-4 border-b border-gray-100 dark:border-gray-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-12 h-12 items-center justify-center rounded-full active:bg-gray-100 dark:active:bg-gray-800"
                >
                    <MaterialIcons name="arrow-back-ios" size={24} color="#181111" />
                </TouchableOpacity>
                <Text className="flex-1 text-center mr-12 text-[#181111] dark:text-white text-xl font-bold tracking-tight">
                    Centro de Ayuda
                </Text>
            </View>

            <ScrollView
                className="flex-1 px-6 mt-6"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Banner PQRS */}
                <View className="mb-8">
                    <View className="bg-blue-50 dark:bg-blue-900/10 border-2 border-blue-100 dark:border-blue-900/20 rounded-[40px] p-8 relative overflow-hidden">
                        {/* Círculo decorativo */}
                        <View className="absolute -right-8 -top-8 w-32 h-32 bg-blue-100/50 dark:bg-blue-800/10 rounded-full" />

                        <View className="z-10">
                            <View className="w-14 h-14 bg-blue-600 rounded-2xl items-center justify-center mb-4 shadow-lg">
                                <MaterialIcons name="rate-review" size={30} color="white" />
                            </View>

                            <Text className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">
                                PQRS
                            </Text>

                            <Text className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 font-medium">
                                ¿Tienes alguna petición, queja, reclamo o sugerencia? Queremos escucharte para mejorar nuestro servicio.
                            </Text>

                            <TouchableOpacity
                                onPress={handleOpenPQRS}
                                className="flex-row items-center justify-center bg-blue-600 px-6 py-4 rounded-xl shadow-xl"
                            >
                                <Text className="text-white font-bold text-xs tracking-widest uppercase mr-2">
                                    RADICAR SOLICITUD
                                </Text>
                                <MaterialIcons name="open-in-new" size={18} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* FAQs Section */}
                <View className="mb-8">
                    <View className="flex-row items-center mb-6 px-1">
                        <MaterialIcons name="live-help" size={24} color="#2563eb" />
                        <Text className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight ml-2">
                            Preguntas Frecuentes
                        </Text>
                    </View>

                    <View>
                        {faqs.map((faq) => (
                            <View
                                key={faq.id}
                                className={`mb-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border ${activeFaq === faq.id ? 'border-blue-500' : 'border-gray-100 dark:border-gray-800'}`}
                            >
                                <TouchableOpacity
                                    onPress={() => setActiveFaq(activeFaq === faq.id ? null : faq.id)}
                                    className="flex-row items-center p-5"
                                >
                                    <View className={`w-10 h-10 rounded-xl items-center justify-center ${activeFaq === faq.id ? 'bg-blue-600' : 'bg-white dark:bg-gray-700'}`}>
                                        <Text className={`text-[10px] font-black ${activeFaq === faq.id ? 'text-white' : 'text-slate-400'}`}>
                                            {faq.id}
                                        </Text>
                                    </View>

                                    <View className="flex-1 ml-4">
                                        <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-0.5">
                                            {faq.category}
                                        </Text>
                                        <Text className="text-[15px] font-bold text-slate-800 dark:text-white leading-tight">
                                            {faq.question}
                                        </Text>
                                    </View>

                                    <MaterialIcons
                                        name={activeFaq === faq.id ? "expand-less" : "expand-more"}
                                        size={24}
                                        color={activeFaq === faq.id ? "#2563eb" : "#cbd5e1"}
                                    />
                                </TouchableOpacity>

                                {activeFaq === faq.id && (
                                    <View className="pb-5 px-5 pt-4 border-t border-gray-100 dark:border-gray-700 ml-14">
                                        <Text className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                                            {faq.answer}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>
                </View>

                {/* Sección: Sobre EasyLab */}
                <View className="mb-8">
                    <TouchableOpacity
                        onPress={() => router.push('/about')}
                        className="w-full bg-slate-50 dark:bg-slate-800/60 p-6 rounded-[32px] border border-slate-100 dark:border-slate-700 overflow-hidden"
                    >
                        <View className="z-10">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-xl font-extrabold text-slate-900 dark:text-white">
                                    Conoce EasyLab
                                </Text>
                                <MaterialIcons name="arrow-forward" size={24} color="#2563eb" />
                            </View>
                            <Text className="text-slate-500 dark:text-slate-400 text-sm max-w-[250px] leading-relaxed font-medium">
                                Más de 20 años brindando resultados precisos y confiables para tu salud con los más altos estándares.
                            </Text>
                        </View>

                        {/* Icono de fondo (Watermark) */}
                        <View className="absolute -right-4 -bottom-4 opacity-10">
                            <MaterialIcons name="verified-user" size={96} color="#94a3b8" />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Contacto Directo */}
                <View className="bg-slate-900 dark:bg-slate-100 rounded-[32px] p-6 flex-row items-center justify-between">
                    <View>
                        <Text className="text-[10px] font-black text-white/60 dark:text-slate-900/60 uppercase tracking-widest mb-1">
                            ¿Aún tienes dudas?
                        </Text>
                        <Text className="text-lg font-black text-white dark:text-slate-900">
                            Habla con un asesor
                        </Text>
                    </View>
                    <TouchableOpacity className="bg-blue-600 w-14 h-14 rounded-2xl items-center justify-center shadow-xl">
                        <MaterialIcons name="chat" size={24} color="white" />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default Support;
