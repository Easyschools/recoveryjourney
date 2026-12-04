<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GalleryImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GalleryController extends Controller
{
    public const PAGES = ['home', 'about', 'detox', 'team', 'services'];

    public function index()
    {
        $images = GalleryImage::orderBy('sort_order')->orderBy('id')->get()->groupBy('page');

        return collect(self::PAGES)->mapWithKeys(fn ($page) => [
            $page => ($images[$page] ?? collect())->map(fn ($i) => ['id' => $i->id, 'url' => $i->url])->values(),
        ]);
    }

    public function store(Request $request, string $page)
    {
        abort_unless(in_array($page, self::PAGES, true), 404);
        $request->validate([
            'images' => 'required|array|min:1|max:10',
            'images.*' => 'image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        $order = (int) GalleryImage::where('page', $page)->max('sort_order');
        foreach ($request->file('images') as $file) {
            GalleryImage::create([
                'page' => $page,
                'path' => $file->store('gallery', 'public'),
                'sort_order' => ++$order,
            ]);
        }

        return $this->index();
    }

    public function destroy(GalleryImage $image)
    {
        Storage::disk('public')->delete($image->path);
        $image->delete();

        return $this->index();
    }

    public function reorder(Request $request, string $page)
    {
        abort_unless(in_array($page, self::PAGES, true), 404);
        $request->validate(['ids' => 'required|array', 'ids.*' => 'integer']);

        foreach ($request->ids as $position => $id) {
            GalleryImage::where('page', $page)->where('id', $id)->update(['sort_order' => $position + 1]);
        }

        return $this->index();
    }
}
