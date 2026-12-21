<?php

namespace App\Support;

use App\Models\Company;

trait ResolvesCurrentCompany
{
    protected function currentCompany(): Company
    {
        return Company::query()->where('is_active', true)->firstOrFail();
    }
}
