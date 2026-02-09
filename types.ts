export enum UserRole {
  ADMIN = 'ADMIN',
  REALTOR = 'REALTOR',
  BUYER = 'BUYER', // Anonymous
  VISITOR = 'VISITOR' // Authenticated Buyer
}

export enum PropertyStatus {
  ACTIVE = 'Active',
  PENDING = 'Pending',
  SOLD = 'Sold'
}

export interface Property {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  description: string;
  teaserImage: string;
  images: string[];
  amenities: string[];
  matterportUrl?: string; // The premium content
  videoUrl?: string;
  agentId: string;
  status: PropertyStatus;
  views: number;
  leads: number;
  // New Fields
  taxes?: number;
  lotSize?: string;
  parkingSpaces?: number;
  basement?: string;
  basementDetails?: string[];
  highlights?: string[];
  openHouseSchedule?: string;
  soldPrice?: number;
  soldDate?: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  city?: string; // Added City
  propertyId: string;
  timestamp: string;
  verified: boolean;
  status?: 'New' | 'Contacted' | 'Qualified' | 'Closed';
  notes?: string;
  source?: 'Web' | 'Open House';
  // CRM Features
  followUpDate?: string;
  lastInteraction?: string;
}

export interface Realtor {
  id: string;
  name: string;
  email: string;
  phone: string;
  subscriptionTier: 'Starter' | 'Growth' | 'Pro' | 'Enterprise';
  status: 'Active' | 'Past Due' | 'Suspended';
  joinedDate: string;
  activeListings: number;
  totalLeads: number;
  // Admin Overrides
  customListingLimit?: number;
  customDiscount?: number; // Percent
  adminNotes?: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  wishlist: string[]; // Array of Property IDs
  following: string[]; // Array of Agent IDs
}

export interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  user: Realtor | Visitor | { name: 'Admin' } | null;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  date: string;
  status: 'Succeeded' | 'Failed' | 'Pending';
  plan: string;
}

export type IconName = 'Camera' | 'Box' | 'PenTool' | 'MapPin' | 'Star' | 'Zap' | 'Droplet' | 'Sun';

export type ServiceType = 'Photography' | '3D' | 'Video' | 'Signage' | 'Marketing' | string;

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: IconName;
  category: ServiceType;
}

export interface ServiceOrder {
  id: string;
  agentId: string;
  agentName: string;
  agentPhone?: string; // Added for admin to call
  agentEmail?: string;
  serviceName: string; // Snapshot of product name
  productId: string;
  serviceType: string; // Category
  propertyAddress: string;
  status: 'Pending' | 'Scheduled' | 'Completed' | 'Cancelled';
  price: number;
  date: string;
}

export interface AdminStats {
  mrr: number;
  totalRevenue: number;
  activeRealtors: number;
  totalScans: number;
  pendingOrders: number;
}