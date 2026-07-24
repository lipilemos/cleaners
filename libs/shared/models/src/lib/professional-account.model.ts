// "Meus dados" do Professional logado (professional-portal feature professional-profile, aba
// "Meus dados") — dados de cadastro/contato, distintos de Professional (professional.model.ts), que é
// o perfil público com services[]/reviews[]. Sem `number` (endereço do Professional é uma única
// string, diferente de UserAddress) e sem latitude/longitude (não editados nesta tela).
export interface ProfessionalAccount {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly photoUrl: string;
  readonly address: ProfessionalAccountAddress;
  // Presente ("Professional") quando este objeto vem de login/registro/GET me — usado pelo guard de
  // sessão do professional-portal (ver @cleaners/auth SessionAccount). Ausente quando este mesmo model é
  // usado pela feature professional-profile (GET/PUT /api/professionals/me/account-data), cujo DTO não
  // carrega account_type.
  readonly accountType?: 'Professional';
}

export interface ProfessionalAccountAddress {
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly zipCode: string;
}
