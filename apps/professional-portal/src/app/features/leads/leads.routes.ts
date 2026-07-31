import { Route } from '@angular/router';
import { LeadsStore } from './leads.store';

export const leadsRoutes: Route[] = [
  {
    path: '',
    providers: [LeadsStore],
    loadComponent: () =>
      import('./leads.component').then((m) => m.LeadsComponent),
  },
];
