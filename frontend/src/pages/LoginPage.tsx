import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/Common';
import api from '../api/api';
import { Leaf, LogIn } from 'lucide-react';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login, logout } = useAuth();
    const navigate = useNavigate();

    // Clear any existing tokens when visiting login page
    React.useEffect(() => {
        logout(); // Clear context state
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', { email, password });
            login(response.data);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-[#00DDAA] rounded-2xl shadow-xl shadow-[#00DDAA]/30 mb-4 transform hover:rotate-12 transition-transform">
                        <Leaf className="text-[#0F1115] w-10 h-10" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">AgriCoste</h1>
                    <p className="text-slate-400 mt-2">Outil d'aide à la décision pour les coûts d'irrigation et de production</p>
                </div>

                <Card className="shadow-2xl border-white/10 bg-[#1A1D23] backdrop-blur-xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <h2 className="text-xl font-bold text-white">Se connecter</h2>
                            <p className="text-sm text-slate-400">Heureux de vous revoir !</p>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-medium animate-pulse">
                                {error}
                            </div>
                        )}

                        <Input
                            label="Email"
                            type="email"
                            placeholder="votre@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <Input
                            label="Mot de passe"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <div className="flex justify-end -mt-2">
                            <button
                                type="button"
                                onClick={() => alert('Veuillez contacter l\'administrateur pour réinitialiser votre mot de passe.')}
                                className="text-xs text-[#00DDAA] hover:underline underline-offset-4 font-medium"
                            >
                                Mot de passe oublié ?
                            </button>
                        </div>

                        <Button
                            type="submit"
                            className="w-full py-3 mt-2"
                            isLoading={isLoading}
                        >
                            <LogIn className="w-5 h-5" />
                            Se connecter
                        </Button>

                        <div className="text-center pt-4 border-t border-white/10">
                            <p className="text-sm text-slate-400">
                                Pas encore de compte ?{' '}
                                <Link to="/register" className="text-[#00DDAA] font-bold hover:underline underline-offset-4">
                                    S'inscrire gratuitement
                                </Link>
                            </p>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default LoginPage;
