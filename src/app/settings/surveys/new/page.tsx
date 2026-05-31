import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { BuilderCanvas } from '@/features/form-builder/components/BuilderCanvas';
import type { CustomerInfoData } from '@/features/form-builder/components/CustomerInfoReadonly';

const sampleCustomerInfo: CustomerInfoData = {
  customerName: '',
  customerNumber: '',
  customerPhoneNumber: '',
  customerTypeId: 'replace_with_customer_type_uuid',
  customerTypeName: '',
  monoPhaseMeterCount: 0,
  threePhaseMeterCount: 0,
  transformer100kVA: 0,
  provinceId: 'replace_with_province_uuid',
  provinceName: '',
  districtId: 'replace_with_district_uuid',
  districtName: '',
  villageId: 'replace_with_village_uuid',
  villageName: '',
};

export default function NewFormPage() {
  return (
    <DashboardLayout>
      <main style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        <BuilderCanvas customerInfo={sampleCustomerInfo} />
      </main>
    </DashboardLayout>
  );
}
