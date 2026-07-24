import {
  Currency,
  Professional,
  ProfessionalReview,
  ProfessionalSummary,
  Service,
} from '@cleaners/models';
import { components } from '../../generated/api-types';
import { toNumber } from '../openapi-number.util';

export type ProfessionalDetailDto =
  components['schemas']['ProfessionalDetailDto'];
export type ServiceDto = components['schemas']['ServiceDto'];
export type ProfessionalReviewDto =
  components['schemas']['ProfessionalReviewDto'];
export type ProfessionalSummaryDto =
  components['schemas']['ProfessionalSummaryDto'];

export function toProfessionalModel(dto: ProfessionalDetailDto): Professional {
  return {
    id: dto.id,
    name: dto.name,
    photoUrl: dto.photoUrl,
    services: dto.services.map(toServiceModel),
    reviews: dto.reviews.map(toProfessionalReviewModel),
    city: dto.city,
    state: dto.state,
    isFeatured: dto.isFeatured,
    hasConnectedCalendar: dto.hasConnectedCalendar,
  };
}

export function toServiceModel(dto: ServiceDto): Service {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    priceFrom: toNumber(dto.price),
    currency: dto.currency as Currency,
    durationMinutes: toNumber(dto.durationMinutes),
  };
}

export function toProfessionalReviewModel(
  dto: ProfessionalReviewDto,
): ProfessionalReview {
  return {
    id: dto.id,
    authorName: dto.authorName,
    rating: Math.min(
      5,
      Math.max(1, Math.round(toNumber(dto.rating))),
    ) as ProfessionalReview['rating'],
    comment: dto.comment || undefined,
    createdAt: dto.createdAt,
  };
}

// Shape resumida de GET /professionals (listagem) — não tem endereço completo/reviews/
// hasConnectedCalendar, por isso usa ProfessionalSummary em vez do Professional completo.
export function toProfessionalSummary(
  dto: ProfessionalSummaryDto,
): ProfessionalSummary {
  return {
    id: dto.id,
    name: dto.name,
    photoUrl: dto.photoUrl,
    services: dto.services.map((service) => ({
      id: service.id,
      name: service.name,
    })),
    averageRating: toNumber(dto.averageRating),
    reviewCount: toNumber(dto.reviewCount),
    isFeatured: dto.isFeatured,
    city: dto.city,
    state: dto.state,
  };
}
