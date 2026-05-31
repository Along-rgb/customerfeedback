'use client';

import React from 'react';
import { Paginator } from 'primereact/paginator';
import { TruncatedCell } from '@/components/shared/TruncatedCell';
import { formatDateDMY } from '@/lib/utils';
import type { SurveyResponse, CustomerType, Province } from '@/types/v1';

interface Props {
  responses: SurveyResponse[];
  customerTypes: CustomerType[];
  provinces: Province[];
  loading?: boolean;
}

export function ResponseListTable({ responses, customerTypes, provinces, loading }: Props) {
  const [first, setFirst] = React.useState(0);
  const [rows, setRows] = React.useState(10);

  const tableRows = React.useMemo(() => {
    return responses.map((r, idx) => {
      const enriched = r as unknown as {
        province?: { name?: string };
        district?: { name?: string };
        village?: { name?: string };
        customerType?: { name?: string };
        customerTypeId?: string;
        submittedAt?: string;
      };

      const provinceName = enriched.province?.name ?? '—';
      const districtName = enriched.district?.name ?? '—';
      const villageName = enriched.village?.name ?? '—';

      const ctId = enriched.customerTypeId ?? '';
      const ctObj = customerTypes.find((ct) => ct.id === ctId);
      const customerTypeDisplay = ctObj?.description ?? ctObj?.name ?? enriched.customerType?.name ?? '—';

      const provinceRef = provinces.find((p) => p.id === r.provinceId);
      const regionName =
        (provinceRef as unknown as { region?: { name?: string } })?.region?.name ??
        (provinceRef?.regionId ? String(provinceRef.regionId).slice(0, 8) : '—');

      const dateStr = enriched.submittedAt ?? r.createdAt;

      return {
        idx: idx + 1,
        name: r.customerName,
        number: r.customerNumber,
        phone: r.customerPhoneNumber ?? '—',
        date: formatDateDMY(dateStr),
        region: regionName,
        province: provinceName,
        district: districtName,
        village: villageName,
        customerType: customerTypeDisplay,
        meters: (r.monoPhaseMeterCount || 0) + (r.threePhaseMeterCount || 0),
      };
    });
  }, [responses, customerTypes, provinces]);

  const paginatedRows = tableRows.slice(first, first + rows);

  if (loading) {
    return (
      <div className="card-surface" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <i className="pi pi-spin pi-spinner" style={{ fontSize: '1.5rem', color: '#9ca3af' }} />
      </div>
    );
  }

  if (responses.length === 0) {
    return (
      <div className="card-surface" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <i
          className="pi pi-inbox"
          style={{ fontSize: '2.5rem', marginBottom: 12, display: 'block', color: '#d1d5db' }}
        />
        <p style={{ fontSize: '1.05rem', fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
          ຍັງບໍ່ມີຄຳຕອບ
        </p>
        <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
          ຈະສະແດງຜົນວິເຄາະເມື່ອມີຜູ້ຕອບແບບສຳຫຼວດ
        </p>
      </div>
    );
  }

  return (
    <div className="card-surface">
      <div className="card-header" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="ds-icon-circle">
            <i className="pi pi-table" style={{ fontSize: '1rem' }} />
          </div>
          <div>
            <h3 className="card-title" style={{ margin: 0 }}>
              ລາຍການລູກຄ້າ
            </h3>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#727780' }}>
              ລາຍລະອຽດລູກຄ້າທີ່ຕອບແບບສຳຫຼວດທັງໝົດ
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="ds-table">
          <thead>
            <tr>
              {[
                { label: 'ລຳດັບ', align: 'center' as const },
                { label: 'ຊື່ລູກຄ້າ', align: 'left' as const },
                { label: 'ເລກບັນຊີ', align: 'center' as const },
                { label: 'ເບີໂທລະສັບ', align: 'center' as const },
                { label: 'ວັນທີຕອບ', align: 'center' as const },
                { label: 'ພາກ', align: 'center' as const },
                { label: 'ແຂວງ', align: 'center' as const },
                { label: 'ເມືອງ', align: 'center' as const },
                { label: 'ບ້ານ', align: 'center' as const },
                { label: 'ປະເພດລູກຄ້າ', align: 'center' as const },
                { label: 'ຈຳນວນໝໍ້ນັບໄຟຟ້າ', align: 'center' as const },
              ].map((th) => (
                <th
                  key={th.label}
                  style={{
                    textAlign: th.align,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {th.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.map((row) => (
              <tr key={row.idx} className="hover-row">
                <td style={{ textAlign: 'center', fontWeight: 600 }}>
                  {row.idx}
                </td>
                <td style={{ textAlign: 'left' }}>
                  <TruncatedCell text={String(row.name ?? '')} maxLen={18} />
                </td>
                <td style={{ textAlign: 'center' }}>{row.number}</td>
                <td style={{ textAlign: 'center' }}>{row.phone}</td>
                <td style={{ textAlign: 'center' }}>{row.date}</td>
                <td style={{ textAlign: 'center' }}>
                  <TruncatedCell text={String(row.region ?? '')} maxLen={14} />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <TruncatedCell text={String(row.province ?? '')} maxLen={14} />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <TruncatedCell text={String(row.district ?? '')} maxLen={14} />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <TruncatedCell text={String(row.village ?? '')} maxLen={14} />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <TruncatedCell text={String(row.customerType ?? '')} maxLen={18} />
                </td>
                <td style={{ textAlign: 'center' }}>{row.meters}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tableRows.length > rows && (
        <Paginator
          first={first}
          rows={rows}
          totalRecords={tableRows.length}
          rowsPerPageOptions={[10, 20, 50]}
          onPageChange={(e) => {
            setFirst(e.first);
            setRows(e.rows);
          }}
          style={{ marginTop: 12 }}
        />
      )}
    </div>
  );
}
