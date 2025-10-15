import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { OrderSummary } from './components/OrderSummary';
import { ProductFilters } from './components/ProductFilters';
import { ProductCardSkeleton } from './components/ProductCardSkeleton';
import { CartButton } from './components/CartButton';
import { WhatsAppButton } from './components/WhatsAppButton';
import { PRODUCTS, WHATSAPP_NUMBER, CATEGORIES, WHATSAPP_GREETING } from './constants';
import { trackAddToCart } from './services/analytics';
import type { Product, CartItem } from './types';

function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem('shoppingCart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Falha ao carregar o carrinho do localStorage", error);
      return [];
    }
  });
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    // Simulate data fetching
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('shoppingCart', JSON.stringify(cart));
    } catch (error) {
      console.error("Falha ao salvar o carrinho no localStorage", error);
    }
  }, [cart]);

  const handleAddToCart = useCallback((product: Product, quantity: number) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prevCart, { ...product, quantity }];
    });
    trackAddToCart(product, quantity);
  }, []);

  const handleUpdateQuantity = useCallback((productId: number, newQuantity: number) => {
    setCart((prevCart) => {
      if (newQuantity <= 0) {
        return prevCart.filter((item) => item.id !== productId);
      }
      return prevCart.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      );
    });
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product => {
      const matchesCategory = activeCategory === 'Todos' || product.category === activeCategory;
      return matchesCategory;
    });
  }, [activeCategory]);

  const totalCartItems = useMemo(() => 
    cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="produtos" className="container mx-auto p-4 md:p-8 flex-grow">
        <div className="flex justify-center mb-8">
            <ProductFilters 
                categories={CATEGORIES} 
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory} 
            />
        </div>
        <div className="max-w-4xl mx-auto space-y-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
          ) : (
            filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))
          )}
        </div>
      </main>

      <WhatsAppButton phoneNumber={WHATSAPP_NUMBER} message={WHATSAPP_GREETING} />
      {cart.length > 0 && (
        <CartButton 
          itemCount={totalCartItems}
          onClick={() => setCheckoutOpen(true)}
        />
      )}
      
      <OrderSummary
        isOpen={isCheckoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        whatsappNumber={WHATSAPP_NUMBER}
        onOrderSent={() => {
          setCart([]);
          setCheckoutOpen(false);
        }}
      />

      <footer className="relative bg-wave-blue text-center pt-20 pb-4 mt-12 overflow-hidden">
        <div className="absolute top-[-1px] left-0 w-full h-20">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-full transform rotate-180">
              <path d="M0,120 C240,40 480,120 720,80 C960,40 1200,120 1440,80 L1440,120 L0,120 Z" className="fill-current text-background-light"></path>
          </svg>
        </div>
        <div className="relative z-10">
          <p className="text-text-dark">&copy; {new Date().getFullYear()} Peixaria do Luiz. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;