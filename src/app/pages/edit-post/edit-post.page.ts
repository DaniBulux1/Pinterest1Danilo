import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PostsService } from '../../services/posts.service';
import { Post } from '../../interfaces/post';

@Component({
  standalone: true,
  selector: 'app-edit-post',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
  <section class="container" *ngIf="loaded; else loadingTpl">
    <header class="topbar">
      <h2>Editar Post</h2>
      <a class="btn-outline" routerLink="/">← Volver</a>
    </header>

    <form [formGroup]="form" (ngSubmit)="save()">
      <label>Título
        <input formControlName="title" />
      </label>

      <label>Descripción
        <textarea rows="3" formControlName="description"></textarea>
      </label>

      <label>URL de la imagen (opcional)
        <input formControlName="imageUrl" placeholder="https://..." />
      </label>

      <div class="preview" *ngIf="form.value.imageUrl">
        <p>Vista previa:</p>
        <img [src]="form.value.imageUrl" alt="preview">
      </div>

      <button class="btn" type="submit" [disabled]="form.invalid || saving">Guardar cambios</button>
    </form>
  </section>

  <ng-template #loadingTpl>
    <section class="container"><p>Cargando...</p></section>
  </ng-template>
  `,
  styles: [`
  .container { max-width: 760px; margin: 0 auto; padding: 20px; }
  .topbar { display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; }
  form { display:grid; gap: 14px; }
  input, textarea { width:100%; padding:10px 12px; border-radius:10px; border:1px solid #ddd; outline:none; }
  .btn { background:#e60023; color:#fff; padding:10px 14px; border-radius:10px; border:0; cursor:pointer; }
  .btn-outline { border:1px solid #ccc; padding:8px 12px; border-radius:999px; text-decoration:none; color:#333; }
  .preview { border:1px dashed #ccc; padding:10px; border-radius:12px; }
  .preview img { max-width: 100%; border-radius:8px; display:block; }
  `]
})
export class EditPostPage implements OnInit {
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private svc = inject(PostsService);
  private router = inject(Router);

  id = '';
  loaded = false;
  saving = false;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    imageUrl: [''],
  });

  ngOnInit() {
  this.id = this.route.snapshot.paramMap.get('id') || '';
  if (!this.id) { this.router.navigateByUrl('/'); return; }

  this.svc.getOne(this.id).subscribe((p: Post | null) => {
    if (!p) { this.router.navigateByUrl('/'); return; }
    this.form.patchValue({
      title: p.title ?? '',
      description: p.description ?? '',
      imageUrl: p.imageUrl ?? ''
    });
    this.loaded = true;
  });
}


  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const partial: Partial<Post> = {
      title: this.form.value.title!.trim(),
      description: this.form.value.description!.trim(),
      imageUrl: this.form.value.imageUrl?.trim() || undefined
    };
    this.svc.update(this.id, partial).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: () => this.saving = false
    });
  }
}
