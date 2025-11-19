import React from 'react';
import { WHATSAPP_NUMBER, WHATSAPP_GREETING } from '../constants';

const formatPhone = (phone: string) => {
  const match = phone.match(/55(\d{2})(\d{4,5})(\d{4})/);
  if (!match) return phone;
  return `(${match[1]}) ${match[2]}-${match[3]}`;
};

export const Hero: React.FC = () => {
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(WHATSAPP_GREETING)}`;

  return (
    <section className="relative bg-gradient-to-b from-marine-blue to-light-blue text-white py-12 md:py-20 overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=60')] bg-cover bg-center" aria-hidden="true"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="uppercase tracking-[0.35em] text-sm md:text-base font-semibold text-white/80">Fresh Fish do Luiz</p>
            <h1 className="text-4xl md:text-5xl font-serif font-bold leading-tight mt-4">
              Delivery de pescados frescos direto da peixaria
            </h1>
            <p className="mt-4 text-lg text-white/90">
              Monte seu pedido, escolha a forma de pagamento e finalize pelo WhatsApp com um clique. Luiz separa, embala e envia
              tudo com o cuidado de quem entende do mar.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white text-marine-blue font-extrabold py-3 px-6 rounded-full shadow-elegant hover:-translate-y-0.5 transition-transform"
              >
                Fazer pedido agora
              </a>
              <a
                href="#produtos"
                className="inline-flex items-center justify-center border-2 border-white/70 rounded-full py-3 px-6 font-bold text-white hover:bg-white/10 transition-colors"
              >
                Ver cardápio
              </a>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                <p className="text-xs uppercase tracking-widest text-white/70">Contato direto</p>
                <p className="text-xl font-bold">{formatPhone(WHATSAPP_NUMBER)}</p>
                <p className="text-white/80">Encomendas pelo WhatsApp</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                <p className="text-xs uppercase tracking-widest text-white/70">Entrega</p>
                <p className="text-xl font-bold">Piracicaba e região</p>
                <p className="text-white/80">Taxa fixa e congelados embalados a vácuo</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-3xl text-text-dark shadow-2xl p-6 md:p-8 space-y-6">
            <p className="text-sm font-semibold tracking-[0.35em] text-marine-blue uppercase">Como funciona</p>
            <ul className="space-y-4">
              <li className="flex gap-4">
                <span className="w-10 h-10 rounded-full bg-background-light text-marine-blue font-bold flex items-center justify-center">1</span>
                <div>
                  <p className="font-bold text-lg">Escolha seus pescados</p>
                  <p className="text-gray-600">Filés, postas, pacu e os empanados que estão no cardápio abaixo.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="w-10 h-10 rounded-full bg-background-light text-marine-blue font-bold flex items-center justify-center">2</span>
                <div>
                  <p className="font-bold text-lg">Informe entrega e pagamento</p>
                  <p className="text-gray-600">CEP, endereço, cartão, PIX ou dinheiro com troco programado.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="w-10 h-10 rounded-full bg-background-light text-marine-blue font-bold flex items-center justify-center">3</span>
                <div>
                  <p className="font-bold text-lg">Finalize pelo WhatsApp</p>
                  <p className="text-gray-600">Enviamos os detalhes do pedido para confirmar diretamente com o Luiz.</p>
                </div>
              </li>
            </ul>
            <div className="bg-background-light rounded-2xl p-4">
              <p className="text-sm text-gray-500 uppercase tracking-widest">Entrega ágil</p>
              <p className="text-2xl font-serif text-marine-blue">Pedidos feitos até 17h saem no mesmo dia*</p>
              <p className="text-xs text-gray-500 mt-1">*Consulte disponibilidade de estoque no WhatsApp.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
