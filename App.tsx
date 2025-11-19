import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { OrderSummary } from './components/OrderSummary';
import { ProductFilters } from './components/ProductFilters';
import { ProductCardSkeleton } from './components/ProductCardSkeleton';
import { CartButton } from './components/CartButton';
import { WhatsAppButton } from './components/WhatsAppButton';
import { PRODUCTS, WHATSAPP_NUMBER, CATEGORIES, WHATSAPP_GREETING, DELIVERY_FEE } from './constants';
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
      <Hero />
      <main id="produtos" className="container mx-auto p-4 md:p-12 flex-grow">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <p className="uppercase tracking-[0.3em] text-xs text-marine-blue/70">Cardápio</p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-marine-blue mt-2">Peixes selecionados e prontos para o delivery</h2>
          <p className="text-gray-600 mt-3">
            Escolha os cortes, informe o endereço e finalize pelo WhatsApp. Luiz separa tudo fresquinho, com embalagem a vácuo e entrega com taxa fixa de R$ {DELIVERY_FEE.toFixed(2).replace('.', ',')}.
          </p>
        </div>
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

      <section className="bg-white py-12 px-4">
        <div className="container mx-auto grid md:grid-cols-2 gap-8">
          <div className="bg-background-light rounded-2xl p-6 shadow-elegant">
            <p className="text-xs uppercase tracking-[0.3em] text-marine-blue/70">Fique atento</p>
            <h3 className="text-2xl font-serif font-bold text-marine-blue mt-2">Informações ao consumidor</h3>
            <p className="mt-4 text-sm text-gray-700 leading-relaxed">
              ALÉRGICOS: contém trigo, leite e derivados de trigo, soja e leite. Pode conter soja, aveia, centeio e cevada. Contém glúten.
            </p>
            <p className="mt-3 text-sm text-gray-700 leading-relaxed">
              Manter congelado a -18°C. Produto manipulado e embalado com luvas e superfícies higienizadas diariamente.
            </p>
          </div>
          <div className="bg-background-light rounded-2xl p-6 shadow-elegant">
            <p className="text-xs uppercase tracking-[0.3em] text-marine-blue/70">Conservação</p>
            <h3 className="text-2xl font-serif font-bold text-marine-blue mt-2">Procedimentos Fresh Fish</h3>
            <ul className="mt-4 space-y-3 text-gray-700">
              <li className="flex gap-3">
                <span className="text-marine-blue font-bold">•</span>
                <span>FAB: válido por 90 dias congelado. Não recongelar após o descongelamento.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-marine-blue font-bold">•</span>
                <span>Peixes transportados em caixas térmicas com gelo reciclável, preservando textura e sabor.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-marine-blue font-bold">•</span>
                <span>Pedidos acompanham identificação de lote e peso para facilitar o armazenamento em casa.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-marine-blue text-white py-12 px-4">
        <div className="container mx-auto flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.3em] text-white/70">Atendimento</p>
            <h3 className="text-3xl font-serif font-bold">Finalize seu pedido pelo WhatsApp</h3>
            <p className="mt-3 text-white/80">
              Depois de revisar o carrinho, clique em "Enviar pedido" e confirme tudo direto com o Luiz. Você recebe o resumo completo com valores, endereço e forma de pagamento para aprovação.
            </p>
          </div>
          <a
            href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(WHATSAPP_GREETING)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center bg-white text-marine-blue font-bold py-3 px-6 rounded-full shadow-elegant hover:-translate-y-0.5 transition-transform"
          >
            Chamar no WhatsApp
          </a>
        </div>
      </section>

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