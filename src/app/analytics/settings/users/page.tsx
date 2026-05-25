'use client';

import { useState, useEffect, useCallback } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { TabView, TabPanel } from 'primereact/tabview';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { useToast } from '@/lib/toast/toast-context';
import { userApiService } from '@/lib/api/user.service';
import { geographyApiService } from '@/lib/api/geography.service';
import type { User, UserRole, Region, Province } from '@/types/v1';

interface UsersTableProps {
  users: User[];
  actionLabel?: string;
  actionIcon?: string;
  actionSeverity?: 'success' | 'warning' | 'danger' | 'info' | 'secondary' | 'help';
  onAction?: (user: User) => void;
}

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: 'SUPER_ADMIN', value: 'SUPER_ADMIN' },
  { label: 'REGION_ADMIN', value: 'REGION_ADMIN' },
  { label: 'PROVINCE_ADMIN', value: 'PROVINCE_ADMIN' },
];

function UsersTable({ users, actionLabel, actionIcon, actionSeverity, onAction }: UsersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem', minWidth: 700, width: '100%' }}>
        <thead>
          <tr style={{ background: '#f3f4f6', textAlign: 'center' }}>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຊື່ຜູ້ໃຊ້</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ອີເມວ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຊື່</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ສິດຜູ້ໃຊ້</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ສະຖານະ</th>
            {onAction && <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຈັດການ</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{u.username}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{u.email}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{u.name}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 4,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    background:
                      u.role === 'SUPER_ADMIN'
                        ? '#dbeafe'
                        : u.role === 'REGION_ADMIN'
                          ? '#dcfce7'
                          : '#fef3c7',
                    color:
                      u.role === 'SUPER_ADMIN'
                        ? '#1d4ed8'
                        : u.role === 'REGION_ADMIN'
                          ? '#15803d'
                          : '#b45309',
                  }}
                >
                  {u.role}
                </span>
              </td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                <span style={{ color: u.isActive ? '#15803d' : '#dc2626', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {u.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}
                </span>
              </td>
              {onAction && (
                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                  <Button
                    label={actionLabel}
                    icon={actionIcon}
                    size="small"
                    severity={actionSeverity}
                    onClick={() => onAction(u)}
                    style={{ whiteSpace: 'nowrap' }}
                  />
                </td>
              )}
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={onAction ? 6 : 5} style={{ padding: '24px 12px', textAlign: 'center', color: '#6b7280' }}>
                ບໍ່ມີຂໍ້ມູນ
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

interface HierarchicalUsersTableProps {
  users: User[];
  regions: Region[];
  provinces: Province[];
  actionLabel?: string;
  actionIcon?: string;
  actionSeverity?: 'success' | 'warning' | 'danger' | 'info' | 'secondary' | 'help';
  onAction?: (user: User) => void;
}

function HierarchicalUsersTable({ users, regions, provinces, actionLabel, actionIcon, actionSeverity, onAction }: HierarchicalUsersTableProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const regionAdmins = users.filter((u) => u.role === 'REGION_ADMIN');

  if (regionAdmins.length === 0) {
    return (
      <p style={{ color: '#6b7280', textAlign: 'center', padding: '16px 0' }}>
        ບໍ່ມີຂໍ້ມູນຜູ້ດູແລລະດັບພາກ
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem', minWidth: 800, width: '100%' }}>
        <thead>
          <tr style={{ background: '#f3f4f6', textAlign: 'center' }}>
            <th style={{ padding: '10px 12px', fontWeight: 600, width: 40 }}></th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຊື່ຜູ້ໃຊ້</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ອີເມວ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຊື່</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ສິດ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ພາກ / ແຂວງ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ສະຖານະ</th>
            {onAction && <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຈັດການ</th>}
          </tr>
        </thead>
        <tbody>
          {regionAdmins.flatMap((ra) => {
            const regionName = regions.find((r) => r.id === ra.regionId)?.name ?? '—';
            const isExpanded = expandedIds.has(ra.id);
            const provinceIdsInRegion = new Set(
              provinces.filter((p) => p.regionId === ra.regionId).map((p) => p.id)
            );
            const childAdmins = users.filter(
              (u) => u.role === 'PROVINCE_ADMIN' && u.provinceId && provinceIdsInRegion.has(u.provinceId)
            );

            const rows = [
              <tr key={ra.id} style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                  {childAdmins.length > 0 && (
                    <Button
                      icon={isExpanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'}
                      text
                      rounded
                      severity="secondary"
                      style={{ width: 28, height: 28, padding: 0 }}
                      onClick={() => toggleExpand(ra.id)}
                    />
                  )}
                </td>
                <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600, whiteSpace: 'nowrap' }}>{ra.username}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{ra.email}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{ra.name}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: '0.8rem', fontWeight: 600, background: '#dcfce7', color: '#15803d', whiteSpace: 'nowrap' }}>
                    REGION_ADMIN
                  </span>
                </td>
                <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{regionName}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                  <span style={{ color: ra.isActive ? '#15803d' : '#dc2626', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {ra.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}
                  </span>
                </td>
                {onAction && (
                  <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                    <Button
                      label={actionLabel}
                      icon={actionIcon}
                      size="small"
                      severity={actionSeverity}
                      onClick={() => onAction(ra)}
                      style={{ whiteSpace: 'nowrap' }}
                    />
                  </td>
                )}
              </tr>,
            ];

            if (isExpanded) {
              childAdmins.forEach((ca) => {
                const provinceName = provinces.find((p) => p.id === ca.provinceId)?.name ?? '—';
                rows.push(
                  <tr key={ca.id} style={{ borderBottom: '1px solid #f3f4f6', background: '#fff' }}>
                    <td></td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', paddingLeft: 32, whiteSpace: 'nowrap' }}>{ca.username}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{ca.email}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{ca.name}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: '0.8rem', fontWeight: 600, background: '#fef3c7', color: '#b45309', whiteSpace: 'nowrap' }}>
                        PROVINCE_ADMIN
                      </span>
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{provinceName}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                      <span style={{ color: ca.isActive ? '#15803d' : '#dc2626', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {ca.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}
                      </span>
                    </td>
                    {onAction && (
                      <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                        <Button
                          label={actionLabel}
                          icon={actionIcon}
                          size="small"
                          severity={actionSeverity}
                          onClick={() => onAction(ca)}
                          style={{ whiteSpace: 'nowrap' }}
                        />
                      </td>
                    )}
                  </tr>
                );
              });
            }

            return rows;
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function UsersSettingsPage() {
  const toast = useToast();
  const [activeIndex, setActiveIndex] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    role: '' as UserRole | '',
    regionId: '',
    provinceId: '',
  });

  const [passwordDialogUser, setPasswordDialogUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [permissionDialogUser, setPermissionDialogUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');

  const [statusDialogUser, setStatusDialogUser] = useState<User | null>(null);

  const [showCreatePwd, setShowCreatePwd] = useState(false);
  const [showChangePwd, setShowChangePwd] = useState(false);

  const [regions, setRegions] = useState<Region[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);

  useEffect(() => {
    async function loadUsers() {
      setIsLoading(true);
      try {
        const res = await userApiService.list({ limit: 100 });
        setUsers(Array.isArray(res.data) ? res.data : []);
      } catch {
        toast?.show({ severity: 'error', summary: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນຜູ້ໃຊ້ໄດ້', life: 3000 });
      } finally {
        setIsLoading(false);
      }
    }
    loadUsers();
  }, [toast]);

  useEffect(() => {
    async function loadGeo() {
      try {
        const [regRes, provRes] = await Promise.all([
          geographyApiService.listRegions(),
          geographyApiService.listProvinces(),
        ]);
        setRegions(Array.isArray(regRes) ? regRes : (regRes as unknown as { data: Region[] })?.data ?? []);
        setProvinces(Array.isArray(provRes) ? provRes : (provRes as unknown as { data: Province[] })?.data ?? []);
      } catch {
        // geography data is supplementary
      }
    }
    loadGeo();
  }, []);

  const handleCreateUser = async () => {
    if (!newUser.username || !newUser.email || !newUser.password || !newUser.name || !newUser.role) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຂໍ້ມູນໃຫ້ຄົບ', life: 2000 });
      return;
    }
    if (newUser.role === 'REGION_ADMIN' && !newUser.regionId) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາເລືອກພາກທີ່ຮັບຜິດຊອບ', life: 2000 });
      return;
    }
    if (newUser.role === 'PROVINCE_ADMIN' && !newUser.provinceId) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາເລືອກແຂວງທີ່ຮັບຜິດຊອບ', life: 2000 });
      return;
    }
    try {
      const payload: Parameters<typeof userApiService.create>[0] = {
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role as UserRole,
      };
      if (newUser.role === 'REGION_ADMIN' && newUser.regionId) {
        payload.regionId = String(newUser.regionId);
      }
      if (newUser.role === 'PROVINCE_ADMIN' && newUser.provinceId) {
        payload.provinceId = String(newUser.provinceId);
      }
      const created = await userApiService.create(payload);
      setUsers((prev) => [...prev, created]);
      setNewUser({ username: '', email: '', password: '', name: '', role: '', regionId: '', provinceId: '' });
      setShowCreateDialog(false);
      toast?.show({ severity: 'success', summary: 'ສ້າງຜູ້ໃຊ້ສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ສ້າງຜູ້ໃຊ້ບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast?.show({ severity: 'warn', summary: 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງນ້ອຍ 6 ຕົວອັກສອນ', life: 2000 });
      return;
    }
    if (!passwordDialogUser) return;
    try {
      await userApiService.resetPassword(passwordDialogUser.id, newPassword);
      setNewPassword('');
      setPasswordDialogUser(null);
      toast?.show({ severity: 'success', summary: 'ປ່ຽນລະຫັດຜ່ານສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ປ່ຽນລະຫັດຜ່ານບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  const handleUpdatePermission = async () => {
    if (!selectedRole || !permissionDialogUser) return;
    try {
      const updated = await userApiService.updateRole(permissionDialogUser.id, selectedRole);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setSelectedRole('');
      setPermissionDialogUser(null);
      toast?.show({ severity: 'success', summary: 'ອັບເດດສິດສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ອັບເດດສິດບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  const handleToggleStatus = async () => {
    if (!statusDialogUser) return;
    try {
      const updated = await userApiService.updateStatus(statusDialogUser.id, !statusDialogUser.isActive);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setStatusDialogUser(null);
      toast?.show({ severity: 'success', summary: 'ອັບເດດສະຖານະສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ອັບເດດສະຖານະບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ຈັດການຜູ້ໃຊ້ງານ</h1>

          {isLoading ? (
            <div className="flex justify-content-center py-5">
              <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
            </div>
          ) : (
            <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
            {/* Tab 0: ສ້າງຜູ້ໃຊ້ */}
            <TabPanel header="ສ້າງຜູ້ໃຊ້">
              <div className="card-surface">
                <div className="flex justify-content-between align-items-center mb-3" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <h3 style={{ margin: 0 }}>ລາຍການຜູ້ໃຊ້ງານ</h3>
                  <Button
                    label="ສ້າງຜູ້ໃຊ້"
                    icon="pi pi-plus"
                    size="small"
                    onClick={() => setShowCreateDialog(true)}
                  />
                </div>
                <UsersTable users={users} />
              </div>
              <div className="card-surface" style={{ marginTop: 16 }}>
                <h3 style={{ marginTop: 0 }}>ໂຄງສ້າງຜູ້ດູແລລະບົບຕາມພາກ</h3>
                <HierarchicalUsersTable users={users} regions={regions} provinces={provinces} />
              </div>
            </TabPanel>

            {/* Tab 1: ປ່ຽນລະຫັດຜ່ານ */}
            <TabPanel header="ປ່ຽນລະຫັດຜ່ານ">
              <div className="card-surface">
                <h3 style={{ marginTop: 0 }}>ປ່ຽນລະຫັດຜ່ານ</h3>
                <UsersTable
                  users={users}
                  actionLabel="ປ່ຽນລະຫັດ"
                  actionIcon="pi pi-key"
                  actionSeverity="warning"
                  onAction={(u) => {
                    setPasswordDialogUser(u);
                    setNewPassword('');
                  }}
                />
              </div>
              <div className="card-surface" style={{ marginTop: 16 }}>
                <h3 style={{ marginTop: 0 }}>ໂຄງສ້າງຜູ້ດູແລລະບົບຕາມພາກ</h3>
                <HierarchicalUsersTable
                  users={users}
                  regions={regions}
                  provinces={provinces}
                  actionLabel="ປ່ຽນລະຫັດ"
                  actionIcon="pi pi-key"
                  actionSeverity="warning"
                  onAction={(u) => {
                    setPasswordDialogUser(u);
                    setNewPassword('');
                  }}
                />
              </div>
            </TabPanel>

            {/* Tab 2: ອັບເດດສິດການໃຊ້ງານ */}
            <TabPanel header="ອັບເດດສິດການໃຊ້ງານ">
              <div className="card-surface">
                <h3 style={{ marginTop: 0 }}>ອັບເດດສິດການໃຊ້ງານ</h3>
                <UsersTable
                  users={users}
                  actionLabel="ອັບເດດສິດ"
                  actionIcon="pi pi-shield"
                  actionSeverity="info"
                  onAction={(u) => {
                    setPermissionDialogUser(u);
                    setSelectedRole(u.role);
                  }}
                />
              </div>
              <div className="card-surface" style={{ marginTop: 16 }}>
                <h3 style={{ marginTop: 0 }}>ໂຄງສ້າງຜູ້ດູແລລະບົບຕາມພາກ</h3>
                <HierarchicalUsersTable
                  users={users}
                  regions={regions}
                  provinces={provinces}
                  actionLabel="ອັບເດດສິດ"
                  actionIcon="pi pi-shield"
                  actionSeverity="info"
                  onAction={(u) => {
                    setPermissionDialogUser(u);
                    setSelectedRole(u.role);
                  }}
                />
              </div>
            </TabPanel>

            {/* Tab 3: ອັບເດດສະຖານະ */}
            <TabPanel header="ອັບເດດສະຖານະ">
              <div className="card-surface">
                <h3 style={{ marginTop: 0 }}>ອັບເດດສະຖານະ</h3>
                <UsersTable
                  users={users}
                  actionLabel={users.find((u) => u.id === statusDialogUser?.id)?.isActive ? 'ປິດ' : 'ເປີດ'}
                  actionIcon="pi pi-sync"
                  actionSeverity="secondary"
                  onAction={(u) => setStatusDialogUser(u)}
                />
              </div>
              <div className="card-surface" style={{ marginTop: 16 }}>
                <h3 style={{ marginTop: 0 }}>ໂຄງສ້າງຜູ້ດູແລລະບົບຕາມພາກ</h3>
                <HierarchicalUsersTable
                  users={users}
                  regions={regions}
                  provinces={provinces}
                  actionLabel={users.find((u) => u.id === statusDialogUser?.id)?.isActive ? 'ປິດ' : 'ເປີດ'}
                  actionIcon="pi pi-sync"
                  actionSeverity="secondary"
                  onAction={(u) => setStatusDialogUser(u)}
                />
              </div>
            </TabPanel>
          </TabView>
          )}
        </main>
      </div>

      {/* Dialog: ສ້າງຜູ້ໃຊ້ */}
      <Dialog
        header="ສ້າງຜູ້ໃຊ້ໃໝ່"
        visible={showCreateDialog}
        onHide={() => { setShowCreateDialog(false); setShowCreatePwd(false); }}
        style={{ width: 400 }}
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ຊື່ຜູ້ໃຊ້</label>
            <InputText
              value={newUser.username}
              onChange={(e) => setNewUser((p) => ({ ...p, username: e.target.value }))}
              className="w-full"
            />
          </div>
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ອີເມວ</label>
            <InputText
              value={newUser.email}
              onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
              className="w-full"
            />
          </div>
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ລະຫັດຜ່ານ</label>
            <div className="p-inputgroup flex-1">
              <InputText
                value={newUser.password}
                onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                type={showCreatePwd ? 'text' : 'password'}
                className="w-full"
              />
              <Button
                icon={showCreatePwd ? 'pi pi-eye-slash' : 'pi pi-eye'}
                onClick={() => setShowCreatePwd((v) => !v)}
                type="button"
                severity="secondary"
                text
              />
            </div>
          </div>
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ຊື່</label>
            <InputText
              value={newUser.name}
              onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
              className="w-full"
            />
          </div>
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ສິດຜູ້ໃຊ້</label>
            <Dropdown
              value={newUser.role}
              onChange={(e) => setNewUser((p) => ({ ...p, role: e.value, regionId: '', provinceId: '' }))}
              options={ROLE_OPTIONS}
              placeholder="ເລືອກສິດ"
              className="w-full"
            />
          </div>
          {newUser.role === 'REGION_ADMIN' && (
            <div className="flex flex-column gap-1">
              <label style={{ fontWeight: 600 }}>ພາກທີ່ຮັບຜິດຊອບ</label>
              <Dropdown
                value={newUser.regionId}
                onChange={(e) => setNewUser((p) => ({ ...p, regionId: e.value }))}
                options={regions}
                optionLabel="name"
                optionValue="id"
                placeholder="ເລືອກພາກ"
                className="w-full"
              />
            </div>
          )}
          {newUser.role === 'PROVINCE_ADMIN' && (
            <div className="flex flex-column gap-1">
              <label style={{ fontWeight: 600 }}>ແຂວງທີ່ຮັບຜິດຊອບ</label>
              <Dropdown
                value={newUser.provinceId}
                onChange={(e) => setNewUser((p) => ({ ...p, provinceId: e.value }))}
                options={provinces}
                optionLabel="name"
                optionValue="id"
                placeholder="ເລືອກແຂວງ"
                className="w-full"
              />
            </div>
          )}
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleCreateUser} className="w-full" />
        </div>
      </Dialog>

      {/* Dialog: ປ່ຽນລະຫັດຜ່ານ */}
      <Dialog
        header={`ປ່ຽນລະຫັດຜ່ານ - ${passwordDialogUser?.username ?? ''}`}
        visible={!!passwordDialogUser}
        onHide={() => { setPasswordDialogUser(null); setShowChangePwd(false); }}
        style={{ width: 360 }}
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ລະຫັດຜ່ານໃໝ່</label>
            <div className="p-inputgroup flex-1">
              <InputText
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                type={showChangePwd ? 'text' : 'password'}
                className="w-full"
              />
              <Button
                icon={showChangePwd ? 'pi pi-eye-slash' : 'pi pi-eye'}
                onClick={() => setShowChangePwd((v) => !v)}
                type="button"
                severity="secondary"
                text
              />
            </div>
          </div>
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleChangePassword} className="w-full" />
        </div>
      </Dialog>

      {/* Dialog: ອັບເດດສິດ */}
      <Dialog
        header={`ອັບເດດສິດ - ${permissionDialogUser?.username ?? ''}`}
        visible={!!permissionDialogUser}
        onHide={() => setPermissionDialogUser(null)}
        style={{ width: 360 }}
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ສິດຜູ້ໃຊ້</label>
            <Dropdown
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.value)}
              options={ROLE_OPTIONS}
              placeholder="ເລືອກສິດ"
              className="w-full"
            />
          </div>
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleUpdatePermission} className="w-full" />
        </div>
      </Dialog>

      {/* Dialog: ອັບເດດສະຖານະ */}
      <Dialog
        header="ຢືນຢັນການອັບເດດສະຖານະ"
        visible={!!statusDialogUser}
        onHide={() => setStatusDialogUser(null)}
        style={{ width: 340 }}
        modal
        footer={
          <div className="flex gap-2 justify-content-end">
            <Button label="ຍົກເລີກ" outlined onClick={() => setStatusDialogUser(null)} />
            <Button
              label={statusDialogUser?.isActive ? 'ປິດການໃຊ້ງານ' : 'ເປີດການໃຊ້ງານ'}
              severity={statusDialogUser?.isActive ? 'danger' : 'success'}
              onClick={handleToggleStatus}
            />
          </div>
        }
      >
        <p>
          ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການ{statusDialogUser?.isActive ? 'ປິດ' : 'ເປີດ'}ການໃຊ້ງານຂອງ <strong>{statusDialogUser?.username}</strong>?
        </p>
      </Dialog>
    </div>
  );
}
