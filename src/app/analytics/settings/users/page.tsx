'use client';

import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { TabView, TabPanel } from 'primereact/tabview';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { useToast } from '@/lib/toast/toast-context';
import type { User, UserRole } from '@/types/v1';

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
      <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ background: '#f3f4f6', textAlign: 'center' }}>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center' }}>ຊື່ຜູ້ໃຊ້</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center' }}>ອີເມວ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center' }}>ລະຫັດຜ່ານ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center' }}>ຊື່</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center' }}>ສິດຜູ້ໃຊ້</th>
            {onAction && <th style={{ padding: '10px 12px', fontWeight: 600, width: 120, textAlign: 'center' }}>ຈັດການ</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>{u.username}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>{u.email}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>••••••••</td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>{u.name}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 4,
                    fontSize: '0.8rem',
                    fontWeight: 600,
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
              {onAction && (
                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                  <Button
                    label={actionLabel}
                    icon={actionIcon}
                    size="small"
                    severity={actionSeverity}
                    onClick={() => onAction(u)}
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

const MOCK_USERS: User[] = [
  {
    id: '1',
    username: 'admin01',
    email: 'admin@edl.la',
    name: 'Admin One',
    password: 'hashed',
    role: 'SUPER_ADMIN',
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: '2',
    username: 'region01',
    email: 'region@edl.la',
    name: 'Region Manager',
    password: 'hashed',
    role: 'REGION_ADMIN',
    regionId: 'r1',
    isActive: true,
    createdAt: '2024-02-01',
    updatedAt: '2024-02-01',
  },
  {
    id: '3',
    username: 'province01',
    email: 'province@edl.la',
    name: 'Province Officer',
    password: 'hashed',
    role: 'PROVINCE_ADMIN',
    provinceId: 'p1',
    isActive: true,
    createdAt: '2024-03-01',
    updatedAt: '2024-03-01',
  },
];

export default function UsersSettingsPage() {
  const toast = useToast();
  const [activeIndex, setActiveIndex] = useState(0);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    role: '' as UserRole | '',
  });

  const [passwordDialogUser, setPasswordDialogUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [permissionDialogUser, setPermissionDialogUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');

  const [statusDialogUser, setStatusDialogUser] = useState<User | null>(null);

  const handleCreateUser = () => {
    if (!newUser.username || !newUser.email || !newUser.password || !newUser.name || !newUser.role) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຂໍ້ມູນໃຫ້ຄົບ', life: 2000 });
      return;
    }
    const created: User = {
      id: String(Date.now()),
      username: newUser.username,
      email: newUser.email,
      password: 'hashed',
      name: newUser.name,
      role: newUser.role as UserRole,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, created]);
    setNewUser({ username: '', email: '', password: '', name: '', role: '' });
    setShowCreateDialog(false);
    toast?.show({ severity: 'success', summary: 'ສ້າງຜູ້ໃຊ້ສຳເລັດ', life: 2000 });
  };

  const handleChangePassword = () => {
    if (!newPassword || newPassword.length < 6) {
      toast?.show({ severity: 'warn', summary: 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງນ້ອຍ 6 ຕົວອັກສອນ', life: 2000 });
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === passwordDialogUser?.id ? { ...u, updatedAt: new Date().toISOString() } : u))
    );
    setNewPassword('');
    setPasswordDialogUser(null);
    toast?.show({ severity: 'success', summary: 'ປ່ຽນລະຫັດຜ່ານສຳເລັດ', life: 2000 });
  };

  const handleUpdatePermission = () => {
    if (!selectedRole || !permissionDialogUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === permissionDialogUser.id ? { ...u, role: selectedRole, updatedAt: new Date().toISOString() } : u))
    );
    setSelectedRole('');
    setPermissionDialogUser(null);
    toast?.show({ severity: 'success', summary: 'ອັບເດດສິດສຳເລັດ', life: 2000 });
  };

  const handleToggleStatus = () => {
    if (!statusDialogUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === statusDialogUser.id ? { ...u, isActive: !u.isActive, updatedAt: new Date().toISOString() } : u))
    );
    setStatusDialogUser(null);
    toast?.show({ severity: 'success', summary: 'ອັບເດດສະຖານະສຳເລັດ', life: 2000 });
  };

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ຈັດການຜູ້ໃຊ້ງານ</h1>

          <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
            {/* Tab 0: ສ້າງຜູ້ໃຊ້ */}
            <TabPanel header="ສ້າງຜູ້ໃຊ້">
              <div className="card-surface">
                <div className="flex justify-content-between align-items-center mb-3">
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
            </TabPanel>
          </TabView>
        </main>
      </div>

      {/* Dialog: ສ້າງຜູ້ໃຊ້ */}
      <Dialog
        header="ສ້າງຜູ້ໃຊ້ໃໝ່"
        visible={showCreateDialog}
        onHide={() => setShowCreateDialog(false)}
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
            <Password
              value={newUser.password}
              onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
              toggleMask
              className="w-full"
              inputClassName="w-full"
            />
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
              onChange={(e) => setNewUser((p) => ({ ...p, role: e.value }))}
              options={ROLE_OPTIONS}
              placeholder="ເລືອກສິດ"
              className="w-full"
            />
          </div>
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleCreateUser} className="w-full" />
        </div>
      </Dialog>

      {/* Dialog: ປ່ຽນລະຫັດຜ່ານ */}
      <Dialog
        header={`ປ່ຽນລະຫັດຜ່ານ - ${passwordDialogUser?.username ?? ''}`}
        visible={!!passwordDialogUser}
        onHide={() => setPasswordDialogUser(null)}
        style={{ width: 360 }}
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ລະຫັດຜ່ານໃໝ່</label>
            <Password
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              toggleMask
              className="w-full"
              inputClassName="w-full"
            />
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
