
import React, { useState, useRef } from 'react';
import {
  ShieldCheck,
  Users,
  Database,
  Settings,
  Download,
  Trash2,
  Clock,
  ChevronRight,
  Plus,
  Edit2,
  Save,
  Package,
  UserCheck,
  UserX,
  X,
  Calendar,
  Mail,
  Fingerprint,
  Briefcase,
  AlertTriangle,
  Lock,
  BadgeCheck,
  Image as ImageIcon,
  Upload,
  BookOpen
} from 'lucide-react';
import { Product, Transaction, AuthUser } from '../types';

interface Props {
  products: Product[];
  transactions: Transaction[];
  users: AuthUser[];
  roles: string[];
  onUpdateProduct: (product: Product) => Promise<void>;
  onToggleUserStatus: (id: string) => Promise<void>;
  onUpdateUserRole: (id: string, role: string) => void;
  onAddRole: (name: string) => void;
  onRemoveRole: (name: string) => void;
}

const AdminPanel: React.FC<Props> = ({
  products,
  transactions,
  users,
  roles,
  onUpdateProduct,
  onToggleUserStatus,
  onUpdateUserRole,
  onAddRole,
  onRemoveRole
}) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'ROLES' | 'STOCK' | 'DATA' | 'LOGS'>('USERS');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Product>>({});
  const [selectedUser, setSelectedUser] = useState<AuthUser | null>(null);
  const [newRoleName, setNewRoleName] = useState('');
  const [roleError, setRoleError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startEditing = (p: Product) => {
    setEditingId(p.id);
    setEditValues(p);
  };

  const saveEdit = () => {
    if (editingId && editValues) {
      onUpdateProduct({ ...editValues, lastUpdated: new Date().toISOString() } as Product);
      setEditingId(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingId) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditValues({ ...editValues, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegisterRole = () => {
    const trimmed = newRoleName.trim();
    if (!trimmed) {
      setRoleError("Protocol name cannot be empty.");
      return;
    }
    const formatted = trimmed.toUpperCase().replace(/\s+/g, '_');
    if (roles.includes(formatted)) {
      setRoleError("This protocol already exists in the registry.");
      return;
    }
    onAddRole(trimmed);
    setNewRoleName('');
    setRoleError(null);
  };

  const exportData = (format: 'CSV' | 'JSON') => {
    const dataStr = format === 'JSON'
      ? JSON.stringify({ products, transactions, users, roles }, null, 2)
      : 'ID,Name,Category,Stock,Price\n' + products.map(p => `${p.id},${p.name},${p.category},${p.stock},${p.price}`).join('\n');

    const blob = new Blob([dataStr], { type: format === 'JSON' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `surgiflow_backup_${new Date().toISOString().slice(0, 10)}.${format.toLowerCase()}`;
    link.click();
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      ADMIN: 'bg-purple-100 text-purple-700 border-purple-200',
      STAFF: 'bg-blue-100 text-blue-700 border-blue-200',
      QUALITY_CONTROL: 'bg-teal-100 text-teal-700 border-teal-200',
      LOGISTICS: 'bg-amber-100 text-amber-700 border-amber-200',
      FLOOR_MANAGER: 'bg-rose-100 text-rose-700 border-rose-200',
    };
    return colors[role] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 text-teal-600">
            <ShieldCheck className="w-8 h-8" />
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Governance Console</h2>
          </div>
          <p className="text-slate-500 font-medium">Configure manufacturing protocols and system identity.</p>
        </div>
      </header>

      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        <TabButton active={activeTab === 'USERS'} onClick={() => setActiveTab('USERS')} label="Personnel" icon={<Users />} />
        <TabButton active={activeTab === 'ROLES'} onClick={() => setActiveTab('ROLES')} label="Access Protocols" icon={<Lock />} />
        <TabButton active={activeTab === 'STOCK'} onClick={() => setActiveTab('STOCK')} label="Stock Control" icon={<Package />} />
        <TabButton active={activeTab === 'DATA'} onClick={() => setActiveTab('DATA')} label="Data Registry" icon={<Database />} />
        <TabButton active={activeTab === 'LOGS'} onClick={() => setActiveTab('LOGS')} label="Audit Trails" icon={<Clock />} />
      </div>

      <main className="min-h-[600px]">
        {activeTab === 'USERS' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Authenticated Personnel</h3>
              <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-sm font-bold shadow-xl shadow-slate-900/10 hover:bg-slate-800 transition-all">
                <Plus className="w-4 h-4" />
                Issue Access
              </button>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-100">
                    <th className="px-8 py-5">System Identity</th>
                    <th className="px-8 py-5">Assigned Protocol</th>
                    <th className="px-8 py-5">Status</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm bg-slate-900 text-white shadow-lg`}>
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{u.name}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border shadow-sm ${getRoleColor(u.role)}`}>
                          {u.role.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${u.status === 'ACTIVE' ? 'bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
                          <span className={`text-[10px] font-black uppercase tracking-widest ${u.status === 'ACTIVE' ? 'text-teal-600' : 'text-red-600'
                            }`}>
                            {u.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => onToggleUserStatus(u.id)}
                            className={`p-2 rounded-xl transition-all ${u.status === 'ACTIVE'
                              ? 'text-red-400 hover:text-red-600 hover:bg-red-50'
                              : 'text-teal-400 hover:text-teal-600 hover:bg-teal-50'
                              }`}
                            title={u.status === 'ACTIVE' ? 'Suspend Personnel' : 'Reactivate Personnel'}
                          >
                            {u.status === 'ACTIVE' ? <UserX className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                          </button>
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                            title="Personnel Detail"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ROLES' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-slate-900/20 border border-white/5">
              <div className="max-w-md">
                <div className="bg-teal-500 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-teal-500/20">
                  <BadgeCheck className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-3xl font-black mb-4 tracking-tight">Protocol Registry</h3>
                <p className="text-slate-400 font-medium leading-relaxed text-sm">
                  Define custom manufacturing roles to categorize personnel access level. Protocols registered here appear across the global security Hub.
                </p>
              </div>

              <div className="w-full max-w-sm space-y-4">
                <div className="space-y-2">
                  <div className="relative group">
                    <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-teal-400 transition-colors" />
                    <input
                      type="text"
                      placeholder="Protocol Name (e.g. Lead Inspector)"
                      value={newRoleName}
                      onChange={(e) => {
                        setNewRoleName(e.target.value);
                        if (roleError) setRoleError(null);
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleRegisterRole()}
                      className={`w-full bg-white/5 border ${roleError ? 'border-red-500/50' : 'border-white/10'} rounded-2xl py-5 pl-14 pr-4 text-white placeholder-slate-600 focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-bold`}
                    />
                  </div>
                  {roleError && (
                    <div className="flex items-center gap-2 text-red-400 text-[10px] font-black uppercase tracking-widest ml-4 animate-in fade-in slide-in-from-left-2">
                      <AlertTriangle className="w-3 h-3" />
                      {roleError}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleRegisterRole}
                  className="w-full py-4 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-teal-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Register Protocol
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {roles.map(role => {
                const count = users.filter(u => u.role === role).length;
                const isCore = role === 'ADMIN' || role === 'STAFF';
                return (
                  <div key={role} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-teal-300 transition-all hover:shadow-xl hover:shadow-teal-900/5 relative overflow-hidden text-left">
                    <div className="flex items-center justify-between mb-8">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm ${getRoleColor(role)}`}>
                        {role.replace(/_/g, ' ')}
                      </span>
                      {isCore ? (
                        <div title="Core System Protocol">
                          <Lock className="w-4 h-4 text-slate-300" />
                        </div>
                      ) : (
                        <button
                          onClick={() => onRemoveRole(role)}
                          className="text-slate-200 hover:text-red-500 transition-all p-2 hover:bg-red-50 rounded-xl"
                          title="Purge Protocol"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-3xl font-black text-slate-900 tracking-tighter">{count}</div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Personnel</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'STOCK' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Master Stock Registry</h3>
            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                    <th className="px-8 py-4">Image</th>
                    <th className="px-8 py-4">Item Name</th>
                    <th className="px-8 py-4">Stock</th>
                    <th className="px-8 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-4">
                        <div className="w-12 h-12 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center overflow-hidden">
                          {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-slate-300" />}
                        </div>
                      </td>
                      <td className="px-8 py-4"><span className="font-bold text-slate-700">{p.name}</span></td>
                      <td className="px-8 py-4"><span className="font-mono font-black text-teal-600">{p.stock}</span></td>
                      <td className="px-8 py-4 text-right">
                        <button onClick={() => startEditing(p)} className="p-2 text-slate-400 hover:text-teal-600 rounded-xl">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'DATA' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl space-y-6 text-left">
              <div className="bg-teal-50 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-teal-600">
                <Download className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Cold Storage Registry</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Download cryptographically signed records of transactions and manufacturing history for compliance audits.
              </p>
              <button onClick={() => exportData('CSV')} className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl font-bold text-slate-700 hover:bg-white border border-transparent hover:border-teal-200 transition-all group">
                Export System Records (CSV)
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="bg-red-900 p-10 rounded-[3rem] text-white space-y-6 shadow-2xl shadow-red-900/40 text-left">
              <div className="bg-white/10 w-16 h-16 rounded-[1.5rem] flex items-center justify-center">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black">Zero Protocol</h3>
              <p className="text-red-200/60 text-sm">Caution: Wiping the local storage will remove all offline records instantly.</p>
              <button className="w-full py-4 bg-white/10 border border-white/20 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white/20 transition-all active:scale-95">Purge Data</button>
            </div>
          </div>
        )}
      </main>

      {/* Detail Overlay */}
      {selectedUser && (
        <div className="fixed inset-0 z-[150] flex items-center justify-end p-4 md:p-10 animate-in fade-in duration-300 pointer-events-none">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm pointer-events-auto" onClick={() => setSelectedUser(null)} />
          <div className="w-full max-w-md bg-white h-full rounded-[3.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col pointer-events-auto animate-in slide-in-from-right-10 duration-500 border border-slate-100">
            <header className="p-8 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4 text-left">
                <div className="bg-slate-900 p-4 rounded-2xl text-white shadow-xl shadow-slate-900/20">
                  <Fingerprint className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Personnel Detail</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Global ID: {selectedUser.id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedUser(null)} className="p-3 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </header>
            <div className="flex-1 p-8 space-y-10 overflow-y-auto custom-scrollbar text-left">
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-slate-100 rounded-[2.5rem] mx-auto flex items-center justify-center text-4xl font-black text-slate-300 border-4 border-white shadow-xl">
                  {selectedUser.name.charAt(0)}
                </div>
                <h4 className="text-2xl font-black text-slate-900">{selectedUser.name}</h4>
                <div className={`inline-block px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border mt-2 ${getRoleColor(selectedUser.role)}`}>
                  {selectedUser.role.replace(/_/g, ' ')}
                </div>
              </div>
              <div className="space-y-4">
                <DetailRow icon={<Mail />} label="Secure Email" value={selectedUser.email} />
                <DetailRow icon={<Calendar />} label="Issuance Date" value={new Date(selectedUser.joinDate).toLocaleDateString()} />
              </div>
              <button onClick={() => { onToggleUserStatus(selectedUser.id); setSelectedUser(null); }} className="w-full py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest bg-red-50 text-red-600">Deauthorize Personnel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, label, icon }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-8 py-5 text-sm font-black uppercase tracking-widest border-b-2 transition-all shrink-0 ${active ? 'border-teal-500 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50/50'
      }`}
  >
    {React.cloneElement(icon, { className: 'w-5 h-5' })}
    {label}
  </button>
);

const DetailRow = ({ icon, label, value }: any) => (
  <div className="flex items-center gap-4 bg-slate-50 p-5 rounded-3xl border border-slate-100">
    <div className="text-slate-400">{icon}</div>
    <div>
      <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-0.5">{label}</div>
      <div className="font-bold text-slate-900">{value}</div>
    </div>
  </div>
);

export default AdminPanel;
