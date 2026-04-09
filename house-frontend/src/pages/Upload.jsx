import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
    Upload as UploadIcon,
    ShieldCheck,
    FileText,
    Bed,
    Bath,
    Move,
    MapPin,
    DollarSign,
    Sparkles,
    Phone,
    CheckCircle
} from 'lucide-react';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationMarker = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });

    return position === null ? null : (
        <Marker position={position} />
    );
};

const Upload = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        bedrooms: "",
        bathrooms: "",
        area_sqft: "",
        zipcode: "",
        town: "",
        county: "",
        latitude: -1.286389, // Default to Nairobi
        longitude: 36.817223,
        price: "",
        landlord_phone: "",
        house_type: "House",
        description: "",
        image: null,
        bedroom_image: null,
        kitchen_image: null,
        bathroom_image: null,
        legal_doc: null
    });
    const [markerPos, setMarkerPos] = useState({ lat: -1.286389, lng: 36.817223 });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e, field) => {
        setFormData(prev => ({ ...prev, [field]: e.target.files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Manual validation for hidden file inputs
        if (!formData.image) {
            alert("Please select a showcase image for your property.");
            return;
        }
        if (!formData.legal_doc) {
            alert("Proof of ownership (Legal Document) is required.");
            return;
        }

        setLoading(true);

        try {
            const data = new FormData();
            data.append('title', formData.house_type + " in " + (formData.town || "Nairobi"));
            data.append('bedrooms', formData.bedrooms);
            data.append('bathrooms', formData.bathrooms);
            data.append('area_sqft', formData.area_sqft);
            data.append('zipcode', formData.zipcode);
            data.append('town', formData.town);
            data.append('county', formData.county);
            data.append('latitude', markerPos.lat);
            data.append('longitude', markerPos.lng);
            data.append('price', formData.price);
            data.append('landlord_phone', formData.landlord_phone);
            data.append('house_type', formData.house_type);
            data.append('description', formData.description);
            data.append('image', formData.image);
            
            // Map room images to dynamic backend fields (extra_images, extra_labels)
            if (formData.bedroom_image) {
                data.append('extra_images', formData.bedroom_image);
                data.append('extra_labels', 'Bedroom 1|Bedroom');
            }
            if (formData.kitchen_image) {
                data.append('extra_images', formData.kitchen_image);
                data.append('extra_labels', 'Kitchen 1|Kitchen');
            }
            if (formData.bathroom_image) {
                data.append('extra_images', formData.bathroom_image);
                data.append('extra_labels', 'Bathroom 1|Bathroom');
            }
            
            data.append('legal_doc', formData.legal_doc);

            const token = localStorage.getItem('token');
            await axios.post('/api/houses/upload', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            navigate('/dashboard'); // Go to dashboard after upload
        } catch (error) {
            console.error("Error uploading house:", error.response?.data || error.message);
            const errorMsg = error.response?.data?.detail || "Upload failed. Please check your data and backend status.";
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto py-12">
            <div className="text-center mb-16">
                <h1 className="text-6xl font-black text-gray-900 font-serif italic tracking-tighter mb-4">List Your Masterpiece</h1>
                <p className="text-xl text-gray-400 font-medium uppercase tracking-tight">Expand Your Portfolio in the DreamHome Community</p>
            </div>

            <form onSubmit={handleSubmit} className="grid lg:grid-cols-5 gap-12">

                {/* Visuals & Docs (Left Column) */}
                <div className="lg:col-span-2 space-y-12">
                    <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <UploadIcon className="w-32 h-32" />
                        </div>
                        <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#8B5FBF] mb-8 italic">1. Portfolio Visuals</h2>

                        <div className="space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">Main Showcase Image</label>
                                <label className="flex flex-col items-center justify-center w-full h-80 border-2 border-gray-100 border-dashed rounded-[2.5rem] cursor-pointer bg-gray-50/50 hover:bg-white hover:border-[#8B5FBF]/50 transition-all group overflow-hidden relative">
                                    {formData.image ? (
                                        <div className="absolute inset-0">
                                            <img src={URL.createObjectURL(formData.image)} className="w-full h-full object-cover opacity-40" alt="Preview" />
                                            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                                <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-xl">
                                                    <p className="text-xs font-black text-gray-900 uppercase tracking-widest truncate max-w-[150px]">{formData.image.name}</p>
                                                    <p className="text-[10px] text-[#8B5FBF] font-bold mt-1">Tap to Replace</p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-8">
                                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-inner mb-6 transition-transform group-hover:scale-110 duration-500">
                                                <UploadIcon className="w-6 h-6 text-[#8B5FBF]" />
                                            </div>
                                            <p className="mb-2 text-sm text-gray-500 font-black uppercase tracking-widest">Select Visual</p>
                                            <p className="text-[10px] text-gray-400 font-medium">Ultra High Res Preferred (5MB max)</p>
                                        </div>
                                    )}
                                    <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'image')} accept="image/*" />
                                </label>
                            </div>

                            {/* Additional Images */}
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Additional Room Images (Optional)</h3>

                                {/* Bedroom Image */}
                                <div>
                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2 text-center">Bedroom</label>
                                    <label className="flex flex-col items-center justify-center w-full h-32 border border-gray-100 border-dashed rounded-2xl cursor-pointer bg-gray-50/50 hover:bg-white hover:border-[#8B5FBF]/50 transition-all group">
                                        {formData.bedroom_image ? (
                                            <div className="text-center">
                                                <p className="text-[10px] font-black text-gray-900 truncate max-w-[120px]">{formData.bedroom_image.name}</p>
                                                <p className="text-[8px] text-[#8B5FBF] font-bold mt-1">✓ Added</p>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <UploadIcon className="w-4 h-4 text-[#8B5FBF] mx-auto mb-1" />
                                                <p className="text-[9px] text-gray-500 font-bold">Add Bedroom Photo</p>
                                            </div>
                                        )}
                                        <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'bedroom_image')} accept="image/*" />
                                    </label>
                                </div>

                                {/* Kitchen Image */}
                                <div>
                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2 text-center">Kitchen</label>
                                    <label className="flex flex-col items-center justify-center w-full h-32 border border-gray-100 border-dashed rounded-2xl cursor-pointer bg-gray-50/50 hover:bg-white hover:border-[#6FA86B]/50 transition-all group">
                                        {formData.kitchen_image ? (
                                            <div className="text-center">
                                                <p className="text-[10px] font-black text-gray-900 truncate max-w-[120px]">{formData.kitchen_image.name}</p>
                                                <p className="text-[8px] text-[#6FA86B] font-bold mt-1">✓ Added</p>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <UploadIcon className="w-4 h-4 text-[#6FA86B] mx-auto mb-1" />
                                                <p className="text-[9px] text-gray-500 font-bold">Add Kitchen Photo</p>
                                            </div>
                                        )}
                                        <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'kitchen_image')} accept="image/*" />
                                    </label>
                                </div>

                                {/* Bathroom Image */}
                                <div>
                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2 text-center">Bathroom</label>
                                    <label className="flex flex-col items-center justify-center w-full h-32 border border-gray-100 border-dashed rounded-2xl cursor-pointer bg-gray-50/50 hover:bg-white hover:border-[#C8B6D6]/50 transition-all group">
                                        {formData.bathroom_image ? (
                                            <div className="text-center">
                                                <p className="text-[10px] font-black text-gray-900 truncate max-w-[120px]">{formData.bathroom_image.name}</p>
                                                <p className="text-[8px] text-[#C8B6D6] font-bold mt-1">✓ Added</p>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <UploadIcon className="w-4 h-4 text-[#C8B6D6] mx-auto mb-1" />
                                                <p className="text-[9px] text-gray-500 font-bold">Add Bathroom Photo</p>
                                            </div>
                                        )}
                                        <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'bathroom_image')} accept="image/*" />
                                    </label>
                                </div>
                            </div>

                            <div className="bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100">
                                <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                                    <ShieldCheck size={14} className="text-[#8B5FBF]" /> Legal Verification
                                </h2>
                                <div className="flex flex-col gap-4">
                                    <label className="cursor-pointer bg-white px-8 py-4 border border-gray-100 rounded-2xl shadow-sm text-xs font-black uppercase tracking-widest text-[#1c1917] hover:bg-gray-50 flex items-center justify-center gap-2 transition-all">
                                        <FileText className="w-4 h-4 text-[#8B5FBF]" /> {formData.legal_doc ? "Document Attached" : "Choose Ownership Proof"}
                                        <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'legal_doc')} accept=".pdf,image/*" />
                                    </label>
                                    {formData.legal_doc && <p className="text-[10px] text-green-600 font-black uppercase tracking-widest text-center">Verified Ready: {formData.legal_doc.name}</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Property Stats (Right Column) */}
                <div className="lg:col-span-3 space-y-12">
                    <div className="bg-white p-12 lg:p-16 rounded-[4rem] border border-gray-100 shadow-2xl">
                        <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#8B5FBF] mb-12 italic">2. Property Specifications</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Total Bedrooms</label>
                                <div className="relative group">
                                    <Bed className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="number" name="bedrooms" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="3" required value={formData.bedrooms} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Sanitary Units</label>
                                <div className="relative group">
                                    <Bath className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="number" name="bathrooms" step="0.5" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="2.5" required value={formData.bathrooms} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Living Area (SQFT)</label>
                                <div className="relative group">
                                    <Move className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="number" name="area_sqft" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="2500" required value={formData.area_sqft} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Search Zone (ZIP)</label>
                                <div className="relative group">
                                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="text" name="zipcode" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="00100" required value={formData.zipcode} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Town / Area</label>
                                <div className="relative group">
                                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="text" name="town" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="Nairobi GPO" value={formData.town} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">County</label>
                                <div className="relative group">
                                    <ShieldCheck className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="text" name="county" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="Nairobi" value={formData.county} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pin Property Location (Latitude: {markerPos.lat.toFixed(4)}, Longitude: {markerPos.lng.toFixed(4)})</label>
                                <div className="h-80 w-full rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-gray-100 relative z-0">
                                    <MapContainer center={[-1.286389, 36.817223]} zoom={13} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        />
                                        <LocationMarker position={markerPos} setPosition={setMarkerPos} />
                                    </MapContainer>
                                </div>
                                <p className="text-[10px] text-gray-400 font-medium italic opacity-60 text-center">Tap the map to set the exact pin for navigation and nearby discovery.</p>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Property Type</label>
                                <div className="relative group">
                                    <select
                                        name="house_type"
                                        className="w-full px-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black appearance-none cursor-pointer"
                                        required
                                        value={formData.house_type}
                                        onChange={handleChange}
                                    >
                                        <option value="House">House</option>
                                        <option value="Bedsitter">Bedsitter</option>
                                        <option value="Single Room">Single Room</option>
                                        <option value="Apartment">Apartment</option>
                                    </select>
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg className="w-4 h-4 text-[#8B5FBF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-4 mt-6">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Market Listing Price ($)</label>
                                <div className="relative group">
                                    <DollarSign className="absolute left-8 top-1/2 -translate-y-1/2 w-8 h-8 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="number" name="price" className="w-full pl-20 pr-10 py-8 bg-[#1c1917] text-white rounded-[2rem] focus:outline-none ring-offset-4 ring-[#8B5FBF]/20 focus:ring-4 transition-all text-4xl font-serif italic tracking-tighter" placeholder="500,000" required value={formData.price} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-4 mt-6">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Property Narrative (Discovery Soul)</label>
                                <div className="relative group">
                                    <Sparkles className="absolute left-6 top-6 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <textarea
                                        name="description"
                                        rows="4"
                                        className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-medium text-sm leading-relaxed"
                                        placeholder="Describe the soul of this sanctuary... (e.g. 'Minimalist concrete villa with seamless indoor-outdoor flow and panoramic sunset vistas')"
                                        required
                                        value={formData.description}
                                        onChange={handleChange}
                                    ></textarea>
                                </div>
                                <p className="text-[10px] text-gray-400 font-medium italic opacity-60">This narrative powers our AI Discovery engine. Use architectural and lifestyle keywords.</p>
                            </div>

                            <div className="md:col-span-2 space-y-4 mt-6">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Verified Contact Line</label>
                                <div className="relative group">
                                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5FBF] transition-colors group-focus-within:text-black" />
                                    <input type="tel" name="landlord_phone" className="w-full pl-16 pr-8 py-5 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:bg-white focus:border-[#8B5FBF]/30 transition-all font-black" placeholder="+1 234 567 890" required value={formData.landlord_phone} onChange={handleChange} />
                                </div>
                                <p className="text-[10px] text-gray-400 font-medium italic opacity-60">This remains encrypted until a matched seeker is verified by the community.</p>
                            </div>
                        </div>

                        <div className="mt-16">
                            <button
                                type="submit"
                                disabled={loading}
                                className="group w-full py-8 bg-gray-900 text-white rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] hover:shadow-[#8B5FBF]/30 hover:bg-[#8B5FBF] transition-all duration-500 font-black uppercase tracking-[0.3em] overflow-hidden relative"
                            >
                                <span className={`flex items-center justify-center gap-4 transition-transform duration-500 ${loading ? 'translate-y-20' : ''}`}>
                                    Deploy Verified Listing
                                    <CheckCircle className="w-6 h-6" />
                                </span>
                                {loading && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                                    </div>
                                )}
                            </button>
                            <p className="mt-6 text-center text-[10px] font-black text-gray-300 uppercase tracking-widest opacity-40 italic">By clicking deploy, you enter the DreamHome verified circle. Accuracy is mandatory.</p>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Upload;

