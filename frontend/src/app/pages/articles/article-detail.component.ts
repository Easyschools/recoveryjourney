import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { LangService } from '../../services/lang.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-article-detail',
  template: `
    <div [dir]="isAr ? 'rtl' : 'ltr'" class="page-content">
      <div class="page-hero"><div class="container">
        <nav class="breadcrumb"><a [routerLink]="prefix || '/'">{{ isAr ? 'الرئيسية' : 'Home' }}</a> / <a [routerLink]="prefix + '/articles'">{{ isAr ? 'مقالات' : 'Articles' }}</a></nav>
        <h1 *ngIf="article">{{ title }}</h1>
        <p *ngIf="article">{{ date }}</p>
      </div></div>

      <article class="container page-body article-page" *ngIf="article">
        <img *ngIf="article.cover_url" class="article-cover" [src]="article.cover_url" [alt]="title">
        <div class="article-body">
          <ng-container *ngFor="let b of blocks">
            <h3 *ngIf="b.heading">{{ b.text }}</h3>
            <p *ngIf="!b.heading">{{ b.text }}</p>
          </ng-container>
        </div>
        <a [routerLink]="prefix + '/articles'" class="btn-navy">{{ isAr ? 'كل المقالات' : 'All articles' }}</a>
      </article>

      <div class="container page-body" *ngIf="notFound">
        <p class="loading-text">{{ isAr ? 'المقال غير موجود.' : 'Article not found.' }}</p>
        <p style="text-align:center"><a [routerLink]="prefix + '/articles'" class="btn-navy">{{ isAr ? 'كل المقالات' : 'All articles' }}</a></p>
      </div>
      <app-cta-band [lang]="lang.lang"></app-cta-band>
    </div>
  `,
})
export class ArticleDetailComponent implements OnInit {
  article: any;
  notFound = false;

  constructor(public lang: LangService, private api: ApiService, private route: ActivatedRoute, private titleService: Title, private meta: Meta) {}

  get isAr() { return this.lang.lang === 'ar'; }
  get prefix() { return this.lang.lang === 'en' ? '/en' : ''; }
  get title() { return (!this.isAr && this.article.title_en) || this.article.title_ar; }
  get date() { return new Date(this.article.published_at || this.article.created_at).toLocaleDateString(this.isAr ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); }
  get blocks() {
    const body: string = (!this.isAr && this.article.body_en) || this.article.body_ar;
    return body.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean)
      .map(t => t.startsWith('## ') ? { heading: true, text: t.slice(3) } : { heading: false, text: t });
  }

  ngOnInit() {
    this.api.getArticle(this.route.snapshot.paramMap.get('id')!).subscribe({
      next: a => {
        this.article = a;
        this.titleService.setTitle(`${this.title} | ${this.isAr ? 'رحلة التعافي' : 'Recovery Journey'}`);
        const description = (this.isAr ? a.excerpt_ar : a.excerpt_en || a.excerpt_ar);
        if (description) this.meta.updateTag({ name: 'description', content: description });
      },
      error: () => (this.notFound = true),
    });
  }
}
