interface RouterQuery {
  query?: { request?: string | string[] };
}

/**
 * Page a signed out user was after when they were sent to login, read from the
 * login page's "request" query. Blank when there is none.
 *
 * Anyone can write a login link, so the value is only used when it points at
 * this site. Otherwise a link could send someone who has just signed in to
 * another website, or run a "javascript:" URL with their session.
 */
const getRequestedHref = (router?: RouterQuery): string => {
  const request = router?.query?.request || '';
  const encodedHref = typeof request === 'string' ? request : request[0];
  if (!encodedHref || typeof window === 'undefined') return '';

  try {
    const { origin, protocol } = window.location;
    const url = new URL(decodeURIComponent(encodedHref), origin);
    const isThisSite = url.origin === origin && url.protocol === protocol;
    return isThisSite ? url.href : '';
  } catch (err) {
    return ''; // malformed
  }
};

export default getRequestedHref;
