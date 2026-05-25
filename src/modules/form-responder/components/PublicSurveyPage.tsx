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
import { useToast } from '@/lib/toast/toast-context';
import { surveyApiService } from '@/lib/api/survey.service';
import { responseApiService, type SubmitResponsePayload } from '@/lib/api/response.service';
import { customerTypeApiService } from '@/lib/api/customer-type.service';
import { geographyApiService } from '@/lib/api/geography.service';
import { sanitizeObject } from '@/lib/api/client';
import type { Survey, SurveySection, SurveyQuestion, CustomerType, Region, Province, District, Village, SurveyAnswer } from '@/types/v1';

interface Props {
  surveyId: string;
}

interface FormValues {
  customerNumber: string;
  customerType: string;
  monoPhaseMeterCount: number;
  threePhaseMeterCount: number;
  transformer100kVA: number;
  regionId: string;
  provinceId: string;
  districtId: string;
  villageId: string;
  [questionId: string]: unknown;
}

export function PublicSurveyPage({ surveyId }: Props) {
  const toast = useToast();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const { control, handleSubmit, watch, setValue, formState, trigger, reset } = useForm<FormValues>({
    defaultValues: {
      customerNumber: '',
      customerType: '',
      monoPhaseMeterCount: 0,
      threePhaseMeterCount: 0,
      transformer100kVA: 0,
      regionId: '',
      provinceId: '',
      districtId: '',
      villageId: '',
    },
  });

  const watchRegionId = watch('regionId');
  const watchProvinceId = watch('provinceId');
  const watchDistrictId = watch('districtId');

  useEffect(() => {
    async function loadData() {
      try {
        const [activeSurveys, types, regionList] = await Promise.all([
          surveyApiService.getActive(),
          customerTypeApiService.list(),
          geographyApiService.listRegions(),
        ]);

        const found = activeSurveys.find((s) => s.id === surveyId) ?? activeSurveys[0] ?? null;
        setSurvey(found);
        setCustomerTypes(types.filter((t) => t.isActive));
        setRegions(regionList);
      } catch {
        toast?.show({ severity: 'error', summary: 'ບໍ່ສາມາດໂຫຼດຂໍ້ມູນໄດ້' });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [surveyId, toast]);

  useEffect(() => {
    if (watchRegionId) {
      geographyApiService.listProvinces(watchRegionId).then(setProvinces);
      setValue('provinceId', '');
      setValue('districtId', '');
      setValue('villageId', '');
      setDistricts([]);
      setVillages([]);
    }
  }, [watchRegionId, setValue]);

  useEffect(() => {
    if (watchProvinceId) {
      geographyApiService.listDistricts(watchProvinceId).then(setDistricts);
      setValue('districtId', '');
      setValue('villageId', '');
      setVillages([]);
    }
  }, [watchProvinceId, setValue]);

  useEffect(() => {
    if (watchDistrictId) {
      geographyApiService.listVillages({ districtId: watchDistrictId }).then(setVillages);
      setValue('villageId', '');
    }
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
  const allSections = [{ id: '__customer_info', title: 'ຂໍ້ມູນລູກຄ້າ', order: -1, questions: [] as SurveyQuestion[] }, ...sections];
  const totalSections = allSections.length;
  const currentSection = allSections[currentSectionIndex];
  const isLastSection = currentSectionIndex === totalSections - 1;

  function mapAnswers(values: FormValues): SurveyAnswer[] {
    const answers: SurveyAnswer[] = [];
    for (const section of sections) {
      for (const question of section.questions) {
        const raw = values[question.id];
        const answer: SurveyAnswer = { questionId: question.id };

        switch (question.type) {
          case 'TEXT':
            answer.textValue = typeof raw === 'string' ? raw : null;
            break;
          case 'RATING':
            answer.ratingValue = typeof raw === 'number' ? raw : null;
            break;
          case 'SINGLE_CHOICE':
            answer.selectedOptions = typeof raw === 'string' ? [{ optionId: raw }] : [];
            break;
          case 'MULTIPLE_CHOICE':
            answer.selectedOptions = Array.isArray(raw) ? raw.map((id: string) => ({ optionId: id })) : [];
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
      customerNumber: sanitized.customerNumber,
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
    if (currentSectionIndex === 0) {
      const valid = await trigger(['customerNumber', 'customerType', 'regionId', 'provinceId', 'districtId', 'villageId']);
      if (!valid) {
        toast?.show({ severity: 'warn', summary: 'ກະລຸນາກ່ອກຂໍ້ມູນໃຫ້ຄົບ' });
        return;
      }
    }
    setCurrentSectionIndex((prev) => Math.min(prev + 1, totalSections - 1));
  };

  const goBack = () => setCurrentSectionIndex((prev) => Math.max(prev - 1, 0));

  const doReset = () => {
    reset();
    setCurrentSectionIndex(0);
  };

  return (
    <div className="app-main" style={{ maxWidth: 760 }}>
      <div className="card-surface mb-3" style={{ borderTop: '6px solid var(--color-primary)' }}>
        <h1 style={{ marginTop: 0 }}>{survey.title}</h1>
        {survey.description && <p style={{ color: 'var(--color-muted)' }}>{survey.description}</p>}
      </div>

      <div className="card-surface mb-3">
        <div className="flex align-items-center justify-content-between" style={{ marginBottom: 12 }}>
          <strong>ໜ້າ {currentSectionIndex + 1} ຈາກ {totalSections}</strong>
          <span style={{ color: 'var(--color-muted)', fontSize: '0.95rem' }}>
            {currentSection.title}
          </span>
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

      <form onSubmit={onSubmit}>
        {currentSectionIndex === 0 && (
          <div className="card-surface mb-3">
            <h3 style={{ marginTop: 0 }}>ຂໍ້ມູນລູກຄ້າ</h3>
            <div className="flex flex-column gap-3">
              <div className="flex flex-column gap-1">
                <label style={{ fontWeight: 600 }}>ເລກລູກຄ້າ *</label>
                <Controller
                  name="customerNumber"
                  control={control}
                  rules={{ required: 'ກະລຸນາກ່ອກເລກລູກຄ້າ' }}
                  render={({ field, fieldState }) => (
                    <>
                      <InputText {...field} className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} />
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              </div>
              <div className="flex flex-column gap-1">
                <label style={{ fontWeight: 600 }}>ປະເພດລູກຄ້າ *</label>
                <Controller
                  name="customerType"
                  control={control}
                  rules={{ required: 'ກະລຸນາເລືອກປະເພດລູກຄ້າ' }}
                  render={({ field, fieldState }) => (
                    <>
                      <Dropdown
                        {...field}
                        options={customerTypes.map((ct) => ({ label: ct.name, value: ct.code }))}
                        placeholder="ເລືອກປະເພດ"
                        className={`w-full ${fieldState.error ? 'p-invalid' : ''}`}
                      />
                      {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                    </>
                  )}
                />
              </div>
              <div className="grid">
                <div className="col-4">
                  <label style={{ fontWeight: 600 }}>ມິເຕີ 1 ເຟສ</label>
                  <Controller name="monoPhaseMeterCount" control={control} render={({ field }) => (
                    <InputNumber value={field.value} onValueChange={(e) => field.onChange(e.value ?? 0)} min={0} className="w-full" />
                  )} />
                </div>
                <div className="col-4">
                  <label style={{ fontWeight: 600 }}>ມິເຕີ 3 ເຟສ</label>
                  <Controller name="threePhaseMeterCount" control={control} render={({ field }) => (
                    <InputNumber value={field.value} onValueChange={(e) => field.onChange(e.value ?? 0)} min={0} className="w-full" />
                  )} />
                </div>
                <div className="col-4">
                  <label style={{ fontWeight: 600 }}>ໝໍ້ແປງ 100kVA</label>
                  <Controller name="transformer100kVA" control={control} render={({ field }) => (
                    <InputNumber value={field.value} onValueChange={(e) => field.onChange(e.value ?? 0)} min={0} className="w-full" />
                  )} />
                </div>
              </div>

              <h4>ທີ່ຢູ່</h4>
              <div className="grid">
                <div className="col-6">
                  <label style={{ fontWeight: 600 }}>ພາກ *</label>
                  <Controller
                    name="regionId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກພາກ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown {...field} options={regions.map((r) => ({ label: r.name, value: r.id }))} placeholder="ເລືອກພາກ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontWeight: 600 }}>ແຂວງ *</label>
                  <Controller
                    name="provinceId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກແຂວງ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown {...field} options={provinces.map((p) => ({ label: p.name, value: p.id }))} placeholder="ເລືອກແຂວງ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} disabled={!watchRegionId} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontWeight: 600 }}>ເມືອງ *</label>
                  <Controller
                    name="districtId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກເມືອງ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown {...field} options={districts.map((d) => ({ label: d.name, value: d.id }))} placeholder="ເລືອກເມືອງ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} disabled={!watchProvinceId} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontWeight: 600 }}>ບ້ານ *</label>
                  <Controller
                    name="villageId"
                    control={control}
                    rules={{ required: 'ກະລຸນາເລືອກບ້ານ' }}
                    render={({ field, fieldState }) => (
                      <>
                        <Dropdown {...field} options={villages.map((v) => ({ label: v.name, value: v.id }))} placeholder="ເລືອກບ້ານ" className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} disabled={!watchDistrictId} />
                        {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
                      </>
                    )}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {currentSectionIndex > 0 && currentSection.questions.map((question: SurveyQuestion) => (
          <div key={question.id} className="card-surface mb-3">
            <label style={{ fontWeight: 600 }}>
              {question.text}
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
                      <InputTextarea {...field} value={(field.value as string) ?? ''} rows={3} className={`w-full ${fieldState.error ? 'p-invalid' : ''}`} autoResize />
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
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Button
                            key={n}
                            type="button"
                            label={String(n)}
                            className={field.value === n ? '' : 'p-button-outlined'}
                            onClick={() => field.onChange(n)}
                            style={{ width: 48, height: 48 }}
                          />
                        ))}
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
                      {question.options!.map((opt) => (
                        <div key={opt.id} className="flex align-items-center gap-2">
                          <RadioButton inputId={opt.id} value={opt.id} checked={field.value === opt.id} onChange={(e) => field.onChange(e.value)} />
                          <label htmlFor={opt.id}>{opt.text}</label>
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
                        {question.options!.map((opt) => (
                          <div key={opt.id} className="flex align-items-center gap-2">
                            <Checkbox
                              inputId={opt.id}
                              checked={selected.includes(opt.id)}
                              onChange={(e) => {
                                const next = e.checked ? [...selected, opt.id] : selected.filter((id) => id !== opt.id);
                                field.onChange(next);
                              }}
                            />
                            <label htmlFor={opt.id}>{opt.text}</label>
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
        ))}

        <div className="flex align-items-center justify-content-between gap-2 mt-4">
          <div className="flex gap-2">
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
    </div>
  );
}
