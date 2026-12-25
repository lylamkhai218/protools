import json
import re
import urllib.robotparser
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
PUBLIC = ROOT / "public"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def main() -> None:
    catalog = json.loads(read_text(PUBLIC / "data" / "catalog_index.json"))
    assert len(catalog) == 122, f"Expected 122 products in catalog_index.json, got {len(catalog)}"
    variant_products = sum(1 for p in catalog if p.get("variants"))
    assert variant_products == 47, f"Expected 47 variant-bearing products, got {variant_products}"

    # 1. Root dist/index.html checks
    home_html = read_text(DIST / "index.html")
    assert "<h1" in home_html, "dist/index.html missing <h1> tag for Bing/Google crawlers"
    assert 'id="protools-static-base-schema"' in home_html, "dist/index.html missing protools-static-base-schema id"
    assert 'id="protools-static-faq-schema"' in home_html, "dist/index.html missing protools-static-faq-schema"
    assert 'rel="preload"' in home_html and "fonts.googleapis.com" in home_html, "Google Fonts must load non-blockingly"
    assert "Murrplastik Systemtechnik GmbH" in home_html, "Missing official Murrplastik legal name in home snapshot"
    assert "Murrplastik Medingen GmbH" not in home_html, "Legacy wrong Murrplastik Medingen GmbH found in home snapshot"
    assert 'hreflang=' not in home_html, "Invalid hreflang found in dist/index.html"

    # 2. Product snapshots checks (122/122)
    prod_dirs = sorted([p for p in (DIST / "san-pham").iterdir() if p.is_dir()])
    assert len(prod_dirs) == 122, f"Expected 122 product snapshot dirs, got {len(prod_dirs)}"

    variant_table_count = 0
    for d in prod_dirs:
        html = read_text(d / "index.html")
        assert "<table" in html and "Bảng Thông Số Kỹ Thuật" in html, f"{d.name} missing technical spec HTML table"
        assert "Liên hệ hotline để nhận catalog thông số chi tiết" not in html, f"{d.name} still contains boilerplate fallback"
        assert '"price": "0"' not in html and '"price":"0"' not in html, f"{d.name} still contains fabricated price:0"
        assert '"@type": "Product"' not in html and '"@type":"Product"' not in html, f"{d.name} emits bare Product schema without offers/review/aggregateRating"
        assert '"@type": "ProductModel"' not in html and '"@type":"ProductModel"' not in html, f"{d.name} emits ProductModel schema without offers/review/aggregateRating"
        assert '"@type": "ItemPage"' in html and '"identifier"' in html, f"{d.name} missing RFQ-compliant ItemPage + identifier schema"
        assert '"FAQPage"' not in html, f"{d.name} leaked FAQPage JSON-LD"
        assert 'hreflang=' not in html, f"{d.name} contains invalid hreflang"
        assert "Murrplastik Medingen GmbH" not in html, f"{d.name} contains wrong Murrplastik legal name"
        if "Danh Sách Biến Thể" in html:
            variant_table_count += 1

        # Validate static JSON-LD blocks parse cleanly
        scripts = re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', html, flags=re.DOTALL)
        assert len(scripts) >= 2, f"{d.name} missing expected JSON-LD script blocks"
        for s in scripts:
            json.loads(s)

    assert variant_table_count == 47, f"Expected 47 product snapshots with variant tables, got {variant_table_count}"

    # 3. Category & static subpage checks (no leaked FAQPage, no price:0)
    for sub_html_path in list((DIST / "danh-muc").rglob("index.html")) + [
        DIST / "san-pham" / "index.html",
        DIST / "robot-dresspack" / "index.html",
        DIST / "kdl" / "index.html",
        DIST / "kdp" / "index.html",
        DIST / "tai-lieu" / "index.html",
        DIST / "tai-lieu" / "huong-dan-chon-robot-dresspack" / "index.html",
        DIST / "tai-lieu" / "huong-dan-chon-khung-tam-luon-cap-kdl-kdp" / "index.html",
        DIST / "tai-lieu" / "huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt" / "index.html",
        DIST / "tai-lieu" / "tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw" / "index.html",
        DIST / "tai-lieu" / "huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc" / "index.html",
        DIST / "tai-lieu" / "giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur" / "index.html",
        DIST / "tai-lieu" / "so-sanh-mui-han-t12-900m-t-500-series" / "index.html",
        DIST / "tai-lieu" / "huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab" / "index.html",
        DIST / "tai-lieu" / "huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik" / "index.html",
        DIST / "gio-bao-gia" / "index.html",
        DIST / "lien-he" / "index.html",
    ]:
        assert sub_html_path.exists(), f"Missing snapshot {sub_html_path}"
        sub_html = read_text(sub_html_path)
        assert '"FAQPage"' not in sub_html, f"{sub_html_path} leaked FAQPage JSON-LD"
        assert "VinFast" not in sub_html, f"{sub_html_path} contains unapproved customer name"

    # Verify TASK-019 5-group Murrplastik taxonomy, non-contaminated categories & TechArticle guides
    mp_cat_html = read_text(DIST / "danh-muc" / "murrplastik" / "index.html")
    for group_code in ("ACS", "EFK", "KDH", "SUV", "AUR"):
        assert f"{group_code} -" in mp_cat_html, f"/danh-muc/murrplastik/ missing {group_code} taxonomy section"
    dispense_cat_html = read_text(DIST / "danh-muc" / "dung-cu-bom-keo" / "index.html")
    assert "(14 Dòng)" in dispense_cat_html, "/danh-muc/dung-cu-bom-keo/ must list its 14 real dispensing items"
    docs_html = read_text(DIST / "tai-lieu" / "index.html")
    assert "Internal%20Test%20Report%20R-Tec%20Liner.pdf" in docs_html, "/tai-lieu/ missing verified R-Tec Liner PDF link"
    for g_slug in (
        "huong-dan-chon-robot-dresspack",
        "huong-dan-chon-khung-tam-luon-cap-kdl-kdp",
        "huong-dan-chon-thiet-bi-han-esd-siet-luc-bom-keo-smt",
        "tieu-chuan-vat-lieu-ong-luon-cap-pa12-grommet-kdt-kfw",
        "huong-dan-kiem-tra-luc-siet-hios-cat-bang-dinh-zcut-qc",
        "giai-phap-dresspack-robot-han-abb-fanuc-kuka-cnc-cobot-ur",
        "so-sanh-mui-han-t12-900m-t-500-series",
        "huong-dan-chon-xilanh-kim-bom-keo-ong-tron-ab",
        "huong-dan-chon-phu-kien-cap-robot-va-tu-dien-murrplastik",
    ):
        g_html = read_text(DIST / "tai-lieu" / g_slug / "index.html")
        assert '"TechArticle"' in g_html, f"Guide {g_slug} missing TechArticle JSON-LD"

    # 4. Murrplastik static hub entity & unified GA4 parity
    mp_html = read_text(PUBLIC / "murrplastik" / "index.html")
    assert '"@id": "https://protools.com.vn/#organization"' in mp_html, "murrplastik/index.html must share unified @id"
    assert '"taxID": "1001183742"' in mp_html, "murrplastik/index.html missing taxID"
    assert 'hreflang=' not in mp_html, "murrplastik/index.html still has hreflang"
    for mp_page in (PUBLIC / "murrplastik").rglob("index.html"):
        mp_txt = read_text(mp_page)
        assert "hreflang=" not in mp_txt, f"{mp_page} still has hreflang"
        assert "G-VEEJQJ53DS" not in mp_txt, f"{mp_page} still references legacy GA4 G-VEEJQJ53DS"
        if "assets/3d/vec26-booth" not in mp_page.as_posix():
            assert "G-8WD0RV4Y1S" in mp_txt, f"{mp_page} missing unified GA4 G-8WD0RV4Y1S"
            assert "840930358488787" in mp_txt, f"{mp_page} missing Meta Pixel 840930358488787"
            tm = re.search(r"<title[^>]*>(.*?)</title>", mp_txt, re.S)
            assert tm and len(re.sub(r"\s+", " ", tm.group(1)).strip()) <= 68, f"{mp_page} title too long"
    for ard_path in (PUBLIC / "ai-catalog.json", PUBLIC / ".well-known" / "ai-catalog.json"):
        assert ard_path.exists(), f"Missing ARD discovery file {ard_path}"
        ard = json.loads(read_text(ard_path))
        assert ard.get("specVersion") == "1.0" and len(ard.get("entries", [])) >= 4, f"Invalid ARD file {ard_path}"

    # 5. Sanitized AI discovery files (DEC-02)
    for ai_file in [PUBLIC / "llms.txt", PUBLIC / "llms-full.txt", PUBLIC / "ai-manifest.json"]:
        txt = read_text(ai_file)
        for forbidden_client in ["VinFast", "Samsung", "Foxconn", "Canon", "Honda", "Luxshare", "Toyota"]:
            assert forbidden_client not in txt, f"{ai_file.name} still references unapproved client {forbidden_client}"
        assert "7,500" not in txt and "7500" not in txt, f"{ai_file.name} still contains unverified 7,500 SKU claim"

    manifest = json.loads(read_text(PUBLIC / "ai-manifest.json"))
    assert manifest["authorized_brands"] == ["Murrplastik Systemtechnik GmbH"], "Only Murrplastik may be in authorized_brands"

    # 6. RFC 9309 robots.txt verification
    robots_txt = read_text(PUBLIC / "robots.txt")
    assert "Claude-User" in robots_txt and "Claude-Web" not in robots_txt, "robots.txt must use Claude-User per Anthropic docs"
    bots_to_check = ["*", "Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot"]
    for ua in bots_to_check:
        rp = urllib.robotparser.RobotFileParser()
        rp.parse(robots_txt.splitlines())
        assert rp.can_fetch(ua, "https://protools.com.vn/"), f"{ua} blocked from /"
        assert rp.can_fetch(ua, "https://protools.com.vn/san-pham/"), f"{ua} blocked from /san-pham/"
        assert rp.can_fetch(ua, "https://protools.com.vn/murrplastik/"), f"{ua} blocked from /murrplastik/"
        for priv in ["/admincp/", "/office/", "/kho/", "/api/", "/gio-bao-gia/"]:
            assert not rp.can_fetch(ua, f"https://protools.com.vn{priv}"), f"{ua} NOT blocked from private path {priv}"

    # 7. Sitemap & .htaccess verification
    sm_txt = read_text(PUBLIC / "sitemap.xml")
    assert "xhtml:link" not in sm_txt and "hreflang" not in sm_txt, "sitemap.xml still contains duplicate hreflang links"
    assert "/gio-bao-gia/" not in sm_txt, "sitemap.xml should not list robots-disallowed /gio-bao-gia/"
    sm_root = ET.fromstring(sm_txt)
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "i": "http://www.google.com/schemas/sitemap-image/1.1"}
    locs = [el.text.strip() for el in sm_root.findall(".//s:loc", ns)]
    img_locs = [el.text.strip() for el in sm_root.findall(".//i:loc", ns)]
    assert len(img_locs) == 122, f"Expected 122 product <image:loc> tags in sitemap.xml, got {len(img_locs)}"
    assert all(img.startswith("https://") for img in img_locs), "All sitemap <image:loc> URLs must use HTTPS"
    assert len(locs) == 160, f"Expected 160 URLs in sitemap.xml (150 + 9 guides + /xich-nhua/), got {len(locs)}"
    assert "https://protools.com.vn/xich-nhua/" in locs, "Missing /xich-nhua/ configurator URL in sitemap.xml"
    xich_html = read_text(DIST / "xich-nhua" / "index.html")
    assert 'rel="canonical" href="https://protools.com.vn/xich-nhua/"' in xich_html, "Missing self-canonical on /xich-nhua/"
    for u in locs:
        assert u.endswith("/"), f"Sitemap URL missing trailing slash: {u}"
        rel = u.replace("https://protools.com.vn", "").strip("/")
        target_dist = DIST / rel / "index.html" if rel else DIST / "index.html"
        target_pub = PUBLIC / rel / "index.html" if rel else PUBLIC / "index.html"
        assert target_dist.exists() or target_pub.exists(), f"Sitemap URL has no snapshot on disk: {u}"

    ht_txt = read_text(PUBLIC / ".htaccess")
    assert "murrplastik/products/ong-luon-day-cap-va-phu-kien" in ht_txt, "Missing 301 rescue for broken GSC AI URL"

    print(f"PASS SEO/GEO snapshot & policy verification ({len(prod_dirs)} products, {variant_table_count} variant tables, {len(locs)} sitemap URLs, {len(bots_to_check)} crawler UAs)")


if __name__ == "__main__":
    main()
