
import {
  Directive,
  ElementRef,
  Input,
  OnInit,
  OnDestroy,
  Renderer2,
  HostListener
} from '@angular/core';

import { AbstractControl } from '@angular/forms';
import { Subscription } from 'rxjs';

@Directive({
  selector: '[appShowError]',
  standalone: true
})
export class ShowErrorDirective implements OnInit, OnDestroy {

  @Input('appShowError') control!: AbstractControl | null;

  private errorElement!: HTMLElement;
  private subscriptions = new Subscription();

  constructor(
    private element: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {

    this.errorElement = this.renderer.createElement('p');

    this.renderer.addClass(this.errorElement, 'text-red-600');
    this.renderer.addClass(this.errorElement, 'text-sm');
    this.renderer.addClass(this.errorElement, 'mt-1');

    this.renderer.insertBefore(
      this.element.nativeElement.parentNode,
      this.errorElement,
      this.element.nativeElement.nextSibling
    );

    if (this.control) {
      this.subscriptions.add(
        this.control.statusChanges.subscribe(() => this.showError())
      );

      this.subscriptions.add(
        this.control.valueChanges.subscribe(() => this.showError())
      );
    }

    this.showError();
  }

  // Détecter la sortie du champ
  @HostListener('blur')
  onBlur(): void {
    this.control?.markAsTouched();
    this.showError();
  }

  private showError(): void {

    if (!this.control || !this.control.errors || !this.control.touched) {
      this.renderer.setProperty(
        this.errorElement,
        'textContent',
        ''
      );
      return;
    }

    let message = '';

    if (this.control.hasError('required')) {
      message = 'Ce champ est obligatoire.';
    } else if (this.control.hasError('email')) {
      message = 'Veuillez saisir une adresse email valide.';
    } else if (this.control.hasError('emailExists')) {
      message = 'Cette adresse email existe déjà.';
    } else if (this.control.hasError('minlength')) {
      message = 'Le texte est trop court.';
    }

    this.renderer.setProperty(
      this.errorElement,
      'textContent',
      message
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
