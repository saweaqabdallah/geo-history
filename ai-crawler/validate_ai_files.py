#!/usr/bin/env python3
"""Validate the Geo History AI-crawler files. Run from this folder:  python3 validate_ai_files.py
Offline checks only — see DEPLOY-AND-VERIFY.md for the live checks to run after deployment."""
import re, json, sys, pathlib
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET
HERE=pathlib.Path(__file__).parent; ROOT=HERE.parent
HOST="https://geo-history-eg.web.app"
VERIFIED_PUBLIC={HOST+"/"}          # add a URL here ONLY after confirming it is public, 200 and indexable
ok=True
def check(cond,msg):
    global ok; ok&=bool(cond); print(("PASS  " if cond else "FAIL  ")+msg)

# ---- robots.txt (matched by product token, as RFC 9309 crawlers do) ----
txt=(HERE/"robots.txt").read_text(encoding="utf-8"); rp=RobotFileParser(); rp.parse(txt.splitlines())
allowed=["OAI-SearchBot","ChatGPT-User","Claude-SearchBot","Claude-User","Googlebot","Bingbot","SomeOtherBot"]
blocked=["GPTBot","ClaudeBot"]
for ua in allowed:
    for path in ("/","/sitemap.xml","/llms.txt","/og-image.jpg"): check(rp.can_fetch(ua,HOST+path),f"robots: {ua:16s} may fetch {path}")
for ua in blocked:
    for path in ("/","/sitemap.xml"): check(not rp.can_fetch(ua,HOST+path),f"robots: {ua:16s} is blocked from {path}")
check(rp.site_maps()==[HOST+"/sitemap.xml"],f"robots: Sitemap directive = {rp.site_maps()}")
groups=re.findall(r"(?im)^user-agent:\s*(\S+)",txt)
check(len(groups)==len(set(g.lower() for g in groups)),f"robots: one group per crawler ({len(groups)} groups, none duplicated)")
star=re.search(r"(?is)user-agent:\s*\*\s*(.*?)(?:\n\s*\n|\Z)",txt).group(1)
check(not re.search(r"(?im)^disallow:\s*/\s*$",star),"robots: the '*' group does not block the whole site")
check(re.search(r"(?im)^disallow:",txt) is not None and all(l.strip().lower()!="disallow: /admin" for l in txt.splitlines()),"robots: no invented private paths listed")

# ---- sitemap.xml ----
raw=(HERE/"sitemap.xml").read_bytes(); root=ET.fromstring(raw)
check(root.tag=="{http://www.sitemaps.org/schemas/sitemap/0.9}urlset","sitemap: root is urlset in the sitemaps.org namespace")
locs=[e.text.strip() for e in root.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
check(len(locs)==len(set(locs)) and 0<len(locs)<=50000,f"sitemap: {len(locs)} URL(s), no duplicates, under the 50,000 limit")
check(all(l.startswith(HOST+"/") and "#" not in l and "?" not in l for l in locs),"sitemap: absolute https URLs on the canonical host, no fragments/queries")
check(set(locs)<=VERIFIED_PUBLIC,f"sitemap: every URL is in the verified-public list {sorted(VERIFIED_PUBLIC)}")
check(len(raw)<50*1024*1024 and raw.decode("utf-8").startswith("<?xml"),"sitemap: UTF-8 with XML declaration, well under 50 MB")

# ---- llms.txt ----
l=(HERE/"llms.txt").read_text(encoding="utf-8"); lines=[x for x in l.splitlines() if x.strip()]
check(lines[0].startswith("# "),"llms.txt: starts with an H1")
check(any(x.startswith("> ") for x in lines[:3]),"llms.txt: has the blockquote summary")
check(len(re.findall(r"(?m)^## ",l))>=4,"llms.txt: has H2 sections")
urls=re.findall(r"\]\((https?://[^)\s]+)\)",l)
check(urls and all(u.startswith("https://") for u in urls),f"llms.txt: {len(urls)} links, all absolute https")
check(all(u.startswith(HOST) or u.split('/')[2] in("wa.me","www.youtube.com","www.tiktok.com") for u in urls),"llms.txt: links only to the site and its own official channels")
check(not re.search(r"https?://[^)\s]+/(admin|teacher|dashboard|api)\b",l,re.I),"llms.txt: no private/admin/api URLs")

# ---- JSON snippets ----
jl=re.search(r'<script type="application/ld\+json">(.*?)</script>',(HERE/"index-head-additions.html").read_text(encoding="utf-8"),re.S).group(1)
check(json.loads(jl)["@context"]=="https://schema.org","JSON-LD snippet parses as valid JSON")
h=json.loads((HERE/"firebase-hosting-headers-MERGE.json").read_text(encoding="utf-8"))
check({x["source"] for x in h["hosting"]["headers"]}=={"/llms.txt","/robots.txt","/sitemap.xml"},"headers snippet parses; touches only the 3 files (no rewrites/rules)")

# ---- landing.html ----
s=(ROOT/"landing.html").read_text(encoding="utf-8")
check(s.count("<h1")==1 and s.count("<h2")==s.count("</h2>") and s.count("<h1")==s.count("</h1>"),"landing: exactly one <h1>, heading tags balanced")
check('<meta name="robots" content="noindex">' in s,"landing: draft 'noindex' guard preserved")
check('lang="ar" dir="rtl"' in s,"landing: lang=ar dir=rtl present")

# ---- secrets scan over everything delivered ----
pat=re.compile(r"AIza[0-9A-Za-z_\-]{35}|apiKey\s*[:=]|private_key|BEGIN [A-Z ]*PRIVATE KEY|firebaseConfig|appId\s*[:=]|authDomain|storageBucket|-----BEGIN|Bearer\s+[A-Za-z0-9\-_\.]{20,}",re.I)
hits=[(p.name,m.group(0)) for p in list(HERE.iterdir())+[ROOT/"landing.html"] if p.is_file() and p.suffix in(".txt",".xml",".html",".json",".md",".py") for m in pat.finditer(p.read_text(encoding="utf-8")) if p.name!="validate_ai_files.py"]
check(not hits,f"secrets: no Firebase config / API keys / private keys in any deliverable {hits or ''}")
print("\nRESULT:","ALL CHECKS PASSED" if ok else "SOME CHECKS FAILED"); sys.exit(0 if ok else 1)
