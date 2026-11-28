import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getCommunityImageUrl,
  removeCommunityImages,
  uploadCommunityImages,
} from '../comunidadStorage';
import {
  getIncidentImageSignedUrl,
  getIncidentImagesSignedUrls,
  removeIncidentImages,
  uploadIncidentImages,
} from '../incidenciasStorage';
import {
  isProfilePhotoReference,
  removeProfilePhoto,
  resolveProfilePhotoUrl,
  uploadProfilePhoto,
} from '../profilePhotoStorage';
import {
  isReservationPhotoReference,
  removeReservationZonePhoto,
  resolveReservationZonePhoto,
  uploadReservationZonePhoto,
} from '../reservasStorage';

let objectUrlNumber = 0;
let createObjectUrl: ReturnType<typeof vi.spyOn>;
let revokeObjectUrl: ReturnType<typeof vi.spyOn>;

function makeFile(name = 'evidencia.png', type = 'image/png') {
  return new File(['demo-image'], name, { type });
}

function makeOversizedFile(name: string, type: string, size: number) {
  return { name, type, size } as File;
}

beforeEach(() => {
  objectUrlNumber = 0;
  createObjectUrl = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:media-test-${++objectUrlNumber}`);
  revokeObjectUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe('community image storage', () => {
  it('stores up to three images under sanitized local paths and revokes them on removal', async () => {
    const files = [makeFile('área común 1.png'), makeFile('segunda.JPG', 'image/jpeg')];
    const paths = await uploadCommunityImages(files, 'resident-1', 'post-1');
    expect(paths).toHaveLength(2);
    expect(paths[0]).toMatch(/^resident-1\/comunidad-post-1\/.+-area-comun-1\.png$/);
    expect(paths[1]).toMatch(/^resident-1\/comunidad-post-1\/.+-segunda\.JPG$/);
    expect(createObjectUrl).toHaveBeenCalledTimes(2);
    await expect(getCommunityImageUrl(paths[0])).resolves.toBe('blob:media-test-1');
    await removeCommunityImages(paths);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:media-test-1');
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:media-test-2');
    await expect(getCommunityImageUrl(paths[0])).resolves.not.toBe('blob:media-test-1');
  });

  it('allows an empty selection and rejects too many, unsupported, mismatched, or oversized images', async () => {
    await expect(uploadCommunityImages([], 'resident-1', 'post-empty')).resolves.toEqual([]);
    await expect(uploadCommunityImages([makeFile(), makeFile(), makeFile(), makeFile()], 'resident-1', 'post-many'))
      .rejects.toThrow('máximo de 3 imágenes');
    await expect(uploadCommunityImages([makeFile('payload.svg', 'image/svg+xml')], 'resident-1', 'post-svg'))
      .rejects.toThrow('no es una imagen');
    await expect(uploadCommunityImages([makeFile('mismatch.png', 'image/gif')], 'resident-1', 'post-mismatch'))
      .rejects.toThrow('no es una imagen');
    await expect(uploadCommunityImages([makeOversizedFile('large.png', 'image/png', 10 * 1024 * 1024 + 1)], 'resident-1', 'post-large'))
      .rejects.toThrow('límite de 10 MB');
    expect(createObjectUrl).not.toHaveBeenCalled();
  });

  it('does not revoke unrelated paths when removing community images', async () => {
    await removeCommunityImages([]);
    await removeCommunityImages(['unowned/path.png']);
    expect(revokeObjectUrl).not.toHaveBeenCalled();
  });
});

describe('incident image storage', () => {
  it('stores and resolves incident images and revokes them when removed', async () => {
    const [path] = await uploadIncidentImages([makeFile('rotura ácida.jpg', 'image/jpeg')], 'resident-2', 'incident-9');
    expect(path).toMatch(/^resident-2\/incident-9\/.+-rotura-acida\.jpg$/);
    await expect(getIncidentImageSignedUrl(path)).resolves.toBe('blob:media-test-1');
    await expect(getIncidentImageSignedUrl('/assets/incident.png')).resolves.toBe('/assets/incident.png');
    await removeIncidentImages([path]);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:media-test-1');
  });

  it('keeps absolute HTTP URLs, resolves batches in order, and handles empty paths', async () => {
    await expect(getIncidentImageSignedUrl('https://cdn.example.invalid/photo.png')).resolves.toBe('https://cdn.example.invalid/photo.png');
    await expect(getIncidentImageSignedUrl('')).resolves.toBe('');
    await expect(getIncidentImagesSignedUrls(['https://cdn.example.invalid/a.jpg', '', '/local/b.png']))
      .resolves.toEqual(['https://cdn.example.invalid/a.jpg', '', '/local/b.png']);
  });

  it('rejects unsupported, MIME-mismatched, and oversized incident files before creating URLs', async () => {
    await expect(uploadIncidentImages([makeFile('animation.gif', 'image/gif')], 'resident-2', 'incident-10'))
      .rejects.toThrow('no es una imagen');
    await expect(uploadIncidentImages([makeFile('wrong.heic', 'image/gif')], 'resident-2', 'incident-10'))
      .rejects.toThrow('no es una imagen');
    await expect(uploadIncidentImages([makeOversizedFile('large.jpg', 'image/jpeg', 10 * 1024 * 1024 + 1)], 'resident-2', 'incident-10'))
      .rejects.toThrow('límite de 10 MB');
    expect(createObjectUrl).not.toHaveBeenCalled();
  });
});

describe('profile photo storage', () => {
  it('round-trips a demo reference and removes only its own stored object URL', async () => {
    const reference = await uploadProfilePhoto(makeFile('portrait.webp', 'image/webp'), 'resident-3');
    expect(isProfilePhotoReference(reference)).toBe(true);
    expect(reference).toMatch(/^demo-profile:resident-3\/profile\/.+\.webp$/);
    await expect(resolveProfilePhotoUrl(reference)).resolves.toBe('blob:media-test-1');
    await removeProfilePhoto('https://example.invalid/external-photo.png');
    expect(revokeObjectUrl).not.toHaveBeenCalled();
    await removeProfilePhoto(reference);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:media-test-1');
    await expect(resolveProfilePhotoUrl(reference)).resolves.toContain('data:image/svg+xml');
  });

  it('passes through non-demo references and validates MIME type and 5 MB limit', async () => {
    await expect(resolveProfilePhotoUrl('/assets/avatar.png')).resolves.toBe('/assets/avatar.png');
    await expect(uploadProfilePhoto(makeFile('photo.gif', 'image/gif'), 'resident-3')).rejects.toThrow('JPG, PNG o WebP');
    await expect(uploadProfilePhoto(makeOversizedFile('large.jpg', 'image/jpeg', 5 * 1024 * 1024 + 1), 'resident-3'))
      .rejects.toThrow('menos de 5 MB');
    expect(isProfilePhotoReference('demo-profile:')).toBe(true);
    expect(createObjectUrl).not.toHaveBeenCalled();
  });
});

describe('reservation zone photo storage', () => {
  it('stores references under the full community and zone path and removes them', async () => {
    const reference = await uploadReservationZonePhoto(makeFile('zone.png'), 'manager-1', 'community-1', 'pool-1');
    expect(isReservationPhotoReference(reference)).toBe(true);
    expect(reference).toMatch(/^demo-reserva:manager-1\/reservas\/zonas\/community-1\/pool-1\/.+\.png$/);
    await expect(resolveReservationZonePhoto(reference)).resolves.toBe('blob:media-test-1');
    await removeReservationZonePhoto(reference);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:media-test-1');
    await expect(resolveReservationZonePhoto(reference)).resolves.toContain('data:image/svg+xml');
  });

  it('passes through browser-local references and resolves static fallbacks', async () => {
    await expect(resolveReservationZonePhoto('')).resolves.toBe('');
    await expect(resolveReservationZonePhoto('/images/pool.png')).resolves.toBe('/images/pool.png');
    await expect(resolveReservationZonePhoto('blob:already-local')).resolves.toBe('blob:already-local');
    await expect(resolveReservationZonePhoto('data:image/png;base64,AA==')).resolves.toBe('data:image/png;base64,AA==');
    await expect(resolveReservationZonePhoto('file-piscina.webp')).resolves.toContain('data:image/svg+xml');
    await expect(resolveReservationZonePhoto('demo-reserva:missing/path.png')).resolves.toContain('data:image/svg+xml');
  });

  it('rejects unsupported, oversized, and incomplete reservation photo uploads', async () => {
    await expect(uploadReservationZonePhoto(makeFile('photo.gif', 'image/gif'), 'manager-1', 'community-1', 'pool-1'))
      .rejects.toThrow('JPG, PNG o WebP');
    await expect(uploadReservationZonePhoto(makeOversizedFile('large.jpg', 'image/jpeg', 8 * 1024 * 1024 + 1), 'manager-1', 'community-1', 'pool-1'))
      .rejects.toThrow('menos de 8 MB');
    await expect(uploadReservationZonePhoto(makeFile(), '', 'community-1', 'pool-1'))
      .rejects.toThrow('Faltan datos de la comunidad');
    expect(createObjectUrl).not.toHaveBeenCalled();
  });
});
