import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';

import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { demoLogin } from '../api/client';
import { demoEmail, demoPassword } from '../demo/seed';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/auth.store';
import bannerImg from '../assets/demo-banner.webp';
import logoImg from '../assets/demo-logo.png';

const loginSchema = z.object({
  email: z.string().min(1, 'El usuario es requerido'),
  password: z.string().min(6, 'Contraseña requerida'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const enterDashboard = ({ access_token, user }: ReturnType<typeof demoLogin>) => {
    setAuth(access_token, user);
    useAuthStore.getState().acceptLegalTerms();
    void router.navigate({ to: '/', replace: true });
  };

  const onSubmit = async (data: LoginForm) => {
    try {
      setGlobalError(null);
      enterDashboard(await authApi.login(data));
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : 'No se pudo abrir la demo');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center overflow-hidden">
      {/* Fondo de pantalla completa al 100% real sin recortes ni degradados opacos */}
      <img
        src={bannerImg}
        alt="InciNet Centro Integral de Seguridad"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      {/* Tinte mínimo para que los textos sean legibles sin tapar la imagen */}
      <div className="absolute inset-0 bg-black/25 pointer-events-none" />

      {/* Formulario de Login 100% superpuesto sobre la imagen */}
      <div className="relative z-10 w-full lg:w-[28%] xl:w-[24%] min-w-0 max-w-[440px] min-h-screen flex flex-col justify-center px-8 sm:px-12 bg-transparent">
        <div className="w-full">
          <div className="mb-6 flex flex-col items-center">
            <img
              src={logoImg}
              alt="InciNet"
              className="w-56 sm:w-64 h-auto object-contain drop-shadow-[0_0_25px_rgba(34,211,238,0.45)] mb-3"
            />
            <p className="text-xs sm:text-sm text-gray-300 drop-shadow text-center">
              Demostración con datos ficticios.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Usuario"
              type="text"
              id="login-username"
              autoComplete="off"
              placeholder="admin"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              id="login-password"
              autoComplete="off"
              placeholder="············"
              error={errors.password?.message}
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="min-h-6 min-w-6 p-1 text-gray-400 hover:text-white focus:outline-none transition-colors cursor-pointer"
                  title={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                  aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register('password')}
            />


            {globalError && (
              <div className="p-3 rounded bg-[#DC4C3E]/30 border border-[#DC4C3E]/50 text-white text-xs text-center font-mono backdrop-blur-sm">
                {globalError}
              </div>
            )}

            <p className="text-xs text-gray-300">Credenciales demo: {demoEmail} / {demoPassword}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" className="flex-1" isLoading={isSubmitting}>Acceder al panel</Button>
              <Button type="button" variant="secondary" className="flex-1" onClick={() => enterDashboard(demoLogin())}>Acceder como administrador</Button>
            </div>
          </form>

          <div className="mt-10 text-center">
            <p className="text-[10px] text-gray-400 font-mono tracking-wider drop-shadow">
              ZEROCODE DEVOPS &copy; {new Date().getFullYear()} - DEMO LOCAL
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
