import getRequestedHref from './requestedHref';

const { origin } = window.location;
const read = (request?: string | string[]) =>
  getRequestedHref({ query: { request } });

describe('Unit | Common | Utils | Requested Href', () => {
  test('should return the page on this site that the user asked for', () => {
    const expected = `${origin}/properties/property-1/?sort=name#top`;
    expect(read(encodeURIComponent(expected))).toEqual(expected);
    expect(read([encodeURIComponent(expected)])).toEqual(expected);
  });

  test('should be blank when no page was asked for', () => {
    expect(getRequestedHref()).toEqual('');
    expect(getRequestedHref({})).toEqual('');
    expect(read()).toEqual('');
  });

  test('should ignore anything that leaves this site', () => {
    [
      'https://example.com/properties',
      '//example.com/properties',
      `${origin}.example.com/`,
      `${origin}@example.com/`,
      'javascript:alert(1)', // eslint-disable-line no-script-url
      'data:text/html,hi',
      `blob:${origin}/id`,
      'http://['
    ].forEach((href) => {
      expect(read(encodeURIComponent(href)), href).toEqual('');
    });
    expect(read('%')).toEqual('');
  });
});
