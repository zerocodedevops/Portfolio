import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit3, Trash2, Key, Building, Users, X, Eye, EyeOff, Check } from 'lucide-react';
import { adminApi, incidentsApi } from '../api/incidents';
import { Button } from '../components/ui/Button';
import type { Building as BuildingType, User, Role } from '../types';

const DEFAULT_FLOOR_OPTIONS = [
  'Sotano -3','Sotano -2','Sotano -1','Planta Baja','Entreplanta',
  'Planta 1','Planta 2','Planta 3','Planta 4','Planta 5','Planta 6','Planta 7','Planta 8',
];
const MAX_FLOORS = 60;
const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador CIS', operador: 'Operador CIS',
  consulta: 'Solo Consulta', proveedor_externo: 'Proveedor Externo',
};
type AdminTab = 'buildings' | 'users';

interface BuildingModalProps { isOpen: boolean; building?: BuildingType | null; onClose: () => void; onSave: (d: Partial<BuildingType>) => void; isLoading?: boolean; }
function BuildingModal({ isOpen, building, onClose, onSave, isLoading }: BuildingModalProps) {
  const [name, setName] = useState(building?.name || '');
  const [region, setRegion] = useState(building?.region || '');
  const [address, setAddress] = useState(building?.address || '');
  const [lat, setLat] = useState(building?.latitude ? String(building.latitude) : '');
  const [lng, setLng] = useState(building?.longitude ? String(building.longitude) : '');
  const [selectedFloors, setSelectedFloors] = useState<string[]>(building?.floors || ['Planta Baja','Planta 1']);
  const [customFloors, setCustomFloors] = useState<string[]>([]);
  const [newFloor, setNewFloor] = useState('');
  const [showInput, setShowInput] = useState(false);
  if (!isOpen) return null;
  const total = selectedFloors.length + customFloors.length;
  const toggleFloor = (f: string) => setSelectedFloors(p => p.includes(f) ? p.filter(x => x !== f) : [...p, f]);
  const addFloor = () => { const t = newFloor.trim(); if (!t || total >= MAX_FLOORS || customFloors.includes(t) || selectedFloors.includes(t)) return; setCustomFloors(p => [...p, t]); setNewFloor(''); };
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl w-full max-w-2xl shadow-2xl max-h-[92vh] flex flex-col">
        <div className="flex justify-between items-center p-5 border-b border-[#2A2D35] shrink-0">
          <h2 className="text-base font-bold text-[#E4E6EB] flex items-center gap-2"><Building size={18} className="text-[#3B82C4]" />{building ? 'Editar Edificio' : 'Nuevo Edificio'}</h2>
          <button onClick={onClose} className="text-[#8B8FA8] hover:text-[#E4E6EB]"><X size={20}/></button>
        </div>
        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Nombre *</label><input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Provincia</label><input value={region} onChange={e=>setRegion(e.target.value)} placeholder="Madrid, Barcelona..." className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
            <div className="col-span-2"><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Direccion</label><input value={address} onChange={e=>setAddress(e.target.value)} className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Latitud GPS</label><input type="number" step="any" value={lat} onChange={e=>setLat(e.target.value)} placeholder="40.4503" className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Longitud GPS</label><input type="number" step="any" value={lng} onChange={e=>setLng(e.target.value)} placeholder="-3.6934" className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-[11px] font-bold text-[#8B8FA8] uppercase">Plantas del Edificio ({total}/{MAX_FLOORS})</label>
              {total>0&&<span className="text-[10px] text-[#4C9A6A] bg-[#4C9A6A]/10 border border-[#4C9A6A]/30 px-2 py-0.5 rounded-full">{total} plantas</span>}
            </div>
            <div className="grid grid-cols-3 gap-1.5 bg-[#1E2126] border border-[#2A2D35] rounded-xl p-3">
              {DEFAULT_FLOOR_OPTIONS.map(f=>{const sel=selectedFloors.includes(f);return(
                <button key={f} type="button" onClick={()=>toggleFloor(f)} className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${sel?'bg-[#3B82C4]/20 border-[#3B82C4] text-white':'bg-[#14161A] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'}`}>
                  <span className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center text-[10px] ${sel?'bg-[#3B82C4] border-[#3B82C4]':'border-[#55596B]'}`}>{sel&&<Check size={10} className="text-white"/>}</span>{f}
                </button>
              );})}
            </div>
            {customFloors.length>0&&<div className="mt-2 flex flex-wrap gap-1.5">{customFloors.map(cf=>(
              <span key={cf} className="flex items-center gap-1 px-2.5 py-1 bg-[#4C9A6A]/20 border border-[#4C9A6A]/40 text-[#4C9A6A] rounded-full text-xs">{cf}<button type="button" onClick={()=>setCustomFloors(p=>p.filter(x=>x!==cf))}><X size={11}/></button></span>
            ))}</div>}
            {total<MAX_FLOORS&&(!showInput
              ? <button type="button" onClick={()=>setShowInput(true)} className="mt-3 flex items-center gap-1.5 text-xs text-[#3B82C4] hover:text-[#2F6DA6]"><Plus size={13}/>Anadir planta personalizada</button>
              : <div className="flex gap-2 mt-3"><input value={newFloor} onChange={e=>setNewFloor(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addFloor()} placeholder='Ej: "Planta 14 Terraza"...' className="flex-1 bg-[#1E2126] border border-[#2A2D35] rounded-xl px-3 py-2 text-xs text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/><Button variant="primary" onClick={addFloor} className="text-xs px-3 py-2">Anadir</Button><button type="button" onClick={()=>setShowInput(false)} className="text-[#8B8FA8]"><X size={16}/></button></div>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t border-[#2A2D35] shrink-0">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" disabled={!name.trim()||!!isLoading} onClick={()=>onSave({name,region,address,floors:[...selectedFloors,...customFloors],latitude:lat?Number(lat):undefined,longitude:lng?Number(lng):undefined})}>
            {isLoading?'Guardando...':building?'Guardar Cambios':'Crear Edificio'}
          </Button>
        </div>
      </div>
    </div>
  );
}
interface ResetPasswordModalProps { isOpen: boolean; user?: User | null; onClose: () => void; }
function ResetPasswordModal({ isOpen, user, onClose }: ResetPasswordModalProps) {
  const [pw, setPw] = useState('');
  const [conf, setConf] = useState('');
  const [show, setShow] = useState(false);
  const [ok, setOk] = useState('');
  const [err, setErr] = useState('');
  const mut = useMutation({ mutationFn: () => adminApi.resetUserPassword(user!.id, pw), onSuccess: (r) => { setOk(r.message); setPw(''); setConf(''); }, onError: (e: unknown) => setErr((e as { response?: { data?: { message?: string } } }).response?.data?.message || 'Error') });
  if (!isOpen || !user) return null;
  const submit = (e: React.FormEvent) => { e.preventDefault(); setErr(''); if (pw.length<6){setErr('Minimo 6 caracteres');return;} if(pw!==conf){setErr('No coinciden');return;} mut.mutate(); };
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex justify-between items-center p-5 border-b border-[#2A2D35]">
          <h2 className="text-sm font-bold text-[#E4E6EB] flex items-center gap-2"><Key size={16} className="text-[#E5A83B]"/>Resetear Contrasena</h2>
          <button onClick={onClose} className="text-[#8B8FA8] hover:text-[#E4E6EB]"><X size={18}/></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <p className="text-xs text-[#8B8FA8]">Cambiando contrasena de <strong className="text-[#E4E6EB]">{user.name}</strong></p>
          {ok&&<div className="p-3 bg-[#4C9A6A]/15 border border-[#4C9A6A]/40 rounded-xl text-xs text-[#4C9A6A]">{ok}</div>}
          {err&&<div className="p-3 bg-[#DC4C3E]/15 border border-[#DC4C3E]/40 rounded-xl text-xs text-[#DC4C3E]">{err}</div>}
          <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Nueva Contrasena</label>
            <div className="relative"><input type={show?'text':'password'} value={pw} onChange={e=>setPw(e.target.value)} required className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] pr-9 focus:outline-none focus:border-[#3B82C4]"/>
              <button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B8FA8]">{show?<EyeOff size={15}/>:<Eye size={15}/>}</button></div></div>
          <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Confirmar</label><input type="password" value={conf} onChange={e=>setConf(e.target.value)} required className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button><Button variant="primary" type="submit" disabled={mut.isPending}>{mut.isPending?'Guardando...':'Resetear'}</Button></div>
        </form>
      </div>
    </div>
  );
}

interface UserModalProps { isOpen: boolean; user?: User | null; onClose: () => void; onSave: (d: Record<string, unknown>) => void; isLoading?: boolean; companies: {id:string;name:string}[]; buildings: BuildingType[]; }
function UserModal({ isOpen, user, onClose, onSave, isLoading, companies, buildings }: UserModalProps) {
  const [name, setName] = useState(user?.name||'');
  const [email, setEmail] = useState(user?.email||'');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(user?.role||'operador');
  const [companyId, setCompanyId] = useState(user?.companyId||'');
  const [bIds, setBIds] = useState<string[]>(user?.userBuildings?.map(ub=>ub.building.id)||[]);
  if (!isOpen) return null;
  const toggleB = (id: string) => setBIds(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-5 border-b border-[#2A2D35] shrink-0">
          <h2 className="text-base font-bold text-[#E4E6EB] flex items-center gap-2"><Users size={18} className="text-[#3B82C4]"/>{user?'Editar Usuario':'Nuevo Usuario'}</h2>
          <button onClick={onClose} className="text-[#8B8FA8] hover:text-[#E4E6EB]"><X size={20}/></button>
        </div>
        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Nombre *</label><input value={name} onChange={e=>setName(e.target.value)} required className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Email *</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>
            {!user&&<div className="col-span-2"><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Contrasena inicial *</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required={!user} minLength={6} placeholder="Minimo 6 caracteres" className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"/></div>}
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Rol</label><select value={role} onChange={e=>setRole(e.target.value as Role)} className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"><option value="admin">Administrador CIS</option><option value="operador">Operador CIS</option><option value="consulta">Solo Consulta</option><option value="proveedor_externo">Proveedor Externo</option></select></div>
            <div><label className="text-[11px] font-bold text-[#8B8FA8] uppercase block mb-1">Empresa</label><select value={companyId} onChange={e=>setCompanyId(e.target.value)} className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-sm text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"><option value="">Seleccionar...</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          </div>
          <div>
            <label className="text-[11px] font-bold text-[#8B8FA8] uppercase mb-2 block">Acceso a Edificios ({bIds.length} seleccionados)</label>
            <div className="max-h-48 overflow-y-auto bg-[#1E2126] border border-[#2A2D35] rounded-xl p-3 space-y-1.5">
              {buildings.map(b=>{const sel=bIds.includes(b.id);return(
                <button key={b.id} type="button" onClick={()=>toggleB(b.id)} className={`flex items-center gap-2 p-2 rounded-lg w-full text-left text-xs transition-all ${sel?'bg-[#3B82C4]/20 border border-[#3B82C4] text-white':'hover:bg-[#14161A] text-[#8B8FA8]'}`}>
                  <span className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center text-[10px] ${sel?'bg-[#3B82C4] border-[#3B82C4]':'border-[#55596B]'}`}>{sel&&<Check size={10} className="text-white"/>}</span>
                  <span className="flex-1 font-medium">{b.name}</span><span className="text-[#55596B] text-[10px]">{b.region}</span>
                </button>
              );})}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t border-[#2A2D35] shrink-0">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" disabled={!name.trim()||!email.trim()||(!user&&!password.trim())||!!isLoading} onClick={()=>onSave({name,email,password:password||undefined,role,companyId,buildingIds:bIds})}>
            {isLoading?'Guardando...':user?'Guardar Cambios':'Crear Usuario'}
          </Button>
        </div>
      </div>
    </div>
  );
}
export function AdminPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<AdminTab>('buildings');
  const [bModal, setBModal] = useState<{open:boolean;building?:BuildingType|null}>({open:false});
  const [uModal, setUModal] = useState<{open:boolean;user?:User|null}>({open:false});
  const [rpModal, setRpModal] = useState<{open:boolean;user?:User|null}>({open:false});

  const { data: buildings=[] } = useQuery<BuildingType[]>({ queryKey:['admin-buildings'], queryFn:()=>adminApi.listBuildings() });
  const { data: users=[] } = useQuery<User[]>({ queryKey:['admin-users'], queryFn:()=>adminApi.listUsers() });
  const { data: catalog } = useQuery({ queryKey:['incident-catalog'], queryFn:()=>incidentsApi.getCatalog() });
  const companies = catalog?.companies || [];

  const inv = (keys: string[]) => keys.forEach(k=>qc.invalidateQueries({queryKey:[k]}));

  const crtB = useMutation({ mutationFn:(d:Partial<BuildingType>)=>adminApi.createBuilding(d), onSuccess:()=>{inv(['admin-buildings','incident-catalog']);setBModal({open:false});} });
  const updB = useMutation({ mutationFn:({id,d}:{id:string;d:Partial<BuildingType>})=>adminApi.updateBuilding(id,d), onSuccess:()=>{inv(['admin-buildings','incident-catalog']);setBModal({open:false});} });
  const delB = useMutation({ mutationFn:(id:string)=>adminApi.deleteBuilding(id), onSuccess:()=>inv(['admin-buildings','incident-catalog']) });

  const crtU = useMutation({ mutationFn:(d:Parameters<typeof adminApi.createUser>[0])=>adminApi.createUser(d), onSuccess:()=>{inv(['admin-users']);setUModal({open:false});} });
  const updU = useMutation({ mutationFn:({id,d}:{id:string;d:Parameters<typeof adminApi.updateUser>[1]})=>adminApi.updateUser(id,d), onSuccess:()=>{inv(['admin-users']);setUModal({open:false});} });
  const delU = useMutation({ mutationFn:(id:string)=>adminApi.deleteUser(id), onSuccess:()=>inv(['admin-users']) });

  return (
    <div className="p-6 h-full flex flex-col bg-[#14161A]">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-[#E4E6EB]">Administracion del Sistema</h1>
        <p className="text-xs text-[#8B8FA8] mt-0.5">Gestion de usuarios, edificios y configuracion del CIS</p>
      </div>

      <div className="flex gap-2 mb-5 bg-[#1E2126] border border-[#2A2D35] p-1 rounded-xl w-fit">
        {([{id:'buildings',label:'Edificios',icon:Building},{id:'users',label:'Usuarios',icon:Users}] as {id:AdminTab;label:string;icon:React.ComponentType<{size?:number;className?:string}>}[]).map(({id,label,icon:Icon})=>(
          <button key={id} onClick={()=>setTab(id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab===id?'bg-[#3B82C4] text-white shadow-sm':'text-[#8B8FA8] hover:text-[#E4E6EB]'}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>

      {tab==='buildings'&&(
        <div className="flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-[#8B8FA8]">{buildings.length} edificios</span>
            <Button variant="primary" onClick={()=>setBModal({open:true})} className="flex items-center gap-2"><Plus size={14}/>Nuevo Edificio</Button>
          </div>
          <div className="flex-1 overflow-auto rounded-2xl border border-[#2A2D35] shadow-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#1C1E24] border-b border-[#2A2D35]">
                <tr>{['Nombre','Provincia','Direccion','Plantas','Incidencias','Acciones'].map(h=><th key={h} className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-[#8B8FA8]">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#1E2126]">
                {buildings.map(b=>(
                  <tr key={b.id} className="hover:bg-[#1E2126] transition-colors">
                    <td className="py-3 px-3 font-semibold text-[#E4E6EB]">{b.name}</td>
                    <td className="py-3 px-3 text-[#8B8FA8]">{b.region||'—'}</td>
                    <td className="py-3 px-3 text-[#55596B] max-w-[180px] truncate">{b.address||'—'}</td>
                    <td className="py-3 px-3">{b.floors?.length>0?<span className="px-2 py-0.5 bg-[#3B82C4]/20 text-[#3B82C4] rounded-full text-[10px] font-bold border border-[#3B82C4]/30">{b.floors.length} plantas</span>:<span className="text-[#55596B] text-[10px]">Sin config</span>}</td>
                    <td className="py-3 px-3 font-mono text-[#8B8FA8]">{b._count?.incidents??'—'}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={()=>setBModal({open:true,building:b})} className="p-1.5 bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] rounded-lg text-[#8B8FA8] hover:text-[#3B82C4] transition-colors"><Edit3 size={13}/></button>
                        <button onClick={()=>{if(window.confirm('Eliminar '+b.name+'?'))delB.mutate(b.id);}} className="p-1.5 bg-[#1E2126] hover:bg-[#DC4C3E]/10 border border-[#2A2D35] rounded-lg text-[#8B8FA8] hover:text-[#DC4C3E] transition-colors"><Trash2 size={13}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==='users'&&(
        <div className="flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-[#8B8FA8]">{users.length} usuarios</span>
            <Button variant="primary" onClick={()=>setUModal({open:true})} className="flex items-center gap-2"><Plus size={14}/>Nuevo Usuario</Button>
          </div>
          <div className="flex-1 overflow-auto rounded-2xl border border-[#2A2D35] shadow-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#1C1E24] border-b border-[#2A2D35]">
                <tr>{['Nombre','Email','Rol','Empresa','Edificios','Acciones'].map(h=><th key={h} className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-[#8B8FA8]">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#1E2126]">
                {users.map(u=>(
                  <tr key={u.id} className="hover:bg-[#1E2126] transition-colors">
                    <td className="py-3 px-3 font-semibold text-[#E4E6EB]">{u.name}</td>
                    <td className="py-3 px-3 text-[#8B8FA8] font-mono text-[11px]">{u.email}</td>
                    <td className="py-3 px-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${u.role==='admin'?'bg-[#DC4C3E]/15 text-[#DC4C3E] border-[#DC4C3E]/30':u.role==='operador'?'bg-[#3B82C4]/15 text-[#3B82C4] border-[#3B82C4]/30':'bg-[#55596B]/20 text-[#8B8FA8] border-[#2A2D35]'}`}>{ROLE_LABELS[u.role]||u.role}</span></td>
                    <td className="py-3 px-3 text-[#8B8FA8]">{u.company?.name||'—'}</td>
                    <td className="py-3 px-3">{u.userBuildings&&u.userBuildings.length>0?<span className="text-[#3B82C4] font-semibold">{u.userBuildings.length} edif.</span>:<span className="text-[#55596B]">Todos</span>}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={()=>setRpModal({open:true,user:u})} title="Resetear contrasena" className="p-1.5 bg-[#1E2126] hover:bg-[#E5A83B]/10 border border-[#2A2D35] rounded-lg text-[#8B8FA8] hover:text-[#E5A83B] transition-colors"><Key size={13}/></button>
                        <button onClick={()=>setUModal({open:true,user:u})} className="p-1.5 bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] rounded-lg text-[#8B8FA8] hover:text-[#3B82C4] transition-colors"><Edit3 size={13}/></button>
                        <button onClick={()=>{if(window.confirm('Eliminar a '+u.name+'?'))delU.mutate(u.id);}} className="p-1.5 bg-[#1E2126] hover:bg-[#DC4C3E]/10 border border-[#2A2D35] rounded-lg text-[#8B8FA8] hover:text-[#DC4C3E] transition-colors"><Trash2 size={13}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BuildingModal isOpen={bModal.open} building={bModal.building} onClose={()=>setBModal({open:false})}
        onSave={d=>bModal.building?updB.mutate({id:bModal.building!.id,d}):crtB.mutate(d)}
        isLoading={crtB.isPending||updB.isPending}/>
      <UserModal isOpen={uModal.open} user={uModal.user} onClose={()=>setUModal({open:false})}
        onSave={d=>uModal.user?updU.mutate({id:uModal.user!.id,d:d as Parameters<typeof adminApi.updateUser>[1]}):crtU.mutate(d as Parameters<typeof adminApi.createUser>[0])}
        isLoading={crtU.isPending||updU.isPending}
        companies={companies as {id:string;name:string}[]} buildings={buildings}/>
      <ResetPasswordModal isOpen={rpModal.open} user={rpModal.user} onClose={()=>setRpModal({open:false})}/>
    </div>
  );
}


