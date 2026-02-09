import React, { useState } from 'react';
import { Property, ServiceType } from '../types';
import { createServiceOrder } from '../services/mockApi';
import { X, CreditCard, Loader2, CheckCircle2, MapPin, Calendar, ShieldCheck } from 'lucide-react';

interface ServiceOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: string | null;
  productName: string;
  productId: string;
  price: number;
  properties: Property[];
  agentId: string;
  agentName: string;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const ServiceOrderModal: React.FC<ServiceOrderModalProps> = ({ 
  isOpen, onClose, serviceType, productName, productId, price, properties, agentId, agentName, notify 
}) => {
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'REVIEW' | 'SUCCESS'>('REVIEW');

  if (!isOpen || !serviceType) return null;

  const handleSubmit = async () => {
    if (!selectedPropertyId) {
        notify('error', 'Please select a property to continue');
        return;
    }
    
    setLoading(true);
    
    const property = properties.find(p => p.id === selectedPropertyId);
    // If "New Listing" is selected (value='tbd'), we use a placeholder string
    const address = property ? property.address : 'New Listing (Address TBD)';

    try {
        // Simulate API call delay
        await createServiceOrder({
            agentId,
            agentName,
            serviceType,
            serviceName: productName,
            productId,
            propertyAddress: address,
            price
        });
        setLoading(false);
        setStep('SUCCESS');
    } catch (e) {
        setLoading(false);
        notify('error', 'Failed to place order');
    }
  };

  const handleClose = () => {
      setStep('REVIEW');
      setSelectedPropertyId('');
      onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="text-blue-600" size={20} />
                    <h3 className="font-bold text-lg text-slate-900">Secure Checkout</h3>
                </div>
                <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors"><X size={24}/></button>
            </div>

            {step === 'REVIEW' ? (
                <>
                    <div className="p-6 space-y-6">
                        {/* Service Summary Card */}
                        <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-blue-100 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xl flex-shrink-0 uppercase">
                                {serviceType.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-slate-900">{productName}</h4>
                                <p className="text-xs text-gray-500">Professional Service Package</p>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-lg text-slate-900">${price}</div>
                                <div className="text-xs text-gray-400">One-time</div>
                            </div>
                        </div>

                        {/* Property Selection */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Assign to Property</label>
                            <div className="relative group">
                                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                                <select 
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all cursor-pointer hover:border-blue-300"
                                    value={selectedPropertyId}
                                    onChange={(e) => setSelectedPropertyId(e.target.value)}
                                >
                                    <option value="">-- Select a listing --</option>
                                    {properties.map(p => (
                                        <option key={p.id} value={p.id}>{p.address}</option>
                                    ))}
                                    <option value="tbd">+ For a New Listing (Address TBD)</option>
                                </select>
                                <div className="absolute right-4 top-4 pointer-events-none">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 ml-1">The service provider will contact you to confirm scheduling for this location.</p>
                        </div>

                        {/* Payment Method */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Payment Method</label>
                            <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors cursor-pointer bg-white">
                                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                                    <CreditCard size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-900">Visa ending in 4242</p>
                                    <p className="text-xs text-gray-500">Expires 12/25 • Default</p>
                                </div>
                                <button className="text-sm text-blue-600 font-bold hover:underline px-2">Change</button>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                        <div className="text-sm">
                            <span className="text-gray-500">Total:</span> <span className="font-bold text-lg text-slate-900">${price}</span>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={handleClose} className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-gray-200 transition-colors text-sm">Cancel</button>
                            <button 
                                onClick={handleSubmit} 
                                disabled={loading || !selectedPropertyId}
                                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-200 active:scale-95"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Pay & Order'}
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <div className="p-12 text-center flex flex-col items-center justify-center bg-white">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-300 shadow-sm">
                        <CheckCircle2 size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">Order Confirmed!</h3>
                    <p className="text-gray-500 mb-8 max-w-xs leading-relaxed">Your request for <strong className="text-slate-700">{productName}</strong> has been processed. Our team will contact you shortly to schedule.</p>
                    <button 
                        onClick={handleClose}
                        className="w-full max-w-xs px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg"
                    >
                        Return to Dashboard
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};