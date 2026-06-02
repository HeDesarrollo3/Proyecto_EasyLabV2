import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Modal,
    Alert
} from 'react-native';
import MapView, { Marker, UrlTile, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth, FamilyMember } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { MAP_SERVICES } from '../constants/Config';

const EditFamilyMember: React.FC = () => {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { id } = useLocalSearchParams();
    const memberId = Array.isArray(id) ? id[0] : id;
    const { user, updateUser, updateFamilyMemberDetail, getFamilyMemberDetail } = useAuth();
    const [isFetching, setIsFetching] = useState(true);

    const [formData, setFormData] = useState({
        firstName: '',
        middleName: '',
        lastName: '',
        surName: '',
        birthDate: '',
        gender: '',
        identificationType: '',
        identification: '',
        relationship: '',
        phone: '',
        phoneNumber: '',
        eps: '',
        email: '',
        address: '',
        latitude: 0,
        longitude: 0
    });

    const [isTitular, setIsTitular] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showGenderModal, setShowGenderModal] = useState(false);
    const [showIdModal, setShowIdModal] = useState(false);

    // Fecha límite (hace 18 años) para menores de edad
    const maxDate18YearsAgo = new Date();
    maxDate18YearsAgo.setFullYear(maxDate18YearsAgo.getFullYear() - 18);

    const isMinor = (dateStr: string) => {
        if (!dateStr || dateStr.length !== 10) return false;
        const parts = dateStr.split('/');
        if (parts.length !== 3) return false;
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);
        
        const birth = new Date(year, month - 1, day);
        if (birth.getDate() !== day || birth.getMonth() !== month - 1 || birth.getFullYear() !== year) return false;
        return birth > maxDate18YearsAgo;
    };

    useEffect(() => {
        const loadDetail = async () => {
            if (!memberId) return;
            
            setIsFetching(true);
            const result = await getFamilyMemberDetail(memberId);
            
            if (result.success && result.data) {
                const data = result.data;
                // Formatear fecha para el input (YYYY-MM-DD -> DD/MM/AAAA)
                let formattedDate = '';
                if (data.BirthDate) {
                    const date = new Date(data.BirthDate);
                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    formattedDate = `${day}/${month}/${year}`;
                }

                setFormData({
                    firstName: data.FirstName || '',
                    middleName: data.MiddleName || '',
                    lastName: data.LastName || '',
                    surName: data.SurName || '',
                    birthDate: formattedDate,
                    gender: data.Gender === 'M' ? 'Masculino' : data.Gender === 'F' ? 'Femenino' : '',
                    identificationType: data.IdentificationType || '',
                    identification: data.Identification || '',
                    relationship: data.Relationship || 'Hijo(a)',
                    phone: data.Mobile || data.PhoneNumber || '',
                    phoneNumber: data.PhoneNumber || '',
                    eps: data.Eps || '',
                    email: data.Email || '',
                    address: data.Address || '',
                    latitude: data.Latitude || 0,
                    longitude: data.Longitude || 0
                });
            } else {
                Alert.alert("Error", "No se pudo obtener el detalle del familiar.");
                router.back();
            }
            setIsFetching(false);
        };

        if (memberId) {
            loadDetail();
        }
    }, [memberId]);

    const handleChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBirthDateText = (text: string) => {
        let cleaned = text.replace(/[^0-9]/g, '');
        if (cleaned.length >= 3 && cleaned.length <= 4) {
            cleaned = cleaned.replace(/^(\d{2})(\d)/, '$1/$2');
        } else if (cleaned.length >= 5) {
            cleaned = cleaned.replace(/^(\d{2})(\d{2})(\d)/, '$1/$2/$3');
        }
        handleChange('birthDate', cleaned.substring(0, 10));
    };

    const isAllValid = 
        formData.firstName && 
        formData.lastName && 
        isMinor(formData.birthDate) && 
        formData.gender && 
        formData.identificationType &&
        formData.identification &&
        formData.eps;

    const handleSubmit = async () => {
        if (!isAllValid || !memberId) return;
        
        setIsSaving(true);
        try {
            const payload = {
                email: formData.email,
                mobile: formData.phone, // El campo 'phone' en el estado mapea a 'mobile' en el API
                phoneNumber: formData.phoneNumber,
                eps: formData.eps
            };

            const result = await updateFamilyMemberDetail(memberId, payload);
            
            if (result.success) {
                Alert.alert("Éxito", "Información del familiar actualizada correctamente.");
                router.back();
            } else {
                Alert.alert("Error", result.message || "No se pudo actualizar el familiar.");
            }
        } catch (error) {
            console.error("Error al guardar:", error);
            Alert.alert("Error", "Ocurrió un problema al intentar guardar los cambios.");
        } finally {
            setIsSaving(false);
        }
    };

    const genderOptions = [
        { label: 'Masculino', value: 'Masculino' },
        { label: 'Femenino', value: 'Femenino' }
    ];

    const idTypeOptions = [
        { label: 'Tarjeta de Identidad', value: 'TI' },
        { label: 'Registro Civil', value: 'RC' },
        { label: 'Pasaporte', value: 'PP' }
    ];

    return (
        <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                {/* Header Elite */}
                <View className="flex-row items-center justify-between px-6 h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 z-10">
                    <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
                        <MaterialIcons name="arrow-back-ios" size={18} color="#64748b" />
                    </TouchableOpacity>
                    <Text className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[4px]">Detalle del Familiar</Text>
                    <View className="w-8" />
                </View>

                {isFetching ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator size="large" color="#dc2626" />
                        <Text className="mt-4 text-slate-500 font-medium">Cargando información...</Text>
                    </View>
                ) : (
                    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 24, paddingBottom: 150 }}>
                    
                    <View className="gap-y-6">
                        {/* SECCIÓN 1: DATOS PERSONALES */}
                        <View>
                            <View className="mb-4">
                                <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-l-2 border-red-600 pl-2">Datos Personales</Text>
                            </View>
                            
                            <View className="gap-y-4">
                                <View className="flex-row gap-4">
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Primer Nombre</Text>
                                        <TextInput
                                            className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800 font-bold"
                                            placeholder="Ej. Juan"
                                            value={formData.firstName}
                                            editable={false}
                                        />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Segundo Nombre</Text>
                                        <TextInput
                                            className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                                            placeholder=""
                                            value={formData.middleName}
                                            editable={false}
                                        />
                                    </View>
                                </View>

                                <View className="flex-row gap-4">
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Primer Apellido</Text>
                                        <TextInput
                                            className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800 font-bold"
                                            placeholder="Ej. Pérez"
                                            value={formData.lastName}
                                            editable={false}
                                        />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Segundo Apellido</Text>
                                        <TextInput
                                            className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                                            placeholder=""
                                            value={formData.surName}
                                            editable={false}
                                        />
                                    </View>
                                </View>

                                <View className="flex-row gap-4">
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Nacimiento</Text>
                                        <View className="relative">
                                            <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="calendar-today" size={20} color="#94a3b8" /></View>
                                            <TextInput
                                                className={`w-full pl-12 pr-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800`}
                                                placeholder="DD/MM/AAAA"
                                                keyboardType="numeric"
                                                maxLength={10}
                                                value={formData.birthDate}
                                                editable={false}
                                            />
                                        </View>
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Sexo</Text>
                                        <View
                                            className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                        >
                                            <Text className={"text-slate-500 dark:text-slate-400 font-bold"}>
                                                {formData.gender || "Seleccionar"}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </View>

                        {/* SECCIÓN 2: DOCUMENTOS DE IDENTIDAD */}
                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <View className="mb-4">
                                <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-l-2 border-red-600 pl-2">Documentos de Identidad</Text>
                            </View>

                            <View className="flex-row gap-4">
                                <View className="flex-1">
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Tipo de Identificación</Text>
                                    <View
                                        className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                    >
                                        <Text className={"text-slate-500 dark:text-slate-400 font-bold"}>
                                            {formData.identificationType || "Seleccionar"}
                                        </Text>
                                    </View>
                                </View>
                                <View className="flex-[1.5]">
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Número de Identificación</Text>
                                    <TextInput
                                        className="w-full px-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800 font-bold"
                                        keyboardType="number-pad"
                                        value={formData.identification}
                                        editable={false}
                                    />
                                </View>
                            </View>
                            
                            <View className="flex-row gap-4 mt-4">
                                <View className="flex-1">
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">EPS o Aseguradora</Text>
                                    <View className="relative">
                                        <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="health-and-safety" size={20} color="#94a3b8" /></View>
                                        <TextInput
                                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                                            value={formData.eps}
                                            onChangeText={(val) => handleChange('eps', val)}
                                        />
                                    </View>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Teléfono Fijo</Text>
                                    <View className="relative">
                                        <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="phone" size={20} color="#94a3b8" /></View>
                                        <TextInput
                                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                                            placeholder=""
                                            keyboardType="phone-pad"
                                            value={formData.phoneNumber}
                                            onChangeText={(val) => handleChange('phoneNumber', val)}
                                        />
                                    </View>
                                </View>
                            </View>
                        </View>

                        {/* SECCIÓN 3: UBICACIÓN (MAPA) */}
                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <View className="mb-4">
                                <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-l-2 border-red-600 pl-2">Ubicación Registrada</Text>
                                <Text className="text-sm font-bold text-slate-600 dark:text-slate-400 mt-2 ml-2 leading-tight" numberOfLines={2}>
                                    {formData.address || "No se detectó dirección textual"}
                                </Text>
                            </View>

                            <View className="w-full h-52 rounded-[32px] overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-100">
                                {formData.latitude !== 0 && formData.latitude !== null ? (
                                    <View style={{ flex: 1 }}>
                                        <MapView
                                            key={`map-view-${formData.latitude}-${formData.longitude}`}
                                            style={{ width: '100%', height: '100%' }}
                                            provider={PROVIDER_GOOGLE}
                                            region={{
                                                latitude: Number(formData.latitude),
                                                longitude: Number(formData.longitude),
                                                latitudeDelta: 0.005,
                                                longitudeDelta: 0.005,
                                            }}
                                            scrollEnabled={true}
                                            zoomEnabled={true}
                                            rotateEnabled={false}
                                            pitchEnabled={false}
                                        >
                                            <UrlTile
                                                urlTemplate={MAP_SERVICES.TILE_URL_TEMPLATE}
                                                maximumZ={19}
                                                flipY={false}
                                            />
                                            <Marker
                                                coordinate={{
                                                    latitude: Number(formData.latitude),
                                                    longitude: Number(formData.longitude)
                                                }}
                                            >
                                                <View className="items-center justify-center">
                                                    <View className="w-10 h-10 bg-red-600/20 rounded-full items-center justify-center">
                                                        <View className="w-4 h-4 bg-red-600 rounded-full border-2 border-white shadow-sm" />
                                                    </View>
                                                </View>
                                            </Marker>
                                        </MapView>
                                    </View>
                                ) : (
                                    <View className="flex-1 items-center justify-center gap-2 bg-slate-50 dark:bg-slate-900">
                                        <MaterialIcons name="map" size={32} color="#94a3b8" />
                                        <Text className="text-xs text-slate-400 font-medium italic">El familiar no tiene una ubicación guardada</Text>
                                    </View>
                                )}
                            </View>
                            {formData.latitude !== 0 && (
                                <View className="mt-2 flex-row justify-center">
                                    <Text className="text-[9px] text-slate-400 font-medium bg-slate-50 dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-100 dark:border-slate-800">
                                        GPS: {formData.latitude.toFixed(6)}, {formData.longitude.toFixed(6)}
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* SECCIÓN 4: DATOS DE CONTACTO (BLOQUEADOS) */}
                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <Text className="text-[10px] font-black text-slate-400 tracking-widest border-l-2 border-red-600 pl-2 mb-4">DATOS DE CONTACTO (SOLO LECTURA)</Text>

                            <View className="opacity-70 gap-y-4">
                                <View>
                                    <Text className="text-sm font-medium text-slate-500 mb-1.5 ml-1">Parentesco</Text>
                                    <View className="relative">
                                        <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="family-restroom" size={20} color="#94a3b8" /></View>
                                        <TextInput
                                            className="w-full pl-12 pr-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                                            value="Hijo(a)"
                                            editable={false}
                                        />
                                    </View>
                                </View>

                                <View className="flex-row gap-4">
                                    <View>
                                        <Text className="text-sm font-medium text-slate-500 mb-1.5 ml-1">Teléfono Móvil</Text>
                                        <View className="relative">
                                            <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="smartphone" size={20} color="#94a3b8" /></View>
                                            <TextInput
                                                className="w-full pl-12 pr-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                                                value={formData.phone}
                                                editable={false}
                                            />
                                        </View>
                                    </View>
                                    <View>
                                        <Text className="text-sm font-medium text-slate-500 mb-1.5 ml-1">Correo Electrónico</Text>
                                        <View className="relative">
                                            <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="mail" size={20} color="#94a3b8" /></View>
                                            <TextInput
                                                className="w-full pl-12 pr-4 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                                                value={formData.email}
                                                editable={false}
                                            />
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            )}

            {/* Modales de Selección */}
                <Modal visible={showGenderModal} transparent={true} animationType="fade" onRequestClose={() => setShowGenderModal(false)}>
                    <TouchableOpacity className="flex-1 bg-black/50 items-center justify-center p-6" activeOpacity={1} onPress={() => setShowGenderModal(false)}>
                        <View className="w-full bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl">
                            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">Sexo</Text>
                            <View className="gap-y-3">
                                {genderOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        onPress={() => { handleChange('gender', option.value); setShowGenderModal(false); }}
                                        className={`w-full p-4 rounded-2xl flex-row items-center justify-between border ${formData.gender === option.value ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}
                                    >
                                        <Text className={`text-base font-semibold ${formData.gender === option.value ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>{option.label}</Text>
                                        {formData.gender === option.value && <MaterialIcons name="check-circle" size={24} color="#dc2626" />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TouchableOpacity onPress={() => setShowGenderModal(false)} className="mt-8 py-4 items-center">
                                <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs">Cerrar</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>

                <Modal visible={showIdModal} transparent={true} animationType="fade" onRequestClose={() => setShowIdModal(false)}>
                    <TouchableOpacity className="flex-1 bg-black/50 items-center justify-center p-6" activeOpacity={1} onPress={() => setShowIdModal(false)}>
                        <View className="w-full bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl">
                            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">Tipo de Identificación</Text>
                            <View className="gap-y-3">
                                {idTypeOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        onPress={() => { handleChange('identificationType', option.value); setShowIdModal(false); }}
                                        className={`w-full p-4 rounded-2xl flex-row items-center justify-between border ${formData.identificationType === option.value ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}
                                    >
                                        <Text className={`text-base font-semibold ${formData.identificationType === option.value ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>{option.label}</Text>
                                        {formData.identificationType === option.value && <MaterialIcons name="check-circle" size={24} color="#dc2626" />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TouchableOpacity onPress={() => setShowIdModal(false)} className="mt-8 py-4 items-center">
                                <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs">Cerrar</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>

                <View 
                    className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95"
                    style={{ paddingBottom: Math.max(insets.bottom, 16) }}
                >
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={!isAllValid || isSaving}
                        className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl ${(!isAllValid || isSaving) ? 'bg-slate-300 dark:bg-slate-800 opacity-50' : 'bg-red-600 shadow-red-600/20 active:opacity-90'}`}
                    >
                        {isSaving ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Text className="text-white font-black uppercase tracking-widest text-sm">Guardar Cambios</Text>
                                <MaterialIcons name="check" size={20} color="white" />
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

export default EditFamilyMember;
