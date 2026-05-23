import { v1db, generateId, currentTimestamp } from '@/services/v1/db';
import type { District, Province, Region, Village } from '@/types/v1';

export function listRegions(): Region[] {
  return Array.from(v1db.regions.values());
}

export function listProvinces(regionId?: string): Province[] {
  return Array.from(v1db.provinces.values()).filter((province) =>
    regionId ? province.regionId === regionId : true,
  );
}

export function listDistricts(provinceId?: string): District[] {
  return Array.from(v1db.districts.values()).filter((district) =>
    provinceId ? district.provinceId === provinceId : true,
  );
}

export function listVillages(regionId?: string, provinceId?: string, districtId?: string): Village[] {
  return Array.from(v1db.villages.values()).filter((village) => {
    if (regionId && village.regionId !== regionId) return false;
    if (provinceId && village.provinceId !== provinceId) return false;
    if (districtId && village.districtId !== districtId) return false;
    return true;
  });
}

export function createVillage(input: Omit<Village, 'id' | 'createdAt' | 'updatedAt'>): Village {
  const id = generateId();
  const now = currentTimestamp();
  const item: Village = {
    ...input,
    id,
    createdAt: now,
    updatedAt: now,
  };

  v1db.villages.set(id, item);
  return item;
}

export function updateVillage(id: string, updates: Partial<Omit<Village, 'id' | 'createdAt' | 'updatedAt'>>): Village | null {
  const existing = v1db.villages.get(id);
  if (!existing) return null;

  const updated: Village = {
    ...existing,
    ...updates,
    updatedAt: currentTimestamp(),
  };

  v1db.villages.set(id, updated);
  return updated;
}

export function getVillageById(id: string): Village | null {
  return v1db.villages.get(id) ?? null;
}
