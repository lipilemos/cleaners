import { Route } from '@angular/router';
import { AvailabilityStore } from './availability/availability.store';
import { ProfessionalProfileStore } from './professional-profile.store';

export const professionalProfileRoutes: Route[] = [
  {
    path: '',
    providers: [ProfessionalProfileStore, AvailabilityStore],
    loadComponent: () =>
      import('./professional-profile.component').then(
        (m) => m.ProfessionalProfileComponent,
      ),
  },
];
