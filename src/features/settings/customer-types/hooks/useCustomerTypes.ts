'use client';

import { useEffect, useState, useCallback } from 'react';
import { useToast } from '@/lib/toast/toast-context';
import { customerTypeApiService } from '@/features/settings/customer-types/services/customer-type.service';
import type { CustomerType } from '@/types/v1';

export function useCustomerTypes() {
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeDesc, setNewTypeDesc] = useState('');

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editTarget, setEditTarget] = useState<CustomerType | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const types = await customerTypeApiService.list();
      setCustomerTypes(types);
    } catch {
      toast?.show({ severity: 'error', summary: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໄດ້', life: 3000 });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddCustomerType = useCallback(async () => {
    if (!newTypeName.trim()) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຊື່', life: 2000 });
      return;
    }
    try {
      const created = await customerTypeApiService.create({
        name: newTypeName.trim(),
        description: newTypeDesc.trim() || undefined,
      });
      setCustomerTypes((prev) => [...prev, created]);
      setNewTypeName('');
      setNewTypeDesc('');
      setShowAddDialog(false);
      toast?.show({ severity: 'success', summary: 'ເພີ່ມປະເພດລູກຄ້າສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ເພີ່ມບໍ່ສຳເລັດ', life: 3000 });
    }
  }, [newTypeName, newTypeDesc, toast]);

  const openEditDialog = useCallback((ct: CustomerType) => {
    setEditTarget(ct);
    setEditName(ct.name);
    setEditDesc(ct.description || '');
    setShowEditDialog(true);
  }, []);

  const handleEditCustomerType = useCallback(async () => {
    if (!editTarget || !editName.trim()) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຊື່', life: 2000 });
      return;
    }
    try {
      const updated = await customerTypeApiService.update(editTarget.id, {
        name: editName.trim(),
        description: editDesc.trim() || undefined,
      });
      setCustomerTypes((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setShowEditDialog(false);
      setEditTarget(null);
      setEditName('');
      setEditDesc('');
      toast?.show({ severity: 'success', summary: 'ແກ້ໄຂສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ແກ້ໄຂບໍ່ສຳເລັດ', life: 3000 });
    }
  }, [editTarget, editName, editDesc, toast]);

  const handleDelete = useCallback(async () => {
    if (!deleteTargetId) return;
    try {
      await customerTypeApiService.delete(deleteTargetId);
      setCustomerTypes((prev) => prev.filter((item) => item.id !== deleteTargetId));
      setDeleteTargetId(null);
      toast?.show({ severity: 'success', summary: 'ລຶບສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ລຶບບໍ່ສຳເລັດ', life: 3000 });
    }
  }, [deleteTargetId, toast]);

  return {
    isLoading,
    customerTypes,
    showAddDialog,
    setShowAddDialog,
    newTypeName,
    setNewTypeName,
    newTypeDesc,
    setNewTypeDesc,
    showEditDialog,
    setShowEditDialog,
    editTarget,
    setEditTarget,
    editName,
    setEditName,
    editDesc,
    setEditDesc,
    deleteTargetId,
    setDeleteTargetId,
    handleAddCustomerType,
    openEditDialog,
    handleEditCustomerType,
    handleDelete,
  };
}
