import { NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteCustomerType, getCustomerTypeById, updateCustomerType } from '@/services/v1/customer-types.service';

const updateCustomerTypeSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const item = getCustomerTypeById(params.id);
  if (!item) {
    return NextResponse.json({ error: 'Customer type not found' }, { status: 404 });
  }

  return NextResponse.json(item);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const body = await request.json();
  const result = updateCustomerTypeSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid update payload', details: result.error.format() }, { status: 400 });
  }

  const updated = updateCustomerType(params.id, result.data);
  if (!updated) {
    return NextResponse.json({ error: 'Customer type not found' }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const success = deleteCustomerType(params.id);
  if (!success) {
    return NextResponse.json({ error: 'Customer type not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
