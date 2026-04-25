import React from 'react';
import { Globe, LogIn } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';

const Header = () => {
    const login = useGoogleLogin({
        onSuccess: tokenResponse => console.log(tokenResponse),
        onError: () => console.log('Login Failed'),
    });

    return (
        <header className="flex justify-between items-center p-6 w-full absolute top-0 left-0 z-50">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-fin-accent flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <Globe className="text-white w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">World of Money</h1>
                    <p className="text-xs text-slate-400 font-medium tracking-wider uppercase">Global Currency Viz</p>
                </div>
            </div>

            <button 
                onClick={() => login()}
                className="glass-panel px-5 py-2.5 flex items-center gap-2 hover:bg-slate-800/80 transition-colors duration-200"
            >
                <LogIn className="w-4 h-4 text-fin-accent" />
                <span className="text-sm font-semibold">Sign In</span>
            </button>
        </header>
    );
};

export default Header;
