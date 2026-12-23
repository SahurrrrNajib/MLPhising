import re
from urllib.parse import urlsplit

def fitur_url(url):
    """Asumsi definisi fitur, mengikuti nama kolom dataset."""
    url = url if "://" in url else "http://" + url
    p = urlsplit(url)
    host = p.hostname or ""
    return {
        "NumDots": url.count("."),
        "UrlLength": len(url),
        "NumDash": url.count("-"),
        "AtSymbol": url.count("@"),
        "IpAddress": int(bool(re.fullmatch(r"(\d{1,3}\.){3}\d{1,3}", host))),
        "HttpsInHostname": host.count("http"),
        "PathLevel": len([s for s in p.path.split("/") if s]),
        "PathLength": len(p.path),
        "NumNumericChars": sum(c.isdigit() for c in url),
    }
