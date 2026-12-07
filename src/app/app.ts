import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-navbar />
    <main id="main" class="container py-4" tabindex="-1"><router-outlet /></main>
    <footer class="site-footer container">
      Rent: HUD Fair Market Rents FY2027 · Food &amp; transport: MIT Living Wage Calculator ·
      Lifestyle multipliers, events &amp; happiness are game settings, not real data.
    </footer>
  `,
})
export class App {}
