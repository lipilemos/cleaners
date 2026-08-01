import {
  Booking,
  BookingCustomerContact,
  BookingStatus,
} from '@cleaners/models';
import { components } from '../../generated/api-types';
import { toNumber } from '../openapi-number.util';

export type BookingDto = components['schemas']['BookingDto'];
export type BookingCustomerContactDto =
  components['schemas']['BookingCustomerContactDto'];

export function toBookingModel(dto: BookingDto): Booking {
  return {
    id: dto.id,
    userId: dto.userId ?? undefined,
    professionalId: dto.professionalId,
    startAt: dto.startAt,
    endAt: dto.endAt,
    status: dto.status as BookingStatus,
    calendarEventId: dto.calendarEventId ?? undefined,
    customerContact: dto.customerContact
      ? toBookingCustomerContactModel(dto.customerContact)
      : undefined,
    cancellationReason: dto.cancellationReason ?? undefined,
    cancelledBy: (dto.cancelledBy as Booking['cancelledBy']) ?? undefined,
    hasReview: dto.hasReview,
  };
}

function toBookingCustomerContactModel(
  dto: BookingCustomerContactDto,
): BookingCustomerContact {
  return {
    name: dto.name,
    phone: dto.phone,
    city: dto.city,
    state: dto.state ?? undefined,
    zipCode: dto.zipCode ?? undefined,
    address: dto.address ?? undefined,
    number: dto.number ?? undefined,
    distanceKm: dto.distanceKm != null ? toNumber(dto.distanceKm) : undefined,
  };
}
