import { motion } from "framer-motion";

const HouseCardSkeleton = () => {
    return (
        <div className="bg-white rounded-2xl overflow-hidden border border-stone-100 shadow-sm animate-pulse">
            <div className="aspect-square bg-stone-100 w-full" />
            <div className="p-5 space-y-4">
                <div className="space-y-2">
                    <div className="h-5 bg-stone-100 rounded-md w-3/4" />
                    <div className="h-3 bg-stone-50 rounded-md w-1/2" />
                </div>
                <div className="flex gap-4 py-3 border-y border-stone-50">
                    <div className="h-4 bg-stone-50 rounded-md w-8" />
                    <div className="h-4 bg-stone-50 rounded-md w-8" />
                    <div className="h-4 bg-stone-50 rounded-md w-12" />
                </div>
                <div className="h-6 bg-stone-100 rounded-md w-1/3" />
            </div>
        </div>
    );
};

export default HouseCardSkeleton;
