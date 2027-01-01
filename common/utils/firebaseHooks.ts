import { useMemo } from 'react';
import { Observable } from 'rxjs';
import { first } from 'rxjs/operators';
import { useObservable } from 'reactfire';
import 'firebase/compat/firestore'; // large, so keep this module out of the login page
import firebase from './initFirebase';

// Firebase hooks used by the service layer and pages.
//
// ReactFire's own document/collection hooks are avoided on purpose:
//  - they throw while rendering when a listener fails. There are no error
//    boundaries here, so a denied read (signing out is enough) would blank the
//    page. These report `status: 'error'` instead.
//  - they return undefined for a missing document, where the app expects an
//    object holding only the requested ID.

interface HookOptions {
  idField?: string;
}

export interface FirebaseHookResult<T> {
  status: 'loading' | 'success' | 'error';
  error?: Error;
  data?: T;
}

interface Emission<T> {
  data?: T;
  error?: Error;
}

type Listen<S> = (
  onNext: (snapshot: S) => void,
  onError: (error: Error) => void
) => () => void;

// Turn a Firebase listener into a stream that never fails. Errors are emitted
// alongside the last known data, rather than ending the stream.
const createStream = <S, T>(
  listen: Listen<S>,
  toData: (snapshot: S) => T
): Observable<Emission<T>> =>
  new Observable((subscriber) => {
    let data: T;
    return listen(
      (snapshot) => {
        data = toData(snapshot);
        subscriber.next({ data });
      },
      (error) => subscriber.next({ data, error })
    );
  });

const useStream = <T>(
  id: string,
  stream: Observable<Emission<T>>
): FirebaseHookResult<T> => {
  const { status, data: emission } = useObservable<Emission<T>>(id, stream);

  return useMemo(() => {
    if (status !== 'success' || !emission) return { status: 'loading' };
    const { data, error } = emission;
    return { status: error ? 'error' : 'success', data, error };
  }, [status, emission]);
};

const toRecord = (
  snapshot: firebase.firestore.DocumentSnapshot,
  idField?: string
): any => ({
  ...snapshot.data(),
  ...(idField ? { [idField]: snapshot.id } : {})
});

const createDocStream = (
  ref: firebase.firestore.DocumentReference,
  idField?: string
) =>
  createStream<firebase.firestore.DocumentSnapshot, any>(
    (onNext, onError) => ref.onSnapshot(onNext, onError),
    (snapshot) => toRecord(snapshot, idField)
  );

// Queries have no stable name, so equal queries
// are matched to share one listener between components
const knownQueries: firebase.firestore.Query[] = [];
const getQueryId = (query: firebase.firestore.Query): number => {
  const index = knownQueries.findIndex((known) => known.isEqual(query));
  return index > -1 ? index : knownQueries.push(query) - 1;
};

// Firestore client
export const useFirestore = (): firebase.firestore.Firestore =>
  firebase.firestore();

// Signed in Firebase user
//
// Signing out is not reported. Pages read the user's ID without checking it,
// and would render once more without a user, and crash, before PrivateRoute
// gets to remove them. Signing in always reloads the page.
export const useUser = (): FirebaseHookResult<firebase.User> => {
  const auth = firebase.auth();
  const result = useStream<firebase.User>(
    'sparkle:auth:user',
    createStream<firebase.User, firebase.User>(
      (onNext, onError) =>
        auth.onAuthStateChanged((user) => user && onNext(user), onError),
      (user) => user
    )
  );

  // The session is usually known before the first event
  if (result.status === 'loading' && auth.currentUser) {
    return { status: 'success', data: auth.currentUser };
  }

  return result;
};

// Subscribe to a document
export const useFirestoreDocData = (
  ref: firebase.firestore.DocumentReference,
  { idField }: HookOptions = {}
): FirebaseHookResult<any> =>
  useStream(
    `sparkle:doc:${ref.path}:${idField || ''}`,
    createDocStream(ref, idField)
  );

// Read a document without subscribing to changes
export const useFirestoreDocDataOnce = (
  ref: firebase.firestore.DocumentReference,
  { idField }: HookOptions = {}
): FirebaseHookResult<any> =>
  useStream(
    `sparkle:docOnce:${ref.path}:${idField || ''}`,
    createDocStream(ref, idField).pipe(first())
  );

// Subscribe to a query or collection
export const useFirestoreCollectionData = (
  query: firebase.firestore.Query,
  { idField }: HookOptions = {}
): FirebaseHookResult<any[]> =>
  useStream(
    `sparkle:query:${getQueryId(query)}:${idField || ''}`,
    createStream<firebase.firestore.QuerySnapshot, any[]>(
      (onNext, onError) => query.onSnapshot(onNext, onError),
      ({ docs }) => docs.map((doc) => toRecord(doc, idField))
    )
  );
