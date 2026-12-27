# Treino por Músculo 💪

App de celular (web) para treinar e se cuidar em um lugar só:

- **7 tipos de treino** (corpo todo, ABC, ABCD, ABCDE e outros), com fotos reais de cada exercício;
- **timer de descanso** entre as séries e **tempo total** do treino;
- **92 alongamentos** com fotos, para 14 partes do corpo;
- **carga e repetições** salvas, com sugestão de carga;
- **dieta** com meta de calorias, diário, cardápio e foto da tabela nutricional;
- **água**, **esteira** e **bioimpedância em PDF**;
- **gráficos de evolução** da semana e do mês;
- **assistente com voz** para tirar dúvidas.

Tudo funciona sem internet depois da primeira vez.

🔗 **Ver o app funcionando:** https://dida0982.github.io/treino-por-musculo/

> Versão beta: o app ainda está em desenvolvimento.

## Prints do app

<p align="center">
  <img src="prints/01_inicio.png" width="200" alt="Tela inicial com o tipo de treino escolhido">
  <img src="prints/02_tipos_de_treino.png" width="200" alt="Escolha do tipo de treino, com a semana de cada um">
  <img src="prints/03_treinos_da_semana.png" width="200" alt="Treinos da semana, com o próximo marcado e aviso de descanso do músculo">
  <img src="prints/04_exercicio.png" width="200" alt="Exercício com fotos, tempo de treino e atalho para alongar">
</p>
<p align="center">
  <img src="prints/05_descanso.png" width="200" alt="Timer de 1 minuto de descanso entre as séries">
  <img src="prints/05_descanso_fim.png" width="200" alt="Fim do descanso: o cartão muda de cor e chama para a próxima série">
  <img src="prints/06_treino_concluido.png" width="200" alt="Treino concluído, com o tempo total">
  <img src="prints/10_alongamento.png" width="200" alt="Alongamentos por parte do corpo">
</p>
<p align="center">
  <img src="prints/11_alongar_peito.png" width="200" alt="Alongamento de peito com fotos e contagem de 20 segundos">
  <img src="prints/07_alimentacao.png" width="200" alt="Meta de calorias do dia e água">
  <img src="prints/08_esteira.png" width="200" alt="Esteira com velocidade, inclinação e tempo">
  <img src="prints/09_evolucao.png" width="200" alt="Relatório de evolução do mês">
</p>
<p align="center">
  <img src="prints/12_assistente.png" width="200" alt="Assistente de dúvidas">
  <img src="prints/00_video_intro.png" width="200" alt="Vídeo animado de introdução">
</p>

## O que o app faz

### Treino
- **13 grupos musculares e 72 exercícios**, com **fotos reais** que se alternam mostrando o começo e o fim do movimento (toque para pausar). Cada exercício também mostra a parte do músculo trabalhada, as séries e a dica de execução.
- **7 tipos de treino.** A pessoa escolhe pela quantidade de dias que consegue treinar e pode trocar quando quiser, sem perder o histórico:

  | Tipo | Dias por semana | Exercícios por dia | Cada músculo na semana |
  |---|---|---|---|
  | Corpo todo (AB) | 2 a 3 | 7 | 2 a 3 vezes |
  | ABC: empurrar, puxar e pernas | 3 | 7 | 1 vez |
  | ABCD: dois músculos por dia | 4 | 6 a 7 | 1 vez |
  | Superior e inferior | 4 | 6 a 7 | 2 vezes |
  | ABCDE: uma parte do corpo por dia | 5 | 6 a 7 | 1 vez |
  | Empurrar, puxar, pernas + superior e inferior | 5 | 6 a 7 | 2 vezes |
  | Completo por músculo (13 músculos) | 4 | 11 a 21 | 1 vez |

- **Aviso de descanso do músculo**: o app olha o que foi treinado e avisa quando um músculo grande ainda não completou 2 dias de descanso.
- **Ciclo infinito**: ao tocar em **TERMINEI**, o treino fica cinza e o próximo aparece marcado. Quando todos terminam, tudo é liberado de novo.
- **Descanso entre as séries**: timer de 1 minuto com contagem grande. No fim, o cartão muda de cor, toca um som e mostra a próxima série.
- **Tempo de treino**: a pessoa toca em Iniciar e, no final, em Parar. O app mostra quanto durou, as séries e os exercícios do dia e a comparação com o treino anterior. Continua contando mesmo se o app for fechado.
- **Carga e repetições**: ajuste com − e +. Fica salvo com histórico e mini gráfico. O app **sugere a carga inicial** de cada exercício pelo peso, altura, sexo e tempo de treino da pessoa.

### Alongamento
- **92 alongamentos em 14 partes do corpo** (peito, ombros, tríceps, costas, pescoço, bíceps, antebraço, quadríceps, posterior, virilha, glúteos, panturrilha, lombar e abdômen), com fotos do começo e do fim e a explicação de como fazer.
- Cada um mostra se é **em movimento** (bom antes do treino), **parado** ou **em dupla** (melhores depois).
- **Contagem de 20 segundos**, que avisa a hora de trocar de lado.
- Na tela do treino, um atalho leva aos alongamentos dos músculos do dia.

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
3. Escolha seu **tipo de treino** e siga o treino marcado como **PRÓXIMO**. Toque em **Iniciar** para contar o tempo, anote carga e repetições e use o **descanso de 1 minuto** entre as séries.
4. Alongue os músculos do dia em **Alongamento**.
5. Registre o que comeu, a água e a esteira ao longo do dia.
6. No domingo e no fim do mês, veja seus gráficos em **Minha evolução**.

## Como funciona por dentro

| Parte | O que faz |
|---|---|
| `index.html` | Todas as telas e a lógica do app (HTML, CSS e JavaScript puro, sem framework) |
| `img/` | Fotos reais dos exercícios (free-exercise-db, domínio público) |
| `img/along/` | Fotos dos alongamentos: um arquivo por parte do corpo, uma linha por alongamento |
| `poses.js`, `fig.js`, `muscles.js` | Dados dos exercícios (tipo de peso, pegada, músculos) |
| `sw.js`, `manifest.webmanifest` | Modo sem internet e instalação na tela inicial |
| `lib/pdf.min.js` | Leitura do PDF da bioimpedância |
| `lib/ocr/` | Leitura da foto da tabela nutricional (baixado só quando usado) |
| `ferramentas/` | Scripts de geração e teste (`template.html` gera o `index.html`; `alongamentos.txt` e `alongamentos.py` geram a seção de alongamento) |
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
- [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público): exercícios, alongamentos e fotos reais.
- [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0): leitura de PDF.
- [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0): leitura da foto da tabela nutricional.
- Web Speech API do navegador: ditado e leitura em voz alta.

## Base dos treinos

- [ACSM, diretriz de treino de força de 2026](https://acsm.org/resistance-training-guideline/): séries por semana e frequência.
- [Ramos-Campo e colegas, 2024](https://pubmed.ncbi.nlm.nih.gov/38595233/): treino dividido e de corpo inteiro com o mesmo volume.
- [Tempo de recuperação após o treino, 2017](https://pubmed.ncbi.nlm.nih.gov/28965198/): descanso do músculo.
- [Nunes e colegas, 2021](https://pubmed.ncbi.nlm.nih.gov/32077380/): ordem dos exercícios.
- [ACSM, flexibilidade](https://www.acsm.org/blog-detail/acsm-certified-blog/2021/03/18/stretching-and-flexibility-guidelines-update) e [Chaabene e colegas, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6895680): alongamento.

## Aviso

Os treinos, os alongamentos, as metas, as estimativas e o plano automático são orientações gerais. Eles não substituem nutricionista, médico ou profissional de educação física.

---

Feito por **Guilherme Barros** · Backend + IA · [portfólio](https://dida0982.github.io/)
