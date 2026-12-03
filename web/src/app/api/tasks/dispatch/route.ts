import { NextResponse } from 'next/server';
import { dispatchTasks } from '@/lib/dispatcher';
import { isAuthorizedTaskRequest } from '@/lib/authHelper';

export async function POST(request: Request) {
  if (!(await isAuthorizedTaskRequest(request))) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const result = await dispatchTasks(request.url);
  return NextResponse.json(result);
}

export async function GET(request: Request) {
  return POST(request);
}
