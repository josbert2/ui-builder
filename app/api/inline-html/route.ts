import { NextResponse } from 'next/server';
import { makeStylesInline } from '../../../packages/tailwind-to-inline';
import fs from 'fs';
import os from 'os';
import path from 'path';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const { html, data } = await req.json();
    if (typeof html !== 'string' || html.trim() === '') {
      return NextResponse.json({ error: 'Invalid HTML payload' }, { status: 400 });
    }

    // Write to a temporary file because makeStylesInline expects a file path
    const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'inline-'));
    const tmpFile = path.join(tmpDir, 'template.html');
    await fs.promises.writeFile(tmpFile, html, 'utf8');

    const inlined = await makeStylesInline(tmpFile, data || {});

    // Cleanup
    await fs.promises.unlink(tmpFile).catch(() => {});
    await fs.promises.rmdir(tmpDir).catch(() => {});

    return NextResponse.json({ html: inlined });
  } catch (err: any) {
    console.error('Inline API error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to inline HTML' }, { status: 500 });
  }
}
