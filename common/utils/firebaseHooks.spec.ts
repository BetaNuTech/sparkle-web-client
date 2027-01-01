import sinon from 'sinon';
import { act, renderHook } from '@testing-library/react';
import firebase from './initFirebase';
import {
  useFirestoreCollectionData,
  useFirestoreDocData,
  useFirestoreDocDataOnce,
  useUser
} from './firebaseHooks';

// Stand in for a Firestore reference or query that
// lets a test decide when its listeners are called
const createSource = (
  path = '',
  isEqual: (other: any) => boolean = () => false
) => {
  const listeners = new Set<any>();
  return {
    path,
    isEqual,
    listeners,
    onSnapshot(onNext, onError) {
      const listener = { onNext, onError };
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    emit: (snapshot) =>
      Array.from(listeners).forEach((l) => l.onNext(snapshot)),
    fail: (error) => Array.from(listeners).forEach((l) => l.onError(error))
  } as any;
};

const createDoc = (id: string, data?: any) => ({ id, data: () => data });

describe('Unit | Common | Utils | Firebase Hooks', () => {
  test('should load a document along with its ID', () => {
    const ref = createSource('teams/load');
    const { result } = renderHook(() =>
      useFirestoreDocData(ref, { idField: 'id' })
    );
    expect(result.current.status).toEqual('loading');
    expect(result.current.data).toBeUndefined();

    act(() => ref.emit(createDoc('load', { name: 'One' })));
    expect(result.current.status).toEqual('success');
    expect(result.current.data).toEqual({ id: 'load', name: 'One' });

    act(() => ref.emit(createDoc('load', { name: 'Two' })));
    expect(result.current.data).toEqual({ id: 'load', name: 'Two' });
  });

  test('should provide only the ID of a document that does not exist', () => {
    const ref = createSource('teams/missing');
    const { result } = renderHook(() =>
      useFirestoreDocData(ref, { idField: 'id' })
    );

    act(() => ref.emit(createDoc('missing')));
    expect(result.current.status).toEqual('success');
    expect(result.current.data).toEqual({ id: 'missing' });
  });

  test('should report a failed read without throwing', () => {
    const ref = createSource('teams/denied');
    const { result } = renderHook(() => useFirestoreDocData(ref));

    act(() => ref.fail(Error('permission-denied')));
    expect(result.current.status).toEqual('error');
    expect(result.current.error.message).toEqual('permission-denied');
  });

  test('should keep the last known data when a listener fails later on', () => {
    const ref = createSource('teams/signed-out');
    const { result } = renderHook(() =>
      useFirestoreDocData(ref, { idField: 'id' })
    );

    act(() => ref.emit(createDoc('signed-out', { name: 'One' })));
    act(() => ref.fail(Error('permission-denied')));
    expect(result.current.status).toEqual('error');
    expect(result.current.data).toEqual({ id: 'signed-out', name: 'One' });
  });

  test('should keep the same data between renders until it changes', () => {
    const ref = createSource('teams/stable');
    const { result, rerender } = renderHook(() => useFirestoreDocData(ref));

    act(() => ref.emit(createDoc('stable', { name: 'One' })));
    const { data: expected } = result.current;
    rerender();
    expect(result.current.data).toBe(expected);
  });

  test('should stop listening after the first read of a document', () => {
    const ref = createSource('integrations/once');
    const { result } = renderHook(() => useFirestoreDocDataOnce(ref));

    act(() => ref.emit(createDoc('once', { name: 'One' })));
    expect(result.current.status).toEqual('success');
    expect(result.current.data).toEqual({ name: 'One' });
    expect(ref.listeners.size).toEqual(0);
  });

  test('should load a collection, sharing one listener between equal queries', () => {
    const query = createSource('', (other) => other.name === 'teams');
    query.name = 'teams';
    const duplicate = createSource();
    duplicate.name = 'teams';

    const { result } = renderHook(() =>
      useFirestoreCollectionData(query, { idField: 'id' })
    );
    const { result: duplicateResult } = renderHook(() =>
      useFirestoreCollectionData(duplicate, { idField: 'id' })
    );
    act(() =>
      query.emit({ docs: [createDoc('a', { name: 'A' }), createDoc('b', {})] })
    );

    const expected = [{ id: 'a', name: 'A' }, { id: 'b' }];
    expect(result.current.data).toEqual(expected);
    expect(duplicateResult.current.data).toEqual(expected);
    expect(duplicate.listeners.size).toEqual(0);
  });

  test('should keep the signed in user while a page is removed on sign out', () => {
    let onUser = null;
    sinon.stub(firebase, 'auth').returns({
      currentUser: null,
      onAuthStateChanged: (onNext) => {
        onUser = onNext;
        return () => null;
      }
    } as any);
    const expected = { uid: 'user-1' };
    const { result } = renderHook(() => useUser());
    expect(result.current.status).toEqual('loading');

    act(() => onUser(expected));
    expect(result.current).toMatchObject({ status: 'success', data: expected });

    act(() => onUser(null));
    expect(result.current.data).toBe(expected);
    sinon.restore();
  });
});
