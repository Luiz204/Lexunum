"""Utilitários comuns dos build.py: ids estáveis, gravação de JSON e contagens no index.html."""
import hashlib, json, os, re, unicodedata

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
INDEX = os.path.join(RAIZ, "index.html")

def normalizar(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\W+", " ", s).strip()

def id_estavel(prefixo, texto):
    return prefixo + "-" + hashlib.sha1(normalizar(texto).encode()).hexdigest()[:12]

def gravar_json(caminho, dados):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        json.dump(dados, f, ensure_ascii=False, separators=(",", ":"))
    return os.path.getsize(caminho)

def atualizar_contagens(**novos):
    """Atualiza o bloco <script id="contagens"> do index.html (números exibidos no painel e na tela inicial)."""
    html = open(INDEX, encoding="utf-8").read()
    m = re.search(r'(<script type="application/json" id="contagens">)(.*?)(</script>)', html, flags=re.S)
    assert m, "marcador contagens não encontrado no index.html"
    atuais = json.loads(m.group(2) or "{}")
    atuais.update(novos)
    bloco = json.dumps(atuais, ensure_ascii=False, sort_keys=True)
    html = html[:m.start(2)] + bloco + html[m.end(2):]
    with open(INDEX, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)
    return atuais
