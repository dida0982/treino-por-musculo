"""Gera as fotos (img/along/*.jpg) e os dados ALONG do template a partir de alongamentos.txt.

Uso, na raiz do repositório:
  python ferramentas/alongamentos.py PASTA_FREE_EXERCISE_DB

PASTA_FREE_EXERCISE_DB é um clone de https://github.com/yuhonas/free-exercise-db
Precisa de: pip install opencv-python-headless numpy

Formato do alongamentos.txt:
  #parte|Nome|cor
  id|nome|tipo|dois lados (1 ou 0)|como fazer      tipo: m = em movimento, p = parado, d = em dupla
Cada JPEG tem uma linha por alongamento: começo do movimento à esquerda, fim à direita.
"""
import json, os, sys
import cv2
import numpy as np

fonte = sys.argv[1]
aqui = os.path.dirname(os.path.abspath(__file__))
saida = os.path.join(aqui, '..', 'img', 'along')
os.makedirs(saida, exist_ok=True)


def foto(i, f, w, h):
    return cv2.resize(cv2.imread(os.path.join(fonte, 'exercises', i, f'{f}.jpg')), (w, h), interpolation=cv2.INTER_AREA)


grupos = []
for linha in open(os.path.join(aqui, 'alongamentos.txt'), encoding='utf-8'):
    linha = linha.rstrip('\n')
    if linha.startswith('#'):
        k, n, c = linha[1:].split('|')
        grupos.append({'k': k, 'n': n, 'c': c, 'ex': []})
    elif linha:
        i, n, q, l, t = linha.split('|')
        grupos[-1]['ex'].append({'id': i, 'n': n, 'q': q, 'l': int(l), 't': t})

capa = []
for g in grupos:
    linhas = [np.hstack([foto(e['id'], 0, 480, 320), foto(e['id'], 1, 480, 320)]) for e in g['ex']]
    cv2.imwrite(os.path.join(saida, g['k'] + '.jpg'), np.vstack(linhas), [cv2.IMWRITE_JPEG_QUALITY, 76])
    capa.append(foto(next(e for e in g['ex'] if e['q'] == 'p')['id'], 1, 330, 220))
cv2.imwrite(os.path.join(saida, 'capa.jpg'), np.vstack(capa), [cv2.IMWRITE_JPEG_QUALITY, 76])

for g in grupos:
    for e in g['ex']:
        del e['id']
print('const ALONG = [\n' + ',\n'.join(json.dumps(g, ensure_ascii=False) for g in grupos) + '\n];')
