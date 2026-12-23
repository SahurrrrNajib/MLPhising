import re
from functools import lru_cache
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS
from Sastrawi.StopWordRemover.StopWordRemoverFactory import StopWordRemoverFactory
from Sastrawi.Stemmer.StemmerFactory import StemmerFactory

STOP_ID = set(StopWordRemoverFactory().get_stop_words())
STOP = STOP_ID | ENGLISH_STOP_WORDS
STEMMER = StemmerFactory().create_stemmer()
PENANDA_ID = {"anda", "yang", "dan", "di", "untuk", "kami", "akan", "segera", "dengan", "ini", "silakan"}
stem = lru_cache(maxsize=100_000)(STEMMER.stem)

def preprocess(sender, subject, body):
    text = f"{subject} {body[:4000]}".lower()               # case folding
    text = re.sub(r"(https?://|www\.)\S+", " urltoken ", text)
    text = re.sub(r"\d+", " angkatoken ", text)
    words = re.sub(r"[^a-z\s]", " ", text).split()          # tokenisasi
    indo = len(PENANDA_ID.intersection(words)) >= 2
    words = [w for w in words if w not in STOP and len(w) < 30]
    if indo:                                                # stemming teks Indonesia
        words = [stem(w) for w in words]
    domain = sender.lower().split("@")[-1].strip("> ")
    words.append("domain" + re.sub(r"[^a-z]", "", domain))
    return " ".join(words)
