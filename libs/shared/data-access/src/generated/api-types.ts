// Arquivo gerado automaticamente por tools/api-types/generate.mjs — não editar à mão.

export interface paths {
  '/api/login': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['LoginRequestDto'];
          'text/json': components['schemas']['LoginRequestDto'];
          'application/*+json': components['schemas']['LoginRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/logout': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/register': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['RegisterUserRequestDto'];
          'text/json': components['schemas']['RegisterUserRequestDto'];
          'application/*+json': components['schemas']['RegisterUserRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/professional-register': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['RegisterProfessionalRequestDto'];
          'text/json': components['schemas']['RegisterProfessionalRequestDto'];
          'application/*+json': components['schemas']['RegisterProfessionalRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/bookings': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          viewerLatitude?: number | string;
          viewerLongitude?: number | string;
        };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['BookingDto'][];
            'application/json': components['schemas']['BookingDto'][];
            'text/json': components['schemas']['BookingDto'][];
          };
        };
      };
    };
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['CreateBookingRequestDto'];
          'text/json': components['schemas']['CreateBookingRequestDto'];
          'application/*+json': components['schemas']['CreateBookingRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['BookingDto'];
            'application/json': components['schemas']['BookingDto'];
            'text/json': components['schemas']['BookingDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/bookings/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          viewerLatitude?: number | string;
          viewerLongitude?: number | string;
        };
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['BookingDto'];
            'application/json': components['schemas']['BookingDto'];
            'text/json': components['schemas']['BookingDto'];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/bookings/{id}/confirm': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['BookingDto'];
            'application/json': components['schemas']['BookingDto'];
            'text/json': components['schemas']['BookingDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/bookings/{id}/complete': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['BookingDto'];
            'application/json': components['schemas']['BookingDto'];
            'text/json': components['schemas']['BookingDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/bookings/{id}/cancel': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['CancelBookingRequestDto'];
          'text/json': components['schemas']['CancelBookingRequestDto'];
          'application/*+json': components['schemas']['CancelBookingRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['BookingDto'];
            'application/json': components['schemas']['BookingDto'];
            'text/json': components['schemas']['BookingDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/me/calendar-connection': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['CalendarConnectionDto'];
            'application/json': components['schemas']['CalendarConnectionDto'];
            'text/json': components['schemas']['CalendarConnectionDto'];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/me/calendar-connection/start': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['StartCalendarConnectionResponseDto'];
            'application/json': components['schemas']['StartCalendarConnectionResponseDto'];
            'text/json': components['schemas']['StartCalendarConnectionResponseDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/calendar/oauth-callback': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          state?: string;
          code?: string;
          error?: string;
        };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/me/availability-rules': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['AvailabilityRulesDto'];
            'application/json': components['schemas']['AvailabilityRulesDto'];
            'text/json': components['schemas']['AvailabilityRulesDto'];
          };
        };
      };
    };
    put: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['AvailabilityRulesDto'];
          'text/json': components['schemas']['AvailabilityRulesDto'];
          'application/*+json': components['schemas']['AvailabilityRulesDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['AvailabilityRulesDto'];
            'application/json': components['schemas']['AvailabilityRulesDto'];
            'text/json': components['schemas']['AvailabilityRulesDto'];
          };
        };
      };
    };
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/favorites': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ProfessionalSummaryDto'][];
            'application/json': components['schemas']['ProfessionalSummaryDto'][];
            'text/json': components['schemas']['ProfessionalSummaryDto'][];
          };
        };
      };
    };
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['FavoriteProfessionalRequestDto'];
          'text/json': components['schemas']['FavoriteProfessionalRequestDto'];
          'application/*+json': components['schemas']['FavoriteProfessionalRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/favorites/{professionalId}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          professionalId: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/leads': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['LeadDto'][];
            'application/json': components['schemas']['LeadDto'][];
            'text/json': components['schemas']['LeadDto'][];
          };
        };
      };
    };
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['CreateLeadRequestDto'];
          'text/json': components['schemas']['CreateLeadRequestDto'];
          'application/*+json': components['schemas']['CreateLeadRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['LeadDto'];
            'application/json': components['schemas']['LeadDto'];
            'text/json': components['schemas']['LeadDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/leads/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['UpdateLeadRequestDto'];
          'text/json': components['schemas']['UpdateLeadRequestDto'];
          'application/*+json': components['schemas']['UpdateLeadRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['LeadDto'];
            'application/json': components['schemas']['LeadDto'];
            'text/json': components['schemas']['LeadDto'];
          };
        };
      };
    };
    post?: never;
    delete: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/leads/{id}/status': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['UpdateLeadStatusRequestDto'];
          'text/json': components['schemas']['UpdateLeadStatusRequestDto'];
          'application/*+json': components['schemas']['UpdateLeadStatusRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['LeadDto'];
            'application/json': components['schemas']['LeadDto'];
            'text/json': components['schemas']['LeadDto'];
          };
        };
      };
    };
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/leads/{id}/schedule': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['ScheduleLeadVisitRequestDto'];
          'text/json': components['schemas']['ScheduleLeadVisitRequestDto'];
          'application/*+json': components['schemas']['ScheduleLeadVisitRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['LeadDto'];
            'application/json': components['schemas']['LeadDto'];
            'text/json': components['schemas']['LeadDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/me': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          search?: string;
          take?: number | string;
        };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ProfessionalSummaryDto'][];
            'application/json': components['schemas']['ProfessionalSummaryDto'][];
            'text/json': components['schemas']['ProfessionalSummaryDto'][];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals/me': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ProfessionalDetailDto'];
            'application/json': components['schemas']['ProfessionalDetailDto'];
            'text/json': components['schemas']['ProfessionalDetailDto'];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals/me/account-data': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ProfessionalAccountDataDto'];
            'application/json': components['schemas']['ProfessionalAccountDataDto'];
            'text/json': components['schemas']['ProfessionalAccountDataDto'];
          };
        };
      };
    };
    put: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['UpdateProfessionalAccountDataRequestDto'];
          'text/json': components['schemas']['UpdateProfessionalAccountDataRequestDto'];
          'application/*+json': components['schemas']['UpdateProfessionalAccountDataRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ProfessionalAccountDataDto'];
            'application/json': components['schemas']['ProfessionalAccountDataDto'];
            'text/json': components['schemas']['ProfessionalAccountDataDto'];
          };
        };
      };
    };
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals/me/services': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['CreateServiceRequestDto'];
          'text/json': components['schemas']['CreateServiceRequestDto'];
          'application/*+json': components['schemas']['CreateServiceRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ServiceDto'];
            'application/json': components['schemas']['ServiceDto'];
            'text/json': components['schemas']['ServiceDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals/me/services/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['CreateServiceRequestDto'];
          'text/json': components['schemas']['CreateServiceRequestDto'];
          'application/*+json': components['schemas']['CreateServiceRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ServiceDto'];
            'application/json': components['schemas']['ServiceDto'];
            'text/json': components['schemas']['ServiceDto'];
          };
        };
      };
    };
    post?: never;
    delete: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ProfessionalDetailDto'];
            'application/json': components['schemas']['ProfessionalDetailDto'];
            'text/json': components['schemas']['ProfessionalDetailDto'];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/Professionals/{id}/availability': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          from?: string;
          to?: string;
        };
        header?: never;
        path: {
          id: string;
        };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['TimeSlotDto'][];
            'application/json': components['schemas']['TimeSlotDto'][];
            'text/json': components['schemas']['TimeSlotDto'][];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/reviews': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          professionalId?: string;
        };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ReviewDto'][];
            'application/json': components['schemas']['ReviewDto'][];
            'text/json': components['schemas']['ReviewDto'][];
          };
        };
      };
    };
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['CreateReviewRequestDto'];
          'text/json': components['schemas']['CreateReviewRequestDto'];
          'application/*+json': components['schemas']['CreateReviewRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['ReviewDto'];
            'application/json': components['schemas']['ReviewDto'];
            'text/json': components['schemas']['ReviewDto'];
          };
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/users/me': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['UserProfileDto'];
            'application/json': components['schemas']['UserProfileDto'];
            'text/json': components['schemas']['UserProfileDto'];
          };
        };
      };
    };
    put: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'application/json': components['schemas']['UpdateUserProfileRequestDto'];
          'text/json': components['schemas']['UpdateUserProfileRequestDto'];
          'application/*+json': components['schemas']['UpdateUserProfileRequestDto'];
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content: {
            'text/plain': components['schemas']['UserProfileDto'];
            'application/json': components['schemas']['UserProfileDto'];
            'text/json': components['schemas']['UserProfileDto'];
          };
        };
      };
    };
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/users/me/photo': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    put?: never;
    post: {
      parameters: {
        query?: never;
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          'multipart/form-data': {
            file?: components['schemas']['IFormFile'];
          };
        };
      };
      responses: {
        /** @description OK */
        200: {
          headers: {
            [name: string]: unknown;
          };
          content?: never;
        };
      };
    };
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    AvailabilityRulesDto: {
      rules: components['schemas']['WeeklyAvailabilityRuleDto'][];
    };
    BookingCustomerContactDto: {
      name: string;
      phone: string;
      city: string;
      state: null | string;
      zipCode: null | string;
      address: null | string;
      number: null | string;
      /** Format: double */
      distanceKm: null | number | string;
    };
    BookingDto: {
      /** Format: uuid */
      id: string;
      /** Format: uuid */
      userId: null | string;
      /** Format: uuid */
      professionalId: string;
      /** Format: date-time */
      startAt: string;
      /** Format: date-time */
      endAt: string;
      status: string;
      calendarEventId: null | string;
      customerContact:
        null | components['schemas']['BookingCustomerContactDto'];
      cancellationReason: null | string;
      cancelledBy: null | string;
      hasReview: boolean;
    };
    CalendarConnectionDto: {
      /** Format: uuid */
      userId: string;
      provider: string;
      connected: boolean;
      calendarId: null | string;
      /** Format: date-time */
      connectedAt: null | string;
    };
    CancelBookingRequestDto: {
      reason: string;
    };
    CreateBookingRequestDto: {
      /** Format: uuid */
      professionalId: string;
      /** Format: date-time */
      startAt: string;
      /** Format: date-time */
      endAt: string;
      /** Format: uuid */
      requestId: string;
    };
    CreateLeadRequestDto: {
      contactName: string;
      contactPhone: string;
      message: null | string;
      city: null | string;
      source: string;
    };
    CreateReviewRequestDto: {
      /** Format: uuid */
      professionalId: string;
      /** Format: uuid */
      bookingId: string;
      /** Format: int32 */
      rating: number | string;
      comment: string;
    };
    CreateServiceRequestDto: {
      name: string;
      description: string;
      /** Format: double */
      price: number | string;
      currency: string;
      /** Format: int32 */
      durationMinutes: number | string;
    };
    FavoriteProfessionalRequestDto: {
      /** Format: uuid */
      professionalId: string;
    };
    /** Format: binary */
    IFormFile: string;
    LeadDto: {
      /** Format: uuid */
      id: string;
      contactName: string;
      contactPhone: string;
      message: null | string;
      city: null | string;
      source: string;
      status: string;
      /** Format: uuid */
      bookingId: null | string;
      bookingStatus: null | string;
      /** Format: date-time */
      createdAt: string;
    };
    LoginRequestDto: {
      email: string;
      password: string;
    };
    ProfessionalAccountAddressDto: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
    };
    ProfessionalAccountDataDto: {
      /** Format: uuid */
      id: string;
      name: string;
      email: string;
      phone: string;
      photoUrl: string;
      address: components['schemas']['ProfessionalAccountAddressDto'];
    };
    ProfessionalDetailDto: {
      /** Format: uuid */
      id: string;
      name: string;
      photoUrl: string;
      services: components['schemas']['ServiceDto'][];
      /** Format: double */
      averageRating: number | string;
      /** Format: int32 */
      reviewCount: number | string;
      isFeatured: boolean;
      city: string;
      state: string;
      hasConnectedCalendar: boolean;
      reviews: components['schemas']['ProfessionalReviewDto'][];
    };
    ProfessionalReviewDto: {
      /** Format: uuid */
      id: string;
      authorName: string;
      /** Format: int32 */
      rating: number | string;
      comment: string;
      /** Format: date-time */
      createdAt: string;
    };
    ProfessionalSummaryDto: {
      /** Format: uuid */
      id: string;
      name: string;
      photoUrl: string;
      services: components['schemas']['ServiceDto'][];
      /** Format: double */
      averageRating: number | string;
      /** Format: int32 */
      reviewCount: number | string;
      isFeatured: boolean;
      city: string;
      state: string;
    };
    RegisterProfessionalRequestDto: {
      name: string;
      email: string;
      password: string;
      phone: string;
    };
    RegisterUserRequestDto: {
      name: string;
      email: string;
      password: string;
      phone: string;
    };
    ReviewDto: {
      /** Format: uuid */
      id: string;
      /** Format: uuid */
      bookingId: string;
      /** Format: uuid */
      authorUserId: string;
      authorName: string;
      /** Format: uuid */
      professionalId: string;
      /** Format: int32 */
      rating: number | string;
      comment: string;
      /** Format: date-time */
      createdAt: string;
    };
    ScheduleLeadVisitRequestDto: {
      /** Format: date-time */
      startAt: string;
      /** Format: date-time */
      endAt: string;
    };
    ServiceDto: {
      /** Format: uuid */
      id: string;
      name: string;
      description: string;
      /** Format: double */
      price: number | string;
      currency: string;
      /** Format: int32 */
      durationMinutes: number | string;
    };
    StartCalendarConnectionResponseDto: {
      authUrl: string;
    };
    TimeSlotDto: {
      /** Format: date-time */
      startAt: string;
      /** Format: date-time */
      endAt: string;
    };
    UpdateLeadRequestDto: {
      contactName: string;
      contactPhone: string;
      message: null | string;
      city: null | string;
      source: string;
      /** Format: uuid */
      bookingId: null | string;
    };
    UpdateLeadStatusRequestDto: {
      status: string;
    };
    UpdateProfessionalAccountDataRequestDto: {
      name: string;
      phone: string;
      address: components['schemas']['ProfessionalAccountAddressDto'];
    };
    UpdateUserProfileRequestDto: {
      name: string;
      phone: string;
      address: components['schemas']['UserProfileAddressDto'];
    };
    UserProfileAddressDto: {
      street: string;
      number: string;
      city: string;
      state: string;
      zipCode: string;
      /** Format: double */
      latitude: number | string;
      /** Format: double */
      longitude: number | string;
    };
    UserProfileDto: {
      /** Format: uuid */
      id: string;
      name: string;
      email: string;
      phone: string;
      photoUrl: string;
      address: components['schemas']['UserProfileAddressDto'];
    };
    WeeklyAvailabilityRuleDto: {
      /** Format: int32 */
      dayOfWeek: number | string;
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
