import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { CartItem } from '../types';
import { trackPurchase, trackBeginCheckout } from '../services/analytics';
import { DELIVERY_FEE } from '../constants';
import { PlusIcon } from './icons/PlusIcon';
import { MinusIcon } from './icons/MinusIcon';
import { XIcon } from './icons/XIcon';

interface OrderSummaryProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: number, newQuantity: number) => void;
  whatsappNumber: string;
  onOrderSent: () => void;
}

interface FormData {
  name: string;
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
}

type PaymentMethod = 'credit' | 'debit' | 'pix' | 'cash';
type DeliveryOption = 'delivery' | 'pickup';

const initialFormState = { name: '', cep: '', street: '', number: '', neighborhood: '' };

export const OrderSummary: React.FC<OrderSummaryProps> = ({ isOpen, onClose, cart, onUpdateQuantity, whatsappNumber, onOrderSent }) => {
  const [formData, setFormData] = useState<FormData>(() => {
    try {
      const savedInfo = localStorage.getItem('deliveryInfo');
      return savedInfo ? JSON.parse(savedInfo) : initialFormState;
    } catch (error) {
      console.error("Falha ao carregar informações de entrega do localStorage", error);
      return initialFormState;
    }
  });

  const [errors, setErrors] = useState<Partial<FormData & { paymentMethod: string; deliveryOption: string; changeFor: string }>>({});
  const [isFormVisible, setFormVisible] = useState(false);
  const [isFetchingAddress, setIsFetchingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption | null>(null);
  const [needsChange, setNeedsChange] = useState(false);
  const [changeFor, setChangeFor] = useState('');
  const numberInputRef = useRef<HTMLInputElement>(null);

  const totalPrice = useMemo(() => 
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const finalPrice = useMemo(() => {
    return deliveryOption === 'delivery' ? totalPrice + DELIVERY_FEE : totalPrice;
  }, [totalPrice, deliveryOption]);
  
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setFormVisible(false);
        setPaymentMethod(null);
        setDeliveryOption(null);
        setNeedsChange(false);
        setChangeFor('');
        setErrors({});
      }, 300);
    }
  }, [isOpen]);

  const handleBeginCheckout = () => {
      setFormVisible(true);
      trackBeginCheckout(cart);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
        setErrors(prev => ({...prev, [name]: undefined}));
    }
  };
  
  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let cepValue = e.target.value.replace(/\D/g, '');
    if (cepValue.length > 8) {
        cepValue = cepValue.slice(0, 8);
    }

    const formattedCep = cepValue.replace(/(\d{5})(\d)/, '$1-$2');
    setFormData(prev => ({ ...prev, cep: formattedCep }));

    if (cepValue.length === 8) {
      setIsFetchingAddress(true);
      setErrors(prev => ({...prev, cep: undefined}));
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cepValue}/json/`);
        if (!response.ok) throw new Error('CEP não encontrado');
        const data = await response.json();
        if (data.erro) {
            setErrors(prev => ({...prev, cep: 'CEP não encontrado.'}));
        } else {
            setFormData(prev => ({
                ...prev,
                street: data.logradouro,
                neighborhood: data.bairro,
            }));
            setErrors(prev => ({...prev, street: undefined, neighborhood: undefined}));
            numberInputRef.current?.focus();
        }
      } catch (error) {
        console.error("Erro ao buscar CEP:", error);
        setErrors(prev => ({...prev, cep: 'Não foi possível buscar o CEP.'}));
      } finally {
        setIsFetchingAddress(false);
      }
    }
  };

  const handleSetPaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    if (method !== 'cash') {
      setNeedsChange(false);
      setChangeFor('');
      setErrors(prev => ({...prev, changeFor: undefined}));
    }
    if(errors.paymentMethod) {
        setErrors(prev => ({...prev, paymentMethod: undefined}));
    }
  }

  const handleSetDeliveryOption = (option: DeliveryOption) => {
    setDeliveryOption(option);
    if(errors.deliveryOption) {
        setErrors(prev => ({...prev, deliveryOption: undefined}));
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData & { paymentMethod: string; deliveryOption: string; changeFor: string }> = {};

    if (!deliveryOption) {
        newErrors.deliveryOption = "Selecione uma opção de entrega ou retirada";
    }

    if (!formData.name.trim()) newErrors.name = "Nome é obrigatório";
    
    if (deliveryOption === 'delivery') {
        if (!formData.cep.trim() || formData.cep.replace(/\D/g, '').length !== 8) newErrors.cep = "CEP inválido";
        if (!formData.street.trim()) newErrors.street = "Rua é obrigatória";
        if (!formData.number.trim()) newErrors.number = "Número é obrigatório";
        if (!formData.neighborhood.trim()) newErrors.neighborhood = "Bairro é obrigatório";
    }
    
    if (!paymentMethod) {
      newErrors.paymentMethod = "Selecione uma forma de pagamento";
    } else if (paymentMethod === 'cash' && needsChange) {
        if (!changeFor.trim()) {
            newErrors.changeFor = "Informe o valor para o troco.";
        } else {
            const changeValue = parseFloat(changeFor.replace(',', '.'));
            if (isNaN(changeValue) || changeValue <= finalPrice) {
                newErrors.changeFor = "O valor deve ser maior que o total do pedido.";
            }
        }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOrder = () => {
    if (!validateForm()) {
      return;
    }
    
    try {
      if (deliveryOption === 'delivery') {
        localStorage.setItem('deliveryInfo', JSON.stringify(formData));
      } else {
        const pickupInfo = { name: formData.name, cep: '', street: '', number: '', neighborhood: '' };
        localStorage.setItem('deliveryInfo', JSON.stringify(pickupInfo));
      }
    } catch (error) {
      console.error("Falha ao salvar informações de entrega no localStorage", error);
    }

    const paymentMethodMap = {
        credit: 'Cartão de Crédito',
        debit: 'Cartão de Débito',
        pix: 'PIX',
        cash: 'Dinheiro'
    };
    const paymentMethodText = paymentMethodMap[paymentMethod!];

    let message = `🧾 *Pedido Recebido*\n\n`;
    message += `*Itens do Pedido:*\n`;
    cart.forEach(item => {
      message += `• ${item.quantity}x ${item.name}\n`;
      message += `   (${item.weight}) — R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n`;
    });

    message += `\nSubtotal: R$ ${totalPrice.toFixed(2).replace('.', ',')}\n`;
    if (deliveryOption === 'delivery') {
        message += `Taxa de Entrega: R$ ${DELIVERY_FEE.toFixed(2).replace('.', ',')}\n`;
    }
    message += `💰 *Total:* R$ ${finalPrice.toFixed(2).replace('.', ',')}\n\n`;
    
    if (deliveryOption === 'delivery') {
        message += `📦 *Entrega no Endereço*\n`;
        message += `*Nome:* ${formData.name}\n`;
        message += `*Endereço:* ${formData.street}, Nº ${formData.number} — ${formData.neighborhood}\n`;
        message += `*CEP:* ${formData.cep}\n`;
    } else {
        message += `🚶‍♂️ *Retirada no Local*\n`;
        message += `*Nome:* ${formData.name}\n`;
    }
    
    message += `\n*Forma de Pagamento:* ${paymentMethodText}\n`;
    if (paymentMethod === 'cash' && needsChange && changeFor) {
        const changeValue = parseFloat(changeFor.replace(',', '.')).toFixed(2).replace('.', ',');
        message += `*Troco para:* R$ ${changeValue}\n`;
    }
    
    message += `\n✅ Aguardando sua confirmação. Muito obrigado pela preferência!`;

    trackPurchase(cart, formData.name, paymentMethodText);

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    onOrderSent();
  };
  
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <div 
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale" 
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white rounded-t-xl z-10">
          <h2 className="text-2xl font-serif font-bold text-marine-blue">Meu Pedido</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Fechar">
            <XIcon className="w-6 h-6 text-gray-600"/>
          </button>
        </div>
        
        <div className="flex-grow overflow-y-auto p-6">
          <div className="space-y-4 text-left border-b pb-6 mb-6">
            {cart.map(item => (
              <div key={item.id} className="flex items-center gap-4">
                <div className="flex-grow">
                  <p className="font-bold text-lg text-text-dark">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.weight}</p>
                </div>
                
                <div className="flex items-center border border-marine-blue/30 rounded-lg flex-shrink-0">
                  <button 
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} 
                    className="p-2 text-marine-blue hover:bg-marine-blue/10 rounded-l-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label={`Diminuir quantidade de ${item.name}`}
                    disabled={item.quantity <= 1}
                  >
                    <MinusIcon className="h-5 w-5"/>
                  </button>
                  <span className="w-10 text-center font-bold text-lg text-marine-blue">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} 
                    className="p-2 text-marine-blue hover:bg-marine-blue/10 rounded-r-lg transition-colors duration-200"
                    aria-label={`Aumentar quantidade de ${item.name}`}
                  >
                    <PlusIcon className="h-5 w-5"/>
                  </button>
                </div>

                <p className="font-bold text-lg text-right w-24 flex-shrink-0">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</p>
                
                <button 
                  onClick={() => onUpdateQuantity(item.id, 0)} 
                  className="p-2 text-gray-400 hover:text-accent-primary hover:bg-accent-primary/10 rounded-full transition-colors duration-200 flex-shrink-0"
                  aria-label={`Remover ${item.name} do carrinho`}
                >
                  <XIcon className="h-5 w-5"/>
                </button>
              </div>
            ))}
          </div>

          <div className="text-right space-y-1 mb-8">
              <p className="text-lg">
                Subtotal: <span className="font-semibold">R$ {totalPrice.toFixed(2).replace('.', ',')}</span>
              </p>
              {deliveryOption === 'delivery' && (
                <p className="text-lg animate-fade-in">
                  Taxa de Entrega: <span className="font-semibold">R$ {DELIVERY_FEE.toFixed(2).replace('.', ',')}</span>
                </p>
              )}
              <p className="text-2xl font-bold">
                Total: <span className="text-marine-blue">R$ {finalPrice.toFixed(2).replace('.', ',')}</span>
              </p>
          </div>

          {!isFormVisible ? (
               <button onClick={handleBeginCheckout} className="w-full max-w-md mx-auto bg-marine-blue text-white font-extrabold text-lg py-4 px-4 rounded-lg hover:bg-light-blue focus:outline-none focus:ring-4 focus:ring-marine-blue/50 transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center">
                  FINALIZAR PEDIDO
              </button>
          ) : (
            <div id="delivery-form" className="space-y-4 text-left max-w-md mx-auto animate-fade-in">
              <h3 className="text-2xl font-serif font-bold text-marine-blue text-center mb-4">Informações</h3>
              
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Opção de Entrega</label>
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <button type="button" onClick={() => handleSetDeliveryOption('delivery')} className={`flex-1 p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${deliveryOption === 'delivery' ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>Entrega</button>
                    <button type="button" onClick={() => handleSetDeliveryOption('pickup')} className={`flex-1 p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${deliveryOption === 'pickup' ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>Retirada no Local</button>
                  </div>
                  {errors.deliveryOption && <p className="text-red-500 text-sm mt-1">{errors.deliveryOption}</p>}
              </div>

               <div>
                  <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-1">Nome Completo</label>
                  <input id="name" type="text" name="name" placeholder="Ex: Maria da Silva" value={formData.name} onChange={handleInputChange} className={`w-full p-3 bg-white border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-marine-blue/50 focus:border-marine-blue transition-shadow text-text-dark`}/>
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>

              {deliveryOption === 'delivery' && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                      <label htmlFor="cep" className="block text-sm font-bold text-gray-700 mb-1">CEP</label>
                      <div className="relative">
                        <input id="cep" type="text" name="cep" placeholder="Ex: 01001-000" value={formData.cep} onChange={handleCepChange} maxLength={9} className={`w-full p-3 bg-white border ${errors.cep ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-marine-blue/50 focus:border-marine-blue transition-shadow text-text-dark`}/>
                        {isFetchingAddress && <div className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 border-2 border-t-transparent border-marine-blue rounded-full animate-spin"></div>}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Digite o CEP para preencher o endereço.</p>
                      {errors.cep && <p className="text-red-500 text-sm mt-1">{errors.cep}</p>}
                  </div>
                  <div>
                      <label htmlFor="street" className="block text-sm font-bold text-gray-700 mb-1">
                        Rua / Avenida
                      </label>
                      <input id="street" type="text" name="street" placeholder="Ex: Rua das Flores" value={formData.street} onChange={handleInputChange} disabled={isFetchingAddress} className={`w-full p-3 bg-white border ${errors.street ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-marine-blue/50 focus:border-marine-blue transition-shadow text-text-dark disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed`}/>
                      {errors.street && <p className="text-red-500 text-sm mt-1">{errors.street}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label htmlFor="number" className="block text-sm font-bold text-gray-700 mb-1">
                            Número
                          </label>
                          <input ref={numberInputRef} id="number" type="text" name="number" placeholder="Ex: 123" value={formData.number} onChange={handleInputChange} className={`w-full p-3 bg-white border ${errors.number ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-marine-blue/50 focus:border-marine-blue transition-shadow text-text-dark`}/>
                          {errors.number && <p className="text-red-500 text-sm mt-1">{errors.number}</p>}
                      </div>
                      <div>
                          <label htmlFor="neighborhood" className="block text-sm font-bold text-gray-700 mb-1">
                            Bairro
                          </label>
                          <input id="neighborhood" type="text" name="neighborhood" placeholder="Ex: Centro" value={formData.neighborhood} onChange={handleInputChange} disabled={isFetchingAddress} className={`w-full p-3 bg-white border ${errors.neighborhood ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-marine-blue/50 focus:border-marine-blue transition-shadow text-text-dark disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed`}/>
                          {errors.neighborhood && <p className="text-red-500 text-sm mt-1">{errors.neighborhood}</p>}
                      </div>
                  </div>
                </div>
              )}

               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Forma de Pagamento</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button type="button" onClick={() => handleSetPaymentMethod('credit')} className={`p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${paymentMethod === 'credit' ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>Crédito</button>
                    <button type="button" onClick={() => handleSetPaymentMethod('debit')} className={`p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${paymentMethod === 'debit' ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>Débito</button>
                    <button type="button" onClick={() => handleSetPaymentMethod('pix')} className={`p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${paymentMethod === 'pix' ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>PIX</button>
                    <button type="button" onClick={() => handleSetPaymentMethod('cash')} className={`p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${paymentMethod === 'cash' ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>Dinheiro</button>
                  </div>
                  {errors.paymentMethod && <p className="text-red-500 text-sm mt-1">{errors.paymentMethod}</p>}
              </div>
              
              {paymentMethod === 'cash' && (
                <div className="p-4 bg-marine-blue/5 rounded-lg mt-4 animate-fade-in">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Precisa de troco?</label>
                    <div className="flex space-x-2">
                        <button type="button" onClick={() => setNeedsChange(true)} className={`flex-1 p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${needsChange === true ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>
                            Sim
                        </button>
                        <button type="button" onClick={() => { setNeedsChange(false); setChangeFor(''); setErrors(prev => ({...prev, changeFor: undefined})); }} className={`flex-1 p-3 text-center font-semibold rounded-lg border-2 transition-all duration-200 ${needsChange === false ? 'bg-marine-blue text-white border-marine-blue' : 'bg-white text-gray-800 border-gray-300 hover:border-marine-blue/50'}`}>
                            Não
                        </button>
                    </div>
                    {needsChange && (
                        <div className="mt-4 animate-fade-in">
                            <label htmlFor="changeFor" className="block text-sm font-bold text-gray-700 mb-1">Troco para quanto?</label>
                            <input 
                                id="changeFor" 
                                type="number" 
                                name="changeFor" 
                                placeholder="Ex: 50,00" 
                                value={changeFor} 
                                onChange={(e) => {
                                    setChangeFor(e.target.value);
                                    if (errors.changeFor) {
                                        setErrors(prev => ({...prev, changeFor: undefined}));
                                    }
                                }} 
                                className={`w-full p-3 bg-white border ${errors.changeFor ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-marine-blue/50 focus:border-marine-blue transition-shadow text-text-dark`}
                            />
                            {errors.changeFor && <p className="text-red-500 text-sm mt-1">{errors.changeFor}</p>}
                        </div>
                    )}
                </div>
              )}

              <button onClick={handleSendOrder} className="w-full bg-urgent-red text-white font-extrabold text-lg py-4 px-4 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-400/50 transition-all duration-200 transform hover:scale-[1.02] mt-6">
                ENVIAR PEDIDO PELO WHATSAPP
              </button>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }

        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
            -webkit-box-shadow: 0 0 0 30px white inset !important;
            -webkit-text-fill-color: #2C3E50 !important;
            transition: background-color 5000s ease-in-out 0s;
        }
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
};