import React from 'react';
import { Card } from '../components/Common';
import { HelpCircle, BookOpen, Mail, Phone, Globe, Shield, Leaf, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const HelpPage: React.FC = () => {
    const faqs = [
        {
            q: "Comment ajouter une nouvelle culture ?",
            a: "Rendez-vous dans la section 'Cultures' et cliquez sur le bouton '+ Nouvelle Culture'. Remplissez les informations requises (nom, variété, surface, etc.) puis validez."
        },
        {
            q: "Comment saisir les coûts de production ?",
            a: "Depuis la page 'Coûts', sélectionnez une culture, puis cliquez sur 'Nouvelle Dépense'. Vous pouvez catégoriser vos dépenses et même prélever depuis votre stock existant."
        },
        {
            q: "Comment fonctionne le pointage des travailleurs ?",
            a: "Dans la section 'Main-d'œuvre', onglet 'Pointage Intelligent', cochez les travailleurs présents, définissez le salaire journalier et la parcelle, puis validez."
        },
        {
            q: "Comment suivre l'irrigation ?",
            a: "La page 'Irrigation' vous permet d'enregistrer chaque session d'arrosage avec le volume d'eau, la durée et le coût énergétique associé."
        },
        {
            q: "Comment exporter mes données ?",
            a: "Sur les pages Coûts, Irrigation, Main-d'œuvre et Analyse, vous trouverez des boutons d'export PDF et Excel pour télécharger vos rapports."
        },
        {
            q: "Comment gérer mon stock ?",
            a: "La page 'Stock' (Inventaire) vous permet d'ajouter, modifier et suivre tous vos intrants. Un système d'alertes vous prévient en cas de stock bas ou de produits expirés."
        }
    ];

    return (
        <div className="space-y-10 pb-20 animate-fade-in">
            {/* Header */}
            <div className="text-center py-12">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-20 h-20 bg-[#00DDAA]/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-[#00DDAA]/20"
                >
                    <HelpCircle className="text-[#00DDAA] w-10 h-10" />
                </motion.div>
                <h1 className="text-4xl font-black text-white tracking-tight">Aide & Informations</h1>
                    Bienvenue dans le centre d'aide d'AgriCoste. Retrouvez ici toutes les informations pour utiliser l'application efficacement.
            </div>

            {/* About Section */}
            <Card className="p-8 border-white/5">
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-[#00DDAA]/10 rounded-2xl flex items-center justify-center flex-shrink-0 border border-[#00DDAA]/20">
                        <Leaf className="text-[#00DDAA] w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tight mb-3">À propos d'AgriCoste</h2>
                        <p className="text-slate-400 leading-relaxed mb-4">
                            <strong className="text-white">AgriCoste</strong> est un outil d'aide à la décision conçu pour les exploitations agricoles.
                            Il permet de suivre en temps réel les coûts de production, la main-d'œuvre, l'irrigation et les stocks,
                            afin d'optimiser la rentabilité de vos cultures.
                        </p>
                        <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-500">
                            <span className="px-3 py-1 bg-white/5 rounded-lg border border-white/5">Version 1.0.0</span>
                            <span className="px-3 py-1 bg-white/5 rounded-lg border border-white/5">© 2025 AgriCoste</span>
                            <span className="px-3 py-1 bg-white/5 rounded-lg border border-white/5">Intelligence Agricole</span>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Features Grid */}
            <div>
                <h2 className="text-xl font-black text-white tracking-tight mb-6 flex items-center gap-3">
                    <BookOpen size={20} className="text-[#00DDAA]" />
                    Fonctionnalités principales
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                        { title: 'Tableau de bord', desc: 'Vue synthétique de vos KPI et alertes en temps réel', icon: '📊' },
                        { title: 'Gestion des cultures', desc: 'Créez et suivez vos parcelles avec coordonnées GPS', icon: '🌱' },
                        { title: 'Suivi des coûts', desc: 'Catégorisez et analysez toutes vos dépenses', icon: '💰' },
                        { title: 'Main-d\'œuvre', desc: 'Pointage intelligent et suivi des salaires', icon: '👷' },
                        { title: 'Irrigation', desc: 'Suivez votre consommation d\'eau et coûts d\'énergie', icon: '💧' },
                        { title: 'Stock & Inventaire', desc: 'Gérez vos intrants avec alertes de seuil', icon: '📦' },
                        { title: 'Analyse & Rapports', desc: 'Rapports PDF/Excel et graphiques détaillés', icon: '📈' },
                        { title: 'Carte des parcelles', desc: 'Visualisation géographique de vos exploitations', icon: '🗺️' },
                        { title: 'Journal d\'audit', desc: 'Traçabilité complète de toutes les opérations', icon: '📋' },
                    ].map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            <Card className="p-5 hover:border-[#00DDAA]/20 transition-all group cursor-default h-full">
                                <div className="text-2xl mb-3">{feature.icon}</div>
                                <h3 className="font-black text-white text-sm mb-1 group-hover:text-[#00DDAA] transition-colors">{feature.title}</h3>
                                <p className="text-xs text-slate-500 leading-relaxed">{feature.desc}</p>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* FAQ */}
            <div>
                <h2 className="text-xl font-black text-white tracking-tight mb-6 flex items-center gap-3">
                    <HelpCircle size={20} className="text-[#00DDAA]" />
                    Questions fréquentes
                </h2>
                <div className="space-y-4">
                    {faqs.map((faq, i) => (
                        <Card key={i} className="p-6 hover:border-[#00DDAA]/20 transition-all">
                            <h3 className="font-black text-white mb-2 flex items-center gap-2">
                                <ArrowRight size={14} className="text-[#00DDAA]" />
                                {faq.q}
                            </h3>
                            <p className="text-sm text-slate-400 leading-relaxed ml-6">{faq.a}</p>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Contact Support */}
            <Card className="p-8 bg-gradient-to-br from-[#00DDAA]/5 to-transparent border-[#00DDAA]/10">
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-[#00DDAA]/10 rounded-2xl flex items-center justify-center flex-shrink-0 border border-[#00DDAA]/20">
                        <Mail className="text-[#00DDAA] w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight mb-3">Besoin d'aide supplémentaire ?</h2>
                        <p className="text-slate-400 text-sm mb-6">
                            Notre équipe est à votre disposition pour répondre à toutes vos questions.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Mail size={16} className="text-[#00DDAA]" />
                                <span className="font-bold">support@rivulis.com</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Phone size={16} className="text-[#00DDAA]" />
                                <span className="font-bold">+212 5XX-XXXXXX</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Globe size={16} className="text-[#00DDAA]" />
                                <span className="font-bold">www.rivulis.com</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Legal */}
            <div className="text-center pt-4 pb-8 space-y-2">
                <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
                    <Shield size={12} />
                    <span>Vos données sont stockées de manière sécurisée et ne sont jamais partagées avec des tiers.</span>
                </div>
                <p className="text-[10px] text-slate-700 uppercase tracking-widest font-bold">
                    AgriCoste · Intelligence Agricole · © 2025
                </p>
            </div>
        </div>
    );
};

export default HelpPage;
