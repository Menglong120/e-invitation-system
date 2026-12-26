import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';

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

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  webm: 'audio/webm',
};

const ALLOWED_MIME_TYPES = Array.from(
  new Set([...Object.keys(ALLOWED_IMAGE_TYPES), ...Object.keys(ALLOWED_AUDIO_TYPES)])
);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15MB

const globalForStorage = globalThis as unknown as {
  __supabaseBucketReady?: Record<string, Promise<void>>;
};

async function ensurePublicBucket(bucketName: string): Promise<void> {
  if (!globalForStorage.__supabaseBucketReady) {
    globalForStorage.__supabaseBucketReady = {};
  }

  if (!globalForStorage.__supabaseBucketReady[bucketName]) {
    globalForStorage.__supabaseBucketReady[bucketName] = (async () => {
      try {
        const supabase = getSupabaseAdmin();
        const { data: existing, error: getErr } = await supabase.storage.getBucket(bucketName);
        if (existing && !getErr) return;

        const { error: createErr } = await supabase.storage.createBucket(bucketName, {
          public: true,
          fileSizeLimit: MAX_AUDIO_BYTES,
          allowedMimeTypes: ALLOWED_MIME_TYPES,
        });
        // Ignore "already exists" race condition
        if (createErr && !/already exists/i.test(createErr.message)) {
          throw new Error(createErr.message);
        }
      } catch (err) {
        delete globalForStorage.__supabaseBucketReady?.[bucketName];
        throw err;
      }
    })();
  }

  return globalForStorage.__supabaseBucketReady[bucketName];
}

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
      (/\.(mp3|m4a|wav|ogg|webm)$/i.test(file.name)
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

    const bucketName = (process.env.SUPABASE_STORAGE_BUCKET || 'uploads').trim();
    await ensurePublicBucket(bucketName);

    const folder = isAudio ? 'audio' : 'images';
    const prefix = isAudio ? 'audio' : 'img';
    const filename = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const objectPath = `${folder}/${filename}`;
    const contentType =
      (file.type && ALLOWED_MIME_TYPES.includes(file.type) ? file.type : EXT_TO_MIME[ext]) ||
      'application/octet-stream';

    const bytes = Buffer.from(await file.arrayBuffer());
    const supabase = getSupabaseAdmin();

    const { error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(objectPath, bytes, {
        contentType,
        cacheControl: '31536000',
        upsert: false,
      });

    if (uploadErr) {
      console.error('[upload] Supabase Storage upload failed:', uploadErr.message);
      return NextResponse.json(
        { error: 'មិនអាចផ្ទុកឡើងឯកសារទៅ Supabase Storage បានទេ' },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(objectPath);

    return NextResponse.json(
      { url: publicUrlData.publicUrl, kind: isAudio ? 'audio' : 'image' },
      { status: 201 }
    );
  } catch (err) {
    console.error('[upload] Unexpected upload error:', err);
    return NextResponse.json({ error: 'មិនអាចផ្ទុកឡើងឯកសារបានទេ' }, { status: 500 });
  }
}
