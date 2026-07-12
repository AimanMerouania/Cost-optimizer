import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Sprout, DollarSign, LayoutDashboard, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import { useNavigate, useLocation } from 'react-router-dom';

const steps = [
    {
        id: 'welcome',
        title: 'Bienvenue sur Rivulis Cost Optimizer',
        content: 'Découvrez comment piloter la rentabilité de votre exploitation agricole avec précision. Suivez le guide !',
        icon: LayoutDashboard,
        actionLabel: 'Commencer',
        path: '/'
    },
    {
        id: 'crops',
        title: '1. Créez vos Cultures',
        content: 'Dans la section "Cultures", commencez par déclarer vos parcelles, les variétés plantées et les rendements espérés.',
        icon: Sprout,
        actionLabel: 'Suivant',
        path: '/crops'
    },
    {
        id: 'costs',
        title: '2. Enregistrez vos Coûts',
        content: 'Saisissez vos dépenses (Engrais, Semences, Énergie...) dans la section "Coûts" pour suivre votre budget en temps réel.',
        icon: DollarSign,
        actionLabel: 'Terminer',
        path: '/costs'
    }
];

const OnboardingWizard = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const hasSeen = localStorage.getItem('rivulis_onboarding_completed');
        if (!hasSeen) {
            // Small delay to let the app load
            setTimeout(() => setIsVisible(true), 1500);
        }
    }, []);

    // Sync step with route changes if needed, but here we drive the route from the wizard
    useEffect(() => {
        const stepIndex = steps.findIndex(s => s.path === location.pathname);
        if (stepIndex !== -1 && isVisible) {
            setCurrentStep(stepIndex);
        }
    }, [location.pathname, isVisible]);

    const dismiss = () => {
        setIsVisible(false);
        localStorage.setItem('rivulis_onboarding_completed', 'true');
        navigate('/'); // Go back to dashboard if dismissed
    };

    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            const next = currentStep + 1;
            navigate(steps[next].path);
        } else {
            setIsVisible(false);
            localStorage.setItem('rivulis_onboarding_completed', 'true');
            navigate('/');
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            const prev = currentStep - 1;
            navigate(steps[prev].path);
        }
    }

    if (!isVisible) return null;

    const step = steps[currentStep];
    const Icon = step.icon;

    return (
        <AnimatePresence mode="wait">
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-none">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
                />
                <motion.div
                    key={step.id}
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: -20 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="relative bg-[#1A1D23] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden pointer-events-auto"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                        <motion.div 
                            className="h-full bg-[#00DDAA]" 
                            initial={{ width: `${(currentStep / steps.length) * 100}%` }}
                            animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                    
                    <button onClick={dismiss} className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors bg-white/5 rounded-full z-10">
                        <X size={16} />
                    </button>

                    <div className="pt-4 flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-[#00DDAA]/10 rounded-3xl flex items-center justify-center mb-6 border border-[#00DDAA]/20">
                            <Icon size={36} className="text-[#00DDAA]" />
                        </div>
                        <h3 className="text-2xl font-black text-white tracking-tight mb-4">{step.title}</h3>
                        <p className="text-slate-400 font-medium leading-relaxed mb-8">{step.content}</p>

                        <div className="flex w-full gap-4">
                            {currentStep > 0 && (
                                <button
                                    onClick={prevStep}
                                    className="px-6 py-4 rounded-xl font-bold text-slate-400 bg-white/5 hover:bg-white/10 transition-colors"
                                >
                                    Retour
                                </button>
                            )}
                            <button
                                onClick={nextStep}
                                className={clsx(
                                    "flex-1 py-4 bg-[#00DDAA] text-[#0B0E14] font-black uppercase tracking-widest text-xs rounded-xl shadow-lg shadow-[#00DDAA]/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2",
                                    currentStep === 0 && "w-full"
                                )}
                            >
                                {step.actionLabel}
                                {currentStep === steps.length - 1 ? <CheckCircle2 size={16} /> : <ChevronRight size={16} />}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default OnboardingWizard;
