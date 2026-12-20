# Treino por Músculo 💪

App de celular (web) que mostra **como fazer cada exercício de academia** com **animações 3D**. O músculo que está sendo trabalhado aparece colorido e brilhando, com o nome de cada parte do músculo ao lado.

A pessoa escolhe o músculo, segue os exercícios em sequência até o fim e toca em **TERMINEI**. O músculo fica cinza na lista. Quando todos são concluídos, o app libera tudo de novo e começa um novo ciclo de treino, sem fim.

🔗 **Ver o app funcionando:** https://dida0982.github.io/treino-por-musculo/

<p align="center">
  <img src="prints/01_inicio.png" width="260" alt="Tela inicial com os músculos na ordem de treino">
  <img src="prints/02_treino_3d.png" width="260" alt="Animação 3D da rosca direta com os músculos destacados">
  <img src="prints/03_ciclo_completo.png" width="260" alt="Tela de ciclo completo">
</p>

## O que o app faz

- **13 grupos musculares e 72 exercícios:** peito, ombros, tríceps, costas, trapézio, bíceps, antebraço, quadríceps, posterior de coxa, glúteos, panturrilha, lombar e abdômen.
- **Ordem de treino pronta:** os músculos vêm divididos em dias.
  - Dia 1, Empurrar: peito, ombros e tríceps.
  - Dia 2, Puxar: costas, trapézio, bíceps e antebraço.
  - Dia 3, Pernas: quadríceps, posterior, glúteos e panturrilha.
  - Dia 4, Core: lombar e abdômen.

  Em cada dia, os músculos grandes vêm antes dos pequenos. O próximo músculo aparece marcado como **PRÓXIMO**.
- **Ciclo infinito:** ao terminar o último músculo, o app libera todos de novo e conta quantos ciclos você já completou.
- **Animação 3D de cada exercício:**
  - Músculo principal em vermelho e secundário em laranja, com brilho que pulsa no esforço.
  - Nome de cada parte trabalhada (por exemplo, bíceps cabeça curta e cabeça longa).
  - Linha azul mostrando a trajetória do movimento.
  - Ritmo de academia: sobe em 1 segundo, segura e desce devagar.
  - Dá para arrastar para girar o boneco e tocar para pausar.
- **Pegada certa em cada exercício:** a posição da mão muda qual parte do músculo trabalha, então o app mostra pegada supinada, pronada, neutra, aberta ou fechada conforme o exercício. Os pesos ficam firmes na mão, com o dedão fechado sobre a barra.
- **Aparelhos desenhados:** banco, leg press, hack, cabos com polia, corda, puxador em V, barra fixa, mesa flexora e outros.
- **Foto real:** para cada exercício também há fotos reais de início e fim do movimento.
- **Carga e repetições salvas:** em cada exercício a pessoa ajusta o peso (kg) e as repetições com − e +. Tudo fica salvo no aparelho, com histórico e um mini gráfico da evolução.
- **Sugestão de carga:** com peso, altura, sexo e tempo de treino, o app sugere uma carga inicial para cada exercício (botão "Usar").
- **Minha evolução:** relatórios da semana (fecha no domingo) e do mês, com dias treinados, volume (carga × repetições × séries), repetições, maior carga, comparação com o período anterior, evolução de cada exercício e o corpo da pessoa no período: peso, % de gordura, massa magra e cintura.
- **Meus dados:** idade, peso, altura, objetivo (perder gordura, manter ou ganhar músculo seco), dias de treino e medidas com fita métrica. O app estima IMC, % de gordura (método da Marinha dos EUA ou balança de bioimpedância) e massa magra.
- **Alimentação e água:**
  - Meta diária de calorias e proteína calculada pela idade, peso, altura, sexo, treinos e objetivo (fórmula de Mifflin-St Jeor).
  - Diário: a pessoa anota o que comeu em cada refeição, escolhendo entre alimentos comuns ou digitando as calorias. Um gráfico mostra quanto já comeu e quanto falta no dia.
  - Cardápio sugerido: 3 opções de café da manhã, almoço, lanche e jantar, com porções ajustadas à meta.
  - Água: meta em ml pelo peso, botões de copo e quanto falta até a hora de dormir, no ritmo seguro.
- **Esteira:** meta de calorias para queimar na esteira de acordo com o objetivo e a gordura da pessoa, com a velocidade, a inclinação e o tempo necessários (fórmulas do ACSM) e o gráfico da semana.
- **Bioimpedância em PDF:** a pessoa envia o PDF do exame (InBody, Tanita, Omron e outros). O app lê no próprio aparelho peso, % de gordura, músculo esquelético, massa magra, água, gordura visceral e taxa metabólica basal, compara com o exame anterior e monta o plano: objetivo (secar ou ganhar músculo seco), dieta, esteira, treino e água. Leitura feita com [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0); nada é enviado para servidor.
- **Assistente de dúvidas:** um chat dentro do app que responde sobre como usar o app, treino, alimentação, esteira, água, bioimpedância e saúde, usando os dados da própria pessoa (meta de calorias, proteína, água, esteira). Funciona sem internet. Para sinais de alerta (dor no peito, desmaio) orienta procurar atendimento, e não recomenda anabolizantes nem práticas perigosas.
- **Foto da tabela nutricional:** a pessoa fotografa a tabela da embalagem; o app lê no próprio celular (OCR com [Tesseract.js](https://tesseract.projectnaptha.com/), Apache 2.0) a porção, as calorias e a proteína, inclusive no modelo novo de tabela (100 g e porção). Ela informa quanto comeu e o app calcula e lança no diário, guardando o produto para usar de novo. Uma ilustração animada em 3 passos ensina a achar a tabela, tirar a foto e para que ela serve.
- **Vídeo de introdução:** na primeira vez que abre, um vídeo animado de 1 minuto (10 cenas, com pausar, voltar e pular) explica como usar o app inteiro. Dá para rever pelo botão "Vídeo: como usar o app".
- **Funciona sem internet:** na primeira vez que a pessoa abre o link, o app salva tudo no aparelho (cerca de 10 MB, uma vez só). Depois disso ele abre e funciona normalmente sem internet, inclusive as animações 3D e as fotos. Também dá para instalar como aplicativo na tela inicial.
- **Séries, dicas e progresso:** cada exercício mostra o número de séries e uma dica de execução. O progresso fica salvo no próprio celular.

<p align="center"><img src="prints/04_exercicios.jpg" width="820" alt="Exemplos de exercícios em 3D"></p>

## Como usar no dia a dia

1. Abra o link no celular uma vez com internet e espere aparecer "Pronto para usar sem internet". Se quiser, toque em "Instalar app" (Android) ou use Compartilhar → "Adicionar à Tela de Início" (iPhone). A partir daí ele funciona até na academia sem sinal.
2. Toque no músculo marcado como **PRÓXIMO**.
3. Veja a animação e faça as séries. Marque as séries tocando nas bolinhas.
4. Toque em **Próximo exercício** até chegar em **TERMINEI ✓**.
5. O app leva você direto para o próximo músculo da ordem.
6. Quando o ciclo acabar, ele recomeça sozinho.

Um músculo cinza já foi treinado. Se quiser refazer um músculo fora da ordem, toque nele para liberar de novo.

<p align="center"><img src="prints/05_grupos.png" width="820" alt="Imagens de capa de cada grupo muscular"></p>

## Como funciona por dentro

| Parte | O que faz |
|---|---|
| `index.html` | Telas do app, ordem de treino, ciclo e progresso salvo (`localStorage`) |
| `poses.js` | Posição inicial e final de cada um dos 72 exercícios, pegadas e aparelhos |
| `fig.js` | Motor de poses: ângulos das articulações, cinemática inversa e limites anatômicos (cotovelo e joelho não dobram para o lado errado) |
| `viewer3d.js` | Visualizador 3D com three.js: esqueleto de 163 ossos, mãos com dedos, pesos e aparelhos, brilho (bloom) e rótulos |
| `muscles.js` | 24 partes musculares e quais delas cada exercício trabalha |
| `sw.js` e `manifest.webmanifest` | Modo sem internet: salvam o app no aparelho na primeira visita e permitem instalar na tela inicial |
| `bodydata.js` | Corpo 3D (53 mil vértices) com as áreas de cada músculo marcadas |
| `ferramentas/` | Scripts usados para gerar o corpo, conferir as poses e renderizar as imagens |

Algumas verificações automáticas usadas no projeto:

- `ferramentas/check.js` confere que nenhuma pose tem articulação em posição impossível.
- Os testes de tela com Playwright conferem o fluxo completo: abrir o músculo, terminar, ver o card cinza e recomeçar o ciclo.

### Rodar no computador

```bash
git clone https://github.com/dida0982/treino-por-musculo.git
cd treino-por-musculo
python -m http.server 8000
# abra http://localhost:8000 no navegador
```

## Tecnologias e créditos (tudo gratuito)

- [three.js](https://threejs.org/) (MIT): renderização 3D.
- [MakeHuman](http://www.makehumancommunity.org/) (CC0): malha e esqueleto do corpo humano.
- [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0): leitura da foto da tabela nutricional.
- [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0): leitura do PDF da bioimpedância.
- [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público): lista de exercícios e fotos reais.
- HTML, CSS e JavaScript puro, sem framework. Python foi usado nas ferramentas de geração.

## Próximos passos

- Vídeos com acabamento mais realista, gerados por IA local (ComfyUI + Wan 2.2), respeitando a temperatura do PC.
- Mais aparelhos detalhados e mais exercícios por músculo.

---

Feito por **Guilherme Barros** · Backend + IA
