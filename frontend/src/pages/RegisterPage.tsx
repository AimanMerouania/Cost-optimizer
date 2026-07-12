import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/Common';
import api from '../api/api';
import { Leaf, UserPlus } from 'lucide-react';

const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phoneNumber: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/register', formData);
            login(response.data);
            navigate('/');
        } catch (err: any) {
            console.error("Registration Error:", err);
            let msg = 'Une erreur est survenue lors de l\'inscription';

            if (err.response) {
                // Server responded
                if (err.response.data) {
                    if (err.response.data.message) {
                        msg = err.response.data.message;
                    }
                    if (err.response.data.errors && Array.isArray(err.response.data.errors)) {
                        msg = err.response.data.errors.map((e: any) => e.defaultMessage).join(', ');
                    }
                }
            } else if (err.request) {
                // Request made but no response (Network Error)
                msg = "Impossible de contacter le serveur. Le backend est-il démarré ?";
            }

            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-[#00DDAA] rounded-2xl shadow-xl shadow-[#00DDAA]/30 mb-4">
                        <Leaf className="text-[#0F1115] w-10 h-10" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">AgriCoste</h1>
                    <p className="text-slate-400 mt-2">Outil d'aide à la décision pour les coûts d'irrigation et de production</p>
                </div>

                <Card className="shadow-2xl border-white/10 bg-[#1A1D23] backdrop-blur-xl">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                name="firstName"
                                label="Prénom"
                                placeholder="Jean"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                name="lastName"
                                label="Nom"
                                placeholder="Dupont"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <Input
                            name="email"
                            label="Email"
                            type="email"
                            placeholder="jean.dupont@agri.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                        <Input
                            name="password"
                            label="Mot de passe"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                        <Input
                            name="phoneNumber"
                            label="Téléphone (Optionnel)"
                            placeholder="+33 6 00 00 00 00"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                        />

                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-medium">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full py-3 mt-4"
                            isLoading={isLoading}
                        >
                            <UserPlus className="w-5 h-5" />
                            Créer mon compte
                        </Button>

                        <div className="text-center pt-4 border-t border-white/10">
                            <p className="text-sm text-slate-400">
                                Déjà un compte ?{' '}
                                <Link to="/login" className="text-[#00DDAA] font-bold hover:underline">
                                    Se connecter
                                </Link>
                            </p>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default RegisterPage;
