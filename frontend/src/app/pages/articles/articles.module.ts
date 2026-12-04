import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ArticlesComponent } from './articles.component';
import { ArticleDetailComponent } from './article-detail.component';

@NgModule({
  declarations: [ArticlesComponent, ArticleDetailComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: ArticlesComponent },
      { path: ':id', component: ArticleDetailComponent },
    ]),
  ],
})
export class ArticlesModule {}
