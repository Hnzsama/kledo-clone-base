<?php

use App\Models\Account;
use App\Models\Company;
use App\Models\HrAttendance;
use App\Models\HrCashAdvance;
use App\Models\HrEmployee;
use App\Models\HrLeave;
use App\Models\HrPayrollRun;
use App\Models\HrReimbursement;
use App\Models\JournalEntry;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\KledoDemoDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(KledoDemoDataSeeder::class);
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->actingAs($this->user);
});

it('renders payroll overview and all standalone payroll pages', function () {
    $this->get('/payroll')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/index'));
    $this->get('/payroll/dashboard')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/dashboard'));
    $this->get('/payroll/employees')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/employees'));
    $this->get('/payroll/presence')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/presence'));
    $this->get('/payroll/leaves')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/leaves'));
    $this->get('/payroll/runs')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/runs'));
    $this->get('/payroll/finance')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/finance'));
    $this->get('/payroll/reports')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/reports'));
    $this->get('/payroll/settings')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/payroll/settings'));
});

it('supports employee, attendance, leave CRUD, soft delete, and bulk delete', function () {
    $company = Company::query()->firstOrFail();

    // 1. Employee create, update, soft delete
    $this->post('/payroll/employees', [
        'employee_code' => 'EMP-901',
        'full_name' => 'Fajar Nugroho',
        'email' => 'fajar@nusantaraniaga.co.id',
        'department' => 'Operasional',
        'job_title' => 'Staff Gudang',
        'employment_status' => 'permanent',
        'join_date' => now()->toDateString(),
        'gender' => 'male',
        'marital_status' => 'TK/0',
        'base_salary' => 5500000,
        'position_allowance' => 300000,
    ])->assertRedirect();

    $emp = HrEmployee::query()->where('employee_code', 'EMP-901')->firstOrFail();
    $this->put("/payroll/employees/{$emp->id}", [
        'employee_code' => 'EMP-901',
        'full_name' => 'Fajar Nugroho Updated',
        'department' => 'Logistik',
        'employment_status' => 'contract',
        'join_date' => now()->toDateString(),
        'gender' => 'male',
        'marital_status' => 'K/0',
        'base_salary' => 6000000,
    ])->assertRedirect();
    expect($emp->fresh()->full_name)->toBe('Fajar Nugroho Updated');

    // 2. Attendance create, approve, soft delete
    $this->post('/payroll/presence', [
        'hr_employee_id' => $emp->id,
        'attendance_date' => now()->toDateString(),
        'clock_in' => '08:05',
        'clock_out' => '17:30',
        'work_location' => 'wfh',
        'status' => 'present',
        'approval_status' => 'waiting',
        'overtime_minutes' => 60,
    ])->assertRedirect();

    $att = HrAttendance::query()->where('hr_employee_id', $emp->id)->firstOrFail();
    $this->post("/payroll/presence/{$att->id}/approve", ['approval_status' => 'approved'])->assertRedirect();
    expect($att->fresh()->approval_status)->toBe('approved');
    $this->delete("/payroll/presence/{$att->id}")->assertRedirect();
    expect($att->fresh()->deleted_at)->not->toBeNull();

    // 3. Leave create, approve, soft delete
    $this->post('/payroll/leaves', [
        'hr_employee_id' => $emp->id,
        'leave_type' => 'annual',
        'start_date' => now()->addDays(1)->toDateString(),
        'end_date' => now()->addDays(2)->toDateString(),
        'days' => 2,
        'reason' => 'Cuti tahunan',
    ])->assertRedirect();

    $leave = HrLeave::query()->where('hr_employee_id', $emp->id)->firstOrFail();
    $this->post("/payroll/leaves/{$leave->id}/status", ['status' => 'approved'])->assertRedirect();
    expect($leave->fresh()->status)->toBe('approved');
    $this->delete("/payroll/leaves/{$leave->id}")->assertRedirect();
    expect($leave->fresh()->deleted_at)->not->toBeNull();

    // Soft-delete employee & bulk delete check
    $this->delete("/payroll/employees/{$emp->id}")->assertRedirect();
    expect($emp->fresh()->deleted_at)->not->toBeNull();

    $this->post('/payroll/employees', [
        'employee_code' => 'EMP-902',
        'full_name' => 'Test Bulk',
        'department' => 'Operasional',
        'employment_status' => 'intern',
        'join_date' => now()->toDateString(),
        'gender' => 'female',
        'marital_status' => 'TK/0',
        'base_salary' => 3000000,
    ])->assertRedirect();
    $emp2 = HrEmployee::query()->where('company_id', $company->id)->where('employee_code', 'EMP-902')->firstOrFail();
    $this->post('/payroll/employees/bulk-delete', ['ids' => [$emp2->id]])->assertRedirect();
    expect($emp2->fresh()->deleted_at)->not->toBeNull();
});

it('generates payroll run, posts balanced journal to Kledo, sends ESS slips, and reverses on soft delete', function () {
    $company = Company::query()->firstOrFail();
    $bank = Account::query()->where('company_id', $company->id)->where('is_bank', true)->firstOrFail();

    $targetYear = now()->year;
    $targetMonth = now()->addMonths(2)->month;
    if ($targetMonth <= now()->month) {
        $targetYear++;
    }

    $this->post('/payroll/runs/generate', [
        'period_year' => $targetYear,
        'period_month' => $targetMonth,
        'payment_account_id' => $bank->id,
        'notes' => 'Test payroll run',
    ])->assertRedirect();

    $run = HrPayrollRun::query()
        ->where('company_id', $company->id)
        ->where('period_year', $targetYear)
        ->where('period_month', $targetMonth)
        ->firstOrFail();

    expect($run->employee_count)->toBe(6);
    expect((float) $run->total_gross)->toBeGreaterThan(0);
    expect((float) $run->total_net)->toBeGreaterThan(0);

    $this->post("/payroll/runs/{$run->id}/send-ess")->assertRedirect();
    expect($run->items()->where('sent_to_ess', true)->count())->toBe(6);

    $this->post("/payroll/runs/{$run->id}/post-journal")->assertRedirect();
    expect($run->fresh()->posted_to_accounting)->toBeTrue();

    $entry = JournalEntry::query()
        ->where('source_type', $run->getMorphClass())
        ->where('source_id', $run->id)
        ->with('lines')
        ->firstOrFail();

    $totalDebit = round((float) $entry->lines->sum('debit'), 2);
    $totalCredit = round((float) $entry->lines->sum('credit'), 2);
    expect(abs($totalDebit - $totalCredit))->toBeLessThan(0.02);

    $this->delete("/payroll/runs/{$run->id}")->assertRedirect();
    expect($run->fresh()->deleted_at)->not->toBeNull();
    expect(
        JournalEntry::query()
            ->where('source_type', $run->getMorphClass())
            ->where('source_id', $run->id)
            ->count()
    )->toBe(0);
});

it('handles kasbon disbursement, reimbursement payment journals, and settings COA mapping', function () {
    $company = Company::query()->firstOrFail();
    $emp = HrEmployee::query()->where('company_id', $company->id)->firstOrFail();
    $bank = Account::query()->where('company_id', $company->id)->where('is_bank', true)->firstOrFail();
    $expense = Account::query()->where('company_id', $company->id)->where('code', '6-60000')->firstOrFail();

    // Kasbon create -> disburse -> verify journal -> soft delete
    $this->post('/payroll/finance/kasbon', [
        'hr_employee_id' => $emp->id,
        'request_date' => now()->toDateString(),
        'amount' => 1200000,
        'installment_months' => 3,
        'payment_account_id' => $bank->id,
        'reason' => 'Kasbon test',
    ])->assertRedirect();

    $kasbon = HrCashAdvance::query()->where('company_id', $company->id)->latest('id')->firstOrFail();
    $this->post("/payroll/finance/kasbon/{$kasbon->id}/status", ['status' => 'disbursed'])->assertRedirect();
    expect($kasbon->fresh()->posted_to_accounting)->toBeTrue();
    expect(
        JournalEntry::query()->where('source_type', $kasbon->getMorphClass())->where('source_id', $kasbon->id)->count()
    )->toBe(1);

    $this->delete("/payroll/finance/kasbon/{$kasbon->id}")->assertRedirect();
    expect($kasbon->fresh()->deleted_at)->not->toBeNull();

    // Reimbursement create -> pay -> verify journal
    $this->post('/payroll/finance/reimburse', [
        'hr_employee_id' => $emp->id,
        'request_date' => now()->toDateString(),
        'category' => 'Transport',
        'amount' => 350000,
        'payment_account_id' => $bank->id,
        'expense_account_id' => $expense->id,
        'description' => 'Bensin test',
    ])->assertRedirect();

    $reimburse = HrReimbursement::query()->where('company_id', $company->id)->latest('id')->firstOrFail();
    $this->post("/payroll/finance/reimburse/{$reimburse->id}/status", ['status' => 'paid'])->assertRedirect();
    expect($reimburse->fresh()->posted_to_accounting)->toBeTrue();
    expect(
        JournalEntry::query()->where('source_type', $reimburse->getMorphClass())->where('source_id', $reimburse->id)->count()
    )->toBe(1);

    // Settings update
    $this->put('/payroll/settings', [
        'coa_mapping' => [
            'salary_expense_account_id' => $expense->id,
            'bpjs_expense_account_id' => $expense->id,
            'pph21_payable_account_id' => Account::query()->where('company_id', $company->id)->where('code', '2-20600')->firstOrFail()->id,
            'bpjs_payable_account_id' => Account::query()->where('company_id', $company->id)->where('code', '2-20650')->firstOrFail()->id,
            'loan_receivable_account_id' => Account::query()->where('company_id', $company->id)->where('code', '1-10150')->firstOrFail()->id,
            'reimbursement_expense_account_id' => $expense->id,
            'payment_account_id' => $bank->id,
        ],
        'payroll_rules' => [
            'overtime_enabled' => true,
            'overtime_hourly_divisor' => 173,
            'pph21_enabled' => true,
            'bpjs_kes_enabled' => true,
            'bpjs_tk_enabled' => true,
            'thr_multiplier' => 1.0,
            'prorate_basis' => 'working_days',
            'rounding_mode' => 'none',
            'company_bank_name' => 'BCA',
            'company_bank_account' => '5210-8899-1122',
            'company_bank_holder' => 'PT Nusantara Niaga Sejahtera',
            'payday_date' => 26,
        ],
    ])->assertRedirect();

    $saved = Setting::query()
        ->where('company_id', $company->id)
        ->where('group', 'payroll')
        ->where('key', 'payroll_rules')
        ->firstOrFail();

    expect((int) ($saved->value['payday_date'] ?? 0))->toBe(26);
});
