'use client';

import Link from 'next/link';
import { Paginator } from 'primereact/paginator';
import { Tooltip } from 'primereact/tooltip';
import { InputText } from 'primereact/inputtext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { lo } from '@/lib/i18n/lo';
import { formatDateDMY, stripHtml, truncateText, decodeHtmlEntities } from '@/lib/utils';
import { useSurveysList } from '../hooks/useSurveysList';

const ICON_COLORS = [
  { bg: '#e0e7ff', color: '#4f46e5' },
  { bg: '#d1fae5', color: '#059669' },
  { bg: '#dbeafe', color: '#2563eb' },
  { bg: '#fef3c7', color: '#d97706' },
  { bg: '#fce7f3', color: '#db2777' },
  { bg: '#ffedd5', color: '#ea580c' },
  { bg: '#f3e8ff', color: '#7c3aed' },
  { bg: '#ccfbf1', color: '#0d9488' },
  { bg: '#fee2e2', color: '#dc2626' },
];

export function SurveysListClient() {
  const {
    loading,
    first,
    rows,
    totalRecords,
    searchTerm,
    setSearchTerm,
    onPageChange,
    filteredSurveys,
  } = useSurveysList();

  return (
    <DashboardLayout>
      <Tooltip
        key={`tt-${searchTerm}-${first}-${rows}`}
        target=".truncate-tooltip"
        className="custom-tooltip"
        position="bottom"
      />
      <main className="app-main" style={{ flex: 1 }}>
        <div className="flex justify-content-between align-items-center mb-3">
          <h1>{lo.nav.forms}</h1>
          <Link href="/settings/surveys/new">
            <button className="p-button p-component">
              <i className="pi pi-plus mr-2" /> {lo.nav.newForm}
            </button>
          </Link>
        </div>

        <div className="survey-search-wrapper mb-3">
          <span className="p-input-icon-left w-full">
            <i className="pi pi-search" />
            <InputText
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
              placeholder="ຄົ້ນຫາແບບຟອມ..."
              className="w-full"
            />
          </span>
        </div>

        {loading ? (
          <div className="flex justify-content-center py-5">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
          </div>
        ) : filteredSurveys.length === 0 ? (
          <div className="card-surface">
            <div className="survey-empty-inner">
              <i className="pi pi-inbox" />
              <p>
                {searchTerm.trim()
                  ? 'ບໍ່ພົບແບບຟອມທີ່ທ່ານຕາມຫາ'
                  : 'ຍັງບໍ່ມີແບບຟອມ. ສ້າງແບບຟອມໃໝ່ເພື່ອເລີ່ມຕົ້ນ.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="survey-grid">
              {filteredSurveys.map((s, idx) => {
                const iconColor = ICON_COLORS[idx % ICON_COLORS.length];
                const totalQuestions = (s.sections || []).reduce(
                  (sum, sec) => sum + (sec.questions?.length ?? 0),
                  0
                );
                const responseCount = s._count?.responses ?? 0;

                return (
                  <div key={s.id} className="survey-grid-item">
                    <Link href={`/settings/surveys/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div className="survey-card">
                        <div className="survey-card-header">
                          <div
                            className="survey-card-icon"
                            style={{ background: iconColor.bg, color: iconColor.color }}
                          >
                            <i className="pi pi-clipboard" />
                          </div>
                          <div className="survey-card-header-text">
                            <h3
                              className="survey-card-title truncate-tooltip"
                              data-pr-tooltip={stripHtml(decodeHtmlEntities(s.title))}
                            >
                              {truncateText(decodeHtmlEntities(s.title), 35)}
                            </h3>
                          </div>
                          <button
                            className="survey-card-menu"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              window.open(`/f/${s.id}`, '_blank');
                            }}
                            type="button"
                            title="ເບິ່ງຕົວຢ່າງ"
                          >
                            <i className="pi pi-external-link" />
                          </button>
                        </div>

                        <div className="survey-card-body">
                          <ul className="survey-card-list">
                            {(s.sections || []).slice(0, 5).map((sec) => {
                              const fullText = stripHtml(sec.title);
                              const truncated = truncateText(sec.title);
                              return (
                                <li
                                  key={sec.id}
                                  className="truncate-tooltip"
                                  data-pr-tooltip={fullText}
                                >
                                  {truncated}
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        <div className="survey-card-status">
                          <span
                            className={`survey-status-chip ${s.isActive ? 'survey-status-active' : 'survey-status-inactive'}`}
                          >
                            {s.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດ'}
                          </span>
                        </div>

                        <div className="survey-card-footer">
                          <span className="survey-card-stat">
                            <i className="pi pi-comment" />
                            {responseCount > 0
                              ? `${responseCount.toLocaleString()} ການຕອບກັບ`
                              : `${totalQuestions} ຄຳຖາມ`}
                          </span>
                          <span className="survey-card-stat">
                            <i className="pi pi-pencil" />
                            ສ້າງຂື້ນເມື່ອວັນທີ {formatDateDMY(s.createdAt)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="survey-paginator-wrapper">
              <Paginator
                first={first}
                rows={rows}
                totalRecords={searchTerm.trim() ? filteredSurveys.length : totalRecords}
                rowsPerPageOptions={[5, 15, 50]}
                onPageChange={onPageChange}
                template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
              />
            </div>
          </>
        )}
      </main>
    </DashboardLayout>
  );
}
