import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDemoFileUrl,
  getDemoDownloadURL,
  removeDemoFiles,
  resolveDemoFileUrl,
  uploadDemoFileResumable,
} from '../demoStorage';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('local demo storage', () => {
  it('resolves known placeholder groups, direct urls, missing values and fallback paths', () => {
    expect(resolveDemoFileUrl(undefined)).toBeNull();
    expect(resolveDemoFileUrl('/assets/demo.png')).toBe('/assets/demo.png');
    expect(resolveDemoFileUrl('data:image/png;base64,AA==')).toContain('data:image/png');
    expect(resolveDemoFileUrl('file-padel.webp')).toContain(encodeURIComponent('Pista de Pádel'));
    expect(resolveDemoFileUrl('file-piscina.webp')).toContain(encodeURIComponent('Piscina Comunitaria'));
    expect(resolveDemoFileUrl('file-sala.webp')).toContain(encodeURIComponent('Sala Social'));
    expect(resolveDemoFileUrl('documento.pdf')).toContain(encodeURIComponent('Documento de Muestra'));
    expect(resolveDemoFileUrl('otro.bin')).toContain(encodeURIComponent('Archivo Demo NeighNet'));
  });

  it('stores and revokes object URLs, replacing prior files for the same path', () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second');
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const file = new File(['demo'], 'photo.png', { type: 'image/png' });

    expect(createDemoFileUrl('owner/photo.png', file)).toBe('blob:first');
    expect(createDemoFileUrl('owner/photo.png', file)).toBe('blob:second');
    expect(revoke).toHaveBeenCalledWith('blob:first');
    expect(resolveDemoFileUrl('owner/photo.png')).toBe('blob:second');
    removeDemoFiles(['owner/photo.png', 'missing']);
    expect(revoke).toHaveBeenCalledWith('blob:second');
    expect(resolveDemoFileUrl('owner/photo.png')).not.toBe('blob:second');
  });

  it('completes simulated uploads with progress and resolves references', async () => {
    vi.useFakeTimers();
    const progress = vi.fn();
    const complete = vi.fn();
    const error = vi.fn();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:upload');
    uploadDemoFileResumable('upload/photo.png', new File(['abc'], 'photo.png'), progress, error, complete);

    await vi.advanceTimersByTimeAsync(30);
    expect(progress).toHaveBeenCalledWith({ ref: { fullPath: 'upload/photo.png' }, bytesTransferred: 3, totalBytes: 3 });
    expect(complete).toHaveBeenCalledOnce();
    expect(error).not.toHaveBeenCalled();
    await expect(getDemoDownloadURL({ fullPath: 'upload/photo.png' })).resolves.toBe('blob:upload');
    await expect(getDemoDownloadURL('missing')).resolves.toContain('Archivo%20Demo%20NeighNet');
  });

  it('reports synchronous local URL failures through the upload error callback', () => {
    const failure = new Error('Object URLs unavailable');
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => { throw failure; });
    const progress = vi.fn();
    const error = vi.fn();
    const complete = vi.fn();

    uploadDemoFileResumable('upload/fails.png', new File(['x'], 'fails.png'), progress, error, complete);

    expect(error).toHaveBeenCalledWith(failure);
    expect(progress).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  });

  it('reports the documented fallback byte count for an empty file', async () => {
    vi.useFakeTimers();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:empty-upload');
    const progress = vi.fn();
    const complete = vi.fn();
    const error = vi.fn();
    uploadDemoFileResumable('upload/empty.png', new File([], 'empty.png'), progress, error, complete);

    await vi.advanceTimersByTimeAsync(30);

    expect(progress).toHaveBeenCalledWith({ ref: { fullPath: 'upload/empty.png' }, bytesTransferred: 100, totalBytes: 100 });
    expect(complete).toHaveBeenCalledOnce();
    expect(error).not.toHaveBeenCalled();
    removeDemoFiles(['upload/empty.png']);
  });
});
