import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Alert, AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

export interface FamilyMember extends Omit<User, 'familyMembers'> {
    relationship: string;
}

export interface UserAddress {
    id: string;
    address: string;
    detail?: string;
    latitude?: number;
    longitude?: number;
    state?: string;         // 'A' = Activa
    creationDate?: string;
}

export interface User {
    id: string | number;
    firstName: string;
    middleName?: string;
    lastName: string;
    surName?: string;
    fullName?: string;
    birthDate: string;
    gender: string;
    identificationType: string;  // CC, CE, PP, TI, RC
    identification: string;
    phone?: string; // Mobile legacy
    mobile: string;
    phoneNumber?: string; // Fijo
    eps?: string;
    email: string;
    photo?: string; // <--- AGREGA ESTA LÍNEA
    address?: string;
    addressDetail?: string;
    addresses?: UserAddress[];
    latitude?: number;
    longitude?: number;
    password?: string;
    familyMembers?: FamilyMember[];
    patientId?: number; // Para procesos de validación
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
    addFamilyMember: (member: FamilyMember) => Promise<{ success: boolean; message?: string }>;
    updateFamilyMember: (id: string, data: Partial<FamilyMember>) => Promise<void>;
    removeFamilyMember: (id: string) => Promise<void>;
    familyMembers: any[];
    fetchFamilyMembers: () => Promise<void>;
    getFamilyMemberDetail: (id: string | number) => Promise<{ success: boolean; data?: any; message?: string }>;
    updateFamilyMemberDetail: (id: string | number, data: any) => Promise<{ success: boolean; message?: string }>;
    updateUser: (data: Partial<User>) => Promise<void>;
    logout: () => Promise<void>;
    resetRegisterData: () => void;
    verifyEmail: (patientId: number, code: string) => Promise<{ success: boolean; message?: string }>;
    recoveryData: { email?: string; code?: string };
    forgotPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
    verifyResetCode: (email: string, code: string) => Promise<{ success: boolean; message?: string }>;
    resetPassword: (password: string) => Promise<{ success: boolean; message?: string }>;
    isBiometricSupported: boolean;
    isBiometricEnabled: boolean;
    enableBiometrics: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
    loginWithBiometrics: () => Promise<{ success: boolean; message?: string }>;
    purgeBiometrics: () => Promise<void>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
    refreshProfileData: () => Promise<boolean>;
    updateProfile: (data: Partial<User>) => Promise<{ success: boolean; message?: string }>;
}

import { API_BASE_URL } from '../constants/Config';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [registerData, setRegisterData] = useState<Partial<User>>({});
    const [familyMembers, setFamilyMembers] = useState<any[]>([]);
    const [familyRegisterData, setFamilyRegisterData] = useState<Partial<FamilyMember>>({});
    const [recoveryData, setRecoveryData] = useState<{ email?: string; code?: string; patientId?: number | string }>({});
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isBiometricSupported, setIsBiometricSupported] = useState(false);
    const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);

    useEffect(() => {
        const loadSession = async () => {
            try {
                const [sessionUser, userToken, bioEnabled] = await Promise.all([
                    SecureStore.getItemAsync('sessionUser'),
                    SecureStore.getItemAsync('userToken'),
                    SecureStore.getItemAsync('isBiometricEnabled')
                ]);

                if (sessionUser && userToken) {
                    const parsedUser = JSON.parse(sessionUser);
                    setUser(parsedUser);
                    setToken(userToken);
                    setIsAuthenticated(true);

                    // --- SINCRONIZACIÓN INICIAL ---
                    // Refrescamos los datos del servidor para asegurar que tenemos la información más reciente
                    // esto es vital para el registro de familiares si los datos cambiaron externamente.
                    try {
                        const response = await fetch(`${API_BASE_URL}/patients/profile-data`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${userToken}`
                            }
                        });

                        if (response.status === 401) {
                            console.warn("⚠️ Token expirado al arranque. Limpiando sesión.");
                            logout();
                            setIsLoading(false);
                            return;
                        }

                        const result = await response.json();
                        if (result.success && result.data) {
                            const syncedUser = { ...parsedUser, ...result.data };
                            setUser(syncedUser);
                            await SecureStore.setItemAsync('sessionUser', JSON.stringify(syncedUser));
                            console.log("✅ Perfil sincronizado al inicio");
                        }
                    } catch (syncError) {
                        console.warn("⚠️ No se pudo sincronizar el perfil al inicio:", syncError);
                    }
                }

                if (bioEnabled === 'true') {
                    setIsBiometricEnabled(true);
                }

                // Verificar soporte de hardware
                const compatible = await LocalAuthentication.hasHardwareAsync();
                const enrolled = await LocalAuthentication.isEnrolledAsync();
                setIsBiometricSupported(compatible && enrolled);

                if (isAuthenticated) {
                    fetchFamilyMembers();
                }

            } catch (e) {
                console.error('Failed to load session/biometrics', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadSession();
    }, [isAuthenticated]);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            // Cuando el app vuelve al primer plano (de fondo a activo)
            if (nextAppState === 'active' && isAuthenticated) {
                console.log("📱 App volvió al primer plano. Validando sesión...");
                // refreshProfileData ya utiliza handleResponse internamente, 
                // por lo que si el token expiró, disparará el logout automático.
                refreshProfileData();
            }
        });

        return () => {
            subscription.remove();
        };
    }, [isAuthenticated]);

    // --- PROCESADOR CENTRAL DE RESPUESTAS (ESTÁNDAR JSON UNIFICADO) ---
    const handleResponse = async (response: Response): Promise<{ success: boolean; message: string; data?: any }> => {
        // --- DETECTAR SESIÓN EXPIRADA (TOKEN INVÁLIDO) ---
        if (response.status === 401 && isAuthenticated) {
            console.warn("⚠️ Sesión expirada detectada (401). Forzando cierre de sesión.");
            logout();
            Alert.alert(
                "Sesión Finalizada",
                "Tu sesión ha expirado por seguridad. Por favor, ingresa de nuevo.",
                [{ text: "Entendido" }]
            );
            return { success: false, message: "Sesión expirada" };
        }

        const text = await response.text();
        let json;
        try {
            json = JSON.parse(text);
        } catch (e) {
            json = { success: false, message: text || `Error del servidor (${response.status})` };
        }

        // El éxito depende del status HTTP y del flag 'success' del JSON
        const success = response.ok && (json.success === true || json.success === undefined); 

        // Si no es exitoso, imprimimos el error en consola para el desarrollador
        if (!success) {
            console.error(`❌ API Error [${response.status}]:`, json.message || text);
        }

        // Extraer mensaje (soporta strings y arrays de validación de NestJS/class-validator)
        let message = "Error desconocido";
        if (json.message) {
            message = Array.isArray(json.message) ? json.message.join(', ') : json.message;
        } else if (!response.ok) {
            message = `Error ${response.status}: El servidor no pudo procesar la solicitud.`;
        } else {
            message = "Operación realizada con éxito";
        }

        return {
            success,
            message,
            data: json.data || json
        };
    };

    const login = async (email: string, password: string): Promise<{ success: boolean; message?: string; identification?: string }> => {
        try {
            console.log("🔐 Intentando login en:", `${API_BASE_URL}/auth/login`);
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.toLowerCase().trim(), password })
            });

            const result = await handleResponse(response);

            if (!result.success) {
                console.error("❌ Error Login:", result.message);

                if (response.status === 401) {
                    await purgeBiometrics();
                    if (result.message.includes("verificada")) {
                        // El API unificado devuelve el patientId
                        return { success: false, message: "UNVERIFIED", identification: String(result.data?.patientId) };
                    }
                }
                return { success: false, message: result.message };
            }

            console.log("✅ Login exitoso para:", result.data.user.email);

            // Guardado Seguro (JWT + Perfil) - Ahora viene en result.data
            await Promise.all([
                SecureStore.setItemAsync('sessionUser', JSON.stringify(result.data.user)),
                SecureStore.setItemAsync('userToken', result.data.token)
            ]);

            setUser(result.data.user);
            setToken(result.data.token);
            setIsAuthenticated(true);
            await fetchFamilyMembers();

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

            let isoBirthDate = rawData.birthDate;
            if (isoBirthDate && isoBirthDate.includes('/')) {
                const parts = isoBirthDate.split('/');
                if (parts.length === 3) {
                    isoBirthDate = `${parts[2]}-${parts[1]}-${parts[0]}T00:00:00.000Z`;
                }
            }

            const payloadForAPI = {
                identification: rawData.identification?.trim(),
                identificationType: rawData.identificationType?.trim(),
                firstName: rawData.firstName?.trim(),
                middleName: rawData.middleName?.trim() || undefined,
                lastName: rawData.lastName?.trim(),
                surName: rawData.surName?.trim() || undefined,
                gender: mappedGender,
                birthDate: isoBirthDate,
                address: rawData.address?.trim(),
                AddressDetail: rawData.addressDetail?.trim() || null,
                mobile: rawData.phone?.trim() || rawData.mobile?.trim(),
                PhoneNumber: rawData.phoneNumber?.trim() || undefined,
                email: rawData.email?.trim().toLowerCase(),
                password: rawData.password,
                eps: rawData.eps?.trim() || undefined,
                latitude: rawData.latitude,
                longitude: rawData.longitude
            };

            console.log("🚀 Enviando Registro al Backend:", `${API_BASE_URL}/auth/register`);

            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payloadForAPI)
            });

            const result = await handleResponse(response);

            if (result.success) {
                console.log("✅ Registro Exitoso. ID:", result.data?.patientId);
                if (result.data?.patientId) {
                    setRegisterData(prev => ({ ...prev, patientId: result.data.patientId }));
                }
                return { success: true };
            } else {
                console.error("❌ Error en Registro:", result.message);
                return { success: false, message: result.message };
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

    const addFamilyMember = async (member: FamilyMember): Promise<{ success: boolean; message?: string }> => {
        try {
            if (!token) return { success: false, message: "No hay sesión activa" };

            // --- MAPEOS REQUERIDOS POR EL API ---
            let mappedGender = 'O';
            if (member.gender === 'Masculino') mappedGender = 'M';
            else if (member.gender === 'Femenino') mappedGender = 'F';

            let isoBirthDate = member.birthDate;
            if (isoBirthDate && isoBirthDate.includes('/')) {
                const parts = isoBirthDate.split('/');
                if (parts.length === 3) {
                    isoBirthDate = `${parts[2]}-${parts[1]}-${parts[0]}T00:00:00.000Z`;
                }
            }

            const payloadForAPI = {
                identification: member.identification?.trim(),
                identificationType: member.identificationType?.trim(),
                firstName: member.firstName?.trim(),
                middleName: member.middleName?.trim() || null,
                lastName: member.lastName?.trim(),
                surName: member.surName?.trim() || null,
                gender: mappedGender,
                birthDate: isoBirthDate,
                address: member.address?.trim(),
                addressDetail: member.addressDetail?.trim() || null,
                phoneNumber: member.phoneNumber?.trim() || null,
                mobile: member.mobile?.trim() || member.phone?.trim(),
                email: member.email?.trim().toLowerCase(),
                eps: member.eps?.trim(),
                latitude: member.latitude,
                longitude: member.longitude
            };

            console.log("🚀 Registrando familiar en:", `${API_BASE_URL}/patients/family`);

            const response = await fetch(`${API_BASE_URL}/patients/family`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payloadForAPI)
            });

            const result = await handleResponse(response);

            if (result.success) {
                console.log("✅ Familiar registrado correctamente");
                await fetchFamilyMembers(); // Refrescar lista
                await refreshProfileData();
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error de red en addFamilyMember:", e.message);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    };

    const updateFamilyMember = async (id: string, data: Partial<FamilyMember>) => {
        if (!user || !user.familyMembers) return;
        const updatedMembers = user.familyMembers.map(m =>
            m.id === id ? { ...m, ...data } as FamilyMember : m
        );
        await updateUser({ familyMembers: updatedMembers });
    };

    const fetchFamilyMembers = async () => {
        if (!token) return;
        try {
            console.log("👪 Obteniendo grupo familiar de:", `${API_BASE_URL}/patients/family`);
            const response = await fetch(`${API_BASE_URL}/patients/family`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await handleResponse(response);
            if (result.success && Array.isArray(result.data)) {
                setFamilyMembers(result.data);
                console.log(`✅ ${result.data.length} familiares cargados`);
            }
        } catch (e) {
            console.error("🚨 Error al obtener familiares:", e);
        }
    };

    const getFamilyMemberDetail = async (id: string | number) => {
        if (!token) return { success: false, message: "No hay sesión activa" };
        try {
            console.log("🔍 Obteniendo detalle del familiar:", `${API_BASE_URL}/patients/family/${id}`);
            const response = await fetch(`${API_BASE_URL}/patients/family/${id}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return await handleResponse(response);
        } catch (e) {
            console.error("🚨 Error al obtener detalle:", e);
            return { success: false, message: "Error de red" };
        }
    };

    const updateFamilyMemberDetail = async (id: string | number, data: any) => {
        if (!token) return { success: false, message: "No hay sesión activa" };
        try {
            console.log("📤 Actualizando familiar:", `${API_BASE_URL}/patients/family/${id}`);
            const response = await fetch(`${API_BASE_URL}/patients/family/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });
            const result = await handleResponse(response);
            if (result.success) {
                // Refrescamos la lista global para que los cambios se vean en el inicio
                await fetchFamilyMembers();
            }
            return result;
        } catch (e) {
            console.error("🚨 Error al actualizar familiar:", e);
            return { success: false, message: "Error de red al actualizar" };
        }
    };

    const removeFamilyMember = async (id: string | number) => {
        if (!token) return { success: false, message: "No hay sesión activa" };
        try {
            console.log("🗑️ Eliminando familiar:", `${API_BASE_URL}/patients/family/${id}`);
            const response = await fetch(`${API_BASE_URL}/patients/family/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await handleResponse(response);
            if (result.success) {
                // Refrescamos la lista de familiares para que desaparezca de la vista
                await fetchFamilyMembers();
            }
            return result;
        } catch (e) {
            console.error("🚨 Error al eliminar familiar:", e);
            return { success: false, message: "Error de red al eliminar" };
        }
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

    const verifyEmail = async (patientId: number, code: string): Promise<{ success: boolean; message?: string }> => {
        try {
            console.log("📨 Verificando correo para PatientId:", patientId);
            const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ patientId, code })
            });

            const result = await handleResponse(response);

            if (result.success) {
                console.log("✅ Correo verificado con éxito");
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error de Red en Verificación:", e.message);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    };

    const verifyResetCode = async (email: string, code: string): Promise<{ success: boolean; message?: string }> => {
        try {
            console.log("📨 Validando código de recuperación para:", email);
            const response = await fetch(`${API_BASE_URL}/auth/verify-reset-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.toLowerCase().trim(), code })
            });

            const result = await handleResponse(response);

            if (result.success) {
                setRecoveryData(prev => ({ ...prev, email, code }));
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error en validación de código:", e.message);
            return { success: false, message: "Error de conexión" };
        }
    };

    const forgotPassword = async (email: string): Promise<{ success: boolean; message?: string }> => {
        try {
            console.log("📨 Solicitando recuperación para:", email);
            const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.toLowerCase().trim() })
            });

            const result = await handleResponse(response);

            if (result.success) {
                setRecoveryData({ email });
                return { success: true, message: result.message };
            } else {
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error en solicitud de clave:", e.message);
            return { success: false, message: "Error de conexión" };
        }
    };

    const resetPassword = async (newPassword: string): Promise<{ success: boolean; message?: string }> => {
        try {
            if (!recoveryData.email || !recoveryData.code) return { success: false, message: "Datos de recuperación incompletos" };

            console.log("🔐 Restableciendo clave para:", recoveryData.email);
            const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: recoveryData.email,
                    code: recoveryData.code,
                    newPassword
                })
            });

            const result = await handleResponse(response);

            if (result.success) {
                setRecoveryData({});
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error en reset de clave:", e.message);
            return { success: false, message: "Error de conexión" };
        }
    };

    const changePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> => {
        try {
            if (!token) return { success: false, message: "No se encontró una sesión activa" };

            console.log("🔐 Solicitando cambio de clave en:", `${API_BASE_URL}/auth/change-password`);
            const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });

            const result = await handleResponse(response);

            if (result.success) {
                console.log("✅ Contraseña actualizada con éxito");
                if (isBiometricEnabled && user?.email) {
                    await SecureStore.setItemAsync('bio_pass', newPassword);
                    console.log("🧬 Biometría actualizada con la nueva clave");
                }
                return { success: true };
            } else {
                console.error("❌ Error en cambio de clave:", result.message);
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error de Red en Cambio de Clave:", e.message);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    };

    const refreshProfileData = async (): Promise<boolean> => {
        try {
            if (!token) return false;

            console.log("🔄 Actualizando datos de perfil desde:", `${API_BASE_URL}/patients/profile-data`);
            const response = await fetch(`${API_BASE_URL}/patients/profile-data`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await handleResponse(response);

            if (result.success && result.data) {
                // Actualizar estado global y persistencia
                const updatedUser = { ...user, ...result.data };
                setUser(updatedUser);
                await SecureStore.setItemAsync('sessionUser', JSON.stringify(updatedUser));
                console.log("✅ Perfil sincronizado con éxito");
                return true;
            }
            return false;
        } catch (e) {
            console.error("🚨 Error al refrescar perfil:", e);
            return false;
        }
    };

    const updateProfile = async (updateData: Partial<User>): Promise<{ success: boolean; message?: string }> => {
        try {
            if (!token) return { success: false, message: "No hay sesión activa" };

            // 1. Filtrar los datos: Solo enviamos lo que el SP ahora acepta.
            // Esto evita enviar campos innecesarios (como nombres) que el SP ya no espera.
            const cleanPayload = {
                mobile: updateData.mobile,
                phoneNumber: updateData.phoneNumber,
                eps: updateData.eps
            };

            console.log("📝 Actualizando perfil en:", `${API_BASE_URL}/patients/update-profile`);

            const response = await fetch(`${API_BASE_URL}/patients/update-profile`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                // Enviamos el payload filtrado
                body: JSON.stringify(cleanPayload)
            });

            const result = await handleResponse(response);

            if (result.success) {
                // 2. Refrescar datos locales tras guardar con éxito
                // Esto traerá la información actualizada desde el servidor al estado global 'user'
                await refreshProfileData();
                return { success: true, message: result.message || "Perfil actualizado correctamente" };
            } else {
                return { success: false, message: result.message };
            }
        } catch (e: any) {
            console.error("🚨 Error de Red en Update Profile:", e.message);
            return { success: false, message: "Error de conexión con el servidor de EasyLab" };
        }
    };

    const enableBiometrics = async (email: string, pass: string): Promise<{ success: boolean; message?: string }> => {
        try {
            // --- BLINDAJE DE SEGURIDAD: EXIGIR HUELLA EN EL MOMENTO ---
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Confirma tu identidad para activar el acceso rápido',
                fallbackLabel: 'Usar contraseña',
                cancelLabel: 'Cancelar'
            });

            if (!result.success) {
                return { success: false, message: "Validación biométrica cancelada o fallida" };
            }

            await Promise.all([
                SecureStore.setItemAsync('bio_email', email),
                SecureStore.setItemAsync('bio_pass', pass),
                SecureStore.setItemAsync('isBiometricEnabled', 'true')
            ]);
            setIsBiometricEnabled(true);
            return { success: true };
        } catch (e) {
            console.error("Error enableBiometrics", e);
            return { success: false, message: "Error técnico al activar biometría" };
        }
    };

    const purgeBiometrics = async () => {
        try {
            setIsBiometricEnabled(false);
            await Promise.all([
                SecureStore.deleteItemAsync('bio_email'),
                SecureStore.deleteItemAsync('bio_pass'),
                SecureStore.deleteItemAsync('isBiometricEnabled')
            ]);
        } catch (e) {
            console.error("Error purgeBiometrics", e);
        }
    };

    const loginWithBiometrics = async (): Promise<{ success: boolean; message?: string }> => {
        try {
            if (!isBiometricSupported || !isBiometricEnabled) {
                return { success: false, message: "Biometría no disponible o desactivada" };
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Ingresa con tu huella o rostro',
                fallbackLabel: 'Usar contraseña',
                cancelLabel: 'Cancelar'
            });

            if (result.success) {
                const [email, pass] = await Promise.all([
                    SecureStore.getItemAsync('bio_email'),
                    SecureStore.getItemAsync('bio_pass')
                ]);

                if (email && pass) {
                    return await login(email, pass);
                } else {
                    return { success: false, message: "No hay credenciales guardadas" };
                }
            } else {
                return { success: false, message: "Autenticación biométrica fallida" };
            }
        } catch (e: any) {
            console.error("Login biométrico fallido", e);
            return { success: false, message: "Error técnico en biometría" };
        }
    };

    return (
        <AuthContext.Provider value={{
            user, token, registerData, isAuthenticated, isLoading, login, register, updateRegisterData,
            familyRegisterData, updateFamilyRegisterData, addFamilyMember, updateFamilyMember,
            removeFamilyMember, familyMembers, fetchFamilyMembers, getFamilyMemberDetail,
            updateFamilyMemberDetail,
            updateUser, logout, resetRegisterData, 
            verifyEmail, recoveryData, forgotPassword, verifyResetCode, resetPassword,
            isBiometricSupported, isBiometricEnabled, enableBiometrics, loginWithBiometrics, purgeBiometrics,
            changePassword, refreshProfileData, updateProfile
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
