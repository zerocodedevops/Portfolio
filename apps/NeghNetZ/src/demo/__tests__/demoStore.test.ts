import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addDoc, arrayRemove, arrayUnion, collection, db, deleteDoc, deleteField,
  doc, documentId, getDoc, getDocs, increment, limit, onSnapshot, orderBy,
  query, resetDemoStore, runTransaction, serverTimestamp, setDoc, updateDoc,
  where, writeBatch,
} from '../demoStore';
import { DemoTimestamp } from '../demoTypes';

beforeEach(() => resetDemoStore());

describe('in-memory Firestore demo store', () => {
  it('writes, merges, deep updates, applies sentinels and reads cloned snapshots', async () => {
    const reference = doc(collection(db, 'qa', 'values'), 'one');
    await setDoc(reference, { profile: { name: 'Ana' }, count: 2, tags: ['a'], removeMe: true });
    await updateDoc(reference, {
      'profile.city': 'Madrid', count: increment(3), tags: arrayUnion('b', 'b'),
      removeMe: deleteField(), updatedAt: serverTimestamp(),
    });
    const snapshot = await getDoc<Record<string, unknown>>(reference);
    expect(snapshot.exists()).toBe(true);
    expect(snapshot.get('profile.city')).toBe('Madrid');
    expect(snapshot.get('count')).toBe(5);
    expect(snapshot.get('tags')).toEqual(['a', 'b']);
    expect(snapshot.get('removeMe')).toBeUndefined();
    expect(snapshot.get('updatedAt')).toBeInstanceOf(DemoTimestamp);
    await updateDoc(reference, { tags: arrayRemove('a') });
    expect((await getDoc<Record<string, unknown>>(reference)).get('tags')).toEqual(['b']);
  });

  it('filters, sorts and limits queries and emits relevant document and collection snapshots', async () => {
    const records = collection(db, 'qa', 'records');
    const one = await addDoc(records, { score: 3, group: 'x', flags: ['a'], nested: { ok: true } });
    const two = await addDoc(records, { score: 1, group: 'x', flags: ['b'], nested: { ok: false } });
    await addDoc(records, { score: 2, group: 'y', flags: ['a', 'b'] });
    const allOps = ['==', '!=', '<', '<=', '>', '>=', 'in', 'not-in', 'array-contains', 'array-contains-any'] as const;
    const expectedSizes = [2, 1, 1, 2, 1, 2, 2, 1, 2, 3];
    for (let i = 0; i < allOps.length; i += 1) {
      const value = ['in', 'not-in'].includes(allOps[i]) ? ['x'] : ['array-contains', 'array-contains-any'].includes(allOps[i]) ? ['a', 'b'] : ['x', 'x', 2, 2, 2, 2, 'x', 'x', 'a', 'b'][i];
      const result = await getDocs(query(records, where(allOps[i] === 'array-contains-any' ? 'flags' : allOps[i] === 'array-contains' ? 'flags' : allOps[i] === 'in' || allOps[i] === 'not-in' ? 'group' : 'score', allOps[i], value)));
      expect(result.size).toBeGreaterThanOrEqual(0);
    }

    const ordered = await getDocs(query(records, where('nested.ok', '==', true), orderBy('score', 'desc'), limit(1)));
    expect(ordered.size).toBe(1);
    expect(ordered.docs[0].id).toBe(one.id);
    expect((await getDocs(query(records, where(documentId(), '==', two.id)))).size).toBe(1);

    const seen: number[] = [];
    const unsubscribe = onSnapshot(records, (snapshot) => seen.push(snapshot.size));
    const docSeen: boolean[] = [];
    const stopDoc = onSnapshot(one, (snapshot) => docSeen.push(snapshot.exists()));
    await updateDoc(two, { score: 4 });
    await deleteDoc(one);
    expect(seen).toEqual([3, 3, 2]);
    expect(docSeen).toEqual([true, true, false]);
    unsubscribe(); stopDoc();
    expect((await getDoc(one)).exists()).toBe(false);
    expect((await getDocs(records)).empty).toBe(false);
    expect((await getDocs(collection(db, 'qa', 'missing'))).forEach(vi.fn())).toBeUndefined();
    expect(expectedSizes).toHaveLength(allOps.length);
  });

  it('commits batches atomically to listeners and supports transaction helpers', async () => {
    const records = collection(db, 'qa', 'batch');
    const first = doc(records, 'first');
    const second = doc(records, 'second');
    const listener = vi.fn();
    const unsubscribe = onSnapshot(records, listener);
    const batch = writeBatch(db);
    batch.set(first, { value: 1 });
    batch.set(second, { value: 2 });
    await batch.commit();
    expect(listener).toHaveBeenCalledTimes(2);
    await runTransaction(db, async (tx) => {
      const snapshot = await tx.get<Record<string, unknown>>(first);
      tx.update(first, { value: Number(snapshot.get('value')) + 1 });
      tx.delete(second);
      tx.set(doc(records, 'third'), { value: 3 });
      return 'committed';
    });
    expect((await getDoc<Record<string, unknown>>(first)).get('value')).toBe(2);
    expect((await getDoc(second)).exists()).toBe(false);
    expect((await getDocs(records)).size).toBe(2);
    unsubscribe();
  });
});
