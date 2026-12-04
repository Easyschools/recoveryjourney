<?php

namespace Database\Seeders;

use App\Models\GalleryImage;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Copies the default center photos (from the frontend assets) into the
 * galleries, so they show up in the admin and can be reordered or deleted.
 * Safe to run again: pages that already have photos are left untouched.
 */
class GallerySeeder extends Seeder
{
    public function run(): void
    {
        $dir = base_path('../frontend/public/assets/photos/gallery');
        $defaults = is_file("$dir/defaults.json") ? json_decode(file_get_contents("$dir/defaults.json"), true) : null;

        if (!$defaults) {
            $this->command?->warn("Default gallery photos not found in $dir - skipped.");
            return;
        }

        foreach ($defaults as $page => $files) {
            if (GalleryImage::where('page', $page)->exists()) {
                continue;
            }
            foreach (array_values($files) as $order => $file) {
                $source = "$dir/" . basename($file);
                if (!is_file($source)) {
                    continue;
                }
                $path = 'gallery/seed-' . $page . '-' . basename($file);
                Storage::disk('public')->put($path, file_get_contents($source));
                GalleryImage::create(['page' => $page, 'path' => $path, 'sort_order' => $order + 1]);
            }
            $this->command?->info("Seeded $page gallery (" . count($files) . ' photos).');
        }
    }
}
