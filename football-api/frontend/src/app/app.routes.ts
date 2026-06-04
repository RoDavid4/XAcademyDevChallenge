import { Routes } from '@angular/router';
import { PlayerListComponent } from './components/player-list/player-list.component';
import { PlayerDetailComponent } from './components/player-detail/player-detail.component';
import { PlayerFormComponent } from './components/player-form/player-form.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'players', component: PlayerListComponent, canActivate: [authGuard] },
  { path: 'players/create', component: PlayerFormComponent, canActivate: [authGuard] },
  { path: 'players/:id', component: PlayerDetailComponent, canActivate: [authGuard] },
  { path: 'players/:id/edit', component: PlayerFormComponent, canActivate: [authGuard] },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
