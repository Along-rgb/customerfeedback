'use client';

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { RadioButton } from 'primereact/radiobutton';
import { Checkbox } from 'primereact/checkbox';
import { InputTextarea } from 'primereact/inputtextarea';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useToast } from '@/lib/toast/toast-context';
import { surveyApiService } from '@/lib/api/survey.service';
import { responseApiService, type SubmitResponsePayload } from '@/lib/api/response.service';
import { getAuthToken } from '@/lib/auth';
import { sanitizeObject } from '@/lib/api/client';
import { sanitizeRichText } from '@/lib/utils';
import type { Survey, SurveySection, SurveyQuestion, CustomerType, Province, District, Village, SurveyAnswer } from '@/types/v1';

interface Props {
  surveyId: string;
}

interface FormValues {
  customerName: string;
  customerNumber: string;
  customerPhoneNumber: string;
  customerType: string;
  monoPhaseMeterCount: number;
  threePhaseMeterCount: number;
  transformer100kVA: number;
  provinceId: string;
  districtId: string;
  villageId: string;
  [questionId: string]: unknown;
}

function ensureArray<T>(value: T[] | { data?: T[] } | null | undefined): T[] {
  if (Array.isArray(value)) return value;
  if (value && Array.isArray(value.data)) return value.data;
  return [];
}

async function fetchListWithFallback<T>(resourcePath: string): Promise<T[]> {
  const normalizedPath = resourcePath.startsWith('/') ? resourcePath : `/${resourcePath}`;
  const candidates = [`/api/proxy${normalizedPath}`];
  const token = getAuthToken();
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  let emptyResult: T[] | null = null;
  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: 'GET', headers });
      if (!res.ok) continue;
      const json = (await res.json()) as T[] | { data?: T[] };
      const list = ensureArray<T>(json);
      if (list.length > 0) return list;
      if (emptyResult === null) emptyResult = list;
    } catch {
      // try next candidate
    }
  }
  return emptyResult ?? [];
}

export function PublicSurveyPage({ surveyId }: Props) {
  const toast = useToast();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const { control, handleSubmit, watch, setValue, formState, trigger, reset } = useForm<FormValues>({
    defaultValues: {
      customerName: '',
      customerNumber: '',
      customerPhoneNumber: '',
      customerType: '',
      monoPhaseMeterCount: 0,
      threePhaseMeterCount: 0,
      transformer100kVA: 0,
      provinceId: '',
      districtId: '',
      villageId: '',
    },
  });

  const watchProvinceId = watch('provinceId');
  const watchDistrictId = watch('districtId');

  useEffect(() => {
    if (!surveyId) {
      setLoading(false);
      return;
    }

    async function loadData() {
      try {
        const [surveyData, types, provinceList] = await Promise.all([
          surveyApiService.getActiveById(surveyId),
          fetchListWithFallback<CustomerType>('/customer-types'),
          fetchListWithFallback<Province>('/provinces'),
        ]);

        setSurvey(surveyData ?? null);

        const customerTypeList = ensureArray<CustomerType>(types as CustomerType[] | { data?: CustomerType[] });
        setCustomerTypes(customerTypeList.filter((t) => (t as { isActive?: boolean }).isActive ?? true));

        const normalizedProvinces = ensureArray<Province>(provinceList as Province[] | { data?: Province[] });
        setProvinces(normalizedProvinces);
      } catch {
        toast?.show({ severity: 'error', summary: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໄດ້' });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [surveyId, toast]);

  useEffect(() => {
    setValue('districtId', '');
    setValue('villageId', '');
    setDistricts([]);
    setVillages([]);

    if (!watchProvinceId || watchProvinceId === 'undefined') {
      return;
    }

    let active = true;

    const loadDistricts = async () => {
      const list = await fetchListWithFallback<District>(
        `/districts/by-province/${encodeURIComponent(watchProvinceId)}`,
      );
      if (!active) return;
      setDistricts(list);
    };

    void loadDistricts();

    return () => {
      active = false;
    };
  }, [watchProvinceId, setValue]);

  useEffect(() => {
    setValue('villageId', '');
    setVillages([]);

    if (!watchDistrictId || watchDistrictId === 'undefined') {
      return;
    }

    let active = true;

    const loadVillages = async () => {
      const list = await fetchListWithFallback<Village>(
        `/villages/by-district/${encodeURIComponent(watchDistrictId)}`,
      );
      if (!active) return;
      setVillages(list);
    };

    void loadVillages();

    return () => {
      active = false;
    };
  }, [watchDistrictId, setValue]);

  if (loading) {
    return (
      <div className="flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="app-main" style={{ maxWidth: 760 }}>
        <div className="card-surface text-center">
          <i className="pi pi-info-circle" style={{ fontSize: '2rem', color: 'var(--color-muted)' }} />
          <p>ບໍ່ພົບແບບສຳຫຼວດ ຫຼື ບໍ່ມີແບບສຳຫຼວດທີ່ກຳລັງເປີດໃຊ້ງານ</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="app-main" style={{ maxWidth: 760 }}>
        <div className="card-surface text-center" style={{ borderTop: '6px solid var(--color-primary)' }}>
          <i className="pi pi-check-circle" style={{ fontSize: '3rem', color: '#10b981' }} />
          <h2>ຂອບໃຈສຳລັບການຕອບແບບສຳຫຼວດ!</h2>
          <p style={{ color: 'var(--color-muted)' }}>ຄຳຕອບຂອງທ່ານໄດ້ຖືກບັນທຶກແລ້ວ.</p>
        </div>
      </div>
    );
  }

  const sections: SurveySection[] = survey.sections ?? [];
  const allSections = [
    { id: '__customer_info_1', title: 'ຂໍ້ມູນລູກຄ້າ', order: -2, questions: [] as SurveyQuestion[] },
    { id: '__customer_info_2', title: 'ຂໍ້ມູນຊົມໃຊ້ໄຟຂອງ ລູກຄ້າ', order: -1, questions: [] as SurveyQuestion[] },
    ...sections,
  ];
  const totalSections = allSections.length;
  const currentSection = allSections[currentSectionIndex];
  const isLastSection = currentSectionIndex === totalSections - 1;
  const safeSurveyTitle = sanitizeRichText(survey.title);
  const safeSurveyDescription = sanitizeRichText(survey.description);
  const safeCurrentSectionTitle = sanitizeRichText(currentSection.title);

  function mapAnswers(values: FormValues): SurveyAnswer[] {
    const answers: SurveyAnswer[] = [];
    for (const section of sections) {
      for (const question of section.questions) {
        const raw = values[question.id];
        if (raw === undefined || raw === null || raw === '' || (Array.isArray(raw) && raw.length === 0)) {
          continue;
        }

        const answer: SurveyAnswer = { questionId: question.id };

        switch (question.type) {
          case 'TEXT':
            answer.textValue = raw as string;
            break;
          case 'SINGLE_CHOICE':
            answer.selectedOptions = [{ optionId: raw as string }];
            break;
          case 'MULTIPLE_CHOICE':
            answer.selectedOptions = (raw as string[]).map((id) => ({ optionId: id }));
            break;
          case 'RATING':
            answer.ratingValue = raw as number;
            break;
        }

        answers.push(answer);
      }
    }
    return answers;
  }

  const onSubmit = handleSubmit(async (values) => {
    const sanitized = sanitizeObject(values);
    const payload: SubmitResponsePayload = {
      surveyId: survey.id,
      customerName: sanitized.customerName,
      customerNumber: Number(sanitized.customerNumber) || 0,
      customerPhoneNumber: sanitized.customerPhoneNumber,
      customerType: sanitized.customerType,
      monoPhaseMeterCount: sanitized.monoPhaseMeterCount,
      threePhaseMeterCount: sanitized.threePhaseMeterCount,
      transformer100kVA: sanitized.transformer100kVA,
      provinceId: sanitized.provinceId,
      districtId: sanitized.districtId,
      villageId: sanitized.villageId,
      answers: mapAnswers(sanitized),
    };

    try {
      await responseApiService.submit(payload);
      setSubmitted(true);
    } catch {
      toast?.show({ severity: 'error', summary: 'ສົ່ງຄຳຕອບບໍ່ສຳເລັດ' });
    }
  });

  const goNext = async () => {
    let valid = false;
    if (currentSectionIndex === 0) {
      valid = await trigger(['customerName', 'customerPhoneNumber', 'provinceId', 'districtId', 'villageId']);
    } else if (currentSectionIndex === 1) {
      valid = await trigger(['customerNumber', 'customerType']);
    } else {
      const requiredQuestionIds = currentSection.questions
        .filter((q) => q.isRequired)
        .map((q) => q.id);
      if (requiredQuestionIds.length > 0) {
        valid = await trigger(requiredQuestionIds);
      } else {
        valid = true;
      }
    }
    if (!valid) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຂໍ້ມູນໃຫ້ຄົບ' });
      return;
    }
    setCurrentSectionIndex((prev) => Math.min(prev + 1, totalSections - 1));
  };

  const goBack = () => setCurrentSectionIndex((prev) => Math.max(prev - 1, 0));

  const doReset = () => {
    reset();
    setCurrentSectionIndex(0);
    setShowIntro(true);
  };

  return (
    <div className="app-main survey-container">
      <div className="mb-3" style={{ borderRadius: 12, overflow: 'hidden' }}>
        <img
          src="/images/EDL_background.png"
          alt="EDL Banner"
          style={{ width: '100%', maxHeight: 280, objectFit: 'cover', display: 'block' }}
        />
      </div>

      {showIntro ? (
        <>
          {/* Survey Guide Card */}
      <div className="card-surface mb-3" style={{ overflow: 'hidden', padding: 0 }}>
        <div
          style={{
            height: 8,
            background: 'linear-gradient(90deg, #4fc3f7, #29b6f6, #03a9f4)',
          }}
        />
        <div className="p-4">
          <h2 style={{ marginTop: 0, fontSize: '1.6rem', fontWeight: 700 }}>
            ແບບຟອມສອບຖາມ ຄວາມເພິ່ງພໍໃຈ ຂອງ ລູກຄ້າຕໍ່ຂອດບໍລິການ ຂອງ ລັດວິສາຫະກິດໄຟຟ້າລາວ
          </h2>
          <ul style={{ lineHeight: 1.8, paddingLeft: '1.2rem' }}>
            <li>
              ຈາກການໃຊ້ບໍລິການໃນປະຈຸບັນ ທ່ານມີຄວາມເພິ່ງພໍໃຈ ຕໍ່ກັບ ລັດວິສາຫະກິດໄຟຟ້າລາວ ໃນເລື່ອງຕໍ່ໄປນີ້ໃນລະດັບທີເທົ່າໃດ.  
            </li>
            <li>
             ກະລຸນາໝາຍວົງກົມເພື່ອລະບຸລະດັບຄວາມເພິ່ງພໍໃຈຕໍ່າສຸດ ຫາ ສູງສຸດທີ່ລັດວິສາຫະກິດໄຟຟ້າລາວໃຫ້ການບໍລິການ (ຕົວເລືອກລະດັບຄະແນນ 1 ໜ້ອຍສຸດ – 5 ຫຼາຍສຸດ).
            </li>
            <li>
             ກະລຸນາໝາຍເລືອກໃສ່ຫ້ອງສີ່ຫຼ່ຽມ ແລະ ວົງມົນ ຢູ່ດ້ານໜ້າ ຂອງ ຕົວເລືອກໃນການປະເມີນຄວາມຕ້ອງການຂອງ ທ່ານ ໃນແບບຟອມ ດັ່ງລຸ່ມນີ້:
            </li>
          </ul>
        </div>
      </div>

      {/* Survey Example Image Card */}
      <div className="card-surface mb-3" style={{ overflow: 'hidden' }}>
        <div className="p-4">
          <p style={{ marginTop: 0, marginBottom: 16, fontWeight: 600 }}>
            ພາບຕົວຢ່າງ ການສຳຫຼວດທຳແນ່ນທາງການສອບຖາມຄວາມພຶງພໍໃຈ ຂອງ ລູກຄ້າ ທີ່ ເມືອງໄຊທານີ
          </p>
          <div style={{ borderRadius: 12, overflow: 'hidden' }}>
            <img
              src="/images/Survey.jpg"
              alt="ຕົວຢ່າງການສຳຫຼວດ"
              style={{ width: '100%', display: 'block', objectFit: 'cover' }}
            />
          </div>
        </div>
      </div>

          <div className="flex justify-content-end mt-3">
            <Button label="ຕໍ່ໄປ" icon="pi pi-angle-right" type="button" onClick={() => setShowIntro(false)} />
          </div>
        </>
      ) : (
        <>
          <div className="card-surface mb-3" style={{ borderTop: '6px solid var(--color-primary)' }}>
        <h1 style={{ marginTop: 0 }} dangerouslySetInnerHTML={{ __html: safeSurveyTitle }} />
        {safeSurveyDescription && <p style={{ color: 'var(--color-muted)' }} dangerouslySetInnerHTML={{ __html: safeSurveyDescription }} />}
      </div>

      <div className="card-surface mb-3">
        <div style={{ marginBottom: 12 }}>
          <strong>ໜ້າ {currentSectionIndex + 1} ຈາກ {totalSections}</strong>
        </div>
        <div style={{ height: 8, borderRadius: 999, background: 'rgba(0,0,0,0.08)' }}>
          <div
            style={{
              width: `${((currentSectionIndex + 1) / totalSections) * 100}%`,
              height: '100%',
              borderRadius: 999,
              background: 'var(--color-primary)',
            }}
          />
        </div>
      </div>

      {currentSectionIndex > 1 && (
        <div
          className="card-surface"
          style={{
            background: 'var(--color-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: currentSection.questions.length > 0 ? '12px 12px 0 0' : 12,
            marginBottom: currentSection.questions.length > 0 ? 0 : '1rem',
          }}
        >
          <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem' }} dangerouslySetInnerHTML={{ __html: safeCurrentSectionTitle }} />
        </div>
      )}

      <form onSubmit={onSubmit}>
        {currentSectionIndex === 0 && (
          <>
            <div className="card-surface" style={{ background: '#2563eb', color: '#fff', textAlign: 'center', padding: '1rem 1.25rem' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem' }}>1. ຂໍ້ມູນລູກຄ້າ</h3>
            </div>

            <div className="card-surface mb-3">
              <div className="flex flex-column gap-2">
                <label style={{ fontWeight: 600 }}>ຊື່ລູກຄ້າ ຫຼື ອົງກອນ *</label>
                <Controller
                  name="customerName"
                  control={control}
                  rules={{ required: 'ກະລຸນາກອກຊື່ລູກຄ້າ ຫຼື ອົງກອນ' }}
                  render={({ field, fieldState }) => (
                    <>
                      <div className={`material-input-wrap ${fieldState.error ? 'has-error' : ''}`}>
                        <InputText {...field} className="w-full" />
                      </div>
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              </div>
            </div>

            <div className="card-surface mb-3">
              <div className="flex flex-column gap-2">
                <label style={{ fontWeight: 600 }}>ເບີໂທລະສັບ</label>
                <Controller
                  name="customerPhoneNumber"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <div className={`material-input-wrap ${fieldState.error ? 'has-error' : ''}`}>
                        <InputText {...field} className="w-full" />
                      </div>
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              </div>
            </div>

            <div className="card-surface mb-3">
              <h4 style={{ margin: '0 0 0.75rem 0' }}>ທີ່ຢູ່</h4>
              <div className="grid">
                <div className="col-12 md:col-6 flex flex-column gap-2">
                  <label style={{ fontWeight: 600 }}>ແຂວງ *</label>
                  <Controller
                    name="provinceId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກແຂວງ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown value={field.value} onChange={(e) => field.onChange(e.value)} options={provinces} optionLabel="name" optionValue="id" placeholder="ເລືອກແຂວງ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
                <div className="col-12 md:col-6 flex flex-column gap-2">
                  <label style={{ fontWeight: 600 }}>ເມືອງ *</label>
                  <Controller
                    name="districtId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກເມືອງ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown value={field.value} onChange={(e) => field.onChange(e.value)} options={districts} optionLabel="name" optionValue="id" placeholder="ເລືອກເມືອງ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} disabled={!watchProvinceId} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
                <div className="col-12 md:col-6 flex flex-column gap-2">
                  <label style={{ fontWeight: 600 }}>ບ້ານ *</label>
                  <Controller
                    name="villageId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກບ້ານ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown value={field.value} onChange={(e) => field.onChange(e.value)} options={villages} optionLabel="name" optionValue="id" placeholder="ເລືອກບ້ານ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} disabled={!watchDistrictId} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {currentSectionIndex === 1 && (
          <>
            <div className="card-surface" style={{ background: '#2563eb', color: '#fff', textAlign: 'center', padding: '1rem 1.25rem' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem' }}>2. ຂໍ້ມູນຊົມໃຊ້ໄຟຂອງ ລູກຄ້າ</h3>
            </div>

            <div className="card-surface mb-3">
              <div className="flex flex-column gap-2">
                <label style={{ fontWeight: 600 }}>ເລກບັນຊີຜູ້ຊົມໃຊ້ໄຟ (ຕົວຢ່າງ: 00012345) *</label>
                <Controller
                  name="customerNumber"
                  control={control}
                  rules={{ required: 'ກະລຸນາກອກເລກບັນຊີຜູ້ຊົມໃຊ້ໄຟ' }}
                  render={({ field, fieldState }) => (
                    <>
                      <div className={`material-input-wrap ${fieldState.error ? 'has-error' : ''}`}>
                        <InputText {...field} className="w-full" />
                      </div>
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              </div>
            </div>

            <div className="card-surface mb-3">
              <div className="flex flex-column gap-2">
                <label style={{ fontWeight: 600 }}>ປະເພດຂອງຜູ້ຊົມໃຊ້ໄຟ *</label>
                <Controller
                  name="customerType"
                  control={control}
                  rules={{ required: 'ກະລຸນາເລືອກປະເພດລູກຄ້າ' }}
                  render={({ field, fieldState }) => (
                    <>
                      <Dropdown
                        value={field.value}
                        onChange={(e) => field.onChange(e.value)}
                        options={customerTypes}
                        optionLabel="description"
                        optionValue="id"
                        placeholder="ເລືອກປະເພດ"
                        className={`w-full ${fieldState.error ? 'p-invalid' : ''}`}
                      />
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              </div>
            </div>

            <div className="card-surface mb-3">
              <h4 style={{ margin: '0 0 0.75rem 0' }}>ຈຳນວນໝໍ້ນັບໄຟ ຫຼື ຈຳນວນໝໍ້ແປງທີ່ຊົມໃຊ້</h4>
              <div className="grid">
                <div className="col-12 md:col-4 flex flex-column gap-2">
                  <label style={{ fontWeight: 600 }}>1 ເຟສ 3 ສາຍ</label>
                  <Controller name="monoPhaseMeterCount" control={control} render={({ field }) => (
                    <InputNumber value={field.value} onValueChange={(e) => field.onChange(e.value ?? 0)} min={0} className="w-full" />
                  )} />
                </div>
                <div className="col-12 md:col-4 flex flex-column gap-2">
                  <label style={{ fontWeight: 600 }}>3 ເຟສ 4 ສາຍ</label>
                  <Controller name="threePhaseMeterCount" control={control} render={({ field }) => (
                    <InputNumber value={field.value} onValueChange={(e) => field.onChange(e.value ?? 0)} min={0} className="w-full" />
                  )} />
                </div>
                <div className="col-12 md:col-4 flex flex-column gap-2">
                  <label style={{ fontWeight: 600 }}>ໝໍ້ແປງຂະໜາດ 100 kVA</label>
                  <Controller name="transformer100kVA" control={control} render={({ field }) => (
                    <InputNumber value={field.value} onValueChange={(e) => field.onChange(e.value ?? 0)} min={0} className="w-full" />
                  )} />
                </div>
              </div>
            </div>
          </>
        )}

        {currentSectionIndex > 1 && (() => {
          const items: ({ kind: 'single'; question: SurveyQuestion } | { kind: 'table'; tableId: string; questions: SurveyQuestion[] })[] = [];
          const processed = new Set<string>();

          for (const q of currentSection.questions) {
            if (processed.has(q.id)) continue;
            const match = q.text.match(/^\[TABLE:([^\]]+)\]\s*(.*)$/);
            if (match && q.type === 'RATING') {
              const tableId = match[1];
              const tableQuestions = currentSection.questions.filter((q2) => {
                const m = q2.text.match(/^\[TABLE:([^\]]+)\]\s*(.*)$/);
                return m && m[1] === tableId && q2.type === 'RATING';
              });
              items.push({ kind: 'table', tableId, questions: tableQuestions });
              for (const tq of tableQuestions) processed.add(tq.id);
            } else {
              items.push({ kind: 'single', question: q });
              processed.add(q.id);
            }
          }

          return items.map((item, qIdx) => {
            if (item.kind === 'table') {
              const tableQuestions = item.questions;
              return (
                <div
                  key={item.tableId}
                  className="card-surface mb-3"
                  style={{
                    borderRadius: qIdx === 0 ? '0 0 12px 12px' : 12,
                    borderTop: qIdx === 0 ? 'none' : undefined,
                  }}
                >
                  {tableQuestions.some((q) => q.isRequired) && (
                    <label style={{ fontWeight: 600 }}>
                      <span style={{ color: '#e53e3e' }}>*</span>
                    </label>
                  )}
                  <div className="mt-2" style={{ overflowX: 'auto' }}>
                    <DataTable
                      value={tableQuestions.map((q) => {
                        const m = q.text.match(/^\[TABLE:[^\]]+\]\s*(.*)$/);
                        return { id: q.id, label: m ? m[1] : q.text };
                      })}
                      className="p-datatable-sm p-datatable-gridlines"
                      stripedRows
                    >
                      <Column
                        field="label"
                        header="ຫົວຂໍ້"
                        style={{ minWidth: '200px', whiteSpace: 'normal' }}
                        body={(rowData: { id: string; label: string }) => (
                          <span style={{ fontWeight: 500 }}>{rowData.label}</span>
                        )}
                      />
                      <Column
                        field="rating"
                        header="ຄະແນນ"
                        style={{ minWidth: '180px', textAlign: 'center' }}
                        body={(rowData: { id: string; label: string }) => (
                          <div className="flex justify-content-center align-items-center">
                            <Controller
                              name={rowData.id}
                              control={control}
                              rules={tableQuestions.find((q) => q.id === rowData.id)?.isRequired ? { required: 'ກະລຸນາໃຫ້ຄະແນນ' } : undefined}
                              render={({ field }) => (
                                <div className="star-rating-row">
                                  {[1, 2, 3, 4, 5].map((n) => {
                                    const isActive = typeof field.value === 'number' && n <= field.value;
                                    return (
                                      <button
                                        key={n}
                                        type="button"
                                        className="star-rating-btn"
                                        onClick={() => field.onChange(n)}
                                        aria-label={`${n} ຄະແນນ`}
                                      >
                                        <i
                                          className={`pi ${isActive ? 'pi-star-fill' : 'pi-star'} star-rating-icon ${isActive ? 'star-rating-icon--active' : ''}`}
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            />
                          </div>
                        )}
                      />
                    </DataTable>
                  </div>
                </div>
              );
            }

            if (item.kind !== 'single') return null;
            const question = item.question;
            return (
              <div
                key={question.id}
                className="card-surface mb-3"
                style={{
                  borderRadius: qIdx === 0 ? '0 0 12px 12px' : 12,
                  borderTop: qIdx === 0 ? 'none' : undefined,
                }}
              >
                <label style={{ fontWeight: 600 }}>
                  <span dangerouslySetInnerHTML={{ __html: sanitizeRichText(question.text) }} />
                  {question.isRequired && <span style={{ color: '#e53e3e' }}> *</span>}
                </label>
                <div className="mt-2">
                  {question.type === 'TEXT' && (
                <Controller
                  name={question.id}
                  control={control}
                  rules={question.isRequired ? { required: 'ກະລຸນາຕອບຄຳຖາມນີ້' } : undefined}
                  render={({ field, fieldState }) => (
                    <>
                      <div className={`material-input-wrap ${fieldState.error ? 'has-error' : ''}`}>
                        <InputTextarea {...field} value={(field.value as string) ?? ''} rows={1} className="w-full" autoResize />
                      </div>
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              )}
              {question.type === 'RATING' && (
                <Controller
                  name={question.id}
                  control={control}
                  rules={question.isRequired ? { required: 'ກະລຸນາໃຫ້ຄະແນນ' } : undefined}
                  render={({ field, fieldState }) => (
                    <div>
                      <div className="star-rating-row">
                        {[1, 2, 3, 4, 5].map((n) => {
                          const isActive = typeof field.value === 'number' && n <= field.value;
                          return (
                            <button
                              key={n}
                              type="button"
                              className="star-rating-btn"
                              onClick={() => field.onChange(n)}
                              aria-label={`${n} ຄະແນນ`}
                            >
                              <i
                                className={`pi ${isActive ? 'pi-star-fill' : 'pi-star'} star-rating-icon ${isActive ? 'star-rating-icon--active' : ''}`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </div>
                  )}
                />
              )}
              {question.type === 'SINGLE_CHOICE' && question.options && (
                <Controller
                  name={question.id}
                  control={control}
                  rules={question.isRequired ? { required: 'ກະລຸນາເລືອກຄຳຕອບ' } : undefined}
                  render={({ field, fieldState }) => (
                    <div className="flex flex-column gap-2">
                      {question.options!.map((opt: { id: string; text: string }) => (
                        <div key={opt.id} className="flex align-items-center gap-2">
                          <RadioButton inputId={opt.id} value={opt.id} checked={field.value === opt.id} onChange={(e) => field.onChange(e.value)} />
                          <label htmlFor={opt.id} dangerouslySetInnerHTML={{ __html: sanitizeRichText(opt.text) }} />
                        </div>
                      ))}
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </div>
                  )}
                />
              )}
              {question.type === 'MULTIPLE_CHOICE' && question.options && (
                <Controller
                  name={question.id}
                  control={control}
                  rules={question.isRequired ? { validate: (v) => (Array.isArray(v) && v.length > 0) || 'ກະລຸນາເລືອກຢ່າງໜ້ອຍ 1 ຕົວເລືອກ' } : undefined}
                  render={({ field, fieldState }) => {
                    const selected = Array.isArray(field.value) ? (field.value as string[]) : [];
                    return (
                      <div className="flex flex-column gap-2">
                        {question.options!.map((opt: { id: string; text: string }) => (
                          <div key={opt.id} className="flex align-items-center gap-2">
                            <Checkbox
                              inputId={opt.id}
                              checked={selected.includes(opt.id)}
                              onChange={(e) => {
                                const next = e.checked ? [...selected, opt.id] : selected.filter((id) => id !== opt.id);
                                field.onChange(next);
                              }}
                            />
                            <label htmlFor={opt.id} dangerouslySetInnerHTML={{ __html: sanitizeRichText(opt.text) }} />
                          </div>
                        ))}
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </div>
                    );
                  }}
                />
              )}
            </div>
              </div>
            );
          });
        })()}

        <div className="flex flex-wrap align-items-center justify-content-between gap-2 mt-4">
          <div className="flex flex-wrap gap-2">
            {currentSectionIndex > 0 && (
              <Button label="ຍ້ອນກັບ" icon="pi pi-angle-left" type="button" outlined onClick={goBack} />
            )}
            {!isLastSection && (
              <Button label="ຕໍ່ໄປ" icon="pi pi-angle-right" type="button" onClick={goNext} />
            )}
            {isLastSection && (
              <Button type="submit" label="ສົ່ງຄຳຕອບ" icon="pi pi-send" loading={formState.isSubmitting} />
            )}
          </div>
          <Button label="ລ້າງຟອມ" icon="pi pi-refresh" type="button" outlined onClick={doReset} />
        </div>
      </form>
    </>
  )}
    </div>
  );
}
