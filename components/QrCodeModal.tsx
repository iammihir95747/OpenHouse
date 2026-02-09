import React, { useState } from 'react';
import { X, Download, Copy, ExternalLink, Check, QrCode, Globe, Eye } from 'lucide-react';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId: string;
  address: string;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  onNavigate: (path: string) => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ isOpen, onClose, propertyId, address, notify, onNavigate }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'virtual' | 'openhouse'>('virtual');

  if (!isOpen) return null;

  const baseUrl = window.location.origin;
  
  // URL Construction
  // Hash paths for internal navigation and URL construction
  const webPath = `/property/${propertyId}`;
  const openHousePath = `/visit/${propertyId}`;
  
  const currentPath = activeTab === 'virtual' ? webPath : openHousePath;
  const targetUrl = `${baseUrl}/#${currentPath}`;
  
  // Use a public API to generate the QR code image
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${encodeURIComponent(targetUrl)}&color=0f172a&qzone=1`;

  const handleCopy = () => {
    navigator.clipboard.writeText(targetUrl).then(() => {
      setCopied(true);
      notify('success', 'Property link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      // Fetch the image as a blob
      const response = await fetch(qrImageUrl);
      const blob = await response.blob() as Blob;
      
      // Create a temporary link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `QRCode-${activeTab}-${address.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      notify('success', 'QR Code downloaded successfully');
    } catch (err) {
      console.error(err);
      notify('error', 'Failed to download QR code');
    } finally {
      setDownloading(false);
    }
  };

  const handlePreview = () => {
      // Navigate within the same app instance to preserve AuthState (Realtor session)
      onNavigate(currentPath);
      onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 flex justify-between items-start">
          <h3 className="text-lg font-bold text-slate-900 pr-8">Get QR Code</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 flex gap-2">
            <button 
                onClick={() => setActiveTab('virtual')} 
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 ${activeTab === 'virtual' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
            >
                <Globe size={14} /> Virtual Tour
            </button>
            <button 
                onClick={() => setActiveTab('openhouse')} 
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 ${activeTab === 'openhouse' ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
            >
                <QrCode size={14} /> Sign-In Kiosk
            </button>
        </div>

        <div className="px-6 py-6 flex flex-col items-center">
           <div className="bg-white p-2 rounded-xl shadow-inner border border-gray-200 mb-4 relative">
             <img src={qrImageUrl} alt="QR Code" className="w-64 h-64 rounded-lg" />
             {activeTab === 'openhouse' && (
                 <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-green-600 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-sm uppercase tracking-wide whitespace-nowrap">
                     Open House Check-In
                 </div>
             )}
           </div>
           
           <p className="text-center font-medium text-slate-800 mb-1">{address}</p>
           <div className="flex items-center gap-1 text-xs text-blue-600 mb-6 bg-blue-50 px-2 py-1 rounded max-w-full truncate">
             <ExternalLink size={12} /> <span className="truncate">{targetUrl}</span>
           </div>

           <div className="grid grid-cols-2 gap-3 w-full mb-3">
             <button 
               onClick={handleCopy}
               className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-300 text-slate-700 font-medium hover:bg-gray-50 transition-colors text-sm"
             >
               {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />} 
               {copied ? 'Copied' : 'Copy Link'}
             </button>
             <button 
               onClick={handleDownload}
               disabled={downloading}
               className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors text-sm disabled:opacity-70"
             >
               <Download size={16} /> {downloading ? 'Saving...' : 'Download'}
             </button>
           </div>

           {/* Preview Button */}
           <button 
                onClick={handlePreview}
                className="w-full py-3 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-100"
            >
                <Eye size={16} /> Preview {activeTab === 'virtual' ? 'Virtual Tour' : 'Sign-In Flow'}
            </button>
        </div>
        
        <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
          <p className="text-xs text-gray-500">
              {activeTab === 'virtual' 
                ? "Standard link for flyers and social media."
                : "Special link for physical visitors to check-in."
              }
          </p>
        </div>
      </div>
    </div>
  );
};