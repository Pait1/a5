import { Routes } from '@angular/router';
import { ExplorePage } from './pages/explore/explore';
import { SimPage } from './pages/sim/sim';
import { LivesPage } from './pages/lives/lives';

export const routes: Routes = [
  { path: '', redirectTo: 'explore', pathMatch: 'full' },
  { path: 'explore', component: ExplorePage, title: 'Explore · Reality Check' },
  { path: 'sim', component: SimPage, title: 'Life Sim · Reality Check' },
  { path: 'lives', component: LivesPage, title: 'My Lives · Reality Check' },
  { path: '**', redirectTo: 'explore' },
];
