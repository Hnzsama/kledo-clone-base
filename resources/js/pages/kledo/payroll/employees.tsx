import { Head, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { KledoDataTable } from '@/components/data-table/kledo-data-table';
import PayrollLayout from '@/layouts/payroll-layout';
import { buildEmployeeColumns } from './components/employee-columns';
import { EmployeeWizardDialog } from './components/employee-wizard-dialog';
import type { ContactOption, EmployeeRow } from './types';

interface Props {
    companyName: string;
    employees: EmployeeRow[];
    employeeContacts: ContactOption[];
}

export default function PayrollEmployees({
    companyName,
    employees,
    employeeContacts,
}: Props) {
    const [activeView, setActiveView] = useState('personal');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<EmployeeRow | null>(null);

    const columns = useMemo(
        () => buildEmployeeColumns(activeView),
        [activeView],
    );

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Karyawan', href: '/payroll/employees' },
            ]}
        >
            <Head title="HR & Payroll - Karyawan" />

            <KledoDataTable
                title="Karyawan"
                subtitle="Kelola data personal, kepegawaian, payroll, BPJS, dan akses ESS karyawan."
                columns={columns}
                data={employees}
                viewOptions={[
                    { value: 'personal', label: 'Informasi Pribadi' },
                    { value: 'contact', label: 'Kontak' },
                    { value: 'employment', label: 'Kepegawaian' },
                    { value: 'payroll', label: 'Payroll' },
                    { value: 'ess', label: 'Login ESS' },
                ]}
                activeView={activeView}
                onViewChange={setActiveView}
                createLabel="Tambah Karyawan"
                onCreate={() => {
                    setEditing(null);
                    setDialogOpen(true);
                }}
                onRowEdit={(row) => {
                    setEditing(row);
                    setDialogOpen(true);
                }}
                onRowDelete={(row) =>
                    router.delete(`/payroll/employees/${row.id}`)
                }
                onBulkDelete={(rows, clear) =>
                    router.post(
                        '/payroll/employees/bulk-delete',
                        { ids: rows.map((r) => r.id) },
                        { onSuccess: () => clear() },
                    )
                }
                getRowLabel={(row) => row.full_name}
            />

            <EmployeeWizardDialog
                key={editing?.id ?? (dialogOpen ? 'create' : 'closed')}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                editing={editing}
                defaultCode={`EMP-${String(employees.length + 1).padStart(3, '0')}`}
                employeeContacts={employeeContacts}
            />
        </PayrollLayout>
    );
}
