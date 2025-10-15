export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  weight: string;
  image: string;
  category: 'Fresco' | 'Empanado';
}

export interface CartItem extends Product {
  quantity: number;
}