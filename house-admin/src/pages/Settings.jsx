import { Sliders, ToggleLeft } from 'lucide-react';

const Settings = () => {
    return (
        <div>
            <header className="mb-10">
                <h1 className="text-3xl font-extrabold text-stone-100 tracking-tight font-serif mb-2">System Configuration</h1>
                <p className="text-sm font-medium text-stone-500 uppercase tracking-widest">Global Parameters & Toggles</p>
            </header>

            <div className="bg-[#1c1917] border border-[#292524] rounded-2xl p-8 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Sliders size={120} className="text-[#a88a6d]" />
                </div>

                <h3 className="text-lg font-bold text-stone-200 mb-6 font-serif">Core Platform Rules</h3>

                <div className="space-y-6 max-w-2xl relative z-10">
                    <div className="flex items-center justify-between p-4 bg-[#0c0a09] border border-[#292524] rounded-xl">
                        <div>
                            <p className="font-bold text-stone-300 text-sm">Auto-Approve Listings</p>
                            <p className="text-[10px] text-stone-500 uppercase tracking-wide">Bypass admin review queue</p>
                        </div>
                        <div className="text-stone-600">
                            <ToggleLeft size={32} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#0c0a09] border border-[#292524] rounded-xl opacity-50 cursor-not-allowed">
                        <div>
                            <p className="font-bold text-stone-300 text-sm">Landlord Verification Requirement</p>
                            <p className="text-[10px] text-stone-500 uppercase tracking-wide">Mandatory ID checks</p>
                        </div>
                        <div className="text-[#a88a6d]">
                            <ToggleLeft size={32} className="rotate-180" />
                        </div>
                    </div>
                </div>
            </div>

            <p className="text-xs text-stone-600 font-mono">
                Configuration locked by Super Admin. Contact IT for changes.
            </p>
        </div>
    );
};

export default Settings;
