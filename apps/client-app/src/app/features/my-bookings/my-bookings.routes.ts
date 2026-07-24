import { Route } from '@angular/router';
import { MyBookingsStore } from './my-bookings.store';

export const myBookingsRoutes: Route[] = [
  {
    path: '',
    providers: [MyBookingsStore],
    loadComponent: () =>
      import('./my-bookings.component').then((m) => m.MyBookingsComponent),
  },
];
