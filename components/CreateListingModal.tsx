import React, { useState, useEffect, useRef } from 'react';
import { Loader2, X, Upload, Home, DollarSign, MapPin, Film, FileText, Check, Calendar, Car, Layers, Star, Plus, Trash2, Image as ImageIcon, Sparkles } from 'lucide-react';
import { createProperty, updateProperty } from '../services/mockApi';
import { Property } from '../types';

interface CreateListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  initialData?: Property | null;
}

const COMMON_AMENITIES = [
    'Hardwood Floors', 'Pot Lights', '9ft Ceilings', 'California Shutters', 'Smart Home', 
    'Central Air', 'Central Vac', 'Garage Access', 'No Sidewalk', 'Landscaped', 'Deck/Patio', 
    'Granite Countertops', 'Built-in Appliances', 'Fireplace'
];

const BASEMENT_OPTIONS = [
    'Separate Entrance', 'Legal Apartment', 'RRL Registered', 'Walk-out', 'In-law Suite'
];

export const CreateListingModal: React.FC<CreateListingModalProps> = ({ isOpen, onClose, onSuccess, notify, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Image State
  const [images, setImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Custom Input States
  const [customAmenity, setCustomAmenity] = useState('');
  const [customBasement, setCustomBasement] = useState('');
  
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    zip: '',
    price: '',
    beds: '',
    baths: '',
    sqft: '',
    description: '',
    matterportUrl: '',
    videoUrl: '',
    // New Fields
    taxes: '',
    lotSize: '',
    parkingSpaces: '',
    basement: 'Unfinished',
    amenities: [] as string[],
    basementDetails: [] as string[],
    highlights: [] as string[],
    openHouseSchedule: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        address: initialData.address,
        city: initialData.city,
        state: initialData.state,
        zip: initialData.zip,
        price: initialData.price.toString(),
        beds: initialData.beds.toString(),
        baths: initialData.baths.toString(),
        sqft: initialData.sqft.toString(),
        description: initialData.description,
        matterportUrl: initialData.matterportUrl || '',
        videoUrl: initialData.videoUrl || '',
        taxes: initialData.taxes?.toString() || '',
        lotSize: initialData.lotSize || '',
        parkingSpaces: initialData.parkingSpaces?.toString() || '',
        basement: initialData.basement || 'Unfinished',
        amenities: initialData.amenities || [],
        basementDetails: initialData.basementDetails || [],
        highlights: initialData.highlights || [],
        openHouseSchedule: initialData.openHouseSchedule || ''
      });
      setImages(initialData.images || [initialData.teaserImage]);
    } else {
        // Reset form
        setFormData({
            address: '', city: '', state: '', zip: '', price: '', beds: '', baths: '', sqft: '', description: '', matterportUrl: '', videoUrl: '',
            taxes: '', lotSize: '', parkingSpaces: '', basement: 'Unfinished', amenities: [], basementDetails: [], highlights: [], openHouseSchedule: ''
        });
        setImages([]);
        setCustomAmenity('');
        setCustomBasement('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleAmenity = (item: string) => {
      setFormData(prev => {
          const exists = prev.amenities.includes(item);
          return {
              ...prev,
              amenities: exists ? prev.amenities.filter(a => a !== item) : [...prev.amenities, item]
          };
      });
  };

  const addCustomAmenityItem = (e: React.MouseEvent | React.KeyboardEvent) => {
      if (e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') return;
      e.preventDefault();
      
      const val = customAmenity.trim();
      if (val && !formData.amenities.includes(val)) {
          setFormData(prev => ({ ...prev, amenities: [...prev.amenities, val] }));
          setCustomAmenity('');
      }
  };

  const toggleBasementDetail = (item: string) => {
      setFormData(prev => {
          const exists = prev.basementDetails.includes(item);
          return {
              ...prev,
              basementDetails: exists ? prev.basementDetails.filter(a => a !== item) : [...prev.basementDetails, item]
          };
      });
  };

  const addCustomBasementItem = (e: React.MouseEvent | React.KeyboardEvent) => {
      if (e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') return;
      e.preventDefault();
      
      const val = customBasement.trim();
      if (val && !formData.basementDetails.includes(val)) {
          setFormData(prev => ({ ...prev, basementDetails: [...prev.basementDetails, val] }));
          setCustomBasement('');
      }
  };

  const toggleHighlight = (item: string) => {
    setFormData(prev => {
        const exists = prev.highlights.includes(item);
        return {
            ...prev,
            highlights: exists ? prev.highlights.filter(h => h !== item) : [...prev.highlights, item]
        };
    });
  };

  // --- Real Image Upload Logic ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          setUploading(true);
          // Explicitly cast Array.from result to File[] to ensure 'file' is typed correctly for FileReader
          const files = Array.from(e.target.files) as File[];
          const newImages: string[] = [];
          let processed = 0;

          files.forEach(file => {
              const reader = new FileReader();
              reader.onloadend = () => {
                  if (typeof reader.result === 'string') {
                      newImages.push(reader.result);
                  }
                  processed++;
                  if (processed === files.length) {
                      setImages(prev => [...prev, ...newImages]);
                      setUploading(false);
                      notify('success', `${files.length} images added`);
                  }
              };
              reader.readAsDataURL(file);
          });
      }
  };

  const removeImage = (index: number) => {
      setImages(prev => prev.filter((_, i) => i !== index));
  };

  const convertToEmbedUrl = (url: string) => {
    if (!url) return '';
    // Handle Standard YouTube (watch?v=) including unlisted
    const matchV = url.match(/[?&]v=([^&]+)/);
    if (matchV) return `https://www.youtube.com/embed/${matchV[1]}`;
    
    // Handle Short YouTube (youtu.be/)
    if (url.includes('youtu.be/')) {
        const videoId = url.split('youtu.be/')[1]?.split('?')[0];
        if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Use uploaded images or fallback
    const finalImages = images.length > 0 ? images : [`https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=1600`];
    const teaserImage = finalImages[0];

    // Process Video URL
    const processedVideoUrl = convertToEmbedUrl(formData.videoUrl);

    const commonData = {
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        price: Number(formData.price),
        beds: Number(formData.beds),
        baths: Number(formData.baths),
        sqft: Number(formData.sqft),
        description: formData.description,
        matterportUrl: formData.matterportUrl,
        videoUrl: processedVideoUrl, // Use processed URL
        // New Fields
        taxes: Number(formData.taxes),
        lotSize: formData.lotSize,
        parkingSpaces: Number(formData.parkingSpaces),
        basement: formData.basement,
        amenities: formData.amenities,
        basementDetails: formData.basementDetails,
        highlights: formData.highlights,
        openHouseSchedule: formData.openHouseSchedule
    };

    try {
      if (initialData) {
          await updateProperty(initialData.id, {
              ...commonData,
              images: finalImages,
              teaserImage: teaserImage
          });
          notify('success', 'Listing updated successfully!');
      } else {
          await createProperty({
            ...commonData,
            teaserImage: teaserImage,
            images: finalImages
          });
          notify('success', 'Listing published successfully!');
      }
      setLoading(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to save property", error);
      notify('error', 'Failed to save listing');
      setLoading(false);
    }
  };

  // Candidates for Highlights: Unique items from Amenities and Basement Details
  const highlightCandidates = [...new Set([...formData.amenities, ...formData.basementDetails])];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{initialData ? 'Edit Listing' : 'Add New Listing'}</h2>
            <p className="text-gray-500 text-sm">{initialData ? 'Update property details' : 'Create a digital twin for your property.'}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
            <X size={24} />
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form id="create-listing-form" onSubmit={handleSubmit} className="space-y-8">
            
            {/* Address Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <MapPin size={16} /> Location Details
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                  <input required name="address" value={formData.address} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="123 Maple Street" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input required name="city" value={formData.city} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="New York" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                    <input required name="state" value={formData.state} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="NY" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Zip</label>
                    <input required name="zip" value={formData.zip} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="10001" />
                  </div>
                </div>
              </div>
            </div>

            {/* Basic Specs Section */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Home size={16} /> Property Specs
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <input required name="price" value={formData.price} onChange={handleChange} type="number" className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Beds</label>
                  <input required name="beds" value={formData.beds} onChange={handleChange} type="number" step="1" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Baths</label>
                  <input required name="baths" value={formData.baths} onChange={handleChange} type="number" step="0.5" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sqft</label>
                  <input required name="sqft" value={formData.sqft} onChange={handleChange} type="number" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                </div>
              </div>
            </div>
            
            {/* Quick Stats & Open House Section */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
               <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Calendar size={16} /> Details & Open House
               </h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Taxes /Yr</label>
                       <div className="relative">
                          <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                          <input name="taxes" value={formData.taxes} onChange={handleChange} type="number" className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                       </div>
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Lot Size</label>
                       <input name="lotSize" value={formData.lotSize} onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. 60x120" />
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Parking</label>
                       <input name="parkingSpaces" value={formData.parkingSpaces} onChange={handleChange} type="number" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Total spots" />
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Basement State</label>
                       <select name="basement" value={formData.basement} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                           <option value="Unfinished">Unfinished</option>
                           <option value="Finished">Finished</option>
                           <option value="Partially Finished">Partially Finished</option>
                       </select>
                   </div>
               </div>
               
               {/* Open House Schedule */}
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Open House Schedule</label>
                  <textarea name="openHouseSchedule" value={formData.openHouseSchedule} onChange={handleChange} rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" placeholder="e.g. Saturday 1-4pm, Sunday 1-4pm"></textarea>
               </div>
            </div>

            {/* Features & Amenities (Checkbox Grid + Custom) */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Star size={16} /> Features & Amenities
                </h3>
                
                {/* Custom Input */}
                <div className="flex gap-2 mb-2">
                    <input 
                        type="text" 
                        value={customAmenity}
                        onChange={(e) => setCustomAmenity(e.target.value)}
                        onKeyDown={addCustomAmenityItem}
                        placeholder="Add custom feature..." 
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-500"
                    />
                    <button 
                        type="button" 
                        onClick={addCustomAmenityItem}
                        className="px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                    >
                        <Plus size={18} />
                    </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[...new Set([...COMMON_AMENITIES, ...formData.amenities])].map(amenity => (
                        <label key={amenity} className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${formData.amenities.includes(amenity) ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-100 text-slate-600 hover:bg-gray-100'}`}>
                            <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${formData.amenities.includes(amenity) ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}>
                                {formData.amenities.includes(amenity) && <Check size={12} className="text-white" />}
                            </div>
                            <span className="text-sm font-medium truncate" title={amenity}>{amenity}</span>
                            <input type="checkbox" className="hidden" checked={formData.amenities.includes(amenity)} onChange={() => toggleAmenity(amenity)} />
                        </label>
                    ))}
                </div>
            </div>

            {/* Basement Details (Checkbox Grid + Custom) */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Layers size={16} /> Basement Extras
                </h3>
                
                {/* Custom Input */}
                <div className="flex gap-2 mb-2">
                    <input 
                        type="text" 
                        value={customBasement}
                        onChange={(e) => setCustomBasement(e.target.value)}
                        onKeyDown={addCustomBasementItem}
                        placeholder="Add basement extra..." 
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-green-500"
                    />
                    <button 
                        type="button" 
                        onClick={addCustomBasementItem}
                        className="px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                    >
                        <Plus size={18} />
                    </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[...new Set([...BASEMENT_OPTIONS, ...formData.basementDetails])].map(item => (
                        <label key={item} className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${formData.basementDetails.includes(item) ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-100 text-slate-600 hover:bg-gray-100'}`}>
                            <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${formData.basementDetails.includes(item) ? 'bg-green-600 border-green-600' : 'bg-white border-gray-300'}`}>
                                {formData.basementDetails.includes(item) && <Check size={12} className="text-white" />}
                            </div>
                            <span className="text-sm font-medium truncate" title={item}>{item}</span>
                            <input type="checkbox" className="hidden" checked={formData.basementDetails.includes(item)} onChange={() => toggleBasementDetail(item)} />
                        </label>
                    ))}
                </div>
            </div>

            {/* Property Highlights Selection */}
            {highlightCandidates.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-gray-100 animate-in fade-in">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                            <Sparkles size={16} className="text-yellow-500" /> Property Highlights
                        </h3>
                        <span className="text-xs text-gray-400">{formData.highlights.length} Selected</span>
                    </div>
                    <p className="text-xs text-gray-500">Select the top features to display prominently on the listing page. These are drawn from your selections above.</p>
                    
                    <div className="flex flex-wrap gap-2">
                        {highlightCandidates.map(item => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => toggleHighlight(item)}
                                className={`px-3 py-1.5 rounded-full text-sm font-bold border transition-all flex items-center gap-2 ${
                                    formData.highlights.includes(item) 
                                    ? 'bg-yellow-50 border-yellow-300 text-yellow-800' 
                                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                                }`}
                            >
                                {formData.highlights.includes(item) && <Star size={12} className="fill-yellow-600 text-yellow-600" />}
                                {item}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Description */}
            <div className="pt-4 border-t border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Describe the key features..."></textarea>
            </div>

            {/* Media Section */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
               <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Film size={16} /> Premium Content
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Matterport / 3D Tour URL</label>
                  <input name="matterportUrl" value={formData.matterportUrl} onChange={handleChange} type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://my.matterport.com/show/?m=..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Video Tour URL (YouTube/Vimeo)</label>
                  <input name="videoUrl" value={formData.videoUrl} onChange={handleChange} type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://youtube.com/embed/..." />
                  <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                      <span className="font-bold text-orange-600">Tip:</span> We'll auto-convert standard and unlisted YouTube links for you.
                  </p>
                </div>
              </div>
              
              {/* Image Upload Area */}
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Property Images</label>
                  <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileSelect} 
                  />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-100 transition-colors cursor-pointer relative"
                  >
                    {uploading ? (
                        <div className="flex flex-col items-center">
                            <Loader2 className="animate-spin text-blue-600 mb-2" />
                            <p className="text-sm text-gray-500">Processing images...</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            <Upload className="mx-auto h-10 w-10 text-gray-400 mb-3" />
                            <p className="text-sm font-bold text-slate-700">Click to upload photos</p>
                            <p className="text-xs text-gray-500 mt-1">Select from your device</p>
                        </div>
                    )}
                  </div>

                  {/* Image Previews */}
                  {images.length > 0 && (
                      <div className="grid grid-cols-4 gap-2 mt-4 animate-in fade-in">
                          {images.map((img, idx) => (
                              <div key={idx} className="relative aspect-square group rounded-lg overflow-hidden border border-gray-200">
                                  <img src={img} className="w-full h-full object-cover" alt={`Preview ${idx}`} />
                                  <button 
                                    type="button"
                                    onClick={() => removeImage(idx)}
                                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                      <Trash2 size={12} />
                                  </button>
                                  {idx === 0 && (
                                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] text-center py-1">Main Cover</div>
                                  )}
                              </div>
                          ))}
                      </div>
                  )}
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          <button onClick={onClose} type="button" className="px-6 py-3 rounded-lg text-slate-700 font-medium hover:bg-gray-200 transition-colors">Cancel</button>
          <button 
            form="create-listing-form"
            type="submit" 
            disabled={loading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin" /> : <><Check size={20} /> {initialData ? 'Save Changes' : 'Publish Listing'}</>}
          </button>
        </div>
      </div>
    </div>
  );
};