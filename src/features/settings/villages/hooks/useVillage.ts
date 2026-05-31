'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/lib/toast/toast-context';
import { geographyApiService } from '@/lib/api/geography.service';
import type { Region, Province, District } from '@/types/v1';

export interface VillageWithRelations {
  id: string;
  name: string;
  districtId: string;
  createdAt: string;
  updatedAt: string;
  district: {
    name: string;
    province: {
      name: string;
      region: {
        name: string;
      };
    };
  };
}

interface VillageFormData {
  name: string;
  regionId: string;
  provinceId: string;
  districtId: string;
}

const EMPTY_FORM: VillageFormData = {
  name: '',
  regionId: '',
  provinceId: '',
  districtId: '',
};

export function useVillage() {
  const toast = useToast();

  const [villages, setVillages] = useState<VillageWithRelations[]>([]);
  const [loading, setLoading] = useState(false);

  const [regions, setRegions] = useState<Region[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);

  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VillageFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');

  const loadVillages = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await geographyApiService.listVillages() as unknown;
      const data = Array.isArray(raw)
        ? (raw as VillageWithRelations[])
        : (raw as { data?: VillageWithRelations[] })?.data ?? [];
      setVillages(data);
    } catch {
      toast?.show({ severity: 'error', summary: 'ຜິດພາດ', detail: 'ບໍ່ສາມາດດຶງຂໍ້ມູນບ້ານໄດ້', life: 3000 });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadRegions = useCallback(async () => {
    try {
      const raw = await geographyApiService.listRegions() as unknown;
      const data = Array.isArray(raw) ? (raw as Region[]) : (raw as { data?: Region[] })?.data ?? [];
      setRegions(data);
    } catch {
      // silently fail
    }
  }, []);

  const loadProvinces = useCallback(async (regionId?: string) => {
    try {
      const raw = await geographyApiService.listProvinces(regionId ? { regionId } : undefined) as unknown;
      const data = Array.isArray(raw) ? (raw as Province[]) : (raw as { data?: Province[] })?.data ?? [];
      setProvinces(data);
    } catch {
      // silently fail
    }
  }, []);

  const loadDistricts = useCallback(async (provinceId?: string) => {
    try {
      const raw = await geographyApiService.listDistricts(provinceId) as unknown;
      const data = Array.isArray(raw) ? (raw as District[]) : (raw as { data?: District[] })?.data ?? [];
      setDistricts(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    loadVillages();
    loadRegions();
  }, [loadVillages, loadRegions]);

  useEffect(() => {
    if (form.regionId) {
      loadProvinces(form.regionId);
      if (!isEditMode) {
        setForm((prev) => ({ ...prev, provinceId: '', districtId: '' }));
      }
    } else {
      setProvinces([]);
      if (!isEditMode) {
        setForm((prev) => ({ ...prev, provinceId: '', districtId: '' }));
      }
    }
  }, [form.regionId, loadProvinces, isEditMode]);

  useEffect(() => {
    if (form.provinceId) {
      loadDistricts(form.provinceId);
      if (!isEditMode) {
        setForm((prev) => ({ ...prev, districtId: '' }));
      }
    } else {
      setDistricts([]);
      if (!isEditMode) {
        setForm((prev) => ({ ...prev, districtId: '' }));
      }
    }
  }, [form.provinceId, loadDistricts, isEditMode]);

  const filteredVillages = useMemo(() => {
    if (!search.trim()) return villages;
    const q = search.trim().toLowerCase();
    return villages.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.district?.name?.toLowerCase().includes(q) ||
        v.district?.province?.name?.toLowerCase().includes(q) ||
        v.district?.province?.region?.name?.toLowerCase().includes(q),
    );
  }, [villages, search]);

  const openAddDialog = useCallback(() => {
    setIsEditMode(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setProvinces([]);
    setDistricts([]);
    setDialogVisible(true);
  }, []);

  const openEditDialog = useCallback((village: VillageWithRelations) => {
    setIsEditMode(true);
    setEditingId(village.id);
    setForm({
      name: village.name,
      regionId: '',
      provinceId: '',
      districtId: village.districtId,
    });
    setDialogVisible(true);

    geographyApiService
      .listDistricts()
      .then((allDistricts) => {
        const district = allDistricts.find((d) => d.id === village.districtId);
        if (district) {
          setForm((prev) => ({ ...prev, provinceId: district.provinceId }));
          geographyApiService
            .listProvinces()
            .then((allProvinces) => {
              const province = allProvinces.find((p) => p.id === district.provinceId);
              if (province) {
                setForm((prev) => ({ ...prev, regionId: province.regionId }));
                loadProvinces(province.regionId);
                loadDistricts(district.provinceId);
              }
            });
        }
      })
      .catch(() => {
        // silently fail
      });
  }, [loadProvinces, loadDistricts]);

  const handleSave = useCallback(async () => {
    if (!form.name.trim() || !form.regionId || !form.provinceId || !form.districtId) {
      toast?.show({ severity: 'warn', summary: 'ຂໍ້ມູນບໍ່ຄົບຖ້ວນ', detail: 'ກະລຸນາຕື່ມຂໍ້ມູນໃຫ້ຄົບຖ້ວນ', life: 3000 });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        regionId: form.regionId,
        provinceId: form.provinceId,
        districtId: form.districtId,
      };

      if (isEditMode && editingId) {
        await geographyApiService.updateVillage(editingId, payload);
        toast?.show({ severity: 'success', summary: 'ສຳເລັດ', detail: 'ແກ້ໄຂບ້ານສຳເລັດ', life: 3000 });
      } else {
        await geographyApiService.createVillage(payload);
        toast?.show({ severity: 'success', summary: 'ສຳເລັດ', detail: 'ສ້າງບ້ານສຳເລັດ', life: 3000 });
      }

      setDialogVisible(false);
      loadVillages();
    } catch {
      toast?.show({
        severity: 'error',
        summary: 'ຜິດພາດ',
        detail: isEditMode ? 'ບໍ່ສາມາດແກ້ໄຂບ້ານໄດ້' : 'ບໍ່ສາມາດສ້າງບ້ານໄດ້',
        life: 3000,
      });
    } finally {
      setSaving(false);
    }
  }, [form, isEditMode, editingId, toast, loadVillages]);

  const handleDelete = useCallback(async (village: VillageWithRelations) => {
    if (!confirm(`ຕ້ອງການລຶບບ້ານ "${village.name}" ບໍ?`)) return;
    try {
      toast?.show({ severity: 'info', summary: 'ລະບົບ', detail: 'ຟັງຊັ່ນລຶບຍັງບໍ່ພ້ອມໃຊ້ງານ', life: 3000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ຜິດພາດ', detail: 'ບໍ່ສາມາດລຶບບ້ານໄດ້', life: 3000 });
    }
  }, [toast]);

  const regionOptions = useMemo(() => regions.map((r) => ({ label: r.name, value: r.id })), [regions]);
  const provinceOptions = useMemo(() => provinces.map((p) => ({ label: p.name, value: p.id })), [provinces]);
  const districtOptions = useMemo(() => districts.map((d) => ({ label: d.name, value: d.id })), [districts]);

  return {
    villages: filteredVillages,
    loading,
    search,
    setSearch,
    dialogVisible,
    setDialogVisible,
    isEditMode,
    form,
    setForm,
    saving,
    openAddDialog,
    openEditDialog,
    handleSave,
    handleDelete,
    regionOptions,
    provinceOptions,
    districtOptions,
  };
}
