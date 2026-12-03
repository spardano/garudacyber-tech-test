<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ReviewerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $reviewer = User::updateOrCreate(
            ['email' => 'reviewer@example.com'],
            [
                'name' => 'Reviewer',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        $existingCount = $reviewer->posts()->count();
        $targetCount = 30;

        if ($existingCount < $targetCount) {
            $missing = $targetCount - $existingCount;

            Post::factory()
                ->count($missing)
                ->for($reviewer)
                ->sequence(fn ($sequence) => [
                    'created_at' => now()->subMinutes($missing - $sequence->index),
                    'updated_at' => now()->subMinutes($missing - $sequence->index),
                ])
                ->create();
        }
    }
}
