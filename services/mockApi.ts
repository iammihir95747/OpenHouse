import { Property, Lead, Realtor, Visitor, AdminStats, Transaction, ServiceOrder, Product, PropertyStatus, UserRole } from '../types';

// --- MOCK DATA ---

export const MOCK_REALTOR: Realtor = {
  id: 'agent-1',
  name: 'Sarah Jenkins',
  email: 'sarah@prestigerealty.com',
  phone: '(555) 123-4567',
  subscriptionTier: 'Pro',
  status: 'Active',
  joinedDate: '2023-01-15',
  activeListings: 5,
  totalLeads: 145,
  customDiscount: 0
};

export let MOCK_PROPERTIES: Property[] = [
  {
    id: 'prop-101',
    address: '123 Maple Drive',
    city: 'Beverly Hills',
    state: 'CA',
    zip: '90210',
    price: 4500000,
    beds: 5,
    baths: 4.5,
    sqft: 4200,
    description: 'Stunning luxury estate with panoramic views.',
    teaserImage: 'https://images.unsplash.com/photo-1600596542815-27b5c0c8e60f?auto=format&fit=crop&q=80&w=1600',
    images: [
      'https://images.unsplash.com/photo-1600596542815-27b5c0c8e60f?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&q=80&w=1600'
    ],
    amenities: ['Pool', 'Spa', 'Gym', 'Wine Cellar'],
    matterportUrl: 'https://my.matterport.com/show/?m=SxQL3iGdw52',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    agentId: 'agent-1',
    status: PropertyStatus.ACTIVE,
    views: 1240,
    leads: 45,
    openHouseSchedule: 'Sat 1-4pm',
    taxes: 25000,
    lotSize: '0.5 Acres',
    parkingSpaces: 3,
    basement: 'Finished',
    basementDetails: ['Home Theater', 'Wet Bar'],
    highlights: ['Pool', 'Gym']
  },
  {
      id: 'prop-102',
      address: '45 Ocean View Blvd',
      city: 'Malibu',
      state: 'CA',
      zip: '90265',
      price: 8200000,
      beds: 6,
      baths: 6,
      sqft: 5500,
      description: 'Modern beachfront masterpiece.',
      teaserImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1600',
      images: [
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1600',
          'https://images.unsplash.com/photo-1600596542815-27b5c0c8e60f?auto=format&fit=crop&q=80&w=1600'
      ],
      amenities: ['Ocean Access', 'Infinity Pool', 'Theatre'],
      agentId: 'agent-1',
      status: PropertyStatus.ACTIVE,
      views: 890,
      leads: 22
  },
  {
    id: 'prop-103',
    address: '888 Skyline Ave, Apt 42B',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    price: 1250000,
    beds: 2,
    baths: 2,
    sqft: 1150,
    description: 'Ultra-modern high-rise condo with floor-to-ceiling windows offering breathtaking city skyline views. Features chef\'s kitchen with Miele appliances, spa-like bathrooms, and private balcony. Building amenities include 24/7 doorman, rooftop lounge, and fitness center.',
    teaserImage: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1600',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1512918760534-b7f6dd6c52d0?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=1600'
    ],
    amenities: ['Doorman', 'Gym', 'Rooftop', 'City Views'],
    agentId: 'agent-1',
    status: PropertyStatus.ACTIVE,
    views: 3420,
    leads: 89,
    openHouseSchedule: 'Sun 12-2pm',
    taxes: 12000,
    lotSize: 'N/A',
    parkingSpaces: 1,
    basement: 'None',
    highlights: ['Skyline Views', 'Luxury Amenities']
  },
  {
    id: 'prop-104',
    address: '24 Willow Creek Lane',
    city: 'Austin',
    state: 'TX',
    zip: '78746',
    price: 985000,
    beds: 4,
    baths: 3.5,
    sqft: 3200,
    description: 'Beautiful contemporary family home nestled in the hills. Open floor plan perfect for entertaining, featuring a gourmet kitchen with quartz waterfall island. Spacious master suite with soaking tub. Large backyard with covered patio and outdoor kitchen.',
    teaserImage: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&q=80&w=1600',
    images: [
      'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1484154218962-a1c00207099b?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1600'
    ],
    amenities: ['Outdoor Kitchen', 'Hardwood Floors', 'Smart Home', '2-Car Garage'],
    agentId: 'agent-1',
    status: PropertyStatus.ACTIVE,
    views: 1560,
    leads: 34,
    openHouseSchedule: 'Sat 11am-3pm',
    taxes: 8500,
    lotSize: '0.3 Acres',
    parkingSpaces: 2,
    basement: 'None',
    highlights: ['Outdoor Living', 'Chef\'s Kitchen']
  },
  {
    id: 'prop-105',
    address: '15 Beacon Hill St',
    city: 'Boston',
    state: 'MA',
    zip: '02108',
    price: 3850000,
    beds: 5,
    baths: 4,
    sqft: 4100,
    description: 'Historic charm meets modern luxury in this fully renovated brownstone. Original crown moldings, exposed brick walls, and 4 fireplaces. Chef\'s kitchen opens to private garden courtyard. Top floor media room with wet bar. Prime location steps from the park.',
    teaserImage: 'https://images.unsplash.com/photo-1505577058444-a3dab90d4253?auto=format&fit=crop&q=80&w=1600',
    images: [
      'https://images.unsplash.com/photo-1505577058444-a3dab90d4253?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&q=80&w=1600',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&q=80&w=1600'
    ],
    amenities: ['Garden', 'Fireplaces', 'Exposed Brick', 'Media Room'],
    agentId: 'agent-1',
    status: PropertyStatus.PENDING,
    views: 5600,
    leads: 112,
    openHouseSchedule: '',
    taxes: 32000,
    lotSize: '0.1 Acres',
    parkingSpaces: 1,
    basement: 'Finished',
    basementDetails: ['Wine Cellar', 'Storage'],
    highlights: ['Historic Charm', 'Private Garden']
  }
];

let MOCK_LEADS: Lead[] = [
    {
        id: 'lead-1',
        name: 'John Smith',
        phone: '(555) 555-0123',
        city: 'Los Angeles',
        propertyId: 'prop-101',
        timestamp: new Date().toISOString(),
        verified: true,
        status: 'New',
        source: 'Web'
    },
    {
        id: 'lead-2',
        name: 'Emily Blunt',
        phone: '(555) 555-0199',
        city: 'Beverly Hills',
        propertyId: 'prop-101',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        verified: true,
        status: 'Contacted',
        source: 'Open House'
    }
];

let MOCK_VISITORS: Visitor[] = [
    {
        id: 'visitor-1',
        name: 'Guest User',
        phone: '(555) 000-0000',
        city: 'New York',
        wishlist: ['prop-101'],
        following: ['agent-1']
    }
];

let MOCK_PRODUCTS: Product[] = [
    { id: 'prod-1', name: 'HDR Photography', description: '25 Professional photos.', price: 149, icon: 'Camera', category: 'Photography' },
    { id: 'prod-2', name: 'Matterport 3D Tour', description: 'Immersive 3D walkthrough.', price: 299, icon: 'Box', category: '3D' },
    { id: 'prod-3', name: 'Cinematic Video', description: '60-second highlight reel.', price: 399, icon: 'Zap', category: 'Video' },
    { id: 'prod-4', name: 'Digital Staging', description: 'Virtual furniture for empty rooms.', price: 49, icon: 'PenTool', category: 'Photography' },
    { id: 'prod-5', name: 'Drone Photography', description: 'Aerial shots of the property.', price: 199, icon: 'Sun', category: 'Photography' }
];

let MOCK_ORDERS: ServiceOrder[] = [
    { id: 'ord-1', agentId: 'agent-1', agentName: 'Sarah Jenkins', serviceName: 'HDR Photography', productId: 'prod-1', serviceType: 'Photography', propertyAddress: '123 Maple Drive', status: 'Completed', price: 149, date: '2023-10-15T10:00:00Z', agentPhone: '(555) 123-4567', agentEmail: 'sarah@prestigerealty.com' },
    { id: 'ord-2', agentId: 'agent-1', agentName: 'Sarah Jenkins', serviceName: 'Matterport 3D Tour', productId: 'prod-2', serviceType: '3D', propertyAddress: '45 Ocean View Blvd', status: 'Pending', price: 299, date: '2023-10-20T14:30:00Z', agentPhone: '(555) 123-4567', agentEmail: 'sarah@prestigerealty.com' }
];

// --- AUTH & USER FUNCTIONS ---

export const login = async (email: string, pass: string) => {
    await new Promise(r => setTimeout(r, 400));
    if (email.includes('admin')) return { success: true, role: UserRole.ADMIN, user: { name: 'Admin User' } };
    return { success: true, role: UserRole.REALTOR, user: MOCK_REALTOR };
};

export const loginWithGoogle = async () => {
    await new Promise(r => setTimeout(r, 400));
    return { success: true, role: UserRole.REALTOR, user: MOCK_REALTOR };
};

export const sendOtp = async (phone: string) => {
    await new Promise(r => setTimeout(r, 300));
    console.log(`OTP sent to ${phone}`);
};

export const verifyOtp = async (phone: string, code: string) => {
    await new Promise(r => setTimeout(r, 400));
    return code === '1234'; // Mock verification
};

export const registerVisitor = async (data: Partial<Visitor>) => {
    await new Promise(r => setTimeout(r, 400));
    const newVisitor: Visitor = {
        id: `visitor-${Date.now()}`,
        name: data.name || 'Visitor',
        phone: data.phone || '',
        city: data.city || '',
        wishlist: [],
        following: []
    };
    MOCK_VISITORS.push(newVisitor);
    return newVisitor;
};

export const loginVisitor = async (identifier: string, pass: string) => {
    await new Promise(r => setTimeout(r, 400));
    const visitor = MOCK_VISITORS[0]; // Just return mock visitor
    return { success: true, user: visitor };
};

export const getRealtorProfile = async () => {
    await new Promise(r => setTimeout(r, 150));
    return MOCK_REALTOR;
};

export const updateRealtorProfile = async (data: Partial<Realtor>) => {
    await new Promise(r => setTimeout(r, 400));
    Object.assign(MOCK_REALTOR, data);
    return MOCK_REALTOR;
};

// --- PROPERTY FUNCTIONS ---

export const fetchProperties = async (agentId?: string): Promise<Property[]> => {
    await new Promise(r => setTimeout(r, 150));
    if (agentId) return MOCK_PROPERTIES.filter(p => p.agentId === agentId);
    return MOCK_PROPERTIES;
};

export const fetchPropertyById = async (id: string): Promise<Property | undefined> => {
    await new Promise(r => setTimeout(r, 100));
    return MOCK_PROPERTIES.find(p => p.id === id);
};

export const fetchPropertiesByIds = async (ids: string[]): Promise<Property[]> => {
    await new Promise(r => setTimeout(r, 150));
    return MOCK_PROPERTIES.filter(p => ids.includes(p.id));
};

export const createProperty = async (data: Omit<Property, 'id' | 'views' | 'leads' | 'agentId' | 'status'>): Promise<Property> => {
    await new Promise(r => setTimeout(r, 500));
    const newProp: Property = {
        ...data,
        id: `prop-${Date.now()}`,
        agentId: 'agent-1',
        status: PropertyStatus.ACTIVE,
        views: 0,
        leads: 0
    };
    MOCK_PROPERTIES.push(newProp);
    return newProp;
};

export const updateProperty = async (id: string, data: Partial<Property>): Promise<Property | null> => {
    await new Promise(r => setTimeout(r, 300));
    const idx = MOCK_PROPERTIES.findIndex(p => p.id === id);
    if (idx !== -1) {
        MOCK_PROPERTIES[idx] = { ...MOCK_PROPERTIES[idx], ...data };
        return MOCK_PROPERTIES[idx];
    }
    return null;
};

export const deleteProperty = async (id: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 300));
    // Use splice for array mutation to ensure React components detect change if using same ref
    const index = MOCK_PROPERTIES.findIndex(p => p.id === id);
    if (index !== -1) {
        MOCK_PROPERTIES.splice(index, 1);
        return true;
    }
    return false;
};

// --- LEAD FUNCTIONS ---

export const fetchLeads = async (agentId: string): Promise<Lead[]> => {
    await new Promise(r => setTimeout(r, 150));
    return MOCK_LEADS; // Return all for demo
};

export const submitLead = async (lead: Partial<Lead>) => {
    await new Promise(r => setTimeout(r, 400));
    const newLead: Lead = {
        id: `lead-${Date.now()}`,
        name: lead.name || 'Anonymous',
        phone: lead.phone || '',
        city: lead.city || 'Unknown',
        propertyId: lead.propertyId || '',
        timestamp: new Date().toISOString(),
        verified: true,
        status: 'New',
        source: lead.source as any || 'Web',
        notes: ''
    };
    MOCK_LEADS.unshift(newLead);
    
    // Update property lead count
    const prop = MOCK_PROPERTIES.find(p => p.id === lead.propertyId);
    if (prop) prop.leads = (prop.leads || 0) + 1;
};

export const updateLead = async (id: string, data: Partial<Lead>) => {
    await new Promise(r => setTimeout(r, 200));
    const idx = MOCK_LEADS.findIndex(l => l.id === id);
    if (idx !== -1) {
        MOCK_LEADS[idx] = { ...MOCK_LEADS[idx], ...data };
        return true;
    }
    return false;
};

// --- VISITOR FUNCTIONS ---

export const updateVisitorProfile = async (id: string, data: Partial<Visitor>) => {
    await new Promise(r => setTimeout(r, 300));
    const idx = MOCK_VISITORS.findIndex(v => v.id === id);
    if (idx !== -1) {
        MOCK_VISITORS[idx] = { ...MOCK_VISITORS[idx], ...data };
        return MOCK_VISITORS[idx];
    }
    return null;
};

export const toggleWishlist = async (visitorId: string, propertyId: string) => {
    await new Promise(r => setTimeout(r, 150));
    const visitor = MOCK_VISITORS.find(v => v.id === visitorId);
    if (visitor) {
        if (visitor.wishlist.includes(propertyId)) {
            visitor.wishlist = visitor.wishlist.filter(id => id !== propertyId);
        } else {
            visitor.wishlist.push(propertyId);
        }
    }
};

export const toggleFollow = async (visitorId: string, agentId: string) => {
    await new Promise(r => setTimeout(r, 150));
    const visitor = MOCK_VISITORS.find(v => v.id === visitorId);
    if (visitor) {
        if (visitor.following.includes(agentId)) {
            visitor.following = visitor.following.filter(id => id !== agentId);
        } else {
            visitor.following.push(agentId);
        }
    }
};

// --- ADMIN & SERVICES FUNCTIONS ---

export const fetchAdminStats = async (): Promise<AdminStats> => {
    await new Promise(r => setTimeout(r, 200));
    return {
        mrr: 12500,
        totalRevenue: 150000,
        activeRealtors: 45,
        totalScans: 25000,
        pendingOrders: 3
    };
};

export const fetchAllUsers = async (): Promise<Realtor[]> => {
    await new Promise(r => setTimeout(r, 200));
    return [MOCK_REALTOR, { ...MOCK_REALTOR, id: 'agent-2', name: 'John Doe', email: 'john@realty.com', status: 'Active' }];
};

export const fetchTransactions = async (): Promise<Transaction[]> => {
    await new Promise(r => setTimeout(r, 200));
    return [];
};

export const fetchServiceOrders = async (): Promise<ServiceOrder[]> => {
    await new Promise(r => setTimeout(r, 200));
    return MOCK_ORDERS;
};

export const createServiceOrder = async (order: Partial<ServiceOrder>) => {
    await new Promise(r => setTimeout(r, 400));
    const newOrder: ServiceOrder = {
        id: `ord-${Date.now()}`,
        agentId: order.agentId!,
        agentName: order.agentName!,
        serviceName: order.serviceName!,
        productId: order.productId!,
        serviceType: order.serviceType!,
        propertyAddress: order.propertyAddress!,
        status: 'Pending',
        price: order.price!,
        date: new Date().toISOString()
    };
    MOCK_ORDERS.unshift(newOrder);
    return newOrder;
};

export const updateServiceOrder = async (id: string, data: Partial<ServiceOrder>) => {
    await new Promise(r => setTimeout(r, 200));
    const idx = MOCK_ORDERS.findIndex(o => o.id === id);
    if (idx !== -1) {
        MOCK_ORDERS[idx] = { ...MOCK_ORDERS[idx], ...data };
        return true;
    }
    return false;
};

export const fetchProducts = async (): Promise<Product[]> => {
    await new Promise(r => setTimeout(r, 150));
    return MOCK_PRODUCTS;
};

export const createProduct = async (data: Omit<Product, 'id'>): Promise<Product> => {
    await new Promise(r => setTimeout(r, 400));
    const newProd = { ...data, id: `prod-${Date.now()}` };
    MOCK_PRODUCTS.push(newProd);
    return newProd;
};

export const updateProduct = async (id: string, data: Partial<Product>) => {
    await new Promise(r => setTimeout(r, 300));
    const idx = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (idx !== -1) {
        MOCK_PRODUCTS[idx] = { ...MOCK_PRODUCTS[idx], ...data };
        return MOCK_PRODUCTS[idx];
    }
    return null;
};

export const deleteProduct = async (id: string) => {
    await new Promise(r => setTimeout(r, 300));
    MOCK_PRODUCTS = MOCK_PRODUCTS.filter(p => p.id !== id);
    return true;
};

export const deleteUser = async (id: string) => {
    await new Promise(r => setTimeout(r, 300));
    return true;
};

export const updateUser = async (id: string, data: Partial<Realtor>) => {
    await new Promise(r => setTimeout(r, 300));
    // In reality we'd update the user list
    if (id === MOCK_REALTOR.id) {
        Object.assign(MOCK_REALTOR, data);
        return MOCK_REALTOR;
    }
    return { ...MOCK_REALTOR, ...data, id }; 
};

export const fetchAgentsByIds = async (ids: string[]): Promise<Realtor[]> => {
    await new Promise(r => setTimeout(r, 150));
    const agents: Realtor[] = [];
    if (ids.includes(MOCK_REALTOR.id)) agents.push(MOCK_REALTOR);
    return agents;
};

export const fetchAgentById = async (id: string): Promise<Realtor | null> => {
    await new Promise(r => setTimeout(r, 150));
    if (id === MOCK_REALTOR.id) return MOCK_REALTOR;
    return null;
};

export const getOtherAgentListings = async (agentId: string, currentPropId: string): Promise<Property[]> => {
    await new Promise(r => setTimeout(r, 150));
    return MOCK_PROPERTIES.filter(p => p.agentId === agentId && p.id !== currentPropId);
};