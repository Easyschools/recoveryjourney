import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { LangService } from '../../services/lang.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-articles',
  template: `
    <div [dir]="isAr ? 'rtl' : 'ltr'" class="page-content">
      <div class="page-hero"><div class="container">
        <nav class="breadcrumb"><a [routerLink]="prefix || '/'">{{ isAr ? 'الرئيسية' : 'Home' }}</a> / <span>{{ isAr ? 'مقالات' : 'Articles' }}</span></nav>
        <h1>{{ isAr ? 'مقالات' : 'Articles' }}</h1>
        <p>{{ isAr ? 'معلومات موثوقة عن الصحة النفسية وعلاج الإدمان' : 'Reliable information about mental health and addiction treatment' }}</p>
      </div></div>

      <div class="container page-body">
        <div class="articles-grid" *ngIf="articles.length">
          <a class="article-card" *ngFor="let a of articles" [routerLink]="prefix + '/articles/' + a.id">
            <span class="article-card-cover"><img *ngIf="a.cover_url" [src]="a.cover_url" [alt]="title(a)" loading="lazy"></span>
            <span class="article-card-body">
              <span class="article-date">{{ date(a) }}</span>
              <span class="article-card-title">{{ title(a) }}</span>
              <span class="article-card-excerpt">{{ excerpt(a) }}</span>
              <span class="article-more">{{ isAr ? 'اقرأ المقال' : 'Read article' }}</span>
            </span>
          </a>
        </div>
        <p *ngIf="loaded && !articles.length" class="loading-text">{{ isAr ? 'لا توجد مقالات منشورة بعد.' : 'No articles published yet.' }}</p>
      </div>
      <app-cta-band [lang]="lang.lang"></app-cta-band>
    </div>
  `,
})
export class ArticlesComponent implements OnInit {
  articles: any[] = [];
  loaded = false;

  constructor(public lang: LangService, private api: ApiService, private titleService: Title) {}

  get isAr() { return this.lang.lang === 'ar'; }
  get prefix() { return this.lang.lang === 'en' ? '/en' : ''; }

  ngOnInit() {
    this.titleService.setTitle(this.isAr ? 'مقالات | رحلة التعافي' : 'Articles | Recovery Journey');
    this.api.getArticles().subscribe(a => { this.articles = a; this.loaded = true; });
  }

  title(a: any) { return (!this.isAr && a.title_en) || a.title_ar; }
  excerpt(a: any) { return (this.isAr ? a.excerpt_ar : a.excerpt_en || a.excerpt_ar) || ''; }
  date(a: any) { return new Date(a.published_at || a.created_at).toLocaleDateString(this.isAr ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); }
}
