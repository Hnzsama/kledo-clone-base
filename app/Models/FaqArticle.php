<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FaqArticle extends Model
{
    protected $fillable = [
        'title',
        'category',
        'content',
        'views_count',
        'helpful_count',
    ];
}
