import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createCustomerType, listCustomerTypes } from '@/services/v1/customer-types.service';

const createCustomerTypeSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  description: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  return NextResponse.json(listCustomerTypes());
}

export async function POST(request: Request) {
  const body = await request.json();
  const parseResult = createCustomerTypeSchema.safeParse(body);

  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid customer type payload', details: parseResult.error.format() }, { status: 400 });
  }

  const created = createCustomerType(parseResult.data);
  return NextResponse.json(created, { status: 201 });
}
