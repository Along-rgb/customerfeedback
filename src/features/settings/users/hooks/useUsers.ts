'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/lib/toast/toast-context';
import { userApiService } from '@/features/settings/users/services/user.service';
import { geographyApiService } from '@/lib/api/geography.service';
import type { User, UserRole, Region, Province } from '@/types/v1';

export function useUsers() {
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
    provinceIds: [] as string[],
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
          geographyApiService.listProvinces({ limit: 50 }),
        ]);
        setRegions(Array.isArray(regRes) ? regRes : (regRes as unknown as { data: Region[] })?.data ?? []);
        setProvinces(Array.isArray(provRes) ? provRes : (provRes as unknown as { data: Province[] })?.data ?? []);
      } catch {
        // geography data is supplementary
      }
    }
    loadGeo();
  }, []);

  const handleCreateUser = useCallback(async () => {
    if (!newUser.username || !newUser.email || !newUser.password || !newUser.name || !newUser.role) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຂໍ້ມູນໃຫ້ຄົບ', life: 2000 });
      return;
    }
    if (newUser.role === 'REGION_ADMIN' && !newUser.regionId) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາເລືອກພາກທີ່ຮັບຜິດຊອບ', life: 2000 });
      return;
    }
    if (newUser.role === 'PROVINCE_ADMIN' && newUser.provinceIds.length === 0) {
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
      if (newUser.role === 'PROVINCE_ADMIN' && newUser.provinceIds.length > 0) {
        payload.provinceId = String(newUser.provinceIds[0]);
      }
      const created = await userApiService.create(payload);
      setUsers((prev) => [...prev, created]);
      setNewUser({ username: '', email: '', password: '', name: '', role: '', regionId: '', provinceIds: [] });
      setShowCreateDialog(false);
      toast?.show({ severity: 'success', summary: 'ສ້າງຜູ້ໃຊ້ສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ສ້າງຜູ້ໃຊ້ບໍ່ສຳເລັດ', life: 3000 });
    }
  }, [newUser, toast]);

  const handleChangePassword = useCallback(async () => {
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
  }, [newPassword, passwordDialogUser, toast]);

  const handleUpdatePermission = useCallback(async () => {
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
  }, [selectedRole, permissionDialogUser, toast]);

  const handleToggleStatus = useCallback(async () => {
    if (!statusDialogUser) return;
    try {
      const updated = await userApiService.updateStatus(statusDialogUser.id, !statusDialogUser.isActive);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setStatusDialogUser(null);
      toast?.show({ severity: 'success', summary: 'ອັບເດດສະຖານະສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ອັບເດດສະຖານະບໍ່ສຳເລັດ', life: 3000 });
    }
  }, [statusDialogUser, toast]);

  return {
    activeIndex,
    setActiveIndex,
    users,
    isLoading,
    regions,
    provinces,
    showCreateDialog,
    setShowCreateDialog,
    newUser,
    setNewUser,
    passwordDialogUser,
    setPasswordDialogUser,
    newPassword,
    setNewPassword,
    permissionDialogUser,
    setPermissionDialogUser,
    selectedRole,
    setSelectedRole,
    statusDialogUser,
    setStatusDialogUser,
    showCreatePwd,
    setShowCreatePwd,
    showChangePwd,
    setShowChangePwd,
    handleCreateUser,
    handleChangePassword,
    handleUpdatePermission,
    handleToggleStatus,
  };
}
