import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8085/api';
const CACHE_PREFIX = 'javeo_api_cache_v1:';
const FRESH_TTL_MS = 2 * 60 * 1000; // 2 minutes fresh
const STALE_TTL_MS = 10 * 60 * 1000; // 10 minutes stale-while-revalidate

const memoryCache = new Map();
const inFlightGets = new Map();

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach customer auth token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('javeo_customer_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor to unwrap data payloads and unify error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorData = error.response ? error.response.data : error;
    const errorMessage = errorData?.message || error.message || 'An error occurred';

    const enhancedError = new Error(errorMessage);
    enhancedError.response = error.response;
    enhancedError.data = errorData;

    return Promise.reject(enhancedError);
  }
);

function buildCacheKey(url, config) {
  const params = config?.params ? JSON.stringify(config.params) : '';
  return `${url}?${params}`;
}

function isCacheablePublicGet(url, config) {
  if (config?.noCache) return false;
  return url.startsWith('/products') || url.startsWith('/categories');
}

function readCachedEntry(key) {
  const mem = memoryCache.get(key);
  if (mem) return mem;

  if (typeof window !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        memoryCache.set(key, parsed);
        return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return null;
}

function writeCachedEntry(key, data) {
  const entry = { data, timestamp: Date.now() };
  memoryCache.set(key, entry);

  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors
    }
  }
}

const rawGet = api.get.bind(api);

// Enhanced GET with in-flight deduplication + stale-while-revalidate caching for catalog endpoints
api.get = (url, config = {}) => {
  if (!isCacheablePublicGet(url, config)) {
    return rawGet(url, config);
  }

  const key = buildCacheKey(url, config);
  const cached = readCachedEntry(key);
  const age = cached ? Date.now() - cached.timestamp : Infinity;

  const fetchAndCache = () => {
    if (inFlightGets.has(key)) {
      return inFlightGets.get(key);
    }

    const reqPromise = rawGet(url, config)
      .then((res) => {
        if (res && res.success !== false) {
          writeCachedEntry(key, res);
        }
        return res;
      })
      .finally(() => {
        inFlightGets.delete(key);
      });

    inFlightGets.set(key, reqPromise);
    return reqPromise;
  };

  // Fresh cache hit: instant return
  if (cached && age < FRESH_TTL_MS) {
    return Promise.resolve(cached.data);
  }

  // Stale cache hit: return immediately and revalidate quietly in background
  if (cached && age < STALE_TTL_MS) {
    fetchAndCache().catch(() => {});
    return Promise.resolve(cached.data);
  }

  // Cache miss or expired: deduplicate concurrent requests
  return fetchAndCache();
};

export default api;
