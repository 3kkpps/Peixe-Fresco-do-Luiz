import type { Product } from './types';

export const WHATSAPP_NUMBER = "5514997790644"; // Replace with Luiz's actual number
export const WHATSAPP_GREETING = "Olá! Gostaria de tirar uma dúvida sobre os produtos.";
export const DELIVERY_FEE = 7.00;

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Filé de Tilápia Premium",
    description: "Delicie-se com o sabor leve e suave do nosso Filé de Tilápia Premium, selecionado com rigor para garantir máxima frescura e qualidade. Cada porção de 500g contém filés limpos, sem espinhas e prontos para preparo — ideais para grelhar, assar ou fritar. Peixe de carne branca, textura delicada e sabor marcante na medida certa — perfeito para quem busca uma refeição saudável, nutritiva e deliciosa.",
    price: 24.99,
    weight: "500g",
    image: "https://wallpapers.com/images/hd/red-betta-fish-qw3stf54ppab1sd2.jpg",
    category: "Fresco"
  }
];

export const CATEGORIES = ['Todos', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];