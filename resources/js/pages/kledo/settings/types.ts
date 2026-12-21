import { router } from '@inertiajs/react';

export interface SettingsPageProps {
    company: {
        id: number;
        name: string;
        email: string | null;
        phone: string | null;
        address: string | null;
        npwp: string | null;
        currency: string;
    };
    taxes: Array<{ id: number; name: string; rate: number | string }>;
    paymentTerms: Array<{ id: number; name: string; days: number }>;
    units: Array<{ id: number; name: string; short_name: string | null }>;
    tags: Array<{ id: number; name: string; color: string }>;
    shippingCompanies: Array<{ id: number; name: string; code: string | null }>;
    transactionFees: Array<{
        id: number;
        name: string;
        account_id: number | null;
        account_name: string;
        mode: string;
        value: number;
    }>;
    withholdings: Array<{
        id: number;
        name: string;
        account_id: number | null;
        account_name: string;
        mode: string;
        rate: number;
    }>;
    autoNumbers: Array<{
        id: number;
        entity_type: string;
        prefix: string;
        padding: number;
        next_number: number;
        reset_cycle: string;
    }>;
    accounts: Array<{
        id: number;
        code: string;
        name_id: string;
        category: string;
    }>;
    contactGroups: Array<{ id: number; name: string }>;
    roles: Array<{
        id: number;
        name: string;
        description: string | null;
        permissions: Record<string, boolean> | null;
        transaction_age_limit_days: number | null;
        is_default: boolean;
    }>;
    companyUsers: Array<{
        id: number;
        name: string;
        email: string;
        company_role_id: number | null;
        role_name: string;
        status: string;
    }>;
    customFields: Array<{
        id: number;
        entity_type: string;
        label: string;
        field_type: string;
        is_required: boolean;
        show_on_print: boolean;
    }>;
    variants: Array<{
        id: number;
        name: string;
        options: string[] | null;
    }>;
    modifiers: Array<{
        id: number;
        name: string;
        price: number | string;
    }>;
    currencies: Array<{
        id: number;
        code: string;
        name: string;
        symbol: string;
        exchange_rate: number | string;
        is_base: boolean;
    }>;
    salesCommissions: Array<{
        id: number;
        name: string;
        rate_percent: number | string;
        applies_to: string;
        is_active: boolean;
    }>;
    auditLogs: Array<{
        id: number;
        action: string;
        entity_type: string;
        description: string;
        user_name: string;
        created_at: string;
    }>;
    settingValues: Record<string, Record<string, unknown>>;
}

export function saveSettingSection(
    group: string,
    key: string,
    value: Record<string, unknown>,
    onFinish?: () => void,
) {
    router.put(
        `/company-settings/section/${group}/${key}`,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        { value: value as any },
        {
            preserveScroll: true,
            onFinish,
        },
    );
}
