export type TourId =
    | 'app-overview'
    | 'dashboard'
    | 'datatable'
    | 'cashier'
    | 'payroll';

export type TourContext = 'kledo' | 'payroll' | 'cashier';

export interface TourMenuItem {
    id: TourId;
    title: string;
    description: string;
    targetRoute?: string;
}
