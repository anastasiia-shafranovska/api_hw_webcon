const allowedparams = ['page', 'limit', 'search'];
const timeoutms = 5000;


function badgateway(message) {
  return {
    statuscode: 502,
    body: { error: 'Bad Gateway', message: message },
  };
}

export function buildurl(baseurl, path, query) {
  const url = new URL(path, baseurl);

  for (const name of allowedparams) {
    if (query[name] !== undefined) {
      url.searchParams.set(name, query[name]);
    }
  }

  return url;
}

export async function fetchfromapi(baseurl, path, query) {
  const url = buildurl(baseurl, path, query);

  let response;

  try {
    response = await fetch(url, { signal: AbortSignal.timeout(timeoutms) });
  } catch {
    return badgateway('External API is unavailable');
  }

  if (!response.ok) {
    return badgateway(`External API responded with status ${response.status}`);
  }

  try {
    const data = await response.json();
    return { statuscode: 200, body: data };
  } catch {
    return badgateway('External API returned invalid JSON');
  }
}