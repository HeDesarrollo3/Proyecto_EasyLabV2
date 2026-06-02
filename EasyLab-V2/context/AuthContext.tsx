import React, {
    createContext,
    useContext,
    useState,
    ReactNode,
    useEffect
} from 'react';

import {
    Alert,
    AppState,
    AppStateStatus
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

import { API_BASE_URL } from '../constants/Config';

const mapGenderToApi = (gender: string): string => {
    if (gender === 'Masculino' || gender === 'M') return 'M';
    if (gender === 'Femenino' || gender === 'F') return 'F';
    return 'O';
};

const birthDateToIso = (value: string): string => {
    if (!value) return value;
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
    const parts = value.split('/');
    if (parts.length !== 3) return value;
    const [day, month, year] = parts;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
};

export interface FamilyMember extends Omit<User, 'familyMembers'> {
    relationship: string;
}

export interface UserAddress {
    id: string;
    address: string;
    detail?: string;
    latitude?: number;
    longitude?: number;
    state?: string;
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
    identificationType: string;
    identification: string;
    phone?: string;
    mobile: string;
    phoneNumber?: string;
    eps?: string;
    email: string;
    photo?: string;
    address?: string;
    addressDetail?: string;
    addresses?: UserAddress[];
    latitude?: number;
    longitude?: number;
    password?: string;
    familyMembers?: FamilyMember[];
    patientId?: number;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    registerData: Partial<User>;
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (
        email: string,
        password: string
    ) => Promise<{ success: boolean; message?: string; identification?: string }>;

    register: (
        extraData?: Partial<User>
    ) => Promise<{ success: boolean; message?: string }>;

    updateRegisterData: (data: Partial<User>) => void;

    familyRegisterData: Partial<FamilyMember>;
    updateFamilyRegisterData: (data: Partial<FamilyMember>) => void;

    addFamilyMember: (
        member: FamilyMember
    ) => Promise<{ success: boolean; message?: string }>;

    updateFamilyMember: (
        id: string,
        data: Partial<FamilyMember>
    ) => Promise<void>;

    removeFamilyMember: (
        id: string | number
    ) => Promise<any>;

    familyMembers: any[];

    fetchFamilyMembers: () => Promise<void>;

    getFamilyMemberDetail: (
        id: string | number
    ) => Promise<{ success: boolean; data?: any; message?: string }>;

    updateFamilyMemberDetail: (
        id: string | number,
        data: any
    ) => Promise<{ success: boolean; message?: string }>;

    updateUser: (data: Partial<User>) => Promise<void>;

    logout: () => Promise<void>;

    resetRegisterData: () => void;

    verifyEmail: (
        patientId: number,
        code: string
    ) => Promise<{ success: boolean; message?: string }>;

    resendVerificationEmail: (
        patientId: number
    ) => Promise<{ success: boolean; message?: string }>;

    recoveryData: {
        email?: string;
        code?: string;
    };

    forgotPassword: (
        email: string
    ) => Promise<{ success: boolean; message?: string }>;

    verifyResetCode: (
        email: string,
        code: string
    ) => Promise<{ success: boolean; message?: string }>;

    resetPassword: (
        password: string
    ) => Promise<{ success: boolean; message?: string }>;

    isBiometricSupported: boolean;
    isBiometricEnabled: boolean;

    enableBiometrics: (
        email: string,
        pass: string
    ) => Promise<{ success: boolean; message?: string }>;

    loginWithBiometrics: () => Promise<{ success: boolean; message?: string }>;

    purgeBiometrics: () => Promise<void>;

    changePassword: (
        currentPassword: string,
        newPassword: string
    ) => Promise<{ success: boolean; message?: string }>;

    refreshProfileData: () => Promise<boolean>;

    updateProfile: (
        data: Partial<User>
    ) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
    children
}) => {

    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);

    const [registerData, setRegisterData] = useState<Partial<User>>({});

    const [familyMembers, setFamilyMembers] = useState<any[]>([]);

    const [familyRegisterData, setFamilyRegisterData] =
        useState<Partial<FamilyMember>>({});

    const [recoveryData, setRecoveryData] = useState<{
        email?: string;
        code?: string;
        patientId?: number | string;
    }>({});

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [isBiometricSupported, setIsBiometricSupported] =
        useState(false);

    const [isBiometricEnabled, setIsBiometricEnabled] =
        useState(false);

    useEffect(() => {

        const loadSession = async () => {

            try {

                const [sessionUser, userToken, bioEnabled] =
                    await Promise.all([
                        SecureStore.getItemAsync('sessionUser'),
                        SecureStore.getItemAsync('userToken'),
                        SecureStore.getItemAsync('isBiometricEnabled')
                    ]);

                if (sessionUser && userToken) {

                    const parsedUser = JSON.parse(sessionUser);

                    setUser(parsedUser);
                    setToken(userToken);
                    setIsAuthenticated(true);

                    try {

                        const response = await fetch(
                            `${API_BASE_URL}/patients/profile-data`,
                            {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${userToken}`
                                }
                            }
                        );

                        if (response.status === 401) {

                            await logout();
                            setIsLoading(false);
                            return;
                        }

                        const result = await response.json();

                        if (result.success && result.data) {

                            const syncedUser = {
                                ...parsedUser,
                                ...result.data
                            };

                            setUser(syncedUser);

                            await SecureStore.setItemAsync(
                                'sessionUser',
                                JSON.stringify(syncedUser)
                            );
                        }

                    } catch (syncError) {
                        console.warn(syncError);
                    }
                }

                if (bioEnabled === 'true') {
                    setIsBiometricEnabled(true);
                }

                const compatible =
                    await LocalAuthentication.hasHardwareAsync();

                const enrolled =
                    await LocalAuthentication.isEnrolledAsync();

                setIsBiometricSupported(compatible && enrolled);

            } catch (e) {

                console.error(e);

            } finally {

                setIsLoading(false);
            }
        };

        loadSession();

    }, []);

    useEffect(() => {

        const subscription = AppState.addEventListener(
            'change',
            (nextAppState: AppStateStatus) => {

                if (nextAppState === 'active' && isAuthenticated) {
                    refreshProfileData();
                }
            }
        );

        return () => {
            subscription.remove();
        };

    }, [isAuthenticated]);

    const handleResponse = async (
        response: Response
    ): Promise<{ success: boolean; message: string; data?: any; patientId?: number }> => {

        if (response.status === 401 && isAuthenticated) {

            await logout();

            Alert.alert(
                "Sesión Finalizada",
                "Tu sesión ha expirado por seguridad. Por favor, ingresa de nuevo.",
                [{ text: "Entendido" }]
            );

            return {
                success: false,
                message: "Sesión expirada"
            };
        }

        const text = await response.text();

        let json;

        try {

            json = JSON.parse(text);

        } catch (e) {

            json = {
                success: false,
                message: text || `Error del servidor (${response.status})`
            };
        }

        const success =
            response.ok &&
            (json.success === true || json.success === undefined);

        let message = "Error desconocido";

        if (json.message) {

            message = Array.isArray(json.message)
                ? json.message.join(', ')
                : json.message;

        } else if (!response.ok) {

            message = `Error ${response.status}`;

        } else {

            message = "Operación realizada con éxito";
        }

        return {
            success,
            message,
            data: json.data ?? json,
            patientId: json.patientId,
        };
    };

    const authPost = async (
        path: string,
        body: Record<string, unknown>,
        authToken?: string | null
    ) => {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };
        if (authToken) {
            headers.Authorization = `Bearer ${authToken}`;
        }
        const response = await fetch(`${API_BASE_URL}${path}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
        });
        return { response, result: await handleResponse(response) };
    };

    const login = async (
        email: string,
        password: string
    ): Promise<{ success: boolean; message?: string; identification?: string }> => {

        try {

            const response = await fetch(
                `${API_BASE_URL}/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: email.toLowerCase().trim(),
                        password
                    })
                }
            );

            const result = await handleResponse(response);

            if (!result.success) {

                if (response.status === 401) {

                    await purgeBiometrics();

                    if (result.message.includes("verificada")) {
                        const pid =
                            result.patientId ??
                            result.data?.patientId ??
                            result.data?.patientId;
                        return {
                            success: false,
                            message: "UNVERIFIED",
                            identification: String(pid ?? ''),
                        };
                    }
                }

                return {
                    success: false,
                    message: result.message
                };
            }

            await Promise.all([
                SecureStore.setItemAsync(
                    'sessionUser',
                    JSON.stringify(result.data.user)
                ),
                SecureStore.setItemAsync(
                    'userToken',
                    result.data.token
                )
            ]);

            setUser(result.data.user);
            setToken(result.data.token);
            setIsAuthenticated(true);

            await fetchFamilyMembers();

            return {
                success: true
            };

        } catch (e: any) {

            return {
                success: false,
                message: "Error de conexión con el servidor"
            };
        }
    };

    const register = async (
        extraData?: Partial<User>
    ): Promise<{ success: boolean; message?: string }> => {
        try {
            const merged = { ...registerData, ...extraData };
            const password = merged.password;
            if (!password) {
                return { success: false, message: 'La contraseña es requerida.' };
            }

            const required = [
                'identification',
                'identificationType',
                'firstName',
                'lastName',
                'gender',
                'birthDate',
                'address',
                'phone',
                'email',
                'latitude',
                'longitude',
            ] as const;

            for (const field of required) {
                const val = merged[field as keyof typeof merged];
                if (val === undefined || val === null || val === '') {
                    return {
                        success: false,
                        message: `Falta el campo requerido: ${field}`,
                    };
                }
            }

            const payload = {
                identification: merged.identification,
                identificationType: merged.identificationType,
                firstName: merged.firstName,
                middleName: merged.middleName || '',
                lastName: merged.lastName,
                surName: merged.surName || '',
                gender: mapGenderToApi(String(merged.gender)),
                birthDate: birthDateToIso(String(merged.birthDate)),
                address: merged.address,
                AddressDetail: merged.addressDetail || '',
                PhoneNumber: merged.phoneNumber || '',
                mobile: merged.mobile || merged.phone,
                email: String(merged.email).toLowerCase().trim(),
                password,
                eps: merged.eps || '',
                latitude: Number(merged.latitude),
                longitude: Number(merged.longitude),
            };

            const { result } = await authPost('/auth/register', payload);

            if (!result.success) {
                return { success: false, message: result.message };
            }

            const patientId =
                result.data?.patientId ?? result.data?.patientId;
            setRegisterData((prev) => ({
                ...prev,
                ...merged,
                patientId: patientId ? Number(patientId) : prev.patientId,
            }));

            return { success: true, message: result.message };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const verifyEmail = async (
        patientId: number,
        code: string
    ): Promise<{ success: boolean; message?: string }> => {
        try {
            const { result } = await authPost('/auth/verify-email', {
                patientId,
                code,
            });
            return {
                success: result.success,
                message: result.message,
            };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const resendVerificationEmail = async (
        patientId: number
    ): Promise<{ success: boolean; message?: string }> => {
        try {
            const { result } = await authPost('/auth/resend-verification', {
                patientId,
            });
            return {
                success: result.success,
                message: result.message,
            };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const forgotPassword = async (
        email: string
    ): Promise<{ success: boolean; message?: string }> => {
        try {
            const normalized = email.toLowerCase().trim();
            const { result } = await authPost('/auth/forgot-password', {
                email: normalized,
            });

            if (result.success) {
                setRecoveryData((prev) => ({ ...prev, email: normalized }));
            }

            return {
                success: result.success,
                message: result.message,
            };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const verifyResetCode = async (
        email: string,
        code: string
    ): Promise<{ success: boolean; message?: string }> => {
        try {
            const normalized = email.toLowerCase().trim();
            const { result } = await authPost('/auth/verify-reset-code', {
                email: normalized,
                code,
            });

            if (result.success) {
                setRecoveryData((prev) => ({
                    ...prev,
                    email: normalized,
                    code,
                }));
            }

            return {
                success: result.success,
                message: result.message,
            };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const resetPassword = async (
        password: string
    ): Promise<{ success: boolean; message?: string }> => {
        const email = recoveryData.email;
        const code = recoveryData.code;
        if (!email || !code) {
            return {
                success: false,
                message: 'Sesión de recuperación incompleta. Repite el proceso.',
            };
        }

        try {
            const { result } = await authPost('/auth/reset-password', {
                email,
                code,
                newPassword: password,
            });

            if (result.success) {
                setRecoveryData({});
            }

            return {
                success: result.success,
                message: result.message,
            };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const changePassword = async (
        currentPassword: string,
        newPassword: string
    ): Promise<{ success: boolean; message?: string }> => {
        if (!token) {
            return { success: false, message: 'Debes iniciar sesión.' };
        }

        try {
            const { result } = await authPost(
                '/auth/change-password',
                { currentPassword, newPassword },
                token
            );
            return {
                success: result.success,
                message: result.message,
            };
        } catch {
            return {
                success: false,
                message: 'Error de conexión con el servidor',
            };
        }
    };

    const purgeBiometrics = async () => {
        setIsBiometricEnabled(false);
        await Promise.all([
            SecureStore.deleteItemAsync('isBiometricEnabled'),
            SecureStore.deleteItemAsync('biometricEmail'),
            SecureStore.deleteItemAsync('biometricPassword'),
        ]);
    };

    const enableBiometrics = async (
        email: string,
        pass: string
    ): Promise<{ success: boolean; message?: string }> => {
        try {
            const compatible = await LocalAuthentication.hasHardwareAsync();
            const enrolled = await LocalAuthentication.isEnrolledAsync();
            if (!compatible || !enrolled) {
                return {
                    success: false,
                    message: 'Biometría no disponible en este dispositivo.',
                };
            }

            const authResult = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Confirma para activar acceso rápido',
            });

            if (!authResult.success) {
                return { success: false, message: 'Autenticación biométrica cancelada.' };
            }

            await Promise.all([
                SecureStore.setItemAsync('biometricEmail', email.toLowerCase().trim()),
                SecureStore.setItemAsync('biometricPassword', pass),
                SecureStore.setItemAsync('isBiometricEnabled', 'true'),
            ]);
            setIsBiometricEnabled(true);
            return { success: true };
        } catch {
            return { success: false, message: 'No se pudo activar la biometría.' };
        }
    };

    const loginWithBiometrics = async (): Promise<{
        success: boolean;
        message?: string;
    }> => {
        try {
            const authResult = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Ingresa a EasyLab',
            });
            if (!authResult.success) {
                return { success: false, message: 'Acceso biométrico cancelado.' };
            }

            const [email, pass] = await Promise.all([
                SecureStore.getItemAsync('biometricEmail'),
                SecureStore.getItemAsync('biometricPassword'),
            ]);

            if (!email || !pass) {
                return {
                    success: false,
                    message: 'Credenciales biométricas no configuradas.',
                };
            }

            return login(email, pass);
        } catch {
            return { success: false, message: 'Error al usar biometría.' };
        }
    };

    const refreshProfileData = async (): Promise<boolean> => {
        if (!token) return false;

        try {
            const response = await fetch(`${API_BASE_URL}/patients/profile-data`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                await logout();
                return false;
            }

            const result = await handleResponse(response);
            if (result.success && result.data) {
                const syncedUser = { ...user, ...result.data };
                setUser(syncedUser as User);
                await SecureStore.setItemAsync(
                    'sessionUser',
                    JSON.stringify(syncedUser)
                );
                return true;
            }
            return false;
        } catch {
            return false;
        }
    };

    const fetchFamilyMembers = async () => {

        if (!token) return;

        try {

            const response = await fetch(
                `${API_BASE_URL}/patients/family`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            const result = await handleResponse(response);

            if (result.success && Array.isArray(result.data)) {
                setFamilyMembers(result.data);
            }

        } catch (e) {
            console.error(e);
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

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                registerData,
                isAuthenticated,
                isLoading,

                login,
                register,

                updateRegisterData: (data) =>
                    setRegisterData(prev => ({ ...prev, ...data })),

                familyRegisterData,

                updateFamilyRegisterData: (data) =>
                    setFamilyRegisterData(prev => ({
                        ...prev,
                        ...data
                    })),

                addFamilyMember: async () => ({ success: true }),

                updateFamilyMember: async () => {},

                removeFamilyMember: async () => {},

                familyMembers,

                fetchFamilyMembers,

                getFamilyMemberDetail: async () => ({
                    success: true
                }),

                updateFamilyMemberDetail: async () => ({
                    success: true
                }),

                updateUser: async () => {},

                logout,

                resetRegisterData: () => {
                    setRegisterData({});
                    setFamilyRegisterData({});
                },

                verifyEmail,
                resendVerificationEmail,

                recoveryData,

                forgotPassword,
                verifyResetCode,
                resetPassword,

                isBiometricSupported,
                isBiometricEnabled,

                enableBiometrics,
                loginWithBiometrics,
                purgeBiometrics,

                changePassword,
                refreshProfileData,

                updateProfile: async () => ({
                    success: true
                })
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used within an AuthProvider'
        );
    }

    return context;
};