import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BugListComponent } from './components/bug-list/bug-list.component';
import { BugFormComponent } from './components/bug-form/bug-form.component';
import { BugDetailComponent } from './components/bug-detail/bug-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'bugs', component: BugListComponent },
  { path: 'bug/new', component: BugFormComponent },
  { path: 'bug/:id', component: BugDetailComponent },
  { path: 'bug/:id/edit', component: BugFormComponent },
  { path: '**', redirectTo: '/dashboard' }
];
