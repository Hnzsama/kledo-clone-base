import type { ActiveShiftInfo } from '@/layouts/cashier-layout';

export interface OutletOption {
    id: number;
    code: string | null;
    name: string;
    is_default: boolean;
}

export interface ProductItem {
    id: number;
    name: string;
    sku: string | null;
    category_name: string;
    sales_price: number;
    qty: number;
    is_favorite: boolean;
}

export interface CartItem {
    key: string;
    product_id: number | null;
    custom_name?: string;
    name: string;
    description?: string;
    qty: number;
    unit_price: number;
}

export interface ParkedOrderItem {
    product_id: number;
    name: string;
    description: string | null;
    qty: number;
    unit_price: number;
}

export interface ParkedOrder {
    id: number;
    number: string;
    order_date: string;
    order_type: string;
    contact_id: number | null;
    contact_name: string;
    status: string;
    notes: string | null;
    total: number;
    items: ParkedOrderItem[];
}

export interface CategoryOption {
    id: number;
    name: string;
}

export interface ContactOption {
    id: number;
    name: string;
    phone: string | null;
}

export interface BankAccountOption {
    id: number;
    code: string;
    name_id: string;
}

export interface ReceiptInfo {
    number: string;
    items: CartItem[];
    total: number;
    paid: number;
    change: number;
}

export interface CustomProductForm {
    name: string;
    price: number;
    qty: number;
    description: string;
}

export interface CashierSetting {
    ojol_enabled: boolean;
    ojol_markup_percent: number;
    service_charge_percent: number;
    default_customer_id: string;
    receipt_header: string;
    receipt_footer: string;
}

export interface CashierPageProps {
    outlets: OutletOption[];
    activeShift: ActiveShiftInfo | null;
    products: ProductItem[];
    categories: CategoryOption[];
    contacts: ContactOption[];
    bankAccounts: BankAccountOption[];
    parkedOrders: ParkedOrder[];
    nextOrderNumber: string;
    setting: CashierSetting;
}

export const ORDER_TYPES = [
    { key: 'table', label: 'Table' },
    { key: 'free_table', label: 'Free Table' },
    { key: 'takeaway', label: 'Bungkus' },
    { key: 'service', label: 'Jasa' },
    { key: 'delivery', label: 'Delivery' },
    { key: 'ojol', label: 'Ojek Online' },
    { key: 'reservation', label: 'Reservasi' },
] as const;

export const NON_CASH_METHODS = [
    { key: 'transfer', label: 'Transfer' },
    { key: 'qris', label: 'QRIS' },
    { key: 'edc', label: 'EDC' },
    { key: 'ojol', label: 'Ojek Online' },
] as const;
