'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import type { VillageWithRelations } from '../hooks/useVillage';
import { useVillage } from '../hooks/useVillage';

function VillageTable({
  villages,
  onEdit,
  onDelete,
}: {
  villages: VillageWithRelations[];
  onEdit: (v: VillageWithRelations) => void;
  onDelete: (v: VillageWithRelations) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="responsive-table" style={{ width: '100%' }}>
        <thead>
          <tr style={{ background: '#f3f4f6', textAlign: 'center' }}>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ພາກ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ແຂວງ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ເມືອງ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>ຊື່ບ້ານ</th>
            <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap', width: 160 }}>ຈັດການ</th>
          </tr>
        </thead>
        <tbody>
          {villages.map((v) => (
            <tr key={v.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                {v.district?.province?.region?.name ?? '—'}
              </td>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                {v.district?.province?.name ?? '—'}
              </td>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                {v.district?.name ?? '—'}
              </td>
              <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>{v.name}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                <div className="flex justify-content-center gap-2">
                  <Button
                    label="ແກ້ໄຂ"
                    icon="pi pi-pencil"
                    size="small"
                    severity="warning"
                    onClick={() => onEdit(v)}
                    style={{ whiteSpace: 'nowrap' }}
                  />
                  <Button
                    label="ລຶບ"
                    icon="pi pi-trash"
                    size="small"
                    severity="danger"
                    onClick={() => onDelete(v)}
                    style={{ whiteSpace: 'nowrap' }}
                  />
                </div>
              </td>
            </tr>
          ))}
          {villages.length === 0 && (
            <tr>
              <td colSpan={5} style={{ padding: '24px 12px', textAlign: 'center', color: '#6b7280' }}>
                ບໍ່ມີຂໍ້ມູນ
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function VillageClient() {
  const {
    villages,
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
  } = useVillage();

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <h1>ຈັດການບ້ານ</h1>
        <p className="mb-4">ຈັດການຂໍ້ມູນບ້ານ ແລະ ທີ່ຕັ້ງທາງພູມິສາດ</p>

        <div
          className="card-surface"
          style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}
        >
          <div className="flex flex-column gap-1" style={{ minWidth: 240, flex: 1 }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ຄົ້ນຫາ</label>
            <span className="p-input-icon-left w-full">
              <i className="pi pi-search" style={{ left: '0.9rem' }} />
              <InputText
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ຄົ້ນຫາບ້ານ, ເມືອງ, ແຂວງ..."
                className="w-full"
                style={{ paddingLeft: '2.85rem' }}
              />
            </span>
          </div>
          <Button
            label="ເພີ່ມໃໝ່"
            icon="pi pi-plus"
            onClick={openAddDialog}
            style={{ height: 42, whiteSpace: 'nowrap' }}
          />
        </div>

        <div className="card-surface">
          <VillageTable villages={villages} onEdit={openEditDialog} onDelete={handleDelete} />
          {loading && (
            <div className="flex justify-content-center align-items-center" style={{ padding: '2rem 0' }}>
              <i className="pi pi-spin pi-spinner" style={{ fontSize: '1.5rem', color: 'var(--color-primary)' }} />
            </div>
          )}
        </div>
      </main>

      <Dialog
        header={isEditMode ? 'ແກ້ໄຂບ້ານ' : 'ເພີ່ມບ້ານໃໝ່'}
        visible={dialogVisible}
        style={{ width: '28rem' }}
        onHide={() => setDialogVisible(false)}
        draggable={false}
        resizable={false}
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ເລືອກພາກ</label>
            <Dropdown
              value={form.regionId}
              options={[{ label: 'ທັງໝົດ', value: '' }, ...regionOptions]}
              onChange={(e) => setForm((prev) => ({ ...prev, regionId: String(e.value ?? '') }))}
              placeholder="ເລືອກພາກ"
              className="w-full"
            />
          </div>

          <div className="flex flex-column gap-1">
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ເລືອກແຂວງ</label>
            <Dropdown
              value={form.provinceId}
              options={[{ label: 'ທັງໝົດ', value: '' }, ...provinceOptions]}
              onChange={(e) => setForm((prev) => ({ ...prev, provinceId: String(e.value ?? '') }))}
              placeholder="ເລືອກແຂວງ"
              className="w-full"
              disabled={!form.regionId}
            />
          </div>

          <div className="flex flex-column gap-1">
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ເລືອກເມືອງ</label>
            <Dropdown
              value={form.districtId}
              options={[{ label: 'ທັງໝົດ', value: '' }, ...districtOptions]}
              onChange={(e) => setForm((prev) => ({ ...prev, districtId: String(e.value ?? '') }))}
              placeholder="ເລືອກເມືອງ"
              className="w-full"
              disabled={!form.provinceId}
            />
          </div>

          <div className="flex flex-column gap-1">
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ຊື່ບ້ານ</label>
            <InputText
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="ສ້າງບ້ານໃໝ່"
              className="w-full"
            />
          </div>

          <div className="flex justify-content-end gap-2" style={{ marginTop: '0.5rem' }}>
            <Button
              label="ຍົກເລີກ"
              icon="pi pi-times"
              severity="secondary"
              outlined
              onClick={() => setDialogVisible(false)}
              disabled={saving}
            />
            <Button
              label={isEditMode ? 'ບັນທຶກ' : 'ເພີ່ມ'}
              icon="pi pi-check"
              onClick={handleSave}
              loading={saving}
            />
          </div>
        </div>
      </Dialog>
    </DashboardLayout>
  );
}
