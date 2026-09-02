export interface Product {
  id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  category: string;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SignupResponse {
  id: string;
  email: string;
  emailVerified: boolean;
  message: string;
}
