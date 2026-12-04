"""Gera as doutrinas.
- dados/doutrinas-gratis.json: o 1º tópico de cada matéria (plano gratuito), publicado no site.
- scripts/doutrinas/saida/doutrinas.json: todos os tópicos, publicados no Supabase (tabela doutrinas)
  por scripts/publicar_supabase.py.
Uso (cmd):  python scripts\\doutrinas\\build.py"""
import os, sys, importlib
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI); sys.path.insert(0, os.path.join(AQUI, ".."))
from conteudo import RAIZ, gravar_json, atualizar_contagens

PARTES = ["parte1", "parte2", "parte3", "parte4", "parte5", "parte6"]
dados = {}
for p in PARTES:
    try:
        dados.update(importlib.import_module(p).DADOS)
    except ModuleNotFoundError:
        pass

linhas = [{"materia": m, "ordem": i, "titulo": t["titulo"], "dados": t, "gratuita": i == 0}
          for m, topicos in dados.items() for i, t in enumerate(topicos)]
gratis = {"topicos": {m: topicos[:1] for m, topicos in dados.items()},
          "contagem": {m: len(topicos) for m, topicos in dados.items()}}
t1 = gravar_json(os.path.join(RAIZ, "dados", "doutrinas-gratis.json"), gratis)
t2 = gravar_json(os.path.join(AQUI, "saida", "doutrinas.json"), linhas)
atualizar_contagens(doutrinas=len(linhas), materias_doutrina=len(dados))
print(f"{len(dados)} matérias, {len(linhas)} tópicos; grátis: {t1} bytes; completo: {t2} bytes")
