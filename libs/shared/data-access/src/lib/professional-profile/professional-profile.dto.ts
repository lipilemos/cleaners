import { ProfessionalAccount } from '@cleaners/models';
import { components } from '../../generated/api-types';
import {
  ProfessionalDetailDto,
  ServiceDto,
  toProfessionalModel,
  toServiceModel,
} from '../professionals/professional.dto';

export type { ServiceDto };
export { toServiceModel };

// GET /professionals/me devolve o mesmo ProfessionalDetailDto de GET /professionals/{id} (CLAUDE.md
// secao 1.3), só resolvido pela sessão (cookie) em vez de {id} na rota — reaproveita o mapeamento.
export type ProfessionalProfileDto = ProfessionalDetailDto;
export const toProfessionalProfileModel = toProfessionalModel;

export type CreateServiceRequest =
  components['schemas']['CreateServiceRequestDto'];
export type UpdateServiceRequest = CreateServiceRequest;

// Shape real de ProfessionalAccountDataDto (GET/PUT /api/professionals/me/account-data, cleaners-api) —
// "meus dados" (aba própria, professional-profile), distinto do ProfessionalProfileDto acima (aba
// "Meus serviços"). Sem `number` (endereço do Professional é uma única string) e sem
// latitude/longitude (não editados nesta tela, CLAUDE.md secao 1.3).
export type ProfessionalAccountDataDto =
  components['schemas']['ProfessionalAccountDataDto'];
export type ProfessionalAccountAddressDto =
  components['schemas']['ProfessionalAccountAddressDto'];

// Dados sensíveis (telefone, endereço exato — CLAUDE.md secao 5.4): só trafegam no corpo de um PUT
// autenticado por cookie httpOnly, nunca em query params, nunca logados. Sem `email` — não editável por
// este endpoint (mesma restrição de UpdateUserProfileRequest).
export type UpdateProfessionalAccountDataRequest =
  components['schemas']['UpdateProfessionalAccountDataRequestDto'];

export function toProfessionalAccountModel(
  dto: ProfessionalAccountDataDto,
): ProfessionalAccount {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    phone: dto.phone,
    photoUrl: dto.photoUrl,
    address: dto.address,
  };
}
