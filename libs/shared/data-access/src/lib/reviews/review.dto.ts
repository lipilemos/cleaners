import { Review } from '@cleaners/models';
import { components } from '../../generated/api-types';
import { toNumber } from '../openapi-number.util';

export type ReviewDto = components['schemas']['ReviewDto'];

export function toReviewModel(dto: ReviewDto): Review {
  return {
    id: dto.id,
    bookingId: dto.bookingId,
    authorUserId: dto.authorUserId,
    authorName: dto.authorName,
    professionalId: dto.professionalId,
    rating: Math.min(
      5,
      Math.max(1, Math.round(toNumber(dto.rating))),
    ) as Review['rating'],
    comment: dto.comment || undefined,
    createdAt: dto.createdAt,
  };
}

export interface CreateReviewRequest {
  readonly professionalId: string;
  readonly bookingId: string;
  readonly rating: 1 | 2 | 3 | 4 | 5;
  readonly comment: string;
}
