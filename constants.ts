import type { Product } from './types';

export const WHATSAPP_NUMBER = "5514997790644";
export const WHATSAPP_GREETING = "Olá! Quero fazer meu pedido na Fresh Fish do Luiz.";
export const DELIVERY_FEE = 7.00;

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Filé de Tilápia Fresco",
    description:
      "Filés limpos, sem espinhas e com corte uniforme para grelhar, assar ou fritar. Ideal para quem busca uma refeição leve e nutritiva sem abrir mão do sabor do peixe fresco.",
    price: 37.9,
    weight: "Porção 1kg",
    image: "https://images.unsplash.com/photo-1461009209120-103a8f3c263e?auto=format&fit=crop&w=900&q=80",
    category: 'Tilápia'
  },
  {
    id: 2,
    name: "Filé de Tilápia 500g",
    description:
      "Porção prática para o dia a dia com o mesmo frescor da peixaria. Vai muito bem em panelas antiaderentes e receitas rápidas.",
    price: 21.5,
    weight: "Porção 500g",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80",
    category: 'Tilápia'
  },
  {
    id: 3,
    name: "Tiras de Tilápia Empanadas",
    description:
      "Tiras temperadas e empanadas artesanalmente. Crocantes por fora e suculentas por dentro para servir como petisco ou acompanhamento.",
    price: 29.9,
    weight: "Bandeja 500g",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=60",
    category: 'Empanados'
  },
  {
    id: 4,
    name: "Postas de Tilápia",
    description:
      "Postas selecionadas com cortes perfeitos para moquecas e ensopados. Mantêm a suculência mesmo em cozimentos longos.",
    price: 34.9,
    weight: "Porção 1kg",
    image: "https://images.unsplash.com/photo-1485921325833-c519f76c4927?auto=format&fit=crop&w=900&q=80",
    category: 'Tilápia'
  },
  {
    id: 5,
    name: "Tilápia Inteira Limpa",
    description:
      "Peixe inteiro já eviscerado, perfeito para assados no forno ou churrasqueira com apresentação impecável.",
    price: 32.0,
    weight: "Unidade ~1kg",
    image: "https://images.unsplash.com/photo-1502740479091-635887520276?auto=format&fit=crop&w=900&q=80",
    category: 'Tilápia'
  },
  {
    id: 6,
    name: "Tilápia Desossada",
    description:
      "Receba os lombos de tilápia sem espinhas e já preparados para recheios, empanados ou receitas especiais.",
    price: 43.5,
    weight: "Porção 1kg",
    image: "https://images.unsplash.com/photo-1475090169767-40ed8d18f67d?auto=format&fit=crop&w=900&q=80",
    category: 'Tilápia'
  },
  {
    id: 7,
    name: "Costelinha de Pacu",
    description:
      "Cortes tradicionais muito pedidos nos fins de semana. Carnudos e com bastante sabor para fritar ou grelhar.",
    price: 44.9,
    weight: "Porção 1kg",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=70",
    category: 'Pacu'
  },
  {
    id: 8,
    name: "Pacu Desossado",
    description:
      "Carne macia, pronta para rechear e levar ao forno. Sem espinhas para garantir praticidade à mesa.",
    price: 48.0,
    weight: "Porção 1kg",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=50",
    category: 'Pacu'
  },
  {
    id: 9,
    name: "Pacu Inteiro",
    description:
      "Peixe inteiro perfeito para assados tradicionais com bastante rendimento e sabor marcante.",
    price: 39.9,
    weight: "Unidade ~2kg",
    image: "https://images.unsplash.com/photo-1456404823214-a69ef7a1fae5?auto=format&fit=crop&w=900&q=80",
    category: 'Pacu'
  },
  {
    id: 10,
    name: "Kit Churrasco do Luiz",
    description:
      "Seleção com filé de tilápia, tiras empanadas e costelinha de pacu para servir a família inteira com praticidade.",
    price: 119.0,
    weight: "Serve 4 pessoas",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=40",
    category: 'Especiais'
  },
];

export const CATEGORIES = ['Todos', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];
