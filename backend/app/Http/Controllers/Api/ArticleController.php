<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ArticleController extends Controller
{
    public function index()
    {
        return Article::where('is_published', true)
            ->orderByDesc('published_at')->orderByDesc('id')
            ->get()->makeHidden(['body_ar', 'body_en']);
    }

    public function show(int $article)
    {
        return Article::where('is_published', true)->findOrFail($article);
    }

    public function adminIndex()
    {
        return Article::orderByDesc('created_at')->orderByDesc('id')->get()->makeHidden(['body_ar', 'body_en']);
    }

    public function adminShow(Article $article)
    {
        return $article;
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        if ($request->hasFile('cover')) {
            $data['cover'] = $request->file('cover')->store('articles', 'public');
        }

        return Article::create($data + ['published_at' => ($data['is_published'] ?? false) ? now() : null]);
    }

    public function update(Request $request, Article $article)
    {
        $data = $this->validated($request);
        if ($request->hasFile('cover')) {
            $this->deleteCover($article);
            $data['cover'] = $request->file('cover')->store('articles', 'public');
        } elseif ($request->boolean('remove_cover')) {
            $this->deleteCover($article);
            $data['cover'] = null;
        }
        if (($data['is_published'] ?? false) && !$article->published_at) {
            $data['published_at'] = now();
        }

        $article->update($data);

        return $article->fresh();
    }

    public function destroy(Article $article)
    {
        $this->deleteCover($article);
        $article->delete();

        return response()->json(['message' => 'Deleted']);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title_ar' => 'required|string|max:200',
            'title_en' => 'nullable|string|max:200',
            'excerpt_ar' => 'nullable|string|max:500',
            'excerpt_en' => 'nullable|string|max:500',
            'body_ar' => 'required|string',
            'body_en' => 'nullable|string',
            'cover' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'is_published' => 'boolean',
        ]);
    }

    private function deleteCover(Article $article): void
    {
        if ($article->cover) {
            Storage::disk('public')->delete($article->cover);
        }
    }
}
