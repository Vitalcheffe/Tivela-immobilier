import assert from 'node:assert/strict';
import test from 'node:test';

test('every factory clip has portrait and landscape renditions with a verified license', async () => {
  const { HERO_CLIPS } = await import('./hero-clips.ts');
  assert.ok(HERO_CLIPS.length >= 3);
  for (const clip of HERO_CLIPS) {
    for (const orientation of ['portrait', 'landscape'] as const) {
      const files = clip.files[orientation];
      assert.ok(files.video.startsWith('/media/hero/'), `${clip.id} ${orientation} video`);
      assert.ok(files.poster.endsWith('.avif'), `${clip.id} ${orientation} poster`);
      assert.ok(files.posterWebp.endsWith('.webp'), `${clip.id} ${orientation} webp`);
    }
    assert.ok(clip.credit.url.startsWith('https://www.pexels.com/video/'), `${clip.id} source`);
    assert.ok(/free to use/i.test(clip.credit.license), `${clip.id} license`);
    for (const lang of ['fr', 'en', 'ar'] as const) assert.ok(clip.alt[lang].length > 10 && clip.label[lang].length > 3);
  }
});

test('the home hero falls back to the factory clip on a missing or forged setting', async () => {
  const { DEFAULT_HERO_CLIP_ID, resolveHeroClip } = await import('./hero-clips.ts');
  assert.equal(resolveHeroClip(null).id, DEFAULT_HERO_CLIP_ID);
  assert.equal(resolveHeroClip(undefined).id, DEFAULT_HERO_CLIP_ID);
  assert.equal(resolveHeroClip({ clip: 'does-not-exist' }).id, DEFAULT_HERO_CLIP_ID);
  assert.equal(resolveHeroClip({ clip: 'custom', custom: { id: 'x', portraitUrl: 'javascript:alert(1)', portraitPoster: '/a.jpg' } }).id, DEFAULT_HERO_CLIP_ID);
  assert.equal(resolveHeroClip({ clip: 'custom' }).id, DEFAULT_HERO_CLIP_ID);
  assert.equal(resolveHeroClip({ clip: 'burj' }).id, 'burj');
});

test('a custom clip only accepts relative paths or https supabase URLs', async () => {
  const { parseHeroSetting, resolveHeroClip } = await import('./hero-clips.ts');
  assert.equal(parseHeroSetting({ clip: 'custom', custom: { id: 'drone', portraitUrl: 'http://x.supabase.co/a.mp4', portraitPoster: '/p.jpg' } }), null);
  assert.equal(parseHeroSetting({ clip: 'custom', custom: { id: 'drone', portraitUrl: 'https://evil.example/a.mp4', portraitPoster: '/p.jpg' } }), null);
  assert.equal(parseHeroSetting({ clip: 'custom', custom: { id: 'drone', portraitUrl: '/media/../secret.mp4', portraitPoster: '/p.jpg' } }), null);
  const ok = parseHeroSetting({ clip: 'custom', custom: { id: 'drone', label: 'Drone', portraitUrl: 'https://project.supabase.co/storage/v1/object/public/site-media/hero/drone/video-portrait.mp4', portraitPoster: '/media/hero/x.jpg' } });
  assert.ok(ok && ok.clip === 'custom');
  const resolved = resolveHeroClip(ok);
  assert.equal(resolved.portrait.video.startsWith('https://project.supabase.co/'), true);
  assert.equal(resolved.landscape.video, resolved.portrait.video, 'no landscape file: the portrait is reused');
});
