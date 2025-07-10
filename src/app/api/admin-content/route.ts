import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile } from 'fs/promises';
import { join } from 'path';

// Enable dynamic route for admin API
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  // Check if admin mode is enabled at runtime
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';
  
  if (!isAdminMode) {
    return NextResponse.json({ error: 'Admin API not available' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const file = searchParams.get('file');
    
    if (!file) {
      return NextResponse.json({ error: 'File parameter required' }, { status: 400 });
    }

    const filePath = join(process.cwd(), 'content', `${file}.json`);
    const content = await readFile(filePath, 'utf-8');
    
    return NextResponse.json(JSON.parse(content));
  } catch (error) {
    console.error('Error reading content:', error);
    return NextResponse.json({ error: 'Failed to read content' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // Check if admin mode is enabled at runtime
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';
  
  if (!isAdminMode) {
    return NextResponse.json({ error: 'Admin API not available' }, { status: 403 });
  }

  try {
    const { file, content } = await request.json();
    
    if (!file || !content) {
      return NextResponse.json({ error: 'File and content required' }, { status: 400 });
    }

    const filePath = join(process.cwd(), 'content', `${file}.json`);
    await writeFile(filePath, JSON.stringify(content, null, 2));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving content:', error);
    return NextResponse.json({ error: 'Failed to save content' }, { status: 500 });
  }
}
