'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { nanoid } from 'nanoid';
import type { Option } from '@/types/form';

interface Props {
  rows: Option[];
  columns: Option[];
  onRowsChange: (rows: Option[]) => void;
  onColumnsChange: (columns: Option[]) => void;
}

export function MultipleTopicTableEditor({ rows, onRowsChange }: Props) {

  const addRow = () => {
    const nextIndex = rows.length + 1;
    onRowsChange([
      ...rows,
      { id: nanoid(6), label: `ຫົວຂໍ້ ${nextIndex}`, value: `row_${nextIndex}` },
    ]);
  };

  const updateRow = (id: string, label: string) => {
    onRowsChange(
      rows.map((r) =>
        r.id === id ? { ...r, label, value: label.toLowerCase().replace(/\s+/g, '_') } : r
      )
    );
  };

  const removeRow = (id: string) => {
    onRowsChange(rows.filter((r) => r.id !== id));
  };

  const columnCount = 5; // fixed 5-point rating scale

  return (
    <div className="mb-3">
      {/* Rows editor */}
      <div className="mb-3">
        <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '0.95rem', color: 'var(--color-text)' }}>
          ຫົວຂໍ້ແຖວ
        </h5>
        <div className="flex flex-column gap-2">
          {rows.map((row, idx) => (
            <div key={row.id} className="flex gap-2 align-items-center">
              <span
                style={{
                  color: 'var(--color-muted)',
                  fontWeight: 500,
                  minWidth: 20,
                  textAlign: 'center',
                }}
              >
                {idx + 1}.
              </span>
              <InputText
                value={/^ຫົວຂໍ້ \d+$/.test(row.label) ? '' : row.label}
                placeholder={`ຫົວຂໍ້ ${idx + 1}`}
                onChange={(e) => updateRow(row.id, e.target.value || `ຫົວຂໍ້ ${idx + 1}`)}
                className="flex-1"
                style={{
                  borderTop: 'none',
                  borderRight: 'none',
                  borderLeft: 'none',
                  borderBottom: '1px solid var(--color-border)',
                  borderRadius: 0,
                  padding: '0.4rem 0',
                }}
              />
              <Button icon="pi pi-times" rounded text size="small" onClick={() => removeRow(row.id)} />
            </div>
          ))}
          <Button
            label="ເພີ່ມຫົວຂໍ້"
            icon="pi pi-plus"
            text
            size="small"
            className="justify-content-start w-auto"
            style={{ color: 'var(--color-primary)' }}
            onClick={addRow}
          />
        </div>
      </div>


      {/* Table preview */}
      <div className="card-surface p-2" style={{ overflowX: 'auto' }}>
        <DataTable value={rows} className="p-datatable-sm p-datatable-gridlines" stripedRows>
          <Column
            field="label"
            header="ຫົວຂໍ້"
            style={{ minWidth: '200px', whiteSpace: 'normal' }}
            body={(rowData: Option) => <span style={{ fontWeight: 500 }}>{rowData.label}</span>}
          />
          {Array.from({ length: columnCount }, (_, i) => i + 1).map((n) => (
            <Column
              key={n}
              field={`col_${n}`}
              header={`${n}`}
              headerStyle={{ textAlign: 'center' }}
              style={{ minWidth: '60px', textAlign: 'center' }}
              body={() => (
                <div className="flex justify-content-center align-items-center">
                  <i className="pi pi-star" style={{ color: 'var(--color-muted)', fontSize: '1rem' }} />
                </div>
              )}
            />
          ))}
        </DataTable>
      </div>
    </div>
  );
}
