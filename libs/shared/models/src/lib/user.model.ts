export interface User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly photoUrl: string;
  readonly address: UserAddress;
  readonly preferredLanguage: string;
  // Presente ("User") quando este objeto vem de login/registro/GET me — usado pelo guard de sessão do
  // client-app (ver @cleaners/auth SessionAccount). Ausente quando este mesmo model é usado pela feature
  // user-profile (GET/PUT /api/users/me), cujo DTO não carrega account_type.
  readonly accountType?: 'User';
}

export interface UserAddress {
  readonly street: string;
  readonly number: string;
  readonly city: string;
  readonly state: string;
  readonly zipCode: string;
  readonly latitude: number;
  readonly longitude: number;
}
