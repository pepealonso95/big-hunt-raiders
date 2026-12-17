// Keep Apple's US catalog lookup independent of the visitor and the desktop builds.
export async function GET() {
  let available = null;
  try {
    const response = await fetch('https://itunes.apple.com/lookup?id=6847435805&country=us', {
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('Catalog returned ' + response.status);
    const { results } = await response.json();
    available = results.some(app => app.trackId === 6847435805 &&
      app.bundleId === 'com.pepealonso.bighuntraiders' && app.kind === 'software');
  } catch (error) {
    console.error('App Store lookup failed', error.message);
  }
  return Response.json({ available }, {
    headers: {
      'Access-Control-Allow-Origin': 'https://pepealonso95.github.io',
      'Cache-Control': 'public, max-age=30',
      'Vercel-CDN-Cache-Control': available === null ? 'max-age=30' :
        available ? 'max-age=3600, stale-while-revalidate=86400' : 'max-age=180'
    }
  });
}
