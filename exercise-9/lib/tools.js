const product = 'iPhone 18 Pro Max';

async function post(url, key, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new Error(`${new URL(url).hostname} returned HTTP ${response.status}.`);
  return response.json();
}

export async function searchListings({ storage, market, currency }) {
  const response = await post('https://api.tavily.com/search', process.env.TAVILY_API_KEY, {
    query: `Buy ${product} ${storage} new unlocked outright in stock ${market} ${currency}`,
    max_results: 8,
  });
  return [...new Set((response.results ?? []).map(result => result.url)
    .filter(url => typeof url === 'string' && URL.canParse(url) && new URL(url).protocol === 'https:'))];
}

export async function readListings(urls, { storage, market, currency }) {
  if (!urls.length) return [];
  const response = await post('https://api.tavily.com/extract', process.env.TAVILY_API_KEY, {
    urls,
    query: `${product} ${storage} unlocked condition availability full purchase price ${currency} ${market}`,
    chunks_per_source: 3,
  });
  return (response.results ?? [])
    .filter(page => urls.includes(page.url) && typeof page.raw_content === 'string' && page.raw_content.trim())
    .map(page => ({ url: page.url, text: page.raw_content.slice(0, 4500) }));
}

