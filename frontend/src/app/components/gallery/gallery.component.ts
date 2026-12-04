import { Component, HostListener, Input } from '@angular/core';
import { combineLatest, map, Observable } from 'rxjs';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-gallery',
  template: `
    <div class="gallery" *ngIf="photos$ | async as photos">
      <button type="button" class="gallery-item" *ngFor="let url of photos; let i = index" (click)="open(photos, i)" [attr.aria-label]="label">
        <img [src]="url" [alt]="label" loading="lazy">
      </button>
    </div>
    <div class="lightbox" *ngIf="current" (click)="close()" role="dialog" aria-modal="true">
      <button type="button" class="lightbox-btn lightbox-close" (click)="close()" aria-label="X">&times;</button>
      <button type="button" class="lightbox-btn lightbox-prev" (click)="step(-1); $event.stopPropagation()" *ngIf="all.length > 1" aria-label="&lsaquo;">&lsaquo;</button>
      <img [src]="current" [alt]="label" (click)="$event.stopPropagation()">
      <button type="button" class="lightbox-btn lightbox-next" (click)="step(1); $event.stopPropagation()" *ngIf="all.length > 1" aria-label="&rsaquo;">&rsaquo;</button>
    </div>
  `,
})
export class GalleryComponent {
  @Input() set page(value: string) {
    this.photos$ = combineLatest([this.api.getGalleries(), this.api.getGalleryDefaults()]).pipe(
      map(([uploaded, defaults]) => {
        const own = (uploaded[value] || []).map(i => i.url);
        const list = own.length ? own : defaults[value] || [];
        return list.length ? list : null;
      }),
    );
  }
  @Input() label = '';

  photos$?: Observable<string[] | null>;
  all: string[] = [];
  index = 0;

  constructor(private api: ApiService) {}

  get current(): string | null { return this.all[this.index] ?? null; }

  open(photos: string[], i: number) { this.all = photos; this.index = i; document.body.style.overflow = 'hidden'; }
  close() { this.all = []; document.body.style.overflow = ''; }
  step(d: number) { this.index = (this.index + d + this.all.length) % this.all.length; }

  @HostListener('document:keydown', ['$event']) onKey(e: KeyboardEvent) {
    if (!this.current) return;
    if (e.key === 'Escape') this.close();
    if (e.key === 'ArrowRight') this.step(1);
    if (e.key === 'ArrowLeft') this.step(-1);
  }
}
