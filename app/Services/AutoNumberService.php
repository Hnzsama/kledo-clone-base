<?php

namespace App\Services;

use App\Models\AutoNumberFormat;
use Illuminate\Support\Facades\DB;

class AutoNumberService
{
    public function preview(int $companyId, string $entityType): string
    {
        $format = AutoNumberFormat::query()
            ->where('company_id', $companyId)
            ->where('entity_type', $entityType)
            ->first();

        if (! $format) {
            return strtoupper($entityType).'/00001';
        }

        return $this->formatNumber($format->prefix, $format->next_number, $format->padding);
    }

    public function generate(int $companyId, string $entityType): string
    {
        return DB::transaction(function () use ($companyId, $entityType): string {
            $format = AutoNumberFormat::query()
                ->where('company_id', $companyId)
                ->where('entity_type', $entityType)
                ->lockForUpdate()
                ->first();

            if (! $format) {
                $format = AutoNumberFormat::query()->create([
                    'company_id' => $companyId,
                    'entity_type' => $entityType,
                    'prefix' => strtoupper($entityType).'/',
                    'padding' => 5,
                    'next_number' => 1,
                ]);
            }

            $number = $this->formatNumber($format->prefix, $format->next_number, $format->padding);
            $format->increment('next_number');

            return $number;
        });
    }

    private function formatNumber(string $prefix, int $sequence, int $padding): string
    {
        return $prefix.str_pad((string) $sequence, $padding, '0', STR_PAD_LEFT);
    }
}
