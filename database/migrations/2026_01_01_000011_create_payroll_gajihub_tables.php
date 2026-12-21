<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hr_employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('contact_id')->nullable()->constrained('contacts')->nullOnDelete();
            $table->string('employee_code', 40);
            $table->string('full_name');
            $table->string('email')->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('department', 80)->default('Operasional');
            $table->string('job_title', 100)->nullable();
            $table->string('employment_status', 30)->default('permanent');
            $table->date('join_date');
            $table->date('end_date')->nullable();
            $table->date('birth_date')->nullable();
            $table->string('gender', 16)->default('male');
            $table->string('marital_status', 16)->default('TK/0');
            $table->string('religion', 40)->nullable();
            $table->string('education', 60)->nullable();
            $table->string('id_card_number', 40)->nullable();
            $table->string('npwp', 40)->nullable();
            $table->text('address')->nullable();
            $table->string('bank_name', 60)->nullable();
            $table->string('bank_account_number', 60)->nullable();
            $table->string('bank_account_holder', 120)->nullable();
            $table->decimal('base_salary', 18, 2)->default(0);
            $table->decimal('position_allowance', 18, 2)->default(0);
            $table->decimal('transport_allowance', 18, 2)->default(0);
            $table->decimal('meal_allowance', 18, 2)->default(0);
            $table->boolean('bpjs_kesehatan_active')->default(true);
            $table->boolean('bpjs_ketenagakerjaan_active')->default(true);
            $table->boolean('is_active')->default(true);
            $table->boolean('ess_enabled')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['company_id', 'employee_code']);
        });

        Schema::create('hr_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('hr_employee_id')->constrained('hr_employees')->cascadeOnDelete();
            $table->date('attendance_date');
            $table->string('clock_in', 10)->nullable();
            $table->string('clock_out', 10)->nullable();
            $table->string('work_location', 20)->default('office');
            $table->string('status', 20)->default('present');
            $table->string('approval_status', 20)->default('approved');
            $table->unsignedInteger('late_minutes')->default(0);
            $table->unsignedInteger('overtime_minutes')->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('hr_leaves', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('hr_employee_id')->constrained('hr_employees')->cascadeOnDelete();
            $table->string('leave_type', 30)->default('annual');
            $table->date('start_date');
            $table->date('end_date');
            $table->decimal('days', 5, 1)->default(1);
            $table->text('reason')->nullable();
            $table->string('status', 20)->default('waiting');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('hr_payroll_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('number', 50);
            $table->unsignedSmallInteger('period_year');
            $table->unsignedTinyInteger('period_month');
            $table->string('period_label', 60);
            $table->date('payment_date');
            $table->string('status', 20)->default('draft');
            $table->unsignedInteger('employee_count')->default(0);
            $table->decimal('total_gross', 18, 2)->default(0);
            $table->decimal('total_allowances', 18, 2)->default(0);
            $table->decimal('total_overtime', 18, 2)->default(0);
            $table->decimal('total_bpjs_company', 18, 2)->default(0);
            $table->decimal('total_bpjs_employee', 18, 2)->default(0);
            $table->decimal('total_pph21', 18, 2)->default(0);
            $table->decimal('total_loan_deduction', 18, 2)->default(0);
            $table->decimal('total_reimbursement', 18, 2)->default(0);
            $table->decimal('total_net', 18, 2)->default(0);
            $table->foreignId('payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->boolean('posted_to_accounting')->default(false);
            $table->timestamp('posted_at')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('hr_payroll_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hr_payroll_run_id')->constrained('hr_payroll_runs')->cascadeOnDelete();
            $table->foreignId('hr_employee_id')->constrained('hr_employees')->cascadeOnDelete();
            $table->string('slip_number', 60);
            $table->decimal('base_salary', 18, 2)->default(0);
            $table->decimal('allowances', 18, 2)->default(0);
            $table->decimal('overtime_pay', 18, 2)->default(0);
            $table->decimal('reimbursement_pay', 18, 2)->default(0);
            $table->decimal('gross_salary', 18, 2)->default(0);
            $table->decimal('bpjs_kes_employee', 18, 2)->default(0);
            $table->decimal('bpjs_tk_employee', 18, 2)->default(0);
            $table->decimal('bpjs_company', 18, 2)->default(0);
            $table->decimal('pph21', 18, 2)->default(0);
            $table->decimal('loan_deduction', 18, 2)->default(0);
            $table->decimal('other_deduction', 18, 2)->default(0);
            $table->decimal('net_salary', 18, 2)->default(0);
            $table->unsignedSmallInteger('attendance_days')->default(22);
            $table->unsignedSmallInteger('late_count')->default(0);
            $table->boolean('sent_to_ess')->default(false);
            $table->timestamps();
        });

        Schema::create('hr_cash_advances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('hr_employee_id')->constrained('hr_employees')->cascadeOnDelete();
            $table->string('number', 50);
            $table->date('request_date');
            $table->decimal('amount', 18, 2);
            $table->decimal('remaining_amount', 18, 2);
            $table->unsignedSmallInteger('installment_months')->default(1);
            $table->decimal('monthly_deduction', 18, 2)->default(0);
            $table->string('status', 20)->default('waiting');
            $table->foreignId('payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->text('reason')->nullable();
            $table->boolean('posted_to_accounting')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('hr_reimbursements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('hr_employee_id')->constrained('hr_employees')->cascadeOnDelete();
            $table->string('number', 50);
            $table->date('request_date');
            $table->string('category', 60)->default('Operasional');
            $table->decimal('amount', 18, 2);
            $table->string('status', 20)->default('waiting');
            $table->foreignId('payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->foreignId('expense_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->text('description')->nullable();
            $table->boolean('posted_to_accounting')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hr_reimbursements');
        Schema::dropIfExists('hr_cash_advances');
        Schema::dropIfExists('hr_payroll_items');
        Schema::dropIfExists('hr_payroll_runs');
        Schema::dropIfExists('hr_leaves');
        Schema::dropIfExists('hr_attendances');
        Schema::dropIfExists('hr_employees');
    }
};
