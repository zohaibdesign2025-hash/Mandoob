import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Edit2,
  Lock,
  Phone,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import {
  PERMISSION_MODULE_LABELS,
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
  type ConsoleUser,
  type PermissionGroup,
  type PermissionModuleKey,
  type WhitelistEntry,
} from '../../../data/platformSettingsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

const MODULE_KEYS = Object.keys(PERMISSION_MODULE_LABELS) as PermissionModuleKey[];

/* =========================================================================
 * 1. CONSOLE USERS VIEW
 * ========================================================================= */
export function UsersView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const zones = useMemo(() => loadOperationSetupStore().zones, []);

  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ConsoleUser | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [groupId, setGroupId] = useState('grp-dispatch');
  const [voipLine, setVoipLine] = useState('');
  const [zoneScope, setZoneScope] = useState('All Bahrain Zones');
  const [active, setActive] = useState(true);

  const groupMap = useMemo(() => {
    const map = new Map<string, PermissionGroup>();
    store.permissionGroups.forEach((g) => map.set(g.id, g));
    return map;
  }, [store.permissionGroups]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.adminUsers.filter((u) => {
      if (groupFilter !== 'all' && u.groupId !== groupFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.zoneScope.toLowerCase().includes(q)
      );
    });
  }, [store.adminUsers, search, groupFilter]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setPhone('+973 ');
    setGroupId(store.permissionGroups[1]?.id ?? store.permissionGroups[0]?.id ?? 'grp-admin');
    setVoipLine('+973 1700 8829');
    setZoneScope('All Bahrain Zones');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (u: ConsoleUser) => {
    setEditing(u);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone);
    setGroupId(u.groupId);
    setVoipLine(u.voipLine);
    setZoneScope(u.zoneScope);
    setActive(u.active);
    setModalOpen(true);
  };

  const countSuperAdmins = (users: ConsoleUser[], excludeId?: string) =>
    users.filter((u) => u.groupId === 'grp-admin' && u.active && u.id !== excludeId).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (
      editing &&
      editing.groupId === 'grp-admin' &&
      (groupId !== 'grp-admin' || !active) &&
      countSuperAdmins(store.adminUsers, editing.id) === 0
    ) {
      pushToast({
        type: 'warning',
        title: 'Cannot demote or disable last Super Admin',
        description: 'Assign another active user to Super Admin first.',
      });
      return;
    }

    setStore((prev) => {
      const nextUsers = editing
        ? prev.adminUsers.map((u) =>
            u.id === editing.id
              ? { ...u, name: name.trim(), email: email.trim(), phone: phone.trim(), groupId, voipLine: voipLine.trim(), zoneScope, active }
              : u,
          )
        : [
            ...prev.adminUsers,
            {
              id: `usr-${Date.now()}`,
              name: name.trim(),
              email: email.trim(),
              phone: phone.trim(),
              groupId,
              voipLine: voipLine.trim(),
              zoneScope,
              active,
              lastActive: 'Just invited',
            },
          ];
      const next = { ...prev, adminUsers: nextUsers };
      savePlatformSettingsStore(next);
      return next;
    });

    pushToast({
      type: 'success',
      title: editing ? 'Console user updated' : 'Console user added',
    });
    setModalOpen(false);
  };

  const handleToggleActive = (u: ConsoleUser) => {
    if (u.groupId === 'grp-admin' && u.active && countSuperAdmins(store.adminUsers, u.id) === 0) {
      pushToast({
        type: 'warning',
        title: 'Last Super Admin protected',
        description: 'At least one active Super Admin account is required.',
      });
      return;
    }
    setStore((prev) => {
      const next = {
        ...prev,
        adminUsers: prev.adminUsers.map((item) =>
          item.id === u.id ? { ...item, active: !item.active } : item,
        ),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({
      type: 'info',
      title: `${u.name} ${u.active ? 'suspended' : 'activated'}`,
    });
  };

  const handleDelete = (u: ConsoleUser) => {
    if (u.groupId === 'grp-admin' && countSuperAdmins(store.adminUsers, u.id) === 0) {
      pushToast({
        type: 'warning',
        title: 'Cannot delete last Super Admin',
        description: 'Create or assign another Super Admin before removing this account.',
      });
      return;
    }
    setStore((prev) => {
      const next = {
        ...prev,
        adminUsers: prev.adminUsers.filter((item) => item.id !== u.id),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({ type: 'success', title: `${u.name} removed` });
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'المستخدمون' : 'Users'}
        breadcrumb={['Home', 'Settings', 'Users & Groups', isAr ? 'المستخدمون' : 'Users']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{ label: isAr ? 'إضافة مستخدم' : '+ Add User', onClick: openAdd }}
      />
      <p className="text-xs text-[#647494] -mt-3">
        {isAr
          ? 'إدارة مشرفي لوحة التحكم والموزعين وخطوط الاتصال ونطاق المناطق.'
          : 'Manage console admins, dispatchers, VoIP lines, and assigned zone scopes.'}
      </p>

      {/* Filters */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'بحث بالاسم أو البريد أو المنطقة...' : 'Search name, email, phone, or zone...'}
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white"
          >
            <option value="all">{isAr ? 'كل المجموعات' : 'All Groups'}</option>
            {store.permissionGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <span className="text-xs font-semibold text-[#647494] tabular-nums whitespace-nowrap">
            {filtered.length} {isAr ? 'مستخدم' : 'users'}
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-[#f4f7fc] border-b border-[#dce3ef] text-[11px] font-semibold uppercase tracking-wide text-[#52658a]">
                <th className="py-3 px-4 text-start">{isAr ? 'المستخدم' : 'User'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'المجموعة' : 'Role Group'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'خط VoIP' : 'VoIP Line'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'نطاق المناطق' : 'Zone Scope'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'آخر نشاط' : 'Last Active'}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'الحالة' : 'Active'}</th>
                <th className="py-3 px-4 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f8] text-xs">
              {filtered.map((u) => {
                const grp = groupMap.get(u.groupId);
                const initials = u.name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join('');
                return (
                  <tr key={u.id} className="hover:bg-[#f8fafc] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] text-[11px] font-bold flex items-center justify-center shrink-0">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#001036] truncate">{u.name}</p>
                          <p className="text-[11px] text-[#647494] font-mono truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          grp?.id === 'grp-admin'
                            ? 'bg-[#001036] text-[#7bfa00]'
                            : 'bg-[#eef3fb] text-[#001036]'
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        {grp?.name ?? 'Custom'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#334155] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-[#647494]" />
                        {u.voipLine || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#334155]">{u.zoneScope}</td>
                    <td className="py-3 px-4 text-[#647494] whitespace-nowrap tabular-nums">
                      {u.lastActive}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={u.active}
                        aria-label={`Toggle ${u.name}`}
                        onClick={() => handleToggleActive(u)}
                        className={`relative inline-flex h-5 w-9 rounded-full transition-colors cursor-pointer ${
                          u.active ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full mt-0.5 transition-transform transform ${
                            u.active
                              ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                              : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          title="Edit user"
                          className="w-7 h-7 rounded-md hover:bg-[#eef3fb] text-[#001036] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          title="Delete user"
                          className="w-7 h-7 rounded-md hover:bg-[#fee2e2] text-[#dc2626] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-[#647494]">
                    {isAr ? 'لا يوجد مستخدمون مطابقون.' : 'No console users match your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Console User' : 'Add Console User'}
        description="Assign role permissions, VoIP extension, and operational zone visibility."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Full name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Email *</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">VoIP Line</span>
              <input type="text" value={voipLine} onChange={(e) => setVoipLine(e.target.value)} placeholder="+973 1700 xxxx" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Permission group</span>
              <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                {store.permissionGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone scope</span>
              <select value={zoneScope} onChange={(e) => setZoneScope(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="All Bahrain Zones">All Bahrain Zones</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-[#cbd5e1] accent-[#001036]"
            />
            Account active (allow sign-in to console)
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {editing ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. PERMISSION GROUPS (RBAC MATRIX) VIEW
 * ========================================================================= */
function emptyPermissions(): PermissionGroup['permissions'] {
  return MODULE_KEYS.reduce((acc, k) => {
    acc[k] = { view: false, edit: false, delete: false };
    return acc;
  }, {} as PermissionGroup['permissions']);
}

function formatGroupTimestampNow(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hrs24 = now.getHours();
  const ampm = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = String(hrs24 % 12 || 12).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const secs = String(now.getSeconds()).padStart(2, '0');
  return `${y}/${m}/${d} ${hrs12}:${mins}:${secs} ${ampm}`;
}

function splitTimestamp(ts?: string): { date: string; time: string } {
  if (!ts) return { date: '2025/08/24', time: '07:18:54 PM' };
  const idx = ts.indexOf(' ');
  if (idx === -1) return { date: ts, time: '' };
  return { date: ts.slice(0, idx), time: ts.slice(idx + 1) };
}

const GROUPS_LEARN_LINKS = [
  'Creating role-based permission groups',
  'Assigning dispatchers & finance staff to groups',
  'Understanding system-locked administrator access',
];

export function GroupsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);

  // Header & filter state
  const [learnOpen, setLearnOpen] = useState(false);
  const learnRef = useRef<HTMLDivElement | null>(null);
  const [nameFilterOpen, setNameFilterOpen] = useState(false);
  const [nameFilterDraft, setNameFilterDraft] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const filterRef = useRef<HTMLDivElement | null>(null);
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Row dropdown menu
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Create / Edit Group modal
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<PermissionGroup | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftPerms, setDraftPerms] = useState<PermissionGroup['permissions']>(emptyPermissions);

  // Users in group modal
  const [membersGroup, setMembersGroup] = useState<PermissionGroup | null>(null);

  useEffect(() => {
    if (!learnOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (learnRef.current && !learnRef.current.contains(e.target as Node)) {
        setLearnOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [learnOpen]);

  useEffect(() => {
    if (!nameFilterOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setNameFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [nameFilterOpen]);

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openMenuId]);

  const usersByGroup = useMemo(() => {
    const map = new Map<string, ConsoleUser[]>();
    store.adminUsers.forEach((u) => {
      const list = map.get(u.groupId) ?? [];
      list.push(u);
      map.set(u.groupId, list);
    });
    return map;
  }, [store.adminUsers]);

  const filteredGroups = useMemo(() => {
    const q = nameFilter.trim().toLowerCase();
    const list = store.permissionGroups.filter((g) =>
      q ? g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q) : true,
    );
    return [...list].sort((a, b) => {
      const ta = a.createdAt ?? '';
      const tb = b.createdAt ?? '';
      return sortDir === 'desc' ? tb.localeCompare(ta) : ta.localeCompare(tb);
    });
  }, [store.permissionGroups, nameFilter, sortDir]);

  const pagedGroups = useMemo(
    () => filteredGroups.slice((page - 1) * pageSize, page * pageSize),
    [filteredGroups, page, pageSize],
  );

  const openCreateGroupModal = () => {
    setEditingGroup(null);
    setDraftName('');
    setDraftDesc('');
    setDraftPerms(emptyPermissions());
    setGroupModalOpen(true);
    setOpenMenuId(null);
  };

  const openEditGroupModal = (g: PermissionGroup) => {
    setEditingGroup(g);
    setDraftName(g.name);
    setDraftDesc(g.description);
    setDraftPerms(
      MODULE_KEYS.reduce((acc, k) => {
        acc[k] = { ...g.permissions[k] };
        return acc;
      }, {} as PermissionGroup['permissions']),
    );
    setGroupModalOpen(true);
    setOpenMenuId(null);
  };

  const toggleDraftPerm = (
    moduleKey: PermissionModuleKey,
    action: 'view' | 'edit' | 'delete',
  ) => {
    if (editingGroup?.isSystem) return;
    setDraftPerms((prev) => {
      const curr = prev[moduleKey];
      const nextVal = !curr[action];
      const updated = { ...curr, [action]: nextVal };
      if (nextVal && (action === 'edit' || action === 'delete')) {
        updated.view = true;
      }
      if (!nextVal && action === 'view') {
        updated.edit = false;
        updated.delete = false;
      }
      return { ...prev, [moduleKey]: updated };
    });
  };

  const setAllDraftPerms = (val: boolean) => {
    if (editingGroup?.isSystem) return;
    setDraftPerms(
      MODULE_KEYS.reduce((acc, k) => {
        acc[k] = { view: val, edit: val, delete: val };
        return acc;
      }, {} as PermissionGroup['permissions']),
    );
  };

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    if (editingGroup) {
      setStore((prev) => {
        const next = {
          ...prev,
          permissionGroups: prev.permissionGroups.map((g) =>
            g.id === editingGroup.id
              ? {
                  ...g,
                  name: draftName.trim(),
                  description: draftDesc.trim() || g.description,
                  permissions: g.isSystem ? g.permissions : draftPerms,
                }
              : g,
          ),
        };
        savePlatformSettingsStore(next);
        return next;
      });
      pushToast({ type: 'success', title: `Group "${draftName.trim()}" updated` });
    } else {
      const created: PermissionGroup = {
        id: `grp-${Date.now()}`,
        name: draftName.trim(),
        description: draftDesc.trim() || 'Custom role permission group.',
        createdAt: formatGroupTimestampNow(),
        permissions: draftPerms,
      };
      setStore((prev) => {
        const next = { ...prev, permissionGroups: [created, ...prev.permissionGroups] };
        savePlatformSettingsStore(next);
        return next;
      });
      setPage(1);
      pushToast({ type: 'success', title: `Group "${created.name}" created` });
    }
    setGroupModalOpen(false);
  };

  const handleDeleteGroup = (g: PermissionGroup) => {
    setOpenMenuId(null);
    if (g.isSystem) {
      pushToast({ type: 'warning', title: 'Cannot delete system group' });
      return;
    }
    if ((usersByGroup.get(g.id)?.length ?? 0) > 0) {
      pushToast({
        type: 'warning',
        title: 'Group has assigned users',
        description: 'Reassign users to another group before deleting.',
      });
      return;
    }
    setStore((prev) => {
      const next = {
        ...prev,
        permissionGroups: prev.permissionGroups.filter((item) => item.id !== g.id),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({ type: 'success', title: `Group "${g.name}" deleted` });
  };

  const modalMemberCount = editingGroup ? usersByGroup.get(editingGroup.id)?.length ?? 0 : 0;

  return (
    <div className="max-w-[1320px] mx-auto space-y-5">
      {/* Header matching reference */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <h1 className="app-display text-2xl font-bold text-[#001036] tracking-tight truncate">
            {isAr ? 'المجموعات' : 'Groups'}
          </h1>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#647494] mt-0.5">
            <button type="button" onClick={onBackHome} className="hover:text-[#001036] cursor-pointer">
              {isAr ? 'لوحة التحكم' : 'Dashboard'}
            </button>
            <span aria-hidden="true">-</span>
            <span>{isAr ? 'الإعدادات' : 'Settings'}</span>
            <span aria-hidden="true">-</span>
            <span>{isAr ? 'المستخدمون والمجموعات' : 'Users & Groups'}</span>
            <span aria-hidden="true">-</span>
            <span className="text-[#001036] font-medium">{isAr ? 'المجموعات' : 'Groups'}</span>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={learnRef}>
            <button
              type="button"
              onClick={() => setLearnOpen((v) => !v)}
              aria-expanded={learnOpen}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#dce3ef] bg-[#f1f5fc] hover:bg-[#e7edf8] text-xs font-medium text-[#001036] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
              {isAr ? 'تعلم' : 'Learn'}
              <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
            </button>
            {learnOpen && (
              <div className="absolute end-0 mt-1.5 w-72 rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.22)] py-1.5 z-40">
                <p className="px-3.5 py-1.5 text-[11px] font-semibold text-[#647494]">
                  {isAr ? 'الأدلة والتوثيق' : 'Guides & documentation'}
                </p>
                {GROUPS_LEARN_LINKS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setLearnOpen(false);
                      pushToast({
                        type: 'info',
                        title: topic,
                        description: 'Guide summary opened in workspace documentation.',
                      });
                    }}
                    className="w-full text-start flex items-start gap-2.5 px-3.5 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 mt-0.5 text-[#52658a] shrink-0" aria-hidden="true" />
                    <span>{topic}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="w-px h-6 bg-[#dce3ef] mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={openCreateGroupModal}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {isAr ? 'جديد' : 'New'}
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
        {/* Filter Chip Bar */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9] flex flex-wrap items-center gap-2">
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => {
                setNameFilterDraft(nameFilter);
                setNameFilterOpen((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                nameFilter
                  ? 'border-[#001036]/30 bg-[#eef3fb] text-[#001036]'
                  : 'border-[#dce3ef] bg-white hover:bg-[#f8fafd] text-[#475569]'
              }`}
            >
              <Plus className="w-3.5 h-3.5 text-[#647494]" />
              <span>{nameFilter ? `${isAr ? 'الاسم' : 'Name'}: ${nameFilter}` : isAr ? 'الاسم' : 'Name'}</span>
              {nameFilter && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    setNameFilter('');
                    setNameFilterDraft('');
                    setPage(1);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      setNameFilter('');
                      setNameFilterDraft('');
                      setPage(1);
                    }
                  }}
                  className="ms-0.5 text-[#647494] hover:text-[#001036]"
                >
                  <X className="w-3 h-3" />
                </span>
              )}
            </button>

            {nameFilterOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNameFilter(nameFilterDraft.trim());
                  setPage(1);
                  setNameFilterOpen(false);
                }}
                className="absolute start-0 mt-1.5 w-64 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.2)] p-3 z-30 space-y-2.5"
              >
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#52658a] block mb-1">
                    {isAr ? 'تصفية حسب الاسم' : 'Filter by group name'}
                  </span>
                  <input
                    type="text"
                    autoFocus
                    value={nameFilterDraft}
                    onChange={(e) => setNameFilterDraft(e.target.value)}
                    placeholder={isAr ? 'ابحث باسم المجموعة...' : 'e.g. Dispatcher Lead'}
                    className="w-full h-8 px-2.5 rounded-lg border border-[#cfd8e8] text-xs focus:outline-none focus:border-[#001036]"
                  />
                </label>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNameFilter('');
                      setNameFilterDraft('');
                      setPage(1);
                      setNameFilterOpen(false);
                    }}
                    className="h-7 px-2.5 rounded-md text-[11px] font-medium text-[#647494] hover:bg-[#f4f7fc] cursor-pointer"
                  >
                    {isAr ? 'مسح' : 'Clear'}
                  </button>
                  <button
                    type="submit"
                    className="h-7 px-3 rounded-md bg-[#001036] text-[#7bfa00] text-[11px] font-semibold cursor-pointer"
                  >
                    {isAr ? 'تطبيق' : 'Apply'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-6 py-3.5 text-start">{isAr ? 'الاسم' : 'NAME'}</th>
                <th className="px-6 py-3.5 text-start">
                  <button
                    type="button"
                    onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.06em] hover:text-[#001036] cursor-pointer"
                  >
                    {isAr ? 'تاريخ الإنشاء' : 'CREATED AT'}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        sortDir === 'asc' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </th>
                <th className="px-6 py-3.5 text-start">
                  {isAr ? 'مستخدمو المجموعة' : 'USERS OF THIS GROUP'}
                </th>
                <th className="px-6 py-3.5 text-end">{isAr ? 'إجراء' : 'ACTION'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {pagedGroups.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-xs text-[#647494]">
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No data available in table'}
                  </td>
                </tr>
              ) : (
                pagedGroups.map((g) => {
                  const { date, time } = splitTimestamp(g.createdAt);
                  const assignedUsers = usersByGroup.get(g.id) ?? [];
                  const isMenuOpen = openMenuId === g.id;
                  return (
                    <tr key={g.id} className="hover:bg-[#f8fafd] transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-medium text-[#001036] text-[13px]">{g.name}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="leading-snug">
                          <span className="block text-xs font-semibold text-[#1d63ed] tabular-nums">
                            {date}
                          </span>
                          {time && (
                            <span className="block text-[11px] text-[#647494] tabular-nums mt-0.5">
                              {time}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setMembersGroup(g)}
                          title={`${assignedUsers.length} ${assignedUsers.length === 1 ? 'user' : 'users'} assigned`}
                          className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#52658a] hover:text-[#001036] transition-colors cursor-pointer"
                        >
                          <UserCheck className="w-4 h-4" />
                          {assignedUsers.length > 0 && (
                            <span className="absolute -top-1 -end-1 min-w-[16px] h-4 px-1 rounded-full bg-[#001036] text-[#7bfa00] text-[9.5px] font-bold inline-flex items-center justify-center tabular-nums">
                              {assignedUsers.length}
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-end relative">
                        {g.isSystem ? (
                          <button
                            type="button"
                            onClick={() => openEditGroupModal(g)}
                            title={isAr ? 'مجموعة نظام مقفلة (عرض الصلاحيات)' : 'System group locked (click to view permissions)'}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#f1f5f9] border border-[#e2e8f0] text-[#94a3b8] hover:text-[#52658a] transition-colors cursor-pointer"
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="inline-block" ref={isMenuOpen ? menuRef : undefined}>
                            <button
                              type="button"
                              onClick={() => setOpenMenuId((cur) => (cur === g.id ? null : g.id))}
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#e3e9f4] bg-[#f8fafd] hover:bg-[#eef3fb] text-xs font-medium text-[#001036] cursor-pointer transition-colors"
                            >
                              <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                              {isAr ? 'إجراءات' : 'Actions'}
                            </button>
                            {isMenuOpen && (
                              <div className="absolute end-6 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                                <button
                                  type="button"
                                  onClick={() => openEditGroupModal(g)}
                                  className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                  {isAr ? 'تعديل' : 'Edit'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteGroup(g)}
                                  className="w-full px-3 py-2 text-xs text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  {isAr ? 'حذف' : 'Delete'}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filteredGroups.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        />
      </div>

      {/* Create / Edit Group Popup with Permission Matrix */}
      <AppModal
        open={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
        title={
          editingGroup
            ? editingGroup.isSystem
              ? `${editingGroup.name} (${isAr ? 'مجموعة النظام' : 'System Group'})`
              : isAr
              ? `تعديل المجموعة: ${editingGroup.name}`
              : `Edit Group — ${editingGroup.name}`
            : isAr
            ? 'مجموعة صلاحيات جديدة'
            : 'New Group'
        }
        description={
          editingGroup?.isSystem
            ? isAr
              ? 'صلاحيات مدير النظام مقفلة للحفاظ على الوصول الكامل للمنصة.'
              : 'System administrator permissions are locked to preserve full platform access.'
            : isAr
            ? 'حدد اسم المجموعة واختر صلاحيات العرض والتعديل والحذف لكل وحدة.'
            : 'Define the group details and assign View, Edit, and Delete access per module.'
        }
        size="lg"
      >
        <form onSubmit={handleSaveGroup} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#001036] block mb-1.5">
                {isAr ? 'الاسم' : 'Name'}
                <span className="text-red-500 ms-1">*</span>
              </span>
              <input
                type="text"
                required
                disabled={Boolean(editingGroup?.isSystem)}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={isAr ? 'مثال: دعم العمليات' : 'e.g. Regional Support Agent'}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs bg-white disabled:bg-[#f8fafd] disabled:text-[#647494] focus:outline-none focus:border-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#001036] block mb-1.5">
                {isAr ? 'الوصف' : 'Description'}
              </span>
              <input
                type="text"
                disabled={Boolean(editingGroup?.isSystem)}
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                placeholder={isAr ? 'ملخص مختصر لمسؤوليات المجموعة...' : 'Brief summary of responsibilities...'}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs bg-white disabled:bg-[#f8fafd] disabled:text-[#647494] focus:outline-none focus:border-[#001036]"
              />
            </label>
          </div>

          <div className="rounded-xl border border-[#dce3ef] overflow-hidden">
            <div className="px-4 py-2.5 bg-[#f8fafd] border-b border-[#e8edf5] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#001036]">
                {isAr ? 'صلاحيات الوحدات' : 'Permissions Matrix'}
                {editingGroup && (
                  <span className="ms-2 text-[11px] font-normal text-[#647494]">
                    ({modalMemberCount} {modalMemberCount === 1 ? 'user' : 'users'})
                  </span>
                )}
              </span>
              {!editingGroup?.isSystem && (
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAllDraftPerms(true)}
                    className="font-semibold text-[#001036] hover:underline cursor-pointer"
                  >
                    {isAr ? 'تحديد الكل' : 'Select all'}
                  </button>
                  <span className="text-[#cbd5e1]">|</span>
                  <button
                    type="button"
                    onClick={() => setAllDraftPerms(false)}
                    className="font-medium text-[#647494] hover:text-[#001036] cursor-pointer"
                  >
                    {isAr ? 'مسح الكل' : 'Clear all'}
                  </button>
                </div>
              )}
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead className="sticky top-0 bg-white border-b border-[#eef2f9] text-[10.5px] font-semibold uppercase tracking-wide text-[#52658a]">
                  <tr>
                    <th className="py-2.5 px-4 text-start">{isAr ? 'الوحدة' : 'Module'}</th>
                    <th className="py-2.5 px-3 text-center">{isAr ? 'عرض' : 'View'}</th>
                    <th className="py-2.5 px-3 text-center">{isAr ? 'تعديل' : 'Edit'}</th>
                    <th className="py-2.5 px-3 text-center">{isAr ? 'حذف' : 'Delete'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2f8]">
                  {MODULE_KEYS.map((modKey) => {
                    const perm = draftPerms[modKey];
                    return (
                      <tr key={modKey} className="hover:bg-[#f8fafc]">
                        <td className="py-2.5 px-4 font-medium text-[#001036]">
                          {PERMISSION_MODULE_LABELS[modKey]}
                        </td>
                        {(['view', 'edit', 'delete'] as const).map((action) => {
                          const checked = Boolean(perm?.[action]);
                          return (
                            <td key={action} className="py-2.5 px-3 text-center">
                              <button
                                type="button"
                                disabled={Boolean(editingGroup?.isSystem)}
                                onClick={() => toggleDraftPerm(modKey, action)}
                                aria-label={`${PERMISSION_MODULE_LABELS[modKey]} ${action}`}
                                aria-pressed={checked}
                                className={`w-5 h-5 rounded inline-flex items-center justify-center border transition-colors ${
                                  editingGroup?.isSystem ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
                                } ${
                                  checked
                                    ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                                    : 'bg-white border-[#cbd5e1] text-transparent hover:border-[#001036]'
                                }`}
                              >
                                <Check className="w-3 h-3" strokeWidth={3} />
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eef2f9]">
            <button
              type="button"
              onClick={() => setGroupModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              {editingGroup?.isSystem ? (isAr ? 'إغلاق' : 'Close') : isAr ? 'إلغاء' : 'Cancel'}
            </button>
            {!editingGroup?.isSystem && (
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {editingGroup
                  ? isAr
                    ? 'حفظ التغييرات'
                    : 'Save Changes'
                  : isAr
                  ? 'إنشاء المجموعة'
                  : 'Create Group'}
              </button>
            )}
          </div>
        </form>
      </AppModal>

      {/* Users of this Group Popup */}
      <AppModal
        open={Boolean(membersGroup)}
        onClose={() => setMembersGroup(null)}
        title={
          membersGroup
            ? isAr
              ? `مستخدمو مجموعة: ${membersGroup.name}`
              : `Users in "${membersGroup.name}"`
            : ''
        }
        description={
          isAr
            ? 'قائمة المشغلين المعينين حالياً لهذه المجموعة.'
            : 'Console operators currently assigned to this permission group.'
        }
      >
        {membersGroup && (() => {
          const members = usersByGroup.get(membersGroup.id) ?? [];
          if (members.length === 0) {
            return (
              <div className="py-8 text-center text-xs text-[#647494]">
                {isAr
                  ? 'لا يوجد مستخدمون معينون لهذه المجموعة حالياً.'
                  : 'No users are currently assigned to this group.'}
              </div>
            );
          }
          return (
            <div className="divide-y divide-[#eef2f9]">
              {members.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#001036] truncate">{u.name}</p>
                    <p className="text-[11px] text-[#647494] truncate">{u.email}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold shrink-0 ${
                      u.active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {u.active ? (isAr ? 'نشط' : 'Active') : isAr ? 'معطل' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
          );
        })()}
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. SECURITY & OTP WHITELIST VIEW
 * ========================================================================= */
export function SecurityWhitelistView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [customerPhone, setCustomerPhone] = useState('');
  const [driverUsername, setDriverUsername] = useState('');

  const customerEntries = useMemo(
    () => store.securityWhitelist.filter((entry) => entry.role === 'Customer'),
    [store.securityWhitelist],
  );
  const driverEntries = useMemo(
    () => store.securityWhitelist.filter((entry) => entry.role === 'Driver'),
    [store.securityWhitelist],
  );

  const todayStamp = () => {
    const today = new Date();
    return `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const value = customerPhone.trim();
    if (!value) return;
    if (customerEntries.some((item) => item.phone === value)) {
      pushToast({ type: 'warning', title: 'Phone number already whitelisted' });
      return;
    }
    const entry: WhitelistEntry = {
      id: `wl-c-${Date.now()}`,
      role: 'Customer',
      name: value,
      phone: value,
      reason: 'Customer OTP bypass whitelist',
      addedAt: todayStamp(),
      active: true,
    };
    setStore((prev) => {
      const next = { ...prev, securityWhitelist: [...prev.securityWhitelist, entry] };
      savePlatformSettingsStore(next);
      return next;
    });
    setCustomerPhone('');
    pushToast({ type: 'success', title: 'Customer phone added to white list' });
  };

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    const value = driverUsername.trim();
    if (!value) return;
    if (driverEntries.some((item) => (item.username || item.name) === value)) {
      pushToast({ type: 'warning', title: 'Driver username already whitelisted' });
      return;
    }
    const entry: WhitelistEntry = {
      id: `wl-d-${Date.now()}`,
      role: 'Driver',
      name: value,
      phone: value,
      username: value,
      reason: 'Driver staging bypass whitelist',
      addedAt: todayStamp(),
      active: true,
    };
    setStore((prev) => {
      const next = { ...prev, securityWhitelist: [...prev.securityWhitelist, entry] };
      savePlatformSettingsStore(next);
      return next;
    });
    setDriverUsername('');
    pushToast({ type: 'success', title: 'Driver username added to white list' });
  };

  const handleRemove = (id: string) => {
    setStore((prev) => {
      const next = {
        ...prev,
        securityWhitelist: prev.securityWhitelist.filter((item) => item.id !== id),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({ type: 'info', title: 'Removed from white list' });
  };

  return (
    <div className="max-w-[960px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'الأمان' : 'Security'}
        breadcrumb={['Home', 'Settings', 'Users & Groups', isAr ? 'الأمان' : 'Security']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
      />

      {/* Customers white list card */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-4">
        <div>
          <h2 className="app-display text-sm font-bold text-[#001036]">
            {isAr ? 'القائمة البيضاء للعملاء' : 'Customers white list'}
          </h2>
          <p className="text-xs text-[#647494] mt-0.5">
            {isAr
              ? 'أضف أرقام هواتف العملاء المصرح لهم بتجاوز التحقق OTP.'
              : 'Add customer phone numbers allowed to bypass SMS OTP verification.'}
          </p>
        </div>

        <form onSubmit={handleAddCustomer} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder={isAr ? 'مثال: 97333224573' : 'e.g. 97333224573'}
            className="flex-1 h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono focus:outline-none focus:border-[#001036]"
          />
          <button
            type="submit"
            className="h-9 px-5 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'إضافة' : 'Add'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          {customerEntries.length === 0 ? (
            <span className="text-xs text-[#8997b3]">
              {isAr ? 'لا توجد أرقام مضافة بعد.' : 'No customer phone numbers added yet.'}
            </span>
          ) : (
            customerEntries.map((entry) => (
              <span
                key={entry.id}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#f4f7fc] border border-[#dce3ef] text-xs font-mono text-[#001036]"
              >
                {entry.phone}
                <button
                  type="button"
                  onClick={() => handleRemove(entry.id)}
                  aria-label={`Remove ${entry.phone}`}
                  className="text-[#647494] hover:text-red-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Drivers white list card */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-4">
        <div>
          <h2 className="app-display text-sm font-bold text-[#001036]">
            {isAr ? 'القائمة البيضاء للسائقين' : 'Drivers white list'}
          </h2>
          <p className="text-xs text-[#647494] mt-0.5">
            {isAr
              ? 'أضف أسماء مستخدمي السائقين المصرح لهم بتجاوز التحقق OTP.'
              : 'Add driver usernames allowed to bypass SMS OTP verification.'}
          </p>
        </div>

        <form onSubmit={handleAddDriver} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={driverUsername}
            onChange={(e) => setDriverUsername(e.target.value)}
            placeholder={isAr ? 'مثال: apple_test' : 'e.g. apple_test'}
            className="flex-1 h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono focus:outline-none focus:border-[#001036]"
          />
          <button
            type="submit"
            className="h-9 px-5 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'إضافة' : 'Add'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          {driverEntries.length === 0 ? (
            <span className="text-xs text-[#8997b3]">
              {isAr ? 'لا توجد حسابات مضافة بعد.' : 'No driver usernames added yet.'}
            </span>
          ) : (
            driverEntries.map((entry) => {
              const label = entry.username || entry.name || entry.phone;
              return (
                <span
                  key={entry.id}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#f4f7fc] border border-[#dce3ef] text-xs font-mono text-[#001036]"
                >
                  {label}
                  <button
                    type="button"
                    onClick={() => handleRemove(entry.id)}
                    aria-label={`Remove ${label}`}
                    className="text-[#647494] hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
