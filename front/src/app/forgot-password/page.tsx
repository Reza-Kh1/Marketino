import { Suspense } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import OtpPage from "./OtpPage";

export default async function page() {
    return (
        <Suspense fallback={
            <div className="min-h-[80vh] flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <div className="min-h-[80vh] flex flex-col items-center justify-center px-3 sm:px-4 py-8 sm:py-12">
                <div className="text-center mb-6 sm:mb-8">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-linear-to-br from-violet-500 to-blue-500 flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
                        <Lock className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                    </div>
                    <h1 className="text-lg sm:text-xl font-black">بازیابی رمز فراموش شده</h1>
                </div>
                <OtpPage />
            </div>
        </Suspense>
    );
}