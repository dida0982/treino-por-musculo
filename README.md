# Treino por Músculo 💪

App de celular (web) para treinar e se cuidar em um lugar só:

- **treino por músculo** com fotos reais de cada exercício;
- **carga e repetições** salvas, com sugestão de carga;
- **dieta** com meta de calorias, diário, cardápio e foto da tabela nutricional;
- **água**, **esteira** e **bioimpedância em PDF**;
- **gráficos de evolução** da semana e do mês;
- **assistente com voz** para tirar dúvidas.

Tudo funciona sem internet depois da primeira vez.

🔗 **Ver o app funcionando:** https://dida0982.github.io/treino-por-musculo/

> Versão beta: o app ainda está em desenvolvimento.

<p align="center">
  <img src="prints/00_video_intro.png" width="200" alt="Vídeo animado de introdução">
  <img src="prints/01_inicio.png" width="200" alt="Tela inicial com a ordem de treino">
  <img src="prints/02_exercicio.png" width="200" alt="Exercício com fotos, séries, carga e repetições">
  <img src="prints/03_alimentacao.png" width="200" alt="Meta de calorias do dia e água">
</p>
<p align="center">
  <img src="prints/04_esteira.png" width="200" alt="Esteira com velocidade, inclinação e tempo">
  <img src="prints/05_evolucao.png" width="200" alt="Relatório de evolução do mês">
  <img src="prints/06_assistente.png" width="200" alt="Assistente de dúvidas">
</p>

## O que o app faz

### Treino
- **13 grupos musculares e 72 exercícios**, com **fotos reais** que se alternam mostrando o começo e o fim do movimento (toque para pausar). Cada exercício também mostra a parte do músculo trabalhada, as séries e a dica de execução.
- **Ordem de treino pronta**, dividida em dias. Os músculos grandes vêm antes dos pequenos, e o próximo aparece marcado como **PRÓXIMO**.
  - Dia 1, Empurrar: peito, ombros e tríceps.
  - Dia 2, Puxar: costas, trapézio, bíceps e antebraço.
  - Dia 3, Pernas: quadríceps, posterior, glúteos e panturrilha.
  - Dia 4, Core: lombar e abdômen.
- **Ciclo infinito**: ao tocar em **TERMINEI**, o músculo fica cinza. Quando os 13 terminam, tudo é liberado de novo e o app conta os ciclos.
- **Carga e repetições**: ajuste com − e +. Fica salvo com histórico e mini gráfico. O app **sugere a carga inicial** de cada exercício pelo peso, altura, sexo e tempo de treino da pessoa.

### Meus dados e bioimpedância
- Idade, peso, altura, sexo, objetivo e dias de treino. Os objetivos são **perder gordura**, **manter** ou **ganhar músculo seco**.
- Com as medidas de fita métrica, o app estima o IMC, a % de gordura (método da Marinha dos EUA) e a massa magra.
- **Bioimpedância em PDF** (InBody, Tanita, Omron e outros): o app lê no próprio aparelho o peso, a % de gordura, o músculo esquelético, a massa magra, a água, a gordura visceral e a taxa metabólica basal. Depois compara com o exame anterior e monta o plano: objetivo, dieta, esteira, treino e água.

### Alimentação e água
- **Meta do dia** de calorias e proteína, calculada pela fórmula de Mifflin-St Jeor (ou pela taxa metabólica da bioimpedância), pelos treinos e pelo objetivo. Um gráfico mostra quanto já comeu e quanto falta.
- **Diário**: escolha entre alimentos comuns ou digite as calorias.
- **📷 Foto da tabela nutricional**: o app lê a porção, as calorias e a proteína (inclusive na tabela nova, com 100 g e porção). A pessoa informa quanto comeu e ele calcula e lança no diário. Uma **ilustração animada em 3 passos** ensina a achar a tabela e tirar a foto.
- **Cardápio sugerido**: 3 opções de café da manhã, almoço, lanche e jantar, com porções ajustadas à meta.
- **Água**: meta em ml pelo peso e quanto falta até a hora de dormir, sempre num ritmo seguro.

### Esteira
- Meta de calorias para queimar de acordo com o objetivo e a gordura da pessoa.
- O app mostra **velocidade, inclinação e quantos minutos** para bater a meta (fórmulas do ACSM).
- Gráfico da semana.

### Minha evolução
- Relatório da **semana** (fecha no domingo) e do **mês**: dias treinados, volume (carga × repetições × séries), repetições, maior carga, comparação com o período anterior, evolução de cada exercício, média de calorias e esteira.
- Também mostra o **corpo no período**: peso, gordura, massa magra e cintura.

### Assistente com voz
- Chat que responde sobre o app, treino, dieta, esteira, água, bioimpedância e saúde, usando as metas da própria pessoa.
- Dá para **falar a pergunta** pelo microfone e **ouvir a resposta** em voz alta (voz em português do próprio celular).
- Em sinais de alerta (dor no peito, desmaio, ficar sem comer, anabolizantes), orienta procurar ajuda.

### Outros
- **Sua opinião sobre o app**: no fim da tela inicial, os clientes dão uma nota de 1 a 5, escolhem o tipo (sugestão, erro, ideia ou elogio) e escrevem. A mensagem chega no e-mail do desenvolvedor pelo [FormSubmit](https://formsubmit.co) (gratuito). Sem internet, ela fica guardada e é enviada depois.
- **Vídeo animado de introdução** (1 minuto, 10 cenas) na primeira vez que abre. Dá para rever pela tela inicial.
- **Funciona sem internet** e pode ser instalado na tela inicial (PWA).
- **Privacidade**: tudo fica salvo só no aparelho da pessoa. O PDF e as fotos são lidos no próprio celular.

## Como usar no dia a dia

1. Abra o link no celular com internet e espere aparecer "Pronto para usar sem internet". Se quiser, toque em "Instalar app" (Android) ou use Compartilhar → "Adicionar à Tela de Início" (iPhone).
2. Preencha **Meus dados** ou envie sua **bioimpedância**.
3. Treine seguindo o músculo marcado como **PRÓXIMO**, anotando carga e repetições.
4. Registre o que comeu, a água e a esteira ao longo do dia.
5. No domingo e no fim do mês, veja seus gráficos em **Minha evolução**.

## Como funciona por dentro

| Parte | O que faz |
|---|---|
| `index.html` | Todas as telas e a lógica do app (HTML, CSS e JavaScript puro, sem framework) |
| `img/` | Fotos reais dos exercícios (free-exercise-db, domínio público) |
| `poses.js`, `fig.js`, `muscles.js` | Dados dos exercícios (tipo de peso, pegada, músculos) |
| `sw.js`, `manifest.webmanifest` | Modo sem internet e instalação na tela inicial |
| `lib/pdf.min.js` | Leitura do PDF da bioimpedância |
| `lib/ocr/` | Leitura da foto da tabela nutricional (baixado só quando usado) |
| `ferramentas/` | Scripts de geração e teste (`template.html` gera o `index.html`) |
| `viewer3d.js`, `bodydata.js`, `thumbs/` | Visualizador 3D de uma versão anterior (guardado no repositório, não é mais usado nas telas) |

### Rodar no computador

```bash
git clone https://github.com/dida0982/treino-por-musculo.git
cd treino-por-musculo
python -m http.server 8000
# abra http://localhost:8000 no navegador
```

## Tecnologias e créditos (tudo gratuito)

- HTML, CSS e JavaScript puro; Python nas ferramentas.
- [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público): exercícios e fotos reais.
- [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0): leitura de PDF.
- [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0): leitura da foto da tabela nutricional.
- Web Speech API do navegador: ditado e leitura em voz alta.

## Aviso

As metas, estimativas e o plano automático são orientações gerais. Eles não substituem nutricionista, médico ou profissional de educação física.

---

Feito por **Guilherme Barros** · Backend + IA · [portfólio](https://dida0982.github.io/)
