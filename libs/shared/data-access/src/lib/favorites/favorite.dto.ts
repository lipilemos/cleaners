import { components } from '../../generated/api-types';

// Corpo de POST /api/favorites — GET /api/favorites reaproveita o próprio ProfessionalSummaryDto
// (ver professionals/professional.dto.ts), não existe um DTO próprio para o item da lista.
export type FavoriteProfessionalRequest =
  components['schemas']['FavoriteProfessionalRequestDto'];
