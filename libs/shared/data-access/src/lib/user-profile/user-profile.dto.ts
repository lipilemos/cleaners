import { User } from '@cleaners/models';
import { components } from '../../generated/api-types';
import { toNumber } from '../openapi-number.util';

// GET/PUT /api/users/me (CLAUDE.md secao 1.3). Sem `preferredLanguage`: essa preferência não é
// persistida no backend ainda (vive só no LanguageStore do frontend, CLAUDE.md secao 7), então a
// mapeamos com um valor default aqui.
export type UserProfileDto = components['schemas']['UserProfileDto'];
export type UserAddressDto = components['schemas']['UserProfileAddressDto'];

const DEFAULT_PREFERRED_LANGUAGE = 'pt-BR';

export function toUserModel(dto: UserProfileDto): User {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    phone: dto.phone,
    photoUrl: dto.photoUrl,
    address: {
      street: dto.address.street,
      number: dto.address.number,
      city: dto.address.city,
      state: dto.address.state,
      zipCode: dto.address.zipCode,
      latitude: toNumber(dto.address.latitude),
      longitude: toNumber(dto.address.longitude),
    },
    preferredLanguage: DEFAULT_PREFERRED_LANGUAGE,
  };
}

// Dados sensíveis (telefone, endereço exato — CLAUDE.md secao 5.4): só trafegam no corpo de um PUT
// autenticado por cookie httpOnly, nunca em query params, nunca logados.
export type UpdateUserProfileRequest =
  components['schemas']['UpdateUserProfileRequestDto'];
