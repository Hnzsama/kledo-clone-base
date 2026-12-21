export interface EmployeeRow {
    id: number;
    contact_id: string;
    employee_code: string;
    full_name: string;
    email: string;
    phone: string;
    department: string;
    job_title: string;
    employment_status: string;
    join_date: string;
    end_date: string;
    birth_date: string;
    gender: string;
    marital_status: string;
    religion: string;
    education: string;
    id_card_number: string;
    npwp: string;
    address: string;
    bank_name: string;
    bank_account_number: string;
    bank_account_holder: string;
    base_salary: number;
    position_allowance: number;
    transport_allowance: number;
    meal_allowance: number;
    total_fixed_income: number;
    bpjs_kesehatan_active: boolean;
    bpjs_ketenagakerjaan_active: boolean;
    is_active: boolean;
    ess_enabled: boolean;
}

export interface ContactOption {
    id: string;
    name: string;
    email: string;
    phone: string;
}

export interface EmployeeOption {
    id: string;
    employee_code: string;
    full_name: string;
    department: string;
}

export interface AttendanceRow {
    id: number;
    hr_employee_id: string;
    employee_code: string;
    employee_name: string;
    department: string;
    attendance_date: string;
    clock_in: string;
    clock_out: string;
    work_location: string;
    status: string;
    approval_status: string;
    late_minutes: number;
    overtime_minutes: number;
    notes: string;
}

export interface LeaveRow {
    id: number;
    hr_employee_id: string;
    employee_code: string;
    employee_name: string;
    department: string;
    leave_type: string;
    start_date: string;
    end_date: string;
    days: number;
    reason: string;
    status: string;
}

export interface MonthSlot {
    month: number;
    label: string;
    run_id: number | null;
    status: string | null;
    total_net: number;
    posted_to_accounting: boolean;
}

export interface PayrollRunSummary {
    id: number;
    number: string;
    period_year: number;
    period_month: number;
    period_label: string;
    payment_date: string;
    status: string;
    employee_count: number;
    total_gross: number;
    total_allowances: number;
    total_overtime: number;
    total_bpjs_company: number;
    total_bpjs_employee: number;
    total_pph21: number;
    total_loan_deduction: number;
    total_reimbursement: number;
    total_net: number;
    payment_account_id: string;
    payment_account_name: string;
    posted_to_accounting: boolean;
    posted_at?: string | null;
    notes: string;
}

export interface SlipRow {
    id: number;
    slip_number: string;
    employee_id: number;
    employee_code: string;
    employee_name: string;
    department: string;
    job_title: string;
    bank_name: string;
    bank_account_number: string;
    base_salary: number;
    allowances: number;
    overtime_pay: number;
    reimbursement_pay: number;
    gross_salary: number;
    bpjs_kes_employee: number;
    bpjs_tk_employee: number;
    bpjs_company: number;
    pph21: number;
    loan_deduction: number;
    other_deduction: number;
    net_salary: number;
    attendance_days: number;
    late_count: number;
    sent_to_ess: boolean;
}

export interface BankOption {
    id: string;
    name: string;
}

export interface KasbonRow {
    id: number;
    hr_employee_id: string;
    employee_code: string;
    employee_name: string;
    department: string;
    number: string;
    request_date: string;
    amount: number;
    remaining_amount: number;
    installment_months: number;
    monthly_deduction: number;
    status: string;
    payment_account_id: string;
    payment_account_name: string;
    reason: string;
    posted_to_accounting: boolean;
}

export interface ReimburseRow {
    id: number;
    hr_employee_id: string;
    employee_code: string;
    employee_name: string;
    department: string;
    number: string;
    request_date: string;
    category: string;
    amount: number;
    status: string;
    payment_account_id: string;
    payment_account_name: string;
    expense_account_id: string;
    expense_account_name: string;
    description: string;
    posted_to_accounting: boolean;
}

export interface FinanceOptionItem {
    id: string;
    name?: string;
    full_name?: string;
    employee_code?: string;
}

export interface AccountOption {
    id: string;
    code: string;
    name: string;
    category: string;
    is_bank: boolean;
}

export type PayrollCoaMapping = {
    salary_expense_account_id: string;
    bpjs_expense_account_id: string;
    pph21_payable_account_id: string;
    bpjs_payable_account_id: string;
    loan_receivable_account_id: string;
    reimbursement_expense_account_id: string;
    payment_account_id: string;
};

export type PayrollRules = {
    overtime_enabled: boolean;
    overtime_hourly_divisor: number;
    pph21_enabled: boolean;
    bpjs_kes_enabled: boolean;
    bpjs_tk_enabled: boolean;
    thr_multiplier: number;
    prorate_basis: string;
    rounding_mode: string;
    company_bank_name: string;
    company_bank_account: string;
    company_bank_holder: string;
    payday_date: number;
};

export const EMPLOYMENT_STATUS_LABELS: Record<string, string> = {
    permanent: 'Tetap',
    contract: 'Kontrak',
    probation: 'Percobaan',
    intern: 'Magang',
};

export const LOCATION_LABELS: Record<string, string> = {
    office: 'Kantor',
    outside: 'Luar Kantor',
    wfh: 'WFH',
};

export const ATTENDANCE_STATUS_LABELS: Record<string, string> = {
    present: 'Hadir',
    late: 'Terlambat',
    early_leave: 'Pulang Cepat',
    absent: 'Alpa',
    leave: 'Cuti / Izin',
};

export const LEAVE_TYPE_LABELS: Record<string, string> = {
    annual: 'Cuti Tahunan',
    special: 'Cuti Khusus',
    sick: 'Sakit',
    permission: 'Izin',
    unpaid: 'Cuti Tidak Dibayar',
    national_holiday: 'Libur Nasional',
};

export const KASBON_STATUS_LABELS: Record<string, string> = {
    waiting: 'Menunggu',
    approved: 'Disetujui',
    disbursed: 'Dicairkan',
    settled: 'Lunas',
    rejected: 'Ditolak',
};

export const REIMBURSE_STATUS_LABELS: Record<string, string> = {
    waiting: 'Menunggu',
    approved: 'Disetujui',
    paid: 'Dibayar',
    rejected: 'Ditolak',
};
