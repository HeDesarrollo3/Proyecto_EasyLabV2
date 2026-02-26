
export enum AppTheme {
  LIGHT = 'light',
  DARK = 'dark'
}

export interface UserProfile {
  name: string;
  email: string;
  id: string;
  phone: string;
  address: string;
  eps: string;
}

export interface OrderItem {
  id: string;
  name: string;
  status: 'Completado' | 'En Proceso' | 'Muestra Pendiente';
  date: string;
  location?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  initials: string;
  avatarColor: string;
}
