export interface User {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    roles: string[];
    cnssRate?: number;
    defaultDailyWage?: number;
    annualBudget?: number;
}

export type CropStatus = 'PLANNED' | 'PLANTED' | 'GROWING' | 'HARVESTED' | 'ARCHIVED';

export interface Crop {
    id: number;
    name: string;
    variety: string;
    surfaceArea: number;
    plantingDate?: string;
    expectedHarvestDate?: string;
    expectedYield?: number;
    actualYield?: number;
    marketPricePerKg?: number;
    status: CropStatus;
    notes?: string;
    photoUrl?: string;
    totalCost?: number;
    costPerHectare?: number;
    costPerKg?: number;
    totalLaborCost?: number;
    gpsCoordinates?: [number, number][];
    createdAt: string;
    updatedAt: string;
}

export type CostCategory =
    | 'LABOR'
    | 'SEEDS'
    | 'FERTILIZER'
    | 'PESTICIDES'
    | 'IRRIGATION'
    | 'ENERGY'
    | 'EQUIPMENT'
    | 'INFRASTRUCTURE'
    | 'MACHINERY'
    | 'TREATMENT'
    | 'OTHER';

export type CostType = 'FIXED' | 'OPERATIONAL';

export type LaborType = 'SEASONAL' | 'CDD' | 'CDI' | 'CONTRACTOR' | 'FAMILY';

export interface Cost {
    id: number;
    cropId: number;
    cropName: string;
    category: CostCategory;
    costType?: CostType;
    description: string;
    amount: number;
    date: string;
    supplier?: string;
    quantity?: number;
    unit?: string;
    notes?: string;
    invoiceUrl?: string;
    createdAt: string;
    updatedAt: string;

    // Labor Specific
    laborType?: LaborType;
    dailyWage?: number;
    daysWorked?: number;
    numberOfPeople?: number;
    monthlySalary?: number;
    durationInMonths?: number;
    socialChargesRate?: number;
    benefits?: number;
    contractAmount?: number;
    paymentMode?: string;
    isCnss?: boolean;
    isDeclared?: boolean;
    laborTask?: string;
    amortizationYears?: number;
}

export interface AuthResponse {
    token: string;
    type: string;
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    roles: string[];
}

// Inventory Management Types
export type InventoryCategory = 'SEEDS' | 'FERTILIZER' | 'PESTICIDES' | 'EQUIPMENT' | 'IRRIGATION' | 'FUEL' | 'OTHER';

export interface InventoryItem {
    id: number;
    name: string;
    category: InventoryCategory;
    quantity: number;
    unit: string;
    minThreshold?: number;
    unitPrice?: number;
    supplier?: string;
    purchaseDate?: string;
    expiryDate?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    isLowStock: boolean;
    isExpired: boolean;
    totalValue: number;
}

export interface InventorySummary {
    totalValue: number;
    lowStockCount: number;
    expiringCount: number;
    totalItems: number;
}

export interface Harvest {
    id: number;
    cropId: number;
    cropName: string;
    date: string;
    quantity: number;
    unit: string;
    qualityGrade?: string;
    unitPrice?: number;
    revenue?: number;
    customer?: string;
    notes?: string;
    createdAt?: string;
    updatedAt?: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export type TaskCategory = 'PLANTATION' | 'IRRIGATION' | 'TREATMENT' | 'HARVEST' | 'MAINTENANCE' | 'OTHER';

export interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    status: TaskStatus;
    category: TaskCategory;
    assignedTo?: string;
    cropId?: number;
    cropName?: string;
    createdAt: string;
    updatedAt: string;
}

export interface TaskRequest {
    title: string;
    description?: string;
    dueDate: string;
    status: TaskStatus;
    category: TaskCategory;
    assignedTo?: string;
    cropId?: number;
}

export interface Budget {
    id: number;
    year: number;
    month?: number;
    category?: CostCategory;
    amount: number;
    createdAt?: string;
    updatedAt?: string;
}
