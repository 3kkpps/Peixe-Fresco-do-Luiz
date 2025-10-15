
import type { Product, CartItem } from '../types';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

// Ensure dataLayer exists
window.dataLayer = window.dataLayer || [];

const pushEvent = (eventName: string, data: object) => {
  console.log(`[Analytics Event]: ${eventName}`, data);
  window.dataLayer.push({
    event: eventName,
    ...data,
  });
};

export const trackAddToCart = (product: Product, quantity: number) => {
  pushEvent('add_to_cart', {
    ecommerce: {
      items: [{
        item_id: product.id.toString(),
        item_name: product.name,
        price: product.price,
        quantity: quantity,
      }],
      value: product.price * quantity,
      currency: 'BRL',
    }
  });
};

export const trackBeginCheckout = (cartItems: CartItem[]) => {
  const totalValue = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  pushEvent('begin_checkout', {
    ecommerce: {
      items: cartItems.map(item => ({
        item_id: item.id.toString(),
        item_name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      value: totalValue,
      currency: 'BRL',
    }
  });
};

export const trackPurchase = (cartItems: CartItem[], customerName: string, paymentType: string) => {
    const totalValue = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    pushEvent('generate_lead', { // or 'purchase'
        ecommerce: {
            transaction_id: `WHATSAPP-${Date.now()}`,
            value: totalValue,
            currency: 'BRL',
            items: cartItems.map(item => ({
                item_id: item.id.toString(),
                item_name: item.name,
                price: item.price,
                quantity: item.quantity,
            })),
            payment_type: paymentType
        },
        customer_name: customerName,
    });
};