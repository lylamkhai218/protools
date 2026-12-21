import { useEffect } from 'react';
import { Product } from '../types';
import { useTranslation } from '../i18n/LanguageContext';
import { generateProductSEODescription } from '../utils/seoDescription';
import { getProductPath, getCategoryPath } from '../utils/slugify';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  product?: Product | null;
  categoryName?: string;
  categorySlug?: string;
  ogType?: 'website' | 'product' | 'article';
}

const BASE_URL = 'https://protools.com.vn';
const DEFAULT_IMAGE = 'https://protools.com.vn/logos/TTV_LOGO_Color_Master.png';
const COMPANY_NAME = 'T&T VINA INDUSTRIAL CO., LTD';

export default function SEOHead({
  title: propTitle,
  description: propDescription,
  canonicalUrl: propCanonicalUrl,
  product,
  categoryName,
  categorySlug,
  ogType = 'website'
}: SEOHeadProps) {
  const { locale } = useTranslation();

  useEffect(() => {
    // 1. Synchronize HTML lang attribute
    document.documentElement.lang = locale || 'vi';

    // 2. Compute dynamic title, description, image, and canonical URL
    let pageTitle = 'Protools (T&T Vina) | Thiết Bị Công Nghiệp & Tự Động Hóa Chính Hãng';
    let pageDesc = 'T&T Vina Industrial - Nhà phân phối chính hãng thiết bị công nghiệp, robot tự động hóa, vật tư phòng sạch ESD, phụ kiện Murrplastik Đức, Hakko, Quick, Hios tại Việt Nam. Kho sẵn tại Hà Nội & Hưng Yên.';
    let pageImage = DEFAULT_IMAGE;
    let pageCanonical = `${BASE_URL}/`;
    let isProductView = false;

    if (product) {
      isProductView = true;
      const sku = product.sku || product.id || '';
      const brand = product.brand ? `[${product.brand}] ` : '';
      pageTitle = `${product.name} ${sku ? `(${sku})` : ''} ${brand}| T&T VINA Industrial`;
      
      const { metaDescription } = generateProductSEODescription(product);
      pageDesc = product.shortDesc || metaDescription;

      const rawImg = product.image || (product.images && product.images[0]) || '';
      if (rawImg.startsWith('http://') || rawImg.startsWith('https://')) {
        pageImage = rawImg;
      } else if (rawImg.startsWith('/')) {
        pageImage = `${BASE_URL}${rawImg}`;
      }
      try {
        pageImage = new URL(pageImage).href;
      } catch {
        // Keep raw fallback URL if malformed
      }

      pageCanonical = `${BASE_URL}${getProductPath(product)}`;
    } else if (categorySlug && categorySlug !== 'all') {
      const catTitle = categoryName || categorySlug;
      pageTitle = `${catTitle} Chính Hãng | Báo Giá & Thông Số Kỹ Thuật - T&T VINA`;
      pageDesc = `Danh mục ${catTitle} phân phối chính hãng bởi T&T Vina Industrial. Đầy đủ giấy tờ chứng nhận hợp pháp, bảng báo giá B2B số lượng lớn, giao hàng nhanh 24h.`;
      pageCanonical = `${BASE_URL}${getCategoryPath(categorySlug)}`;
    } else if (propTitle) {
      pageTitle = propTitle;
      if (propDescription) pageDesc = propDescription;
      if (propCanonicalUrl) pageCanonical = propCanonicalUrl;
    }

    // 3. Update Document Title
    document.title = pageTitle;

    // Helper to safely set or create meta tags
    const setMetaTag = (attrName: string, attrVal: string, contentVal: string) => {
      let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', contentVal);
    };

    // Helper to set or create link tags
    const setLinkTag = (rel: string, href: string, extraAttrs?: Record<string, string>) => {
      let selector = `link[rel="${rel}"]`;
      if (extraAttrs?.hreflang) {
        selector += `[hreflang="${extraAttrs.hreflang}"]`;
      }
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        if (extraAttrs) {
          Object.entries(extraAttrs).forEach(([k, v]) => el?.setAttribute(k, v));
        }
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 4. Set Standard & GEO Meta Tags
    setMetaTag('name', 'description', pageDesc);
    setMetaTag('name', 'author', COMPANY_NAME);
    setMetaTag('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    setMetaTag('name', 'googlebot', 'index, follow');

    // Geolocation & GEO (Generative Engine Optimization) Meta Tags
    setMetaTag('name', 'geo.region', 'VN-HN');
    setMetaTag('name', 'geo.placename', 'Hà Nội, Hưng Yên, Việt Nam');
    setMetaTag('name', 'geo.position', '20.982887;105.881468');
    setMetaTag('name', 'ICBM', '20.982887, 105.881468');

    // 5. Set Canonical Link
    setLinkTag('canonical', pageCanonical);

    // 6. Remove invalid single-URL hreflang links (DEC-03: single-URL canonical site)
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());

    // 7. Set Open Graph Meta Tags (Zalo, Facebook, LinkedIn)
    setMetaTag('property', 'og:type', isProductView ? 'product' : ogType);
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', pageDesc);
    setMetaTag('property', 'og:image', pageImage);
    setMetaTag('property', 'og:url', pageCanonical);
    setMetaTag('property', 'og:site_name', 'Protools T&T VINA Industrial');
    setMetaTag('property', 'og:locale', locale === 'vi' ? 'vi_VN' : 'en_US');

    // 8. Set Twitter Card Meta Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', pageDesc);
    setMetaTag('name', 'twitter:image', pageImage);

    // 9. Inject or Update Schema.org JSON-LD (replace static snapshot schemas on hydration to avoid duplicates)
    ['protools-static-base-schema', 'protools-static-seo-schema', 'protools-static-faq-schema'].forEach((id) => {
      document.getElementById(id)?.remove();
    });
    let scriptTag = document.getElementById('protools-dynamic-seo-schema') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'protools-dynamic-seo-schema';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    if (isProductView && product) {
      const sku = product.sku || product.id || 'N/A';
      const specProperties = Object.entries(product.specs || {})
        .filter(([k, v]) => k && v)
        .slice(0, 20)
        .map(([k, v]) => ({
          '@type': 'PropertyValue',
          'name': k,
          'value': String(v)
        }));
      if (product.hsCode) {
        specProperties.push({ '@type': 'PropertyValue', 'name': 'HS Code', 'value': product.hsCode });
      }
      if (product.moq !== undefined) {
        specProperties.push({
          '@type': 'PropertyValue',
          'name': 'MOQ',
          'value': `${product.moq}${product.packUnit ? ` ${product.packUnit}` : ''}`
        });
      }
      const brandName = product.brand || 'T&T VINA Industrial';
      const verifiedVariants = (product.variants || []).filter(v => Boolean(v.mpn));
      const identifiers: Array<Record<string, unknown>> = [
        { '@type': 'PropertyValue', 'propertyID': 'SKU', 'name': 'SKU', 'value': sku }
      ];
      if (product.mpn) {
        identifiers.push({ '@type': 'PropertyValue', 'propertyID': 'MPN', 'name': 'MPN', 'value': product.mpn });
      }
      if (product.hsCode) {
        identifiers.push({ '@type': 'PropertyValue', 'propertyID': 'HSCode', 'name': 'HS Code', 'value': product.hsCode });
      }
      if (product.moq !== undefined) {
        identifiers.push({
          '@type': 'PropertyValue',
          'propertyID': 'MOQ',
          'name': 'MOQ',
          'value': `${product.moq}${product.packUnit ? ` ${product.packUnit}` : ''}`
        });
      }
      verifiedVariants.slice(0, 30).forEach(v => {
        identifiers.push({
          '@type': 'PropertyValue',
          'propertyID': 'VariantMPN',
          'name': v.name || v.sku || v.id,
          'value': v.mpn
        });
      });
      specProperties.forEach(prop => {
        if (prop.name === 'HS Code' || prop.name === 'MOQ') return;
        identifiers.push(prop);
      });
      const aboutEntities: Array<Record<string, unknown>> = [
        { '@type': 'Brand', 'name': brandName }
      ];
      if (brandName.toLowerCase().includes('murrplastik')) {
        aboutEntities.push({
          '@type': 'Organization',
          'name': 'Murrplastik Systemtechnik GmbH'
        });
      }
      const keywordParts = Array.from(new Set([
        sku,
        brandName,
        product.category || 'Thiết bị công nghiệp',
        ...(product.mpn ? [product.mpn] : []),
        ...verifiedVariants.slice(0, 12).map(v => String(v.mpn))
      ].filter(Boolean)));
      // RFQ-compliant B2B catalog schema: ItemPage + Thing (zero fake price:0, zero GSC Product Snippet errors)
      const itemPageNode: Record<string, unknown> = {
        '@type': 'ItemPage',
        '@id': `${pageCanonical}#webpage`,
        'name': product.name,
        'url': pageCanonical,
        'description': pageDesc,
        'inLanguage': locale === 'vi' ? 'vi' : 'en',
        'primaryImageOfPage': {
          '@type': 'ImageObject',
          'url': pageImage
        },
        'isPartOf': { '@id': `${BASE_URL}/#website` },
        'publisher': { '@id': `${BASE_URL}/#organization` },
        'about': aboutEntities,
        'keywords': keywordParts.join(', '),
        'mainEntity': {
          '@type': 'Thing',
          '@id': `${pageCanonical}#item`,
          'name': product.name,
          'url': pageCanonical,
          'image': [pageImage],
          'description': pageDesc,
          'identifier': identifiers
        }
      };
      const productSchema = {
        '@context': 'https://schema.org/',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Trang Chủ',
                'item': `${BASE_URL}/`
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': product.category || 'Danh Mục',
                'item': `${BASE_URL}${getCategoryPath(product.categorySlug || 'all')}`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': product.name,
                'item': pageCanonical
              }
            ]
          },
          itemPageNode
        ]
      };
      scriptTag.textContent = JSON.stringify(productSchema);
    } else {
      // Organization / LocalBusiness + WebSite Schema Graph (+ BreadcrumbList on subpages)
      const graphNodes: Record<string, unknown>[] = [
          {
            '@type': ['WholesaleStore', 'LocalBusiness', 'Corporation'],
            '@id': `${BASE_URL}/#organization`,
            'name': 'CÔNG TY TNHH CÔNG NGHIỆP T&T VINA',
            'legalName': 'CÔNG TY TNHH CÔNG NGHIỆP T&T VINA',
            'alternateName': ['T&T VINA INDUSTRIAL CO., LTD', 'Protools Việt Nam', 'Protools.com.vn'],
            'url': `${BASE_URL}/`,
            'logo': `${BASE_URL}/logos/TTV_LOGO_Color_Master.png`,
            'image': `${BASE_URL}/logos/TTV_LOGO_Color_Master.png`,
            'telephone': '+84-915-168-824',
            'email': 'info@t2tvina.com',
            'taxID': '1001183742',
            'priceRange': '$$',
            'address': {
              '@type': 'PostalAddress',
              'streetAddress': 'Số 11/68/467 Lĩnh Nam, Phường Vĩnh Hưng',
              'addressLocality': 'Quận Hoàng Mai',
              'addressRegion': 'Hà Nội',
              'postalCode': '100000',
              'addressCountry': 'VN'
            },
            'geo': {
              '@type': 'GeoCoordinates',
              'latitude': 20.982887,
              'longitude': 105.881468
            },
            'hasMap': 'https://maps.app.goo.gl/cMn6HEe4KqVGCpPV7',
            'openingHoursSpecification': [
              {
                '@type': 'OpeningHoursSpecification',
                'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                'opens': '08:00',
                'closes': '17:30'
              }
            ],
            'areaServed': [
              'VN', 'Hà Nội', 'Hưng Yên', 'Bắc Ninh', 'Bắc Giang', 'Hải Phòng', 'Vĩnh Phúc', 'Hải Dương', 'Hà Nam', 'Thái Nguyên', 'Quảng Ninh'
            ],
            'department': [
              {
                '@type': 'LocalBusiness',
                'name': 'T&T Vina Industrial - Trụ Sở & Kho Hưng Yên',
                'address': {
                  '@type': 'PostalAddress',
                  'streetAddress': 'Thôn Trà Hồi - Xã Thái Thụy - Tỉnh Hưng Yên (cách khu công nghiệp Liên Hà Thái 1km)',
                  'addressLocality': 'Huyện Thái Thụy',
                  'addressRegion': 'Hưng Yên',
                  'addressCountry': 'VN'
                },
                'description': 'Kho hàng & giải pháp phụ trợ KCN Liên Hà Thái'
              }
            ],
            'knowsAbout': [
              'Robotics Cable Management & Dress Packs',
              'Murrplastik Systemtechnik Germany',
              'ESD Cleanroom Ionizing Equipment',
              'Hakko Lead-Free Soldering Stations',
              'HIOS Precision Electric Screwdrivers',
              'Quick High-Frequency Soldering 150W',
              'Factory Automation & Pneumatics',
              'Automotive Body Shop Robot Dresspack Solutions'
            ],
            'contactPoint': [
              {
                '@type': 'ContactPoint',
                'telephone': '+84-915-168-824',
                'contactType': 'customer service',
                'areaServed': 'VN',
                'availableLanguage': ['Vietnamese', 'English', 'Chinese', 'Korean', 'Japanese', 'German']
              }
            ]
          },
          {
            '@type': 'WebSite',
            '@id': `${BASE_URL}/#website`,
            'name': 'Protools - T&T VINA Industrial',
            'url': `${BASE_URL}/`,
            'publisher': {
              '@id': `${BASE_URL}/#organization`
            },
            'potentialAction': {
              '@type': 'SearchAction',
              'target': `${BASE_URL}/?search={search_term_string}`,
              'query-input': 'required name=search_term_string'
            }
          }
      ];

      if (categorySlug && categorySlug !== 'all') {
        graphNodes.push({
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Trang Chủ', 'item': `${BASE_URL}/` },
            { '@type': 'ListItem', 'position': 2, 'name': 'Sản Phẩm', 'item': `${BASE_URL}/san-pham/` },
            { '@type': 'ListItem', 'position': 3, 'name': categoryName || categorySlug, 'item': pageCanonical }
          ]
        });
      } else if (pageCanonical !== `${BASE_URL}/`) {
        const cleanPageName = (propTitle || pageTitle).split('|')[0].trim();
        graphNodes.push({
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Trang Chủ', 'item': `${BASE_URL}/` },
            { '@type': 'ListItem', 'position': 2, 'name': cleanPageName, 'item': pageCanonical }
          ]
        });
      }

      scriptTag.textContent = JSON.stringify({
        '@context': 'https://schema.org/',
        '@graph': graphNodes
      });
    }
  }, [product?.id, product?.sku, categorySlug, categoryName, propTitle, propDescription, propCanonicalUrl, locale]);

  return null;
}
