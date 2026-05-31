'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { surveyApiService } from '@/lib/api/survey.service';
import type { Survey } from '@/types/v1';

function decodeHtml(html: string): string {
  const el = document.createElement('textarea');
  el.innerHTML = html;
  return el.value;
}

export function useSurveyDetail() {
  const params = useParams<{ formId: string }>();
  const formId = params.formId;
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLCanvasElement | null>(null);

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/f/${formId}`
      : `/f/${formId}`;

  useEffect(() => {
    if (!formId) return;
    let cancelled = false;
    surveyApiService
      .getById(formId)
      .then((data) => {
        if (!cancelled) setSurvey(data);
      })
      .catch(() => {
        if (!cancelled) setSurvey(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [formId]);

  const handleDownloadQR = useCallback(() => {
    const qrCanvas = qrRef.current;
    if (!qrCanvas || !survey) return;

    const padding = 48;
    const titleHeight = 64;
    const borderRadius = 16;
    const qrSize = qrCanvas.width;
    const width = qrSize + padding * 2;
    const height = qrSize + padding * 2 + titleHeight;

    const composite = document.createElement('canvas');
    composite.width = width;
    composite.height = height;
    const ctx = composite.getContext('2d');
    if (!ctx) return;

    const cleanTitle = decodeHtml(survey.title);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    (ctx as unknown as CanvasRenderingContext2D & { roundRect: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect(8, 8, width - 16, height - 16, borderRadius);
    ctx.stroke();

    ctx.drawImage(qrCanvas, padding, padding, qrSize, qrSize);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 24px system-ui, "Noto Sans Lao", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(cleanTitle, width / 2, padding + qrSize + 16);

    const link = document.createElement('a');
    link.href = composite.toDataURL('image/png');
    link.download = `survey-qr-${formId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [survey, formId]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }, [publicUrl]);

  return {
    formId,
    survey,
    loading,
    copied,
    qrRef,
    publicUrl,
    handleDownloadQR,
    handleCopy,
  };
}
