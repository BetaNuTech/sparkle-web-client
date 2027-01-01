import sinon from 'sinon';
import { render, screen } from '@testing-library/react';
import * as nextRouter from 'next/router';
import * as provider from '../Provider';
import winLocation from '../../utils/winLocation';
import PrivateRoute from './index';

const setup = (session: any, router: any) => {
  const replace = sinon.spy();
  sinon.stub(provider, 'useAuth').returns(session);
  sinon.stub(nextRouter, 'useRouter').returns({ replace, ...router });
  const setHref = sinon.stub(winLocation, 'setHref');
  render(<PrivateRoute fallback={<p>loading</p>}>page</PrivateRoute>);
  return { replace, setHref };
};

describe('Unit | Common | Auth | Private Route', () => {
  afterEach(() => sinon.restore());

  test('should send signed out users to login with the page they wanted', () => {
    const { replace } = setup(
      { isAuthenticated: false, isLoading: false },
      { pathname: '/properties/[id]', query: {} }
    );
    expect(replace.firstCall.args[0]).toEqual({
      pathname: '/login',
      query: { request: encodeURIComponent(window.location.href) }
    });
    expect(screen.queryByText('loading')).toBeTruthy();
  });

  test('should return users to the page they wanted after signing in', () => {
    const expected = `${window.location.origin}/properties/property-1/`;
    const { setHref } = setup(
      { isAuthenticated: true, isLoading: false },
      { pathname: '/login', query: { request: encodeURIComponent(expected) } }
    );
    expect(setHref.args).toEqual([[expected]]);
  });

  test('should send users to properties when no page on this site was asked for', () => {
    const { setHref } = setup(
      { isAuthenticated: true, isLoading: false },
      {
        pathname: '/login',
        query: { request: encodeURIComponent('https://example.com/') }
      }
    );
    expect(setHref.args).toEqual([['/properties']]);
  });
});
