import { ProfessionalSummary } from '@cleaners/models';
import { ProfessionalCardViewModel } from '@cleaners/ui';

// Mapeamento explícito ProfessionalSummary -> ProfessionalCardViewModel (nunca um `as` silencioso —
// CLAUDE.md secao 6): a listagem-resumo do backend já traz averageRating/reviewCount prontos (sem
// reviews[] por item) e ainda não expõe coordenadas do profissional, então distanceKm fica ausente
// até a API passar a devolver essa informação. `isFavorite` vem sempre do FavoritesStore (nunca de
// um campo do próprio ProfessionalSummary — ver CLAUDE.md secao 1.3/5.1), por isso é parâmetro à
// parte em vez de campo do model de domínio.
export function toProfessionalCardViewModel(
  professional: ProfessionalSummary,
  isFavorite: boolean,
): ProfessionalCardViewModel {
  return {
    id: professional.id,
    name: professional.name,
    photoUrl: professional.photoUrl,
    serviceNames: professional.services.map((service) => service.name),
    averageRating: professional.averageRating,
    reviewCount: professional.reviewCount,
    isFeatured: professional.isFeatured,
    city: professional.city,
    state: professional.state,
    isFavorite,
  };
}
