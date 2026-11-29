<div align="center">

# 💌 Convite 2

**A versão turbinada do [Convite Romântico](https://github.com/RyanBragajr/convite-romantico): envelope que abre, contrato com assinatura, ingresso, agenda, previsão do tempo e muito mais.**

<a href="https://ryanbragajr.github.io/convite-2/">
  <img src="https://img.shields.io/badge/ABRIR%20O%20CONVITE-e8457a?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Abrir o convite">
</a>
<a href="https://ryanbragajr.github.io/convite-2/criar.html">
  <img src="https://img.shields.io/badge/CRIE%20O%20SEU-7c4dff?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Crie o seu convite">
</a>

🔗 **https://ryanbragajr.github.io/convite-2/**

<br>

<img src="docs/preview.jpg" width="200" alt="Envelope fechado na abertura">&nbsp;
<img src="docs/04-contrato.jpg" width="200" alt="Contrato com assinatura">&nbsp;
<img src="docs/06-ingresso.jpg" width="200" alt="Ingresso do encontro">&nbsp;
<img src="docs/07-volta-escuro.jpg" width="200" alt="Contagem regressiva no modo escuro">

<br><br>

![HTML](https://img.shields.io/badge/HTML-e34f26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572b6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![Sem frameworks](https://img.shields.io/badge/sem%20frameworks-ffd6e3?style=flat-square)
![Feito com Claude Code](https://img.shields.io/badge/feito%20com-Claude%20Code-d97757?style=flat-square)

</div>

---

## ✨ Como funciona

| # | Tela | O que acontece |
|:-:|---|---|
| 1 | 💌 **Envelope** | Um envelope de verdade: a aba abre, o selo some e a carta sobe |
| 2 | 😅 **Carregando coragem…** | Barra de carregamento de mentirinha que **trava em 67%** de nervoso |
| 3 | 🥺 **A pergunta** | O "Não" foge, o "Sim" cresce e a **carinha reage**: 😍 perto do Sim, 😭 quando o Não foge |
| 4 | 😳 **Reação** | "Espera… você disse SIM mesmo??" |
| 5 | 🗓️ **Quando** | Dia + período ou horário, com a **previsão do tempo** do dia escolhido |
| 6 | 🎟️ **Programa** | Cinema, piquenique, esportes, jogar… (pode marcar vários) |
| 7 | 🍽️ **Comida** | Pizza, japonês, açaí… (pode marcar vários) |
| 8 | 📜 **Contrato** | Termos e condições engraçados + **assinatura com o dedo** |
| 9 | 🥰 **É um encontro!** | Contagem regressiva, resumo, dica do tempo, WhatsApp, **ingresso** e **agenda** |

### 🎁 E ainda tem

- 🔊 **Sons e vibração** gerados pelo próprio código (sem música com direito autoral), com botão de mudo.
- 🌙 **Modo escuro com noite estrelada:** os corações viram estrelas piscando e passa uma estrela cadente de vez em quando.
- 🎟️ **Ingresso do encontro:** uma imagem estilo ingresso de cinema, com picote, assinatura e código de barras, pra salvar ou compartilhar.
- 📅 **Salvar na agenda:** Google Agenda ou arquivo `.ics` (iPhone, Outlook…), com lembrete 2 horas antes.
- 🥰 **"Oi de novo!":** quem abre o link depois de responder vê a contagem regressiva em vez de responder tudo outra vez.
- ✍️ **[Crie o seu convite](https://ryanbragajr.github.io/convite-2/criar.html):** qualquer pessoa troca os textos, programas, comidas e a cor, e gera o próprio link sem saber programar.
- 🙈 **Página 404 fofa:** *"Essa página sumiu… igual eu quando você me olha"*.
- 🔔 **Aviso no seu celular** (opcional, vem desligado): notificação pelo app ntfy quando a pessoa abre, diz sim, fecha o plano ou recusa.

<details>
<summary><b>📸 Ver mais telas</b></summary>
<br>
<div align="center">
<img src="docs/02-coragem.jpg" width="200" alt="Carregando coragem">&nbsp;
<img src="docs/03-pergunta.jpg" width="200" alt="Pergunta com a carinha chorando e o Não fugindo">&nbsp;
<img src="docs/09-quando-clima.jpg" width="200" alt="Escolha do dia com a previsão do tempo">
<br><br>
<img src="docs/05-final.jpg" width="240" alt="Final com dica do tempo e atalhos">&nbsp;
<img src="docs/08-ingresso-escuro.jpg" width="240" alt="Ingresso no modo escuro">
</div>
</details>

### 🔒 Privacidade

- Nenhum número de telefone fica no código. O botão do WhatsApp abre o app e **a própria pessoa escolhe o contato**.
- O plano fica salvo **só no celular de quem respondeu** (pra mostrar a contagem quando voltar).
- Os convites do "Crie o seu" guardam tudo **depois do `#` do link**, então nada passa por servidor.
- A previsão do tempo consulta o [Open-Meteo](https://open-meteo.com/) (grátis, sem cadastro).

---

## 🎨 Personalizar

Tudo que aparece na tela fica em **[`js/config.js`](js/config.js)**.

| Quero mudar… | Onde |
|---|---|
| Meu nome (vai na mensagem e na agenda) | `seuNome` |
| Cores e modo escuro | `cores`, `tema` |
| Sons e vibração | `som` |
| Estrelas no modo escuro | `estrelas` (`false` = deixa os corações) |
| Envelope da abertura | `abertura.envelope` |
| Frases do "carregando coragem" | `coragem.etapas` |
| Carinhas que reagem | `pergunta.emojiSim`, `emojiNao`, `emojiCansado` |
| Cláusulas do contrato | `contrato.clausulas` |
| Cidade da previsão do tempo | `clima.cidade`, `latitude`, `longitude` |
| Horário usado na agenda pra cada período | `agenda.horarios` |
| Textos do ingresso | `ingresso` |
| Contagem regressiva | `contagem` |
| Aviso no seu celular | `aviso` (veja abaixo) |
| Desligar uma tela inteira | `ativa: false` |

<details>
<summary><b>🔔 Como ligar o aviso no celular</b></summary>
<br>

1. Instale o app **ntfy** (Android ou iPhone).
2. Toque em **+** e assine um canal com um nome difícil de adivinhar (ex.: `convite-xyz-82k1q`).
3. No `js/config.js`, coloque esse nome em `aviso.topico` e mude `aviso.ativo` para `true`.

⚠️ Como o repositório é público, quem ler o código vê o nome do canal e poderia ler os avisos ou mandar avisos falsos.
</details>

---

## 💻 Rodar no seu PC

```bash
python -m http.server 5500
```

e abra http://localhost:5500

## 🚀 Atualizar o site publicado

```bash
git add .
git commit -m "muda textos do convite"
git push
```

Em 1 ou 2 minutos o link já mostra a versão nova.

---

## 📁 Estrutura

```
convite-2/
├── index.html      → o convite
├── criar.html      → "Crie o seu convite"
├── 404.html        → página de erro fofa
├── css/style.css   → visual (cores, animações, modo escuro, celular)
├── js/config.js    → ⭐ textos, opções e cores
├── js/app.js       → telas e lógica
├── js/link.js      → link personalizado do "Crie o seu"
├── js/som.js       → sons e vibração
├── js/clima.js     → previsão do tempo
├── js/agenda.js    → Google Agenda e .ics
├── js/ingresso.js  → desenho do ingresso
└── docs/           → prints usados neste README
```

---

## 📜 Créditos

Criado por **Braguinha** ([@RyanBragajr](https://github.com/RyanBragajr)), a partir do [Convite Romântico](https://github.com/RyanBragajr/convite-romantico).

Quer usar pra chamar alguém pra sair? Pode e deve 😄 Só **mantenha os créditos**: o rodapé *"feito com 💖 por Braguinha"* no site e o arquivo [LICENSE](LICENSE). E se der certo, me conta! 💌

<div align="center">
<br>
Feito com 💖 por <a href="https://github.com/RyanBragajr"><b>Braguinha</b></a>
</div>
