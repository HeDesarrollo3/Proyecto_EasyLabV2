import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FamilyMember extends Omit<User, 'familyMembers'> {
    relationship: string;
}

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    gender: string;
    idType: string;
    idNumber: string;
    phone: string;
    eps: string;
    email: string;
    address?: string;
    password?: string;
    familyMembers?: FamilyMember[];
}


interface AuthContextType {
    user: User | null;
    registerData: Partial<User>;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    register: (extraData?: Partial<User>) => Promise<boolean>;
    updateRegisterData: (data: Partial<User>) => void;
    familyRegisterData: Partial<FamilyMember>;
    updateFamilyRegisterData: (data: Partial<FamilyMember>) => void;
    addFamilyMember: (member: FamilyMember) => Promise<void>;
    updateFamilyMember: (id: string, data: Partial<FamilyMember>) => Promise<void>;
    removeFamilyMember: (id: string) => Promise<void>;
    updateUser: (data: Partial<User>) => Promise<void>;
    logout: () => Promise<void>;
    resetRegisterData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [registerData, setRegisterData] = useState<Partial<User>>({});
    const [familyRegisterData, setFamilyRegisterData] = useState<Partial<FamilyMember>>({});
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadSession = async () => {
            try {
                const sessionUser = await AsyncStorage.getItem('sessionUser');
                if (sessionUser) {
                    try {
                        setUser(JSON.parse(sessionUser));
                        setIsAuthenticated(true);
                    } catch (parseError) {
                        console.error('Failed to parse sessionUser', parseError);
                        await AsyncStorage.removeItem('sessionUser');
                    }
                }
            } catch (e) {
                console.error('Failed to load session', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadSession();
    }, []);

    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            const usersStr = await AsyncStorage.getItem('mockUsers');
            const users: User[] = usersStr ? JSON.parse(usersStr) : [];
            const foundUser = users.find(u => u.email === email && u.password === password);

            if (foundUser) {
                setUser(foundUser);
                setIsAuthenticated(true);
                await AsyncStorage.setItem('sessionUser', JSON.stringify(foundUser));
                return true;
            }
            return false;
        } catch (e) {
            return false;
        }
    };

    const register = async (extraData?: Partial<User>): Promise<boolean> => {
        try {
            const finalData = { ...registerData, ...extraData };
            if (!finalData.email || !finalData.password) return false;

            const usersStr = await AsyncStorage.getItem('mockUsers');
            const users: User[] = usersStr ? JSON.parse(usersStr) : [];

            if (users.find(u => u.email === finalData.email)) return false;

            const newUser = { ...finalData, id: Date.now().toString(), familyMembers: [] } as User;
            users.push(newUser);

            await AsyncStorage.setItem('mockUsers', JSON.stringify(users));
            return true;
        } catch (e) {
            return false;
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
        setIsAuthenticated(false);
        await AsyncStorage.removeItem('sessionUser');
    };

    const updateRegisterData = (data: Partial<User>) => setRegisterData(prev => ({ ...prev, ...data }));
    const resetRegisterData = () => { setRegisterData({}); setFamilyRegisterData({}); };
    const updateFamilyRegisterData = (data: Partial<FamilyMember>) => setFamilyRegisterData(prev => ({ ...prev, ...data }));

    return (
        <AuthContext.Provider value={{
            user, registerData, isAuthenticated, isLoading, login, register, updateRegisterData,
            familyRegisterData, updateFamilyRegisterData, addFamilyMember, updateFamilyMember,
            removeFamilyMember, updateUser, logout, resetRegisterData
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
