import { act, renderHook } from '@testing-library/react';
import useSession from './useSession';

describe('Unit | Common | Auth | Provider | Use Session', () => {
  test('should follow the user signing in and out', () => {
    let onUser = null;
    const firebase = {
      auth: () => ({
        onIdTokenChanged: (onNext) => {
          onUser = onNext;
          return () => null;
        }
      })
    };
    const { result } = renderHook(() => useSession(firebase));
    expect(result.current).toMatchObject({
      isLoading: true,
      isAuthenticated: false
    });

    act(() => onUser({ uid: 'user-1' }));
    expect(result.current).toMatchObject({
      isLoading: false,
      isAuthenticated: true,
      userId: 'user-1'
    });

    // Signed out elsewhere, such as in another tab
    act(() => onUser(null));
    expect(result.current).toMatchObject({
      isLoading: false,
      isAuthenticated: false,
      userId: ''
    });
  });
});
