import React, { useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth, FamilyMember } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const AddFamilyStep3: React.FC = () => {
    const router = useRouter();
    const { familyRegisterData, addFamilyMember } = useAuth();

    useEffect(() => {
        if (familyRegisterData.firstName) {
            addFamilyMember(familyRegisterData as FamilyMember);
        }
    }, []);

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="flex-1 items-center justify-center p-8">
                <View className="mb-10 items-center">
                    <View className="absolute w-32 h-32 bg-green-100 dark:bg-green-900/20 rounded-full scale-150 blur-2xl" />
                    <View className="w-24 h-24 bg-green-500 rounded-full items-center justify-center shadow-2xl shadow-green-500/30">
                        <MaterialIcons name="check-circle" size={60} color="white" />
                    </View>
                </View>

                <Text className="text-3xl font-black text-slate-900 dark:text-white text-center mb-4">¡Familiar Agregado!</Text>
                <Text className="text-base text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-12">
                    Ahora puedes gestionar citas y resultados para <Text className="font-bold text-slate-900 dark:text-white">{familyRegisterData.firstName} {familyRegisterData.lastName}</Text>.
                </Text>

                <View className="w-full space-y-4">
                    <TouchableOpacity
                        onPress={() => router.push('/home')}
                        className="w-full bg-red-600 py-4 rounded-2xl items-center justify-center shadow-xl shadow-red-600/20"
                    >
                        <Text className="text-white font-black uppercase tracking-widest text-sm">Aceptar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => router.push('/family')}
                        className="w-full bg-white dark:bg-slate-900 border-2 border-red-600 py-4 rounded-2xl items-center justify-center"
                    >
                        <Text className="text-red-600 font-black uppercase tracking-widest text-sm">Ver Mi Grupo Familiar</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View className="absolute bottom-12 left-0 right-0 items-center opacity-20">
                <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2Z-AblSBkv49My5EQTKG-Ps0ce5LZM6N05Q53ExT3AqI9JwprtVhKWxM4lgYadfllIhI1NFkF7adpL1hDNhSUwS358H6FaWJudpmqK-blqqDSH7fStxERG_T9gObwlbkjfemEtc0c5hNUH6_FmtIBDPsO56-qiL25zktBEN5xrORvdqiCcBWUoTyvXDI1-s3UM_4ZfnsB3Geb740cYRXLcQRAgE84GwcDxSZklMc9Nt2L_NWVE5iS_GwjZ4fYWJZKtMjlZnMqAB_r' }}
                    className="w-12 h-12 grayscale"
                />
            </View>
        </SafeAreaView>
    );
};

export default AddFamilyStep3;
