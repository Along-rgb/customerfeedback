'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Skeleton } from 'primereact/skeleton';
import type { ToastMessage } from 'primereact/toast';
import { useToast } from '@/lib/toast/toast-context';
import type { CustomerType, Survey } from '@/types/v1';

const defaultCustomerTypes: CustomerType[] = [
  {
    id: 'ct-1',
    name: 'RESIDENTIAL',
    description: 'ລູກຄ້າຜູ້ອາໄສ',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ct-2',
    name: 'COMMERCIAL',
    description: 'ລູກຄ້າທຸລະກິດ',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ct-3',
    name: 'INDUSTRIAL',
    description: 'ລູກຄ້າອຸດສາຫະກຳ',
    isActive: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const defaultSurveys: Survey[] = [
  {
    id: 'sv-1',
    title: 'ສຳຫຼວດຄວາມພໍໃຈລູກຄ້າ',
    description: 'ການສຳຫຼວດຄວາມພໍໃຈກັບບໍລິການໄຟຟ້າ',
    isActive: true,
    sections: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const availableRegions = [
  { label: 'ທັງໝົດ', value: '' },
  { label: 'ພາກກາງ', value: 'central' },
  { label: 'ຕາເວັນອອກ', value: 'east' },
  { label: 'ຕາເວັນໃຕ້', value: 'south' },
];

function StatsCard({
  label,
  value,
  subtext,
  icon,
  isLoading,
}: {
  label: string;
  value: string | number;
  subtext: string;
  icon: string;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="ds-card ds-stats-card">
        <div>
          <Skeleton width="6rem" height="0.75rem" className="mb-2" />
          <Skeleton width="4rem" height="2.25rem" />
        </div>
        <Skeleton width="8rem" height="0.875rem" />
      </div>
    );
  }

  return (
    <div className="ds-card ds-stats-card">
      <div className="flex align-items-center justify-content-between">
        <div>
          <div className="ds-stats-label">{label}</div>
          <div className="ds-stats-number">{value}</div>
        </div>
        <div className="ds-icon-circle">
          <i className={icon} />
        </div>
      </div>
      <div style={{ color: '#727780', fontSize: '0.875rem', lineHeight: '1.25rem' }}>{subtext}</div>
    </div>
  );
}

export default function AnalyticsSettingsPage() {
  const toast = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>(defaultCustomerTypes);
  const [surveys, setSurveys] = useState<Survey[]>(defaultSurveys);
  const [selectedSurvey, setSelectedSurvey] = useState<string>('sv-1');
  const [selectedCustomerType, setSelectedCustomerType] = useState<string>('RESIDENTIAL');
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [includeInactiveTypes, setIncludeInactiveTypes] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeDescription, setNewTypeDescription] = useState('');
  const [newTypeActive, setNewTypeActive] = useState(true);

  function showToast(message: ToastMessage) {
    setTimeout(() => toastRef.current?.show(message), 0);
  }

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [typesResponse, surveysResponse] = await Promise.all([
          fetch('/v1/customer-types'),
          fetch('/v1/surveys/active'),
        ]);

        if (typesResponse.ok) {
          const result = await typesResponse.json();
          setCustomerTypes(Array.isArray(result) ? result : defaultCustomerTypes);
        } else {
          showToast({
            severity: 'warn',
            summary: 'ແຈ້ງເຕືອນ',
            detail: 'ບໍ່ສາມາດດຶງຂໍ້ມູນປະເພດຜູ້ໃຊ້ໄດ້',
            life: 3000,
          });
        }

        if (surveysResponse.ok) {
          const result = await surveysResponse.json();
          const surveyList = Array.isArray(result) ? result : defaultSurveys;
          setSurveys(surveyList);
          if (surveyList.length > 0) {
            setSelectedSurvey(surveyList[0].id);
          }
        } else {
          showToast({
            severity: 'warn',
            summary: 'ແຈ້ງເຕືອນ',
            detail: 'ບໍ່ສາມາດດຶງຂໍ້ມູນ survey ໄດ້',
            life: 3000,
          });
        }
      } catch {
        setCustomerTypes(defaultCustomerTypes);
        setSurveys(defaultSurveys);
        showToast({
          severity: 'error',
          summary: 'ຜິດພາດ',
          detail: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໄດ້',
          life: 3000,
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  const { activeTypes, toastRef } = useMemo(
    () => ({
      activeTypes: customerTypes.filter((type) => type.isActive),
      toastRef: { current: toast },
    }),
    [customerTypes, toast],
  );
  toastRef.current = toast;

  const handleAddCustomerType = useCallback(() => {
    if (!newTypeName.trim()) {
      showToast({
        severity: 'warn',
        summary: 'ແຈ້ງເຕືອນ',
        detail: 'ກະລຸນາໃສ່ຊື່ປະເພດຜູ້ໃຊ້',
        life: 3000,
      });
      return;
    }

    const nextType: CustomerType = {
      id: `ct-${Date.now()}`,
      name: newTypeName.trim().toUpperCase(),
      description: newTypeDescription.trim(),
      isActive: newTypeActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCustomerTypes((current) => [nextType, ...current]);
    setNewTypeName('');
    setNewTypeDescription('');
    setNewTypeActive(true);

    showToast({
      severity: 'success',
      summary: 'ສຳເລັດ',
      detail: 'ເພີ່ມປະເພດຜູ້ໃຊ້ສຳເລັດ',
      life: 3000,
    });
  }, [newTypeName, newTypeDescription, newTypeActive]);

  const handleToggleType = useCallback(
    (id: string) => {
      const target = customerTypes.find((t) => t.id === id);
      if (target) {
        const nextActive = !target.isActive;
        showToast({
          severity: 'success',
          summary: 'ສຳເລັດ',
          detail: `ປະເພດ ${target.name} ${nextActive ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}ແລ້ວ`,
          life: 3000,
        });
      }
      setCustomerTypes((current) =>
        current.map((type) =>
          type.id === id
            ? { ...type, isActive: !type.isActive, updatedAt: new Date().toISOString() }
            : type,
        ),
      );
    },
    [customerTypes],
  );

  const handleSaveSettings = useCallback(() => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast({
        severity: 'success',
        summary: 'ສຳເລັດ',
        detail: 'ບັນທຶກການຕັ້ງຄ່າສຳເລັດ',
        life: 3000,
      });
    }, 800);
  }, []);

  const handleResetDefaults = useCallback(() => {
    setSelectedSurvey(surveys[0]?.id ?? '');
    setSelectedCustomerType('RESIDENTIAL');
    setSelectedRegion('');
    setIncludeInactiveTypes(false);
    setAutoRefresh(false);
    showToast({
      severity: 'info',
      summary: 'ຣີເຊັດ',
      detail: 'ຄືນຄ່າເລີ່ມຕົ້ນແລ້ວ',
      life: 3000,
    });
  }, [surveys]);

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <div className="ds-section-gap">
            <section>
              <h1 className="ds-page-title">ການຕັ້ງຄ່າ Analytics</h1>
              <p className="ds-page-subtitle">
                ປັບຕັ້ງຂໍ້ມູນປະເພດຜູ້ໃຊ້ ແລະ ຕົວກອງເລີ່ມຕົ້ນສໍາລັບການວິເຄາະ.
              </p>
            </section>

            <div className="grid grid-nogutter" style={{ gap: '1.5rem' }}>
              <div className="col-12 md:col-4">
                <StatsCard
                  label="Customer Types"
                  value={customerTypes.length}
                  subtext={`${activeTypes.length} ປະເພດໃຊ້ງານໃຊ້ໄດ້`}
                  icon="pi pi-users"
                  isLoading={isLoading}
                />
              </div>

              <div className="col-12 md:col-4">
                <StatsCard
                  label="Active Surveys"
                  value={surveys.filter((s) => s.isActive).length}
                  subtext="ສຳຫຼວດທີ່ເປີດຮັບຄຳຕອບ"
                  icon="pi pi-check-circle"
                  isLoading={isLoading}
                />
              </div>

              <div className="col-12 md:col-4">
                <StatsCard
                  label="Default Filter"
                  value={selectedRegion ? availableRegions.find((r) => r.value === selectedRegion)?.label ?? 'All' : 'ທັງໝົດ'}
                  subtext="ການຕັ້ງຄ່າການກອງຂໍ້ມູນເລີ່ມຕົ້ນ"
                  icon="pi pi-filter"
                  isLoading={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-nogutter" style={{ gap: '1.5rem' }}>
              <div className="col-12 lg:col-6">
                <div className="ds-card">
                  <div className="ds-card-header">
                    <div>
                      <h2 className="ds-card-title">ຈັດການປະເພດຜູ້ໃຊ້</h2>
                      <p className="ds-card-subtitle">
                        ຈັດການປະເພດຜູ້ໃຊ້ ເພື່ອໃຊ້ໃນການສົ່ງຄຳຕອບ.
                      </p>
                    </div>
                    <Button
                      label="ເພີ່ມໃໝ່"
                      icon="pi pi-plus"
                      className="p-button-sm ds-btn-primary"
                      onClick={handleAddCustomerType}
                      disabled={isLoading}
                    />
                  </div>

                  <div className="flex flex-column gap-3 mb-4">
                    <div className="grid grid-nogutter" style={{ gap: '0.75rem' }}>
                      <div className="col-12 md:col-6">
                        <div className="flex flex-column gap-1">
                          <label htmlFor="new-type-name" className="ds-input-label">
                            ຊື່
                          </label>
                          <InputText
                            id="new-type-name"
                            value={newTypeName}
                            onChange={(e) => setNewTypeName(e.target.value)}
                            placeholder="RESIDENTIAL"
                            className="w-full"
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                      <div className="col-12 md:col-6">
                        <div className="flex flex-column gap-1">
                          <label htmlFor="new-type-description" className="ds-input-label">
                            ຄຳອະທິບາຍ
                          </label>
                          <InputText
                            id="new-type-description"
                            value={newTypeDescription}
                            onChange={(e) => setNewTypeDescription(e.target.value)}
                            placeholder="ລູກຄ້າອາໄສຢູ່"
                            className="w-full"
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex align-items-center gap-2">
                      <Checkbox
                        inputId="active-checkbox"
                        checked={newTypeActive}
                        onChange={(e) => setNewTypeActive(e.checked ?? false)}
                        disabled={isLoading}
                      />
                      <label htmlFor="active-checkbox">ເປີດໃຊ້ງານ</label>
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    {isLoading ? (
                      <div className="flex flex-column gap-2">
                        <Skeleton width="100%" height="2.5rem" />
                        <Skeleton width="100%" height="2.5rem" />
                        <Skeleton width="100%" height="2.5rem" />
                      </div>
                    ) : customerTypes.length === 0 ? (
                      <div className="ds-empty-state">ບໍ່ມີຂໍ້ມູນປະເພດຜູ້ໃຊ້</div>
                    ) : (
                      <table className="ds-table">
                        <thead>
                          <tr>
                            <th>ຊື່</th>
                            <th>ຄຳອະທິບາຍ</th>
                            <th>ສະຖານະ</th>
                            <th>ຈັດການ</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customerTypes.map((type) => (
                            <tr key={type.id}>
                              <td style={{ fontWeight: 500 }}>{type.name}</td>
                              <td style={{ color: '#727780' }}>{type.description || '-'}</td>
                              <td>
                                <span
                                  className={`ds-status-chip ${type.isActive ? 'ds-status-chip--active' : 'ds-status-chip--inactive'}`}
                                >
                                  {type.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}
                                </span>
                              </td>
                              <td>
                                <Button
                                  label={type.isActive ? 'ປິດໃຊ້ງານ' : 'ເປີດໃຊ້ງານ'}
                                  className="p-button-text p-button-sm"
                                  onClick={() => handleToggleType(type.id)}
                                  disabled={isLoading}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-12 lg:col-6">
                <div className="ds-card">
                  <div className="ds-card-header">
                    <div>
                      <h2 className="ds-card-title">ຄ່າເລີ່ມຕົ້ນ Analytics</h2>
                      <p className="ds-card-subtitle">
                        ຕັ້ງຄ່າເລີ່ມຕົ້ນສໍາລັບໜ້າ analytics ແລະ ຕົວກອງ.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-column gap-4">
                    <div className="flex flex-column gap-2">
                      <label htmlFor="default-survey" className="ds-input-label">
                        Survey ເລີ່ມຕົ້ນ
                      </label>
                      <Dropdown
                        id="default-survey"
                        value={selectedSurvey}
                        options={surveys.map((survey) => ({ label: survey.title, value: survey.id }))}
                        onChange={(e) => setSelectedSurvey(e.value as string)}
                        placeholder="ກະລຸນາເລືອກ survey"
                        className="w-full"
                        disabled={isLoading}
                      />
                    </div>

                    <div className="flex flex-column gap-2">
                      <label htmlFor="default-customer-type" className="ds-input-label">
                        ປະເພດຜູ້ໃຊ້ເລີ່ມຕົ້ນ
                      </label>
                      <Dropdown
                        id="default-customer-type"
                        value={selectedCustomerType}
                        options={customerTypes.map((type) => ({ label: type.name, value: type.name }))}
                        onChange={(e) => setSelectedCustomerType(e.value as string)}
                        placeholder="ກະລຸນາເລືອກປະເພດຜູ້ໃຊ້"
                        className="w-full"
                        disabled={isLoading}
                      />
                    </div>

                    <div className="flex flex-column gap-2">
                      <label htmlFor="default-region" className="ds-input-label">
                        ເຂດເລີ່ມຕົ້ນ
                      </label>
                      <Dropdown
                        id="default-region"
                        value={selectedRegion}
                        options={availableRegions}
                        onChange={(e) => setSelectedRegion(e.value as string)}
                        placeholder="ກະລຸນາເລືອກເຂດ"
                        className="w-full"
                        disabled={isLoading}
                      />
                    </div>

                    <div className="flex flex-column gap-3">
                      <div className="flex align-items-center gap-2">
                        <Checkbox
                          inputId="include-inactive-types"
                          checked={includeInactiveTypes}
                          onChange={(e) => setIncludeInactiveTypes(e.checked ?? false)}
                          disabled={isLoading}
                        />
                        <label htmlFor="include-inactive-types">
                          ລວມປະເພດຜູ້ໃຊ້ທີ່ປິດໃຊ້ງານໃນ analytics
                        </label>
                      </div>
                      <div className="flex align-items-center gap-2">
                        <Checkbox
                          inputId="auto-refresh"
                          checked={autoRefresh}
                          onChange={(e) => setAutoRefresh(e.checked ?? false)}
                          disabled={isLoading}
                        />
                        <label htmlFor="auto-refresh">ເປີດໃຊ້ການອັບເດດຂໍ້ມູນອັດຕະໂນມັດ</label>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      <Button
                        label="ບັນທຶກການຕັ້ງຄ່າ"
                        icon="pi pi-save"
                        className="ds-btn-primary"
                        onClick={handleSaveSettings}
                        loading={isSaving}
                        disabled={isLoading || isSaving}
                      />
                      <Button
                        label="ຣີເຊັດຄ່າເລີ່ມຕົ້ນ"
                        severity="secondary"
                        className="p-button-outlined ds-btn-secondary"
                        onClick={handleResetDefaults}
                        disabled={isLoading || isSaving}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

