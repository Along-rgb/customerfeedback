'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { useToast } from '@/lib/toast/toast-context';
import { customerTypeApiService } from '@/lib/api/customer-type.service';
import { surveyApiService } from '@/lib/api/survey.service';
import { geographyApiService } from '@/lib/api/geography.service';
import type { CustomerType, Survey, Region } from '@/types/v1';

export default function AnalyticsSettingsPage() {
  const toast = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [selectedSurvey, setSelectedSurvey] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('');

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeCode, setNewTypeCode] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [types, activeSurveys, regionList] = await Promise.all([
          customerTypeApiService.list(),
          surveyApiService.getActive(),
          geographyApiService.listRegions(),
        ]);
        // eslint-disable-next-line no-console
        console.log('[AnalyticsSettings] getActive result:', activeSurveys, 'isArray:', Array.isArray(activeSurveys));
        setCustomerTypes(types);
        setSurveys(Array.isArray(activeSurveys) ? activeSurveys : []);
        setRegions(regionList);
      } catch {
        toast?.show({ severity: 'error', summary: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໄດ້', life: 3000 });
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [toast]);

  const handleAddCustomerType = async () => {
    if (!newTypeName.trim() || !newTypeCode.trim()) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຊື່ ແລະ ລະຫັດ', life: 2000 });
      return;
    }
    try {
      const created = await customerTypeApiService.create({
        name: newTypeName.trim(),
        code: newTypeCode.trim().toUpperCase(),
        isActive: true,
      });
      setCustomerTypes((prev) => [...prev, created]);
      setNewTypeName('');
      setNewTypeCode('');
      setShowAddDialog(false);
      toast?.show({ severity: 'success', summary: 'ເພີ່ມປະເພດລູກຄ້າສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ເພີ່ມບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  const handleToggleActive = async (ct: CustomerType) => {
    try {
      const updated = await customerTypeApiService.update(ct.id, { isActive: !ct.isActive });
      setCustomerTypes((prev) => prev.map((item) => (item.id === ct.id ? updated : item)));
    } catch {
      toast?.show({ severity: 'error', summary: 'ອັບເດດບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await customerTypeApiService.delete(deleteTargetId);
      setCustomerTypes((prev) => prev.filter((item) => item.id !== deleteTargetId));
      setDeleteTargetId(null);
      toast?.show({ severity: 'success', summary: 'ລຶບສຳເລັດ', life: 2000 });
    } catch {
      toast?.show({ severity: 'error', summary: 'ລຶບບໍ່ສຳເລັດ', life: 3000 });
    }
  };

  if (isLoading) {
    return (
      <div className="app-shell">
        <Topbar />
        <div className="flex" style={{ flex: 1 }}>
          <AnalyticsSidebar />
          <main className="app-main flex-1 flex justify-content-center py-5">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ການຕັ້ງຄ່າ</h1>

          <section className="card-surface mb-4">
            <h3 style={{ marginTop: 0 }}>ຕົວກອງເລີ່ມຕົ້ນ</h3>
            <div className="flex gap-3 flex-wrap">
              <div className="flex flex-column gap-1">
                <label style={{ fontWeight: 600 }}>ແບບສຳຫຼວດ</label>
                <Dropdown
                  value={selectedSurvey}
                  onChange={(e) => setSelectedSurvey(e.value)}
                  options={(surveys ?? []).map((s) => ({ label: s.title, value: s.id }))}
                  placeholder="ເລືອກ"
                  className="w-15rem"
                />
              </div>
              <div className="flex flex-column gap-1">
                <label style={{ fontWeight: 600 }}>ພາກ</label>
                <Dropdown
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.value)}
                  options={[{ label: 'ທັງໝົດ', value: '' }, ...regions.map((r) => ({ label: r.name, value: r.id }))]}
                  placeholder="ເລືອກ"
                  className="w-15rem"
                />
              </div>
            </div>
          </section>

          <section className="card-surface mb-4">
            <div className="flex justify-content-between align-items-center mb-3">
              <h3 style={{ margin: 0 }}>ປະເພດລູກຄ້າ</h3>
              <Button label="ເພີ່ມ" icon="pi pi-plus" size="small" onClick={() => setShowAddDialog(true)} />
            </div>

            <div className="flex flex-column gap-2">
              {customerTypes.map((ct) => (
                <div
                  key={ct.id}
                  className="flex align-items-center justify-content-between px-3 py-2"
                  style={{ background: '#f9fafb', borderRadius: 8 }}
                >
                  <div>
                    <strong>{ct.name}</strong>
                    <span style={{ color: 'var(--color-muted)', marginLeft: 8, fontSize: '0.85rem' }}>
                      ({ct.code})
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      icon={ct.isActive ? 'pi pi-check-circle' : 'pi pi-times-circle'}
                      rounded
                      text
                      severity={ct.isActive ? 'success' : 'secondary'}
                      onClick={() => handleToggleActive(ct)}
                      tooltip={ct.isActive ? 'ປິດ' : 'ເປີດ'}
                    />
                    <Button
                      icon="pi pi-trash"
                      rounded
                      text
                      severity="danger"
                      onClick={() => setDeleteTargetId(ct.id)}
                    />
                  </div>
                </div>
              ))}
              {customerTypes.length === 0 && (
                <p style={{ color: 'var(--color-muted)' }}>ບໍ່ມີຂໍ້ມູນ</p>
              )}
            </div>
          </section>
        </main>
      </div>

      <Dialog
        header="ເພີ່ມປະເພດລູກຄ້າ"
        visible={showAddDialog}
        onHide={() => setShowAddDialog(false)}
        style={{ width: 360 }}
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ຊື່</label>
            <InputText value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} className="w-full" />
          </div>
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ລະຫັດ (code)</label>
            <InputText value={newTypeCode} onChange={(e) => setNewTypeCode(e.target.value)} className="w-full" />
          </div>
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleAddCustomerType} className="w-full" />
        </div>
      </Dialog>

      <Dialog
        header="ຢືນຢັນການລຶບ"
        visible={!!deleteTargetId}
        onHide={() => setDeleteTargetId(null)}
        style={{ width: 340 }}
        modal
        footer={
          <div className="flex gap-2 justify-content-end">
            <Button label="ຍົກເລີກ" outlined onClick={() => setDeleteTargetId(null)} />
            <Button label="ລຶບ" severity="danger" onClick={handleDelete} />
          </div>
        }
      >
        <p>ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບປະເພດລູກຄ້ານີ້?</p>
      </Dialog>
    </div>
  );
}
