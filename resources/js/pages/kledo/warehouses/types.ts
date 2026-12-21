export interface WarehouseRow {
    id: number;
    code: string;
    name: string;
    address: string | null;
    is_default: boolean;
    total_qty: number;
    total_value: number;
}

export interface TransferRow {
    id: number;
    transfer_date: string;
    transfer_date_raw: string;
    number: string;
    reference: string | null;
    from_warehouse: string;
    to_warehouse: string;
    status: string;
    notes: string | null;
}

export interface ProductOption {
    id: number;
    name: string;
    sku: string | null;
}

export interface WarehouseMetrics {
    total_stock: number;
    total_value: number;
    total_hpp: number;
}

export interface WarehousesIndexProps {
    warehouses: WarehouseRow[];
    transfers: TransferRow[];
    products: ProductOption[];
    metrics: WarehouseMetrics;
}

export const TRANSFER_STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
];
