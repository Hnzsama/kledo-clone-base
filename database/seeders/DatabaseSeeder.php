<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        if (! User::query()->where('email', 'test@example.com')->exists()) {
            User::factory()->create([
                'name' => 'Test User',
                'email' => 'test@example.com',
            ]);
        }

        Company::query()->firstOrCreate(
            ['name' => 'PT Nusantara Niaga Sejahtera'],
            [
                'email' => 'finance@nusantaraniaga.co.id',
                'phone' => '021-55889900',
                'address' => 'Jl. Jenderal Sudirman Kav. 45, Jakarta Selatan 12930',
                'npwp' => '01.234.567.8-012.000',
                'currency' => 'IDR',
                'is_active' => true,
            ],
        );

        $this->call([
            DefaultCoaSeeder::class,
            DefaultMasterDataSeeder::class,
        ]);
    }
}
