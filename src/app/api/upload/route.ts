import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const ALLOWED_AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'សូមជ្រើសរើសឯកសារ' }, { status: 400 });
    }

    const imageExt = ALLOWED_IMAGE_TYPES[file.type];
    const audioExt =
      ALLOWED_AUDIO_TYPES[file.type] ||
      (/\.(mp3|m4a|wav|ogg)$/i.test(file.name)
        ? file.name.split('.').pop()?.toLowerCase()
        : undefined);

    const isAudio = !imageExt && Boolean(audioExt);
    const ext = imageExt || audioExt;

    if (!ext) {
      return NextResponse.json(
        { error: 'គាំទ្រតែរូបភាព (JPG, PNG, WEBP, GIF) ឬតន្ត្រី (MP3, M4A, WAV, OGG) ប៉ុណ្ណោះ' },
        { status: 400 }
      );
    }

    const maxBytes = isAudio ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: isAudio ? 'ទំហំតន្ត្រីធំពេក (អតិបរមា 15MB)' : 'ទំហំរូបភាពធំពេក (អតិបរមា 10MB)' },
        { status: 400 }
      );
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const prefix = isAudio ? 'audio' : 'img';
    const filename = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filePath = path.join(uploadsDir, filename);
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, bytes);

    return NextResponse.json({ url: `/uploads/${filename}`, kind: isAudio ? 'audio' : 'image' }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'មិនអាចផ្ទុកឡើងឯកសារបានទេ' }, { status: 500 });
  }
}
