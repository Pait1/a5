import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-md rc-navbar" aria-label="Main">
      <div class="container">
        <a class="navbar-brand" routerLink="/explore">🎲 Reality Check</a>
        <button class="navbar-toggler" type="button" (click)="open.set(!open())"
                [attr.aria-expanded]="open()" aria-controls="rc-nav" aria-label="Toggle navigation">
          <span aria-hidden="true">{{ open() ? '✕' : '☰' }}</span>
        </button>
        <div id="rc-nav" class="collapse navbar-collapse" [class.show]="open()">
          <ul class="navbar-nav ms-auto">
            @for (l of links; track l.path) {
              <li class="nav-item">
                <a class="nav-link" [routerLink]="l.path" routerLinkActive="active"
                   ariaCurrentWhenActive="page" (click)="open.set(false)">{{ l.label }}</a>
              </li>
            }
          </ul>
        </div>
      </div>
    </nav>
  `,
})
export class Navbar {
  readonly open = signal(false);
  readonly links = [
    { path: '/explore', label: '🔍 Explore' },
    { path: '/sim', label: '🎮 Life Sim' },
    { path: '/lives', label: '📂 My Lives' },
  ];
}
