'use client';

import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';

export interface CustomerInfoData {
  customerName?: string;
  customerNumber: string;
  customerPhoneNumber?: string;
  customerTypeId?: string;
  customerTypeName?: string;
  monoPhaseMeterCount: number;
  threePhaseMeterCount: number;
  transformer100kVA: number;
  provinceId?: string;
  provinceName?: string;
  districtId?: string;
  districtName?: string;
  villageId?: string;
  villageName?: string;
}

interface Props {
  data?: CustomerInfoData | null;
}

export function CustomerInfoReadonly({ data }: Props) {
  if (!data) return null;

  const customerTypeOption = data.customerTypeId
    ? { id: data.customerTypeId, name: data.customerTypeName ?? data.customerTypeId }
    : null;

  const provinceOption = data.provinceId
    ? { id: data.provinceId, name: data.provinceName ?? data.provinceId }
    : null;

  const districtOption = data.districtId
    ? { id: data.districtId, name: data.districtName ?? data.districtId }
    : null;

  const villageOption = data.villageId
    ? { id: data.villageId, name: data.villageName ?? data.villageId }
    : null;

  return (
    <div className="card-surface mb-3" style={{ opacity: 0.9 }}>
      <div className="flex align-items-center gap-2 flex-wrap" style={{ marginBottom: '1rem' }}>
        <h3 style={{ margin: 0 }}>ຂໍ້ມູນລູກຄ້າ</h3>
        <span style={{ color: '#b91c1c', fontSize: '1rem', fontWeight: 500 }}>
          ( ເປັນພາກສ່ວນທີ່ຈະມີຢູ່ໃນທຸກແບບຟອມແລ້ວທ່ານບໍ່ຈຳເປັນຈະຕ້ອງສ້າງອີກ )*
        </span>
      </div>

      <div className="flex flex-column gap-3">
        <div className="flex flex-column gap-1">
          <label style={{ fontWeight: 600 }}>ຊື່ລູກຄ້າ ຫຼື ອົງກອນ</label>
          <InputText value={data.customerName ?? ''} disabled className="w-full" />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontWeight: 600 }}>ເລກບັນຊີຜູ້ຊົມໃຊ້ໄຟ (ຕົວຢ່າງ: 00012345)</label>
          <InputText value={data.customerNumber} disabled className="w-full" />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontWeight: 600 }}>ປະເພດ ຂອງ ຜູ້ຊົມໃຊ້ໄຟຟ້າ</label>
          <Dropdown
            value={customerTypeOption?.id ?? ''}
            options={customerTypeOption ? [customerTypeOption] : []}
            optionLabel="name"
            optionValue="id"
            disabled
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontWeight: 600 }}>ເບີໂທລະສັບ</label>
          <InputText value={data.customerPhoneNumber ?? ''} disabled className="w-full" />
        </div>

        <h4 style={{ marginBottom: 0, marginTop: '0.5rem' }}>ຈໍານວນໝໍ້ນັບໄຟ ຫຼື ຈໍານວນໝໍ້ແປງທີ່ຊົມໃຊ້ ?</h4>

        <div className="grid">
          <div className="col-12 md:col-4 flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>1 ເຟສ 3 ສາຍ</label>
            <InputNumber value={data.monoPhaseMeterCount} disabled min={0} className="w-full" />
          </div>
          <div className="col-12 md:col-4 flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>3 ເຟສ 4 ສາຍ</label>
            <InputNumber value={data.threePhaseMeterCount} disabled min={0} className="w-full" />
          </div>
          <div className="col-12 md:col-4 flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ໝໍ້ແປງຂະໜາດ 100 kVA</label>
            <InputNumber value={data.transformer100kVA} disabled min={0} className="w-full" />
          </div>
        </div>

        <h4 style={{ marginBottom: 0, marginTop: '0.5rem' }}>ທີ່ຢູ່</h4>

        <div className="grid">
          <div className="col-12 md:col-6 flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ແຂວງ</label>
            <Dropdown
              value={provinceOption?.id ?? ''}
              options={provinceOption ? [provinceOption] : []}
              optionLabel="name"
              optionValue="id"
              disabled
              className="w-full"
            />
          </div>
          <div className="col-12 md:col-6 flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ເມືອງ</label>
            <Dropdown
              value={districtOption?.id ?? ''}
              options={districtOption ? [districtOption] : []}
              optionLabel="name"
              optionValue="id"
              disabled
              className="w-full"
            />
          </div>
          <div className="col-12 md:col-6 flex flex-column gap-1">
            <label style={{ fontWeight: 600 }}>ບ້ານ</label>
            <Dropdown
              value={villageOption?.id ?? ''}
              options={villageOption ? [villageOption] : []}
              optionLabel="name"
              optionValue="id"
              disabled
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
