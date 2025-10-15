import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="relative bg-marine-blue text-white overflow-hidden">
      <div className="container mx-auto text-center py-12 md:py-16 px-4 relative z-10">
        <div className="flex justify-center items-center mb-6">
            <img
                src="https://i.postimg.cc/HW4pVrPy/Sport-Football-Logo.png"
                alt="Logo da Peixaria do Luiz"
                className="w-40 h-40 md:w-56 md:h-56 rounded-full object-contain border-2 border-marine-blue shadow-lg"
            />
        </div>
        <p className="text-xl md:text-2xl text-ivory/90 mt-4 mb-8 max-w-2xl mx-auto">
          Do cuidado do Luiz para o seu prato — peixe fresco de quem entende do mar.
        </p>
      </div>
       {/* Efeito de onda dupla */}
       {/* Camada inferior (azul mais claro) */}
       <div className="absolute bottom-0 left-0 w-full h-24 text-light-blue">
         <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0,120 C240,40 480,120 720,80 C960,40 1200,120 1440,80 L1440,120 L0,120 Z" className="fill-current"></path>
          </svg>
       </div>
       {/* Camada superior (cor de fundo) */}
       <div className="absolute bottom-[-1px] left-0 w-full h-20 text-background-light">
         <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0,100 C320,30 500,100 720,70 C940,40 1200,100 1440,80 L1440,100 L0,100 Z" className="fill-current"></path>
          </svg>
       </div>
    </header>
  );
};