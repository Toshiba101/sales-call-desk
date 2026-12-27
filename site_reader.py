"""Read a public company website: the home page plus the most useful pages it links to."""
import ipaddress
import re
import socket
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup

MAX_PAGES, MAX_BYTES, PAGE_CHARS = 8, 2_000_000, 6_000
USEFUL = re.compile(r"service|solution|what-we-do|about|contact|faq|pric|fee|treatment|product|customer|client|case-stud|success|partner|portfolio|hours|location", re.I)


class UserError(Exception):
    """A problem the person can understand and act on."""


def check_url(url):
    """Allow public web addresses only, so the server can't be used to reach private systems."""
    p = urlparse(url)
    if p.scheme not in ("http", "https") or not p.hostname or p.username or p.port not in (None, 80, 443):
        raise UserError("Please enter a normal website address, for example yourcompany.com.")
    try:
        found = socket.getaddrinfo(p.hostname, p.port or 443, type=socket.SOCK_STREAM)
    except (socket.gaierror, UnicodeError):
        raise UserError("That website address wasn't found. Check the spelling.")
    if not all(ipaddress.ip_address(a[4][0].split("%")[0]).is_global for a in found):
        raise UserError("That address isn't a public website.")


def fetch(url):
    """Return (final_url, html). Every redirect is checked again."""
    for _ in range(5):
        check_url(url)
        with requests.get(url, timeout=12, stream=True, allow_redirects=False,
                          headers={"User-Agent": "EnquiryAssistant/1.0"}) as r:
            if r.is_redirect:
                url = urljoin(url, r.headers["Location"])
                continue
            r.raise_for_status()
            if "html" not in r.headers.get("Content-Type", ""):
                return url, ""
            body = b""
            for chunk in r.iter_content(65536):
                body += chunk
                if len(body) >= MAX_BYTES:
                    break
            encoding = r.encoding if "charset" in r.headers.get("Content-Type", "").lower() else "utf-8"
            return url, body.decode(encoding or "utf-8", "replace")
    raise UserError("The website redirects too many times.")


def page_text(soup):
    # Client logos are usually images: keep their labels so customer names on the site are not lost.
    labels = list(dict.fromkeys(i.get("alt", "").strip() for i in soup.find_all("img") if i.get("alt", "").strip()))
    for tag in soup(["script", "style", "noscript", "svg", "template"]):
        tag.decompose()
    text = re.sub(r"\s+", " ", soup.get_text(" ")).strip()
    if labels:
        text = f"{text} [Image labels: {'; '.join(labels[:60])}]"
    return text[:PAGE_CHARS]


def read_site(url):
    """Read the home page and the most useful pages it links to."""
    if "://" not in url:
        url = "https://" + url
    try:
        home, html = fetch(url)
    except requests.RequestException:
        raise UserError("The website didn't open. It may be down or blocking automated visits.")
    soup = BeautifulSoup(html, "html.parser")
    host = urlparse(home).hostname.removeprefix("www.")
    links = []
    for a in soup.find_all("a", href=True):
        link = urljoin(home, a["href"]).split("#")[0]
        same_site = (urlparse(link).hostname or "").removeprefix("www.") == host
        if same_site and link != home and link not in links and USEFUL.search(link + " " + a.get_text(" ")):
            links.append(link)
    pages = [(home, page_text(soup))]
    for link in links[:MAX_PAGES - 1]:
        try:
            final, html = fetch(link)
        except (requests.RequestException, UserError):
            continue
        text = page_text(BeautifulSoup(html, "html.parser"))
        if text and final not in [u for u, _ in pages]:
            pages.append((final, text))
    if sum(len(t) for _, t in pages) < 300:
        raise UserError("There was almost no readable text on that website. Sites built only with JavaScript aren't supported yet.")
    return pages
