# Helper para o banco de questões autorais do Lex Unum (padrão 1ª fase OAB, 4 alternativas).
def Q(materia, nivel, enunciado, alternativas, correta, comentario, refs=()):
    """alternativas: lista de 4 tuplas (texto, explicação). correta: índice 0-3."""
    assert len(alternativas) == 4, enunciado[:60]
    assert nivel in ("facil", "medio", "dificil")
    return {
        "materia": materia, "nivel": nivel, "enunciado": enunciado.strip(),
        "alternativas": [a for a, _ in alternativas], "explicacoes": [e for _, e in alternativas],
        "correta": correta, "comentario": comentario, "refs": list(refs),
    }
