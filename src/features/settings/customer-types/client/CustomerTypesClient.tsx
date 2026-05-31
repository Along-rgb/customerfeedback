'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { useCustomerTypes } from '../hooks/useCustomerTypes';

export function CustomerTypesClient() {
  const {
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
  } = useCustomerTypes();

  if (isLoading) {
    return (
      <DashboardLayout>
        <main className="app-main flex-1 flex justify-content-center py-5">
          <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
        </main>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <h1>ປະເພດລູກຄ້າ</h1>

        <section className="card-surface mb-4">
          <div className="flex justify-content-between align-items-center mb-3">
            <h3 style={{ margin: 0 }}>ປະເພດລູກຄ້າຜູ້ຊົມໃຊ້</h3>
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
                  <strong>{ct.description || ct.name}</strong>
                </div>
                <div className="flex gap-2">
                  <Button
                    label="ແກ້ໄຂ"
                    icon="pi pi-pencil"
                    rounded
                    text
                    severity="info"
                    onClick={() => openEditDialog(ct)}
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

      <Dialog
        header="ເພີ່ມປະເພດລູກຄ້າຜູ້ຊົມໃຊ້"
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
            <label style={{ fontWeight: 600 }}>ຄຳອະທິບາຍ</label>
            <InputText value={newTypeDesc} onChange={(e) => setNewTypeDesc(e.target.value)} className="w-full" />
          </div>
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleAddCustomerType} className="w-full" />
        </div>
      </Dialog>

      <Dialog
        header="ແກ້ໄຂປະເພດລູກຄ້າ"
        visible={showEditDialog}
        onHide={() => { setShowEditDialog(false); setEditTarget(null); setEditName(''); setEditDesc(''); }}
        style={{ width: 360 }}
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ຊື່</label>
            <InputText value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full" />
          </div>
          <div className="flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ຄຳອະທິບາຍ</label>
            <InputText value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full" />
          </div>
          <Button label="ບັນທຶກ" icon="pi pi-save" onClick={handleEditCustomerType} className="w-full" />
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
    </DashboardLayout>
  );
}
