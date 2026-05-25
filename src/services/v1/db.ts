import { nanoid } from 'nanoid';
import type {
  CustomerType,
  District,
  Province,
  Region,
  Survey,
  SurveyResponse,
  User,
  Village,
} from '@/types/v1';

interface Store {
  surveys: Map<string, Survey>;
  surveyResponses: Map<string, SurveyResponse>;
  customerTypes: Map<string, CustomerType>;
  regions: Map<string, Region>;
  provinces: Map<string, Province>;
  districts: Map<string, District>;
  villages: Map<string, Village>;
  users: Map<string, User>;
  sessions: Map<string, string>;
}

const globalStore = globalThis as unknown as { __EDI_V1_STORE__?: Store };

function now() {
  return new Date().toISOString();
}

function id() {
  return nanoid(10);
}

const sampleRegion: Region = {
  id: id(),
  name: 'Central Region',
  createdAt: now(),
  updatedAt: now(),
};

const sampleProvince: Province = {
  id: id(),
  name: 'Vientiane',
  regionId: sampleRegion.id,
  createdAt: now(),
  updatedAt: now(),
};

const sampleDistrict: District = {
  id: id(),
  name: 'Sisattanak',
  provinceId: sampleProvince.id,
  createdAt: now(),
  updatedAt: now(),
};

const sampleVillage: Village = {
  id: id(),
  name: 'Ban Anou',
  regionId: sampleRegion.id,
  provinceId: sampleProvince.id,
  districtId: sampleDistrict.id,
  createdAt: now(),
  updatedAt: now(),
};

const sampleCustomerType: CustomerType = {
  id: id(),
  name: 'ຄົວເຮືອນ',
  code: 'RESIDENTIAL',
  description: 'Residential electricity customer',
  isActive: true,
  createdAt: now(),
  updatedAt: now(),
};

const sampleAdmin: User = {
  id: id(),
  username: 'admin',
  email: 'admin@example.com',
  name: 'System Admin',
  password: 'password123',
  role: 'SUPER_ADMIN',
  regionId: null,
  provinceId: null,
  isActive: true,
  createdAt: now(),
  updatedAt: now(),
};

const sampleRegionAdmin: User = {
  id: id(),
  username: 'region-admin',
  email: 'region-admin@example.com',
  name: 'Region Admin',
  password: 'region123',
  role: 'REGION_ADMIN',
  regionId: sampleRegion.id,
  provinceId: null,
  isActive: true,
  createdAt: now(),
  updatedAt: now(),
};

const sampleProvinceAdmin: User = {
  id: id(),
  username: 'province-admin',
  email: 'province-admin@example.com',
  name: 'Province Admin',
  password: 'province123',
  role: 'PROVINCE_ADMIN',
  regionId: sampleRegion.id,
  provinceId: sampleProvince.id,
  isActive: true,
  createdAt: now(),
  updatedAt: now(),
};

const sampleSurvey: Survey = {
  id: id(),
  title: 'Customer Satisfaction Survey',
  description: 'Public survey for electricity service feedback.',
  isActive: true,
  sections: [
    {
      id: id(),
      title: 'Service Quality',
      description: 'Questions about service and staff.',
      order: 1,
      questions: [
        {
          id: id(),
          text: 'How do you rate the service speed?',
          type: 'RATING',
          isRequired: true,
          order: 1,
        },
        {
          id: id(),
          text: 'How satisfied are you with our staff?',
          type: 'SINGLE_CHOICE',
          isRequired: true,
          order: 2,
          options: [
            { id: id(), text: 'Excellent', value: 'EXCELLENT', order: 1 },
            { id: id(), text: 'Good', value: 'GOOD', order: 2 },
            { id: id(), text: 'Needs Improvement', value: 'NEEDS_IMPROVEMENT', order: 3 },
          ],
        },
        {
          id: id(),
          text: 'Please provide any additional feedback.',
          type: 'TEXT',
          isRequired: false,
          order: 3,
        },
      ],
    },
  ],
  createdAt: now(),
  updatedAt: now(),
};

export const v1db: Store =
  globalStore.__EDI_V1_STORE__ ??
  (globalStore.__EDI_V1_STORE__ = {
    surveys: new Map([[sampleSurvey.id, sampleSurvey]]),
    surveyResponses: new Map(),
    customerTypes: new Map([[sampleCustomerType.id, sampleCustomerType]]),
    regions: new Map([[sampleRegion.id, sampleRegion]]),
    provinces: new Map([[sampleProvince.id, sampleProvince]]),
    districts: new Map([[sampleDistrict.id, sampleDistrict]]),
    villages: new Map([[sampleVillage.id, sampleVillage]]),
    users: new Map([
      [sampleAdmin.id, sampleAdmin],
      [sampleRegionAdmin.id, sampleRegionAdmin],
      [sampleProvinceAdmin.id, sampleProvinceAdmin],
    ]),
    sessions: new Map(),
  });

export function generateId() {
  return id();
}

export function currentTimestamp() {
  return now();
}
