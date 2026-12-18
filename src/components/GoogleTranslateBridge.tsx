import { useEffect, useRef } from 'react';

interface GoogleTranslateBridgeProps {
  sourceLang: string;
  activeLang: string;
  routeKey: string;
  includedLangCodes: string[];
}

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    __hnTranslateInitialized?: boolean;
    google?: {
      translate?: {
        TranslateElement?: new (
          options: Record<string, unknown>,
          containerId: string,
        ) => unknown;
      };
    };
  }
}

const FALLBACK_CACHE = new Map<string, string>();
const ORIGINAL_TEXT_MAP = new WeakMap<Text, string>();

function setGoogTransCookie(sourceLang: string, targetLang: string) {
  const isHttps = window.location.protocol === 'https:';
  const secureAttrs = isHttps ? '; SameSite=None; Secure' : '; SameSite=Lax';
  const host = window.location.hostname;
  const parts = host.split('.');
  const rootDomain = parts.length >= 2 ? `.${parts.slice(-2).join('.')}` : '';

  if (targetLang === sourceLang) {
    const expired = 'Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=; expires=${expired}; path=/${secureAttrs}`;
    document.cookie = `googtrans=; expires=${expired}; path=/; domain=${host}${secureAttrs}`;
    if (rootDomain) {
      document.cookie = `googtrans=; expires=${expired}; path=/; domain=${rootDomain}${secureAttrs}`;
    }
    return;
  }

  const val = `/${sourceLang}/${targetLang}`;
  document.cookie = `googtrans=${val}; path=/${secureAttrs}`;
  document.cookie = `googtrans=${val}; path=/; domain=${host}${secureAttrs}`;
  if (rootDomain && !/^\d+$/.test(parts[parts.length - 1])) {
    document.cookie = `googtrans=${val}; path=/; domain=${rootDomain}${secureAttrs}`;
  }
}

function triggerWidgetSelect(targetLang: string): boolean {
  const selectEl = document.querySelector<HTMLSelectElement>('#google_translate_element select.goog-te-combo');
  if (!selectEl) return false;
  if (selectEl.value !== targetLang) {
    selectEl.value = targetLang;
  }
  selectEl.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

function collectTranslatableTextNodes(root: HTMLElement): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') {
        return NodeFilter.FILTER_REJECT;
      }
      if (parent.closest('.notranslate')) {
        return NodeFilter.FILTER_REJECT;
      }
      const text = node.nodeValue?.trim() || '';
      if (text.length < 2) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }
  return nodes;
}

function restoreOriginalTextNodes() {
  const root = document.getElementById('root');
  if (!root) return;
  const nodes = collectTranslatableTextNodes(root);
  for (const node of nodes) {
    const orig = ORIGINAL_TEXT_MAP.get(node);
    if (orig !== undefined && node.nodeValue !== orig) {
      node.nodeValue = orig;
    }
  }
}

async function runGtxFallback(sourceLang: string, targetLang: string) {
  const root = document.getElementById('root');
  if (!root) return;
  const nodes = collectTranslatableTextNodes(root).slice(0, 140);
  const toTranslate: Array<{ node: Text; orig: string }> = [];

  for (const node of nodes) {
    const orig = ORIGINAL_TEXT_MAP.get(node) ?? (node.nodeValue || '');
    if (!ORIGINAL_TEXT_MAP.has(node)) {
      ORIGINAL_TEXT_MAP.set(node, orig);
    }
    const cacheKey = `${targetLang}::${orig}`;
    const cached = FALLBACK_CACHE.get(cacheKey);
    if (cached) {
      node.nodeValue = cached;
    } else if (orig.trim().length >= 2) {
      toTranslate.push({ node, orig });
    }
  }

  // Batch translate via public gtx endpoint in small chunks
  const chunkSize = 15;
  for (let i = 0; i < toTranslate.length; i += chunkSize) {
    const batch = toTranslate.slice(i, i + chunkSize);
    const delimiter = '\n|||HN|||\n';
    const joined = batch.map((b) => b.orig).join(delimiter);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
        sourceLang,
      )}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (!res.ok) break;
      const data = (await res.json()) as [Array<[string, string]>];
      const translatedFull = (data[0] || []).map((seg) => seg[0]).join('');
      const parts = translatedFull.split(/\s*\|\|\|HN\|\|\|\s*/);
      if (parts.length === batch.length) {
        batch.forEach((item, idx) => {
          const translated = parts[idx];
          if (translated) {
            FALLBACK_CACHE.set(`${targetLang}::${item.orig}`, translated);
            item.node.nodeValue = translated;
          }
        });
      }
    } catch {
      break;
    }
  }
}

export function GoogleTranslateBridge({
  sourceLang,
  activeLang,
  routeKey,
  includedLangCodes,
}: GoogleTranslateBridgeProps) {
  const codesSignature = includedLangCodes.join(',');
  const prevLangRef = useRef<string>(sourceLang);

  // Mount singleton offscreen container on document.body (outside React tree)
  useEffect(() => {
    let container = document.getElementById('google_translate_element');
    if (!container) {
      container = document.createElement('div');
      container.id = 'google_translate_element';
      container.className = 'notranslate';
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.width = '120px';
      container.style.height = '40px';
      container.style.opacity = '0';
      container.style.pointerEvents = 'none';
      document.body.appendChild(container);
    }

    if (!window.__hnTranslateInitialized) {
      window.googleTranslateElementInit = () => {
        if (window.__hnTranslateInitialized) return;
        const TranslateCtor = window.google?.translate?.TranslateElement;
        if (!TranslateCtor) return;
        window.__hnTranslateInitialized = true;
        new TranslateCtor(
          {
            pageLanguage: sourceLang,
            includedLanguages: [sourceLang, ...includedLangCodes].join(','),
            autoDisplay: false,
          },
          'google_translate_element',
        );
      };

      if (!document.getElementById('hn-google-translate-script')) {
        const script = document.createElement('script');
        script.id = 'hn-google-translate-script';
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        document.body.appendChild(script);
      }
    }
  }, [sourceLang, codesSignature]);

  // Apply language switch and re-translate on SPA tab/route transitions
  useEffect(() => {
    setGoogTransCookie(sourceLang, activeLang);

    if (activeLang === sourceLang) {
      restoreOriginalTextNodes();
      if (prevLangRef.current !== sourceLang) {
        triggerWidgetSelect(sourceLang);
      }
      prevLangRef.current = activeLang;
      return;
    }

    prevLangRef.current = activeLang;
    const timer = window.setTimeout(() => {
      const triggered = triggerWidgetSelect(activeLang);
      if (!triggered) {
        void runGtxFallback(sourceLang, activeLang);
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [activeLang, sourceLang, routeKey]);

  return null;
}
