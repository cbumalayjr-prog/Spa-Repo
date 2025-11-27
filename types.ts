export interface ServiceEntry {
  id: string;
  date: string;
  clientName: string;
  address: string;
  serviceType: string;
  timeIn: string;
  timeOut: string;
  amount: number;
  therapist: string;
  companyName?: string;
  branchName?: string;
}

export interface ServiceDefinition {
  id: string;
  name: string;
  defaultPrice: number;
  companyName?: string;
  branchName?: string;
}

export interface TherapistDefinition {
  id: string;
  name: string;
  companyName?: string;
  branchName?: string;
}

export interface AdminConfig {
  id: string;
  username: string;
  password: string;
  companyName: string;
  branchName: string;
}

export interface SummaryStats {
  totalRevenue: number;
  totalClients: number;
  topTherapist: string;
}

export enum TabView {
  HOME = 'HOME',
  ADD = 'ADD',
  STATS = 'STATS',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN'
}