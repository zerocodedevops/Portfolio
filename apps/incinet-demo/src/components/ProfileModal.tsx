import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { X, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { adminApi } from '../api/incidents';
import { Button } from './ui/Button';
import { useAuthStore } from '../store/auth.store';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const user = useAuthStore((s) => s.user);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const changeMutation = useMutation({
    mutationFn: () => adminApi.changePassword(currentPassword, newPassword),
    onSuccess: (res: { message: string }) => {
      setSuccessMsg(res.message || 'Contraseña cambiada correctamente');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrorMsg('');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrorMsg(msg || 'Error al cambiar la contraseña');
      setSuccessMsg('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Las contraseñas nuevas no coinciden');
      return;
    }
    changeMutation.mutate();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-start p-6 border-b border-[#2A2D35]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#3B82C4]/20 border border-[#3B82C4]/40 rounded-xl">
              <Lock size={20} className="text-[#3B82C4]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#E4E6EB]">Mi Perfil</h2>
              <p className="text-xs text-[#8B8FA8]">{user?.name} · {user?.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#8B8FA8] hover:text-[#E4E6EB] transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {successMsg && (
            <div className="flex items-center gap-2.5 p-3.5 bg-[#4C9A6A]/15 border border-[#4C9A6A]/40 rounded-xl text-xs text-[#4C9A6A]">
              <ShieldCheck size={16} /> {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3.5 bg-[#DC4C3E]/15 border border-[#DC4C3E]/40 rounded-xl text-xs text-[#DC4C3E]">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#8B8FA8] uppercase tracking-wider mb-1.5">
              Contraseña Actual
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-3 text-sm text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4] pr-10"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B8FA8]">
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8B8FA8] uppercase tracking-wider mb-1.5">
              Nueva Contraseña
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-3 text-sm text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4] pr-10"
                placeholder="Mínimo 6 caracteres"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B8FA8]">
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8B8FA8] uppercase tracking-wider mb-1.5">
              Confirmar Nueva Contraseña
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className={`w-full bg-[#1E2126] border rounded-xl p-3 text-sm text-[#E4E6EB] placeholder-[#55596B] focus:outline-none ${
                confirmPassword && confirmPassword !== newPassword ? 'border-[#DC4C3E]' : 'border-[#2A2D35] focus:border-[#3B82C4]'
              }`}
              placeholder="Repite la nueva contraseña"
            />
            {confirmPassword && confirmPassword !== newPassword && (
              <p className="text-[10px] text-[#DC4C3E] mt-1">Las contraseñas no coinciden</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button>
            <Button variant="primary" type="submit" disabled={changeMutation.isPending}>
              {changeMutation.isPending ? 'Guardando...' : 'Cambiar Contraseña'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}





