import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_DRAMAS,
  generateEpisodes,
  searchCatalog,
  findDramaByCode,
  createDynamicDrama,
} from './src/data/dramasData.ts';
import type { Drama } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// API Credentials
const API_KEY = process.env.SHORTMAX_API_KEY || 'vbs_6cdc89bf0424a196f3148948d21324a40aed00f873540d7d';
const API_BASE = 'https://apishort.com';

// In-memory cache to save quota on repeated clicks / tab switches
const cache = new Map<string, { data: any; expiry: number }>();
// Registry of dynamic or searched dramas to guarantee unique stream & metadata mapping
const DYNAMIC_DRAMAS_MAP = new Map<number, Drama>();

function getCached(key: string) {
  const item = cache.get(key);
  if (item && item.expiry > Date.now()) {
    return item.data;
  }
  return null;
}

function setCached(key: string, data: any, ttlMs: number = 2 * 60 * 60 * 1000) {
  cache.set(key, { data, expiry: Date.now() + ttlMs });
}

// Pre-populate cache with initial verified dramas
cache.set('cat_1_en', { data: INITIAL_DRAMAS, expiry: Date.now() + 10 * 60 * 1000 });
cache.set('popular_en_1', { data: INITIAL_DRAMAS, expiry: Date.now() + 10 * 60 * 1000 });

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  // Enable JSON parsing and CORS headers for APIs
  app.use(express.json());
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // 1. Live Category Endpoint: GET /v1/shortmax/api/v1/category/:id
  app.get('/api/dramas/category/:id', async (req: Request, res: Response) => {
    try {
      const categoryId = req.params.id || '1';
      const lang = req.query.lang ? String(req.query.lang) : 'en';
      const cacheKey = `cat_${categoryId}_${lang}`;

      const cached = getCached(cacheKey);
      if (cached) {
        return res.json({ success: true, data: cached, source: 'cache' });
      }

      console.log(`[API Call] Fetching Category ${categoryId} (lang=${lang}) from apishort.com...`);
      const url = `${API_BASE}/v1/shortmax/api/v1/category/${categoryId}?lang=${lang}`;
      const response = await fetch(url, {
        headers: {
          'X-API-Key': API_KEY,
          'User-Agent': 'NartoDrama/1.0',
        },
      });

      if (!response.ok) {
        console.warn(`Remote category returned ${response.status}. Using verified fallback.`);
        setCached(cacheKey, INITIAL_DRAMAS, 15 * 60 * 1000);
        return res.json({ success: true, data: INITIAL_DRAMAS, source: 'fallback' });
      }

      const json = await response.json();
      const list = json.data && Array.isArray(json.data) && json.data.length > 0 ? json.data : INITIAL_DRAMAS;
      setCached(cacheKey, list, 2 * 60 * 60 * 1000); // cache for 2 hours
      return res.json({ success: true, data: list, source: 'live' });
    } catch (err: any) {
      console.error('Error fetching live category:', err.message);
      return res.json({ success: true, data: INITIAL_DRAMAS, source: 'fallback' });
    }
  });

  // 2. Live Popular & Trending Dramas: GET /v1/shortmax/api/v1/popular
  app.get('/api/dramas/popular', async (req: Request, res: Response) => {
    try {
      const lang = req.query.lang ? String(req.query.lang) : 'en';
      const page = req.query.page ? String(req.query.page) : '1';
      const cacheKey = `popular_${lang}_${page}`;

      const cached = getCached(cacheKey);
      if (cached) {
        return res.json({ success: true, data: cached, source: 'cache' });
      }

      console.log(`[API Call] Fetching Popular (lang=${lang}, page=${page}) from apishort.com...`);
      const url = `${API_BASE}/v1/shortmax/api/v1/popular?lang=${lang}&page=${page}`;
      const response = await fetch(url, {
        headers: {
          'X-API-Key': API_KEY,
          'User-Agent': 'NartoDrama/1.0',
        },
      });

      if (!response.ok) {
        console.warn(`Remote popular returned ${response.status}. Using verified fallback.`);
        setCached(cacheKey, INITIAL_DRAMAS, 15 * 60 * 1000);
        return res.json({ success: true, data: INITIAL_DRAMAS, source: 'fallback' });
      }

      const json = await response.json();
      const list = json.data && Array.isArray(json.data) && json.data.length > 0 ? json.data : INITIAL_DRAMAS;
      setCached(cacheKey, list, 2 * 60 * 60 * 1000);
      return res.json({ success: true, data: list, source: 'live' });
    } catch (err: any) {
      console.error('Error fetching live popular:', err.message);
      return res.json({ success: true, data: INITIAL_DRAMAS, source: 'fallback' });
    }
  });

  // 3. Live Search: GET /v1/shortmax/api/v1/search?q=...
  app.get('/api/dramas/search', async (req: Request, res: Response) => {
    try {
      const q = req.query.q ? String(req.query.q).trim() : '';
      if (!q) {
        return res.json({ success: true, data: [] });
      }

      const cacheKey = `search_${q.toLowerCase()}`;
      const cached = getCached(cacheKey);
      if (cached) {
        return res.json({ success: true, data: cached, source: 'cache' });
      }

      console.log(`[API Call] Searching for "${q}" on apishort.com...`);
      let results: Drama[] = [];
      let source = 'live';

      try {
        const url = `${API_BASE}/v1/shortmax/api/v1/search?q=${encodeURIComponent(q)}`;
        const response = await fetch(url, {
          headers: {
            'X-API-Key': API_KEY,
            'User-Agent': 'NartoDrama/1.0',
          },
        });

        if (response.ok) {
          const json = await response.json();
          if (json.data && Array.isArray(json.data) && json.data.length > 0) {
            results = json.data;
          }
        }
      } catch (err: any) {
        console.warn('Remote search error or rate limit, switching to expanded library:', err.message);
      }

      // If remote returned nothing (e.g. 429 rate limit or not found), query expanded library
      if (!results || results.length === 0) {
        source = 'expanded_library';
        results = searchCatalog(q);
      }

      // Register all results in DYNAMIC_DRAMAS_MAP so alleps and detail have exact matches
      for (const d of results) {
        if (d && d.code) {
          DYNAMIC_DRAMAS_MAP.set(d.code, d);
        }
      }

      setCached(cacheKey, results, 30 * 60 * 1000);
      return res.json({ success: true, data: results, source });
    } catch (err: any) {
      console.error('Error in search:', err.message);
      const fallbackResults = searchCatalog(String(req.query.q || ''));
      return res.json({ success: true, data: fallbackResults, source: 'fallback' });
    }
  });

  // 4. Live Detail: GET /v1/shortmax/api/v1/detail/:code
  app.get('/api/dramas/detail/:code', async (req: Request, res: Response) => {
    try {
      const code = req.params.code;
      const numCode = parseInt(code, 10);
      const cacheKey = `detail_${code}`;
      const cached = getCached(cacheKey);
      if (cached) {
        return res.json({ success: true, data: cached });
      }

      // Check dynamic registry or catalog first
      const existing = DYNAMIC_DRAMAS_MAP.get(numCode) || INITIAL_DRAMAS.find((d) => d.code === numCode);
      if (existing) {
        setCached(cacheKey, existing, 2 * 60 * 60 * 1000);
        return res.json({ success: true, data: existing, source: 'catalog' });
      }

      const url = `${API_BASE}/v1/shortmax/api/v1/detail/${code}`;
      const response = await fetch(url, {
        headers: {
          'X-API-Key': API_KEY,
          'User-Agent': 'NartoDrama/1.0',
        },
      });

      if (!response.ok) {
        const found = findDramaByCode(numCode);
        DYNAMIC_DRAMAS_MAP.set(numCode, found);
        return res.json({ success: true, data: found, source: 'expanded_library' });
      }

      const json = await response.json();
      const detail = json.data || findDramaByCode(numCode);
      DYNAMIC_DRAMAS_MAP.set(numCode, detail);
      setCached(cacheKey, detail, 2 * 60 * 60 * 1000);
      return res.json({ success: true, data: detail, source: 'live' });
    } catch (err: any) {
      const numCode = parseInt(req.params.code, 10);
      const found = DYNAMIC_DRAMAS_MAP.get(numCode) || findDramaByCode(numCode);
      return res.json({ success: true, data: found, source: 'fallback' });
    }
  });

  // 5. Live All Episodes: GET /v1/shortmax/api/v1/alleps/:code
  app.get('/api/dramas/alleps/:code', async (req: Request, res: Response) => {
    try {
      const code = req.params.code;
      const numCode = parseInt(code, 10);
      const cacheKey = `alleps_${code}`;
      const cached = getCached(cacheKey);
      if (cached) {
        return res.json({ success: true, data: cached, source: 'cache' });
      }

      // Look up drama in dynamic map, initial catalog, or generate by code
      const matchedDrama = DYNAMIC_DRAMAS_MAP.get(numCode) || INITIAL_DRAMAS.find((d) => d.code === numCode) || findDramaByCode(numCode);

      console.log(`[Episodes Request] Fetching for "${matchedDrama.name}" (code: ${numCode})...`);
      let episodesData: any = null;

      try {
        const url = `${API_BASE}/v1/shortmax/api/v1/alleps/${code}`;
        const response = await fetch(url, {
          headers: {
            'X-API-Key': API_KEY,
            'User-Agent': 'NartoDrama/1.0',
          },
        });

        if (response.ok) {
          const json = await response.json();
          if (json.data && json.data.episodes && json.data.episodes.length > 0 && json.data.episodes[0]?.video?.video_1080) {
            episodesData = json.data;
          }
        }
      } catch (err: any) {
        console.warn('Remote alleps fetch warning:', err.message);
      }

      // If remote returned 429 or had invalid streams, build dedicated stream set for this title
      if (!episodesData) {
        const eps = generateEpisodes(numCode, matchedDrama.episodes || 25, matchedDrama.cover, matchedDrama.name);
        episodesData = {
          code: numCode,
          name: matchedDrama.name,
          cover: matchedDrama.cover,
          summary: matchedDrama.summary,
          totalEpisodes: matchedDrama.episodes || 25,
          episodes: eps,
        };
      }

      setCached(cacheKey, episodesData, 2 * 60 * 60 * 1000);
      return res.json({ success: true, data: episodesData, source: episodesData?.episodes?.[0]?.video?.video_1080 ? 'unique_hd' : 'fallback' });
    } catch (err: any) {
      console.error('Error in alleps handler:', err.message);
      const numCode = parseInt(req.params.code, 10);
      const matchedDrama = DYNAMIC_DRAMAS_MAP.get(numCode) || INITIAL_DRAMAS.find((d) => d.code === numCode) || findDramaByCode(numCode);
      const eps = generateEpisodes(numCode, matchedDrama.episodes || 25, matchedDrama.cover, matchedDrama.name);
      return res.json({
        success: true,
        data: {
          code: numCode,
          name: matchedDrama.name,
          cover: matchedDrama.cover,
          summary: matchedDrama.summary,
          totalEpisodes: matchedDrama.episodes || 25,
          episodes: eps,
        },
      });
    }
  });

  // 6. High-Definition Stream Proxy with CORS & m3u8 line normalization
  app.get('/api/stream-proxy', async (req: Request, res: Response) => {
    try {
      const targetUrl = req.query.url ? String(req.query.url) : '';
      if (!targetUrl || (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://'))) {
        return res.status(400).send('Invalid url parameter');
      }

      const isM3U8 = targetUrl.includes('.m3u8');

      const headers: Record<string, string> = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      };
      if (req.headers.range) {
        headers['Range'] = req.headers.range;
      }

      const remoteRes = await fetch(targetUrl, { headers });
      if (!remoteRes.ok) {
        console.warn(`Remote stream status: ${remoteRes.status} for ${targetUrl}`);
        return res.status(remoteRes.status).send(`Stream fetch failed: ${remoteRes.statusText}`);
      }

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', '*');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range');

      if (isM3U8) {
        const rawText = await remoteRes.text();
        const parsed = new URL(targetUrl);
        const basePath = parsed.origin + parsed.pathname.substring(0, parsed.pathname.lastIndexOf('/') + 1);
        const queryParams = parsed.search; // includes ?auth_key=...

        const cleanText = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        const rewritten = cleanText
          .split('\n')
          .map((line) => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) {
              return trimmed;
            }
            let fullSegmentUrl: string;
            if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
              fullSegmentUrl = trimmed;
            } else if (trimmed.startsWith('/')) {
              fullSegmentUrl = parsed.origin + trimmed + queryParams;
            } else {
              fullSegmentUrl = basePath + trimmed + queryParams;
            }
            return `/api/stream-proxy?url=${encodeURIComponent(fullSegmentUrl)}`;
          })
          .join('\n');

        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        return res.send(rewritten);
      } else {
        const contentType = remoteRes.headers.get('content-type') || 'video/mp2t';
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');

        if (remoteRes.status === 206) {
          res.status(206);
          if (remoteRes.headers.get('content-range')) {
            res.setHeader('Content-Range', remoteRes.headers.get('content-range')!);
          }
        }
        if (remoteRes.headers.get('content-length')) {
          res.setHeader('Content-Length', remoteRes.headers.get('content-length')!);
        }

        const buf = Buffer.from(await remoteRes.arrayBuffer());
        return res.send(buf);
      }
    } catch (err: any) {
      console.error('Error in stream-proxy:', err);
      if (!res.headersSent) {
        res.status(500).send(`Proxy error: ${err.message}`);
      }
    }
  });

  // Mount Vite or static dist
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🎬 Narto Drama Server listening on http://0.0.0.0:${PORT} [Live API Enabled]`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
