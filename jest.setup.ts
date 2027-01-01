import '@testing-library/jest-dom';
import 'jest-expect-message';
import 'isomorphic-fetch';
import 'jest-canvas-mock';
import 'fake-indexeddb/auto';

// Since Next 13 useRouter throws outside of a mounted app. Most tests render a
// single feature without one, so keep providing them an empty router
jest.mock('next/router', () => {
  const { useContext } = jest.requireActual('react');
  const { RouterContext } = jest.requireActual(
    'next/dist/shared/lib/router-context.shared-runtime'
  );
  const router = jest.requireActual('next/router');
  return {
    __esModule: true,
    ...router,
    default: router.default,
    useRouter: () => useContext(RouterContext)
  };
});
