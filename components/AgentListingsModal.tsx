import React, { useEffect, useState } from 'react';
import { Property } from '../types';
import { getOtherAgentListings } from '../services/mockApi';
import { X, ArrowRight, Bed, Bath, MapPin, Loader2 } from 'lucide-react';

interface AgentListingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  agentId: string;
  currentPropertyId: string;
  agentName: string;
}

export const AgentListingsModal: React.FC<AgentListingsModalProps> = ({ isOpen, onClose, agentId, currentPropertyId, agentName }) => {
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      getOtherAgentListings(agentId, currentPropertyId).then(data => {
        setListings(data);
        setLoading(false);
      });
    }
  }, [isOpen, agentId, currentPropertyId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900">More from {agentName}</h2>
            <p className="text-sm text-gray-500">Other available properties you might like.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
           {loading ? (
             <div className="flex justify-center items-center h-40">
               <Loader2 className="animate-spin text-blue-600" />
             </div>
           ) : listings.length === 0 ? (
             <div className="text-center py-12 text-gray-400">
               <p>No other active listings found for this agent.</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {listings.map(prop => (
                  <div key={prop.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow border border-gray-100 flex flex-col">
                    <div className="h-48 relative">
                       <img src={prop.teaserImage} className="w-full h-full object-cover" alt={prop.address} />
                       <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-xs font-bold shadow-sm">
                         ${(prop.price / 1000000).toFixed(2)}M
                       </div>
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                       <h3 className="font-bold text-slate-900 mb-1">{prop.address}</h3>
                       <p className="text-xs text-gray-500 flex items-center gap-1 mb-4">
                         <MapPin size={12} /> {prop.city}, {prop.state}
                       </p>
                       <div className="flex items-center gap-4 text-xs font-medium text-gray-600 mb-4">
                          <span className="flex items-center gap-1"><Bed size={14} /> {prop.beds} Beds</span>
                          <span className="flex items-center gap-1"><Bath size={14} /> {prop.baths} Baths</span>
                       </div>
                       <a 
                         href={`#/property/${prop.id}`}
                         onClick={() => onClose()}
                         className="mt-auto w-full py-2 bg-slate-900 text-white text-sm font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                       >
                         View Listing <ArrowRight size={14} />
                       </a>
                    </div>
                  </div>
                ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};