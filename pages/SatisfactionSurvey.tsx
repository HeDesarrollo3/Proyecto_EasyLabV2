import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput,
    ViewStyle
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const SatisfactionSurvey: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [rating, setRating] = useState(0);
    const [painLevel, setPainLevel] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [comment, setComment] = useState('');

    const painScale = [
        { level: 1, label: 'Nulo', color: '#22c55e' },
        { level: 2, label: '', color: '#4ade80' },
        { level: 3, label: 'Leve', color: '#facc15' },
        { level: 4, label: '', color: '#eab308' },
        { level: 5, label: 'Moderado', color: '#fb923c' },
        { level: 6, label: '', color: '#f97316' },
        { level: 7, label: 'Fuerte', color: '#f87171' },
        { level: 8, label: '', color: '#ef4444' },
        { level: 9, label: 'Intenso', color: '#dc2626' },
        { level: 10, label: 'Máximo', color: '#b91c1c' },
    ];

    const handleSubmit = () => {
        setSubmitted(true);
        setTimeout(() => {
            router.replace('/home-service-history');
        }, 2500);
    };

    if (submitted) {
        return (
            <View className="flex-1 bg-white dark:bg-slate-950 items-center justify-center p-8">
                <View className="w-24 h-24 bg-green-50 dark:bg-green-900/20 rounded-full items-center justify-center mb-6 shadow-xl shadow-green-500/10">
                    <MaterialIcons name="verified" size={56} color="#22c55e" />
                </View>
                <Text className="text-3xl font-black text-slate-900 dark:text-white mb-2 text-center">¡Gracias por tu opinión!</Text>
                <Text className="text-slate-500 text-center leading-relaxed">Tu retroalimentación nos ayuda a mejorar nuestro servicio cada día.</Text>
                <View className="mt-12 items-center">
                    <Text className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] animate-pulse">Regresando al historial...</Text>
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
                    <Text className="text-lg font-bold text-slate-900 dark:text-white">Encuesta de Calidad</Text>
                    <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Servicio {id}</Text>
                </View>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
                <View className="bg-slate-50 dark:bg-slate-900 p-5 rounded-[28px] flex-row items-center gap-4 border border-slate-100 dark:border-slate-800 mb-10">
                    <View className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl items-center justify-center shadow-sm">
                        <MaterialIcons name="medical-services" size={24} color="#2563eb" />
                    </View>
                    <View>
                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Profesional Asignado</Text>
                        <Text className="font-bold text-slate-900 dark:text-white">Carlos Ruiz</Text>
                    </View>
                </View>

                <View className="items-center mb-12">
                    <Text className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 text-center">¿Cómo calificarías tu experiencia general?</Text>
                    <View className="flex-row gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                <MaterialIcons
                                    name={rating >= star ? "star" : "star-outline"}
                                    size={48}
                                    color={rating >= star ? "#facc15" : "#f1f5f9"}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                    <Text className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                        {rating === 5 ? '¡Excelente!' : rating === 4 ? 'Muy Bueno' : rating === 3 ? 'Bueno' : rating === 2 ? 'Regular' : rating === 1 ? 'Malo' : 'Toca una estrella'}
                    </Text>
                </View>

                <View className="mb-12">
                    <View className="flex-row justify-between items-end mb-6 px-1">
                        <Text className="text-sm font-black text-slate-400 uppercase tracking-widest">Umbral del Dolor</Text>
                        <Text className={`text-2xl font-black ${painLevel > 7 ? 'text-red-500' : painLevel > 3 ? 'text-orange-500' : 'text-green-500'}`}>
                            {painLevel || '-'} / 10
                        </Text>
                    </View>

                    <View className="flex-row gap-1.5 h-20 items-end px-1">
                        {painScale.map((item) => (
                            <TouchableOpacity
                                key={item.level}
                                onPress={() => setPainLevel(item.level)}
                                style={{
                                    flex: 1,
                                    height: `${20 + item.level * 8}%`,
                                    backgroundColor: painLevel >= item.level ? item.color : '#f1f5f9',
                                    borderRadius: 8
                                }}
                            >
                                {item.label ? (
                                    <Text className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-8 text-center text-[7px] font-black text-slate-400 uppercase">
                                        {item.label}
                                    </Text>
                                ) : null}
                            </TouchableOpacity>
                        ))}
                    </View>
                    <Text className="mt-10 text-[10px] text-slate-400 text-center italic font-medium leading-relaxed px-4">
                        Indícanos qué tanta molestia sentiste durante la punción para mejorar nuestra técnica.
                    </Text>
                </View>

                <View className="mb-10">
                    <Text className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 px-1">¿Alguna observación adicional?</Text>
                    <TextInput
                        multiline
                        numberOfLines={5}
                        value={comment}
                        onChangeText={setComment}
                        placeholder="Escribe aquí tus comentarios, sugerencias o si hubo algún inconveniente..."
                        placeholderTextColor="#cbd5e1"
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 text-sm text-slate-900 dark:text-white min-h-[140px]"
                        textAlignVertical="top"
                    />
                </View>

                <TouchableOpacity
                    disabled={rating === 0 || painLevel === 0}
                    onPress={handleSubmit}
                    className={`w-full py-5 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl ${(rating === 0 || painLevel === 0) ? 'bg-slate-200 dark:bg-slate-800' : 'bg-blue-600 shadow-blue-600/20'}`}
                >
                    <Text className="text-white font-black uppercase tracking-widest text-sm">ENVIAR CALIFICACIÓN</Text>
                    <MaterialIcons name="send" size={20} color="white" />
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default SatisfactionSurvey;
