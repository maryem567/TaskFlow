
import { Component, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { ShowErrorDirective } from '../../../../shared/directives/show-error';
import { emailExistsValidator } from '../../validators/email-exists.validator';

interface ProjectComment {
  author: string;
  email: string;
  content: string;
}

@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ShowErrorDirective
  ],
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.css'
})
export class CommentForm {

  private fb = new FormBuilder();

  comments = signal<ProjectComment[]>([]);

  commentForm = this.fb.group({
    author: ['', Validators.required],

    email: [
      '',
      [Validators.required, Validators.email],
      [emailExistsValidator()]
    ],

    content: [
      '',
      [Validators.required, Validators.minLength(5)]
    ]
  });

  addComment(): void {
    if (this.commentForm.invalid || this.commentForm.pending) {
      this.commentForm.markAllAsTouched();
      return;
    }

    const comment = this.commentForm.getRawValue();

    this.comments.update(list => [
      ...list,
      {
        author: comment.author!,
        email: comment.email!,
        content: comment.content!
      }
    ]);

    this.commentForm.reset();
  }
}
