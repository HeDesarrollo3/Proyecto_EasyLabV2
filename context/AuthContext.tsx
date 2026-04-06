import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export interface FamilyMember extends Omit<User, 'familyMembers'> {
    relationship: string;
}

export interface User {
    id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    surName?: string;
    birthDate: string;
    gender: string;
    idType: string;
    idNumber: string;
    phone: string;
    eps: string;
    email: string;
    address?: string;
    addressDetail?: string;
    landline?: string;
    latitude?: number;
    longitude?: number;
    password?: string;
    familyMembers?: FamilyMember[];
}


interface AuthContextType {
    user: User | null;
    token: string | null;
    registerData: Partial<User>;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string; identification?: string }>;
    register: (extraData?: Partial<User>) => Promise<{ success: boolean; message?: string }>;
    updateRegisterData: (data: Partial<User>) => void;
    familyRegisterData: Partial<FamilyMember>;
    updateFamilyRegisterData: (data: Partial<FamilyMember>) => void;
    addFamilyMember: (member: FamilyMember) => Promise<void>;
    updateFamilyMember: (id: string, data: Partial<FamilyMember>) => Promise<void>;
    removeFamilyMember: (id: string) => Promise<void>;
    updateUser: (data: Partial<User>) => Promise<void>;
    logout: () => Promise<void>;
    resetRegisterData: () => void;
    verifyEmail: (identification: string, code: string) => Promise<{ success: boolean; message?: string }>;
}

import { API_BASE_URL } from '../constants/Config';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [registerData, setRegisterData] = useState<Partial<User>>({});
    const [familyRegisterData, setFamilyRegisterData] = useState<Partial<FamilyMember>>({});
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadSession = async () => {
            try {
                const [sessionUser, userToken] = await Promise.all([
                    SecureStore.getItemAsync('sessionUser'),
                    SecureStore.getItemAsync('userToken')
                ]);

                if (sessionUser && userToken) {
                    setUser(JSON.parse(sessionUser));
                    setToken(userToken);
                    setIsAuthenticated(true);
                }
            } catch (e) {
                console.error('Failed to load session from SecureStore', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadSession();
    }, []);

    const login = async (email: string, password: string): Promise<{ success: boolean; message?: string; identification?: string }> => {
        try {
            console.log("🔐 Intentando login en:", `${API_BASE_URL}/auth/login`);
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.toLowerCase().trim(), password })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                console.error("❌ Error Login:", data.message || response.status);
                // Si el error es específicamente por falta de verificación (401 + mensaje)
                if (response.status === 401 && data.message?.includes("verificada")) {
                    return { success: false, message: "UNVERIFIED", identification: data.identification };
                }
                return { success: false, message: data.message || "Credenciales incorrectas" };
            }

            console.log("✅ Login exitoso para:", data.user.email);

            // Guardado Seguro (JWT + Perfil)
            await Promise.all([
                SecureStore.setItemAsync('sessionUser', JSON.stringify(data.user)),
                SecureStore.setItemAsync('userToken', data.token)
            ]);

            setUser(data.user);
            setToken(data.token);
            setIsAuthenticated(true);
            
            return { success: true };
        } catch (e: any) {
            console.error("🚨 Error de Red/Servidor en Login:", e.message);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    };

    const register = async (extraData?: Partial<User>): Promise<{ success: boolean; message?: string }> => {
        try {
            const rawData = { ...registerData, ...extraData };
            if (!rawData.email || !rawData.password) return { success: false, message: "Faltan datos obligatorios" };

            // --- API DATA MAPPING & SANITIZATION ---
            let mappedGender = 'O';
            if (rawData.gender === 'Masculino') mappedGender = 'M';
            else if (rawData.gender === 'Femenino') mappedGender = 'F';

            const payloadForAPI = {
                identification: rawData.idNumber?.trim(),
                identificationType: rawData.idType?.trim(),
                firstName: rawData.firstName?.trim(),
                middleName: rawData.middleName?.trim() || undefined,
                lastName: rawData.lastName?.trim(),
                surName: rawData.surName?.trim() || undefined,
                gender: mappedGender,
                birthDate: rawData.birthDate,
                address: rawData.address?.trim(),
                AddressDetail: rawData.addressDetail?.trim() || null,
                mobile: rawData.phone?.trim(),
                PhoneNumber: rawData.landline?.trim() || undefined,
                email: rawData.email?.trim().toLowerCase(),
                password: rawData.password,
                latitude: rawData.latitude,
                longitude: rawData.longitude
            };

            console.log("🚀 Enviando Registro al Backend:", `${API_BASE_URL}/auth/register`);
            
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payloadForAPI)
            });

            const data = await response.json();

            if (response.status === 201) {
                console.log("✅ Registro Exitoso. ID:", data.patientId);
                return { success: true };
            } else {
                console.error("❌ Error en Registro:", data.message || response.status);
                return { 
                    success: false, 
                    message: data.message || "Ocurrió un error inesperado durante el registro" 
                };
            }
        } catch (e: any) {
            console.error("🚨 Error de Red en Registro:", e.message);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    };

    const updateUser = async (data: Partial<User>) => {
        if (!user) return;
        const updatedUser = { ...user, ...data };
        setUser(updatedUser);

        try {
            const usersStr = await AsyncStorage.getItem('mockUsers');
            if (usersStr) {
                const users: User[] = JSON.parse(usersStr);
                const index = users.findIndex(u => u.id === user.id);
                if (index !== -1) {
                    users[index] = updatedUser;
                    await AsyncStorage.setItem('mockUsers', JSON.stringify(users));
                }
            }
            await AsyncStorage.setItem('sessionUser', JSON.stringify(updatedUser));
        } catch (e) {
            console.error(e);
        }
    };

    const addFamilyMember = async (member: FamilyMember) => {
        if (!user) return;
        const newMember = { ...member, id: Date.now().toString() };
        const updatedMembers = [...(user.familyMembers || []), newMember];
        await updateUser({ familyMembers: updatedMembers });
        setFamilyRegisterData({});
    };

    const updateFamilyMember = async (id: string, data: Partial<FamilyMember>) => {
        if (!user || !user.familyMembers) return;
        const updatedMembers = user.familyMembers.map(m =>
            m.id === id ? { ...m, ...data } as FamilyMember : m
        );
        await updateUser({ familyMembers: updatedMembers });
    };

    const removeFamilyMember = async (id: string) => {
        if (!user || !user.familyMembers) return;
        const updatedMembers = user.familyMembers.filter(m => m.id !== id);
        await updateUser({ familyMembers: updatedMembers });
    };

    const logout = async () => {
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
        await Promise.all([
            SecureStore.deleteItemAsync('sessionUser'),
            SecureStore.deleteItemAsync('userToken')
        ]);
    };

    const updateRegisterData = (data: Partial<User>) => setRegisterData(prev => ({ ...prev, ...data }));
    const resetRegisterData = () => { setRegisterData({}); setFamilyRegisterData({}); };
    const updateFamilyRegisterData = (data: Partial<FamilyMember>) => setFamilyRegisterData(prev => ({ ...prev, ...data }));

    const verifyEmail = async (identification: string, code: string): Promise<{ success: boolean; message?: string }> => {
        try {
            console.log("📨 Verificando correo para ID:", identification);
            const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identification, code })
            });

            const data = await response.json();

            if (response.ok) {
                console.log("✅ Correo verificado con éxito");
                return { success: true };
            } else {
                return { success: false, message: data.message || "Código incorrecto o expirado" };
            }
        } catch (e: any) {
            console.error("🚨 Error de Red en Verificación:", e.message);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    };

    return (
        <AuthContext.Provider value={{
            user, token, registerData, isAuthenticated, isLoading, login, register, updateRegisterData,
            familyRegisterData, updateFamilyRegisterData, addFamilyMember, updateFamilyMember,
            removeFamilyMember, updateUser, logout, resetRegisterData, verifyEmail
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
