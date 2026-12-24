# CurrencyPulse

Conversor de moedas que mostra o valor convertido e o “pulso” da cotação: se ela subiu, caiu ou ficou estável em relação a cerca de 30 dias antes.

**[Acessar a aplicação](https://marquesdevbr.github.io/currencypulse/)**

![Tela inicial do CurrencyPulse](docs/screenshot.png)

## Objetivo

Transformar um exercício de JavaScript do DevClub em um projeto de portfólio com identidade própria e cotações reais.

## Funcionalidades

- Conversão entre real (BRL), dólar (USD), euro (EUR) e libra (GBP)
- Inversão das moedas
- Valores rápidos: 50, 100 e 500
- Variação da cotação em cerca de 30 dias, com linha animada
- Botão para copiar o resultado
- Data da cotação e formatação monetária
- Mensagens de carregamento e de erro, além de validação dos campos
- Layout responsivo

## Tecnologias

- HTML5 semântico
- CSS3: variáveis, Flexbox, Grid, media queries e animações
- JavaScript puro: eventos, `if/else`, `innerHTML`, `fetch`, `async/await` e `try/catch`
- Google Fonts: Sora e Inter

## Como executar

```bash
git clone https://github.com/marquesdevbr/currencypulse.git
```

Abra a pasta no VS Code e inicie com a extensão Live Server (**Go Live**). É preciso ter internet para consultar as cotações.

## Estrutura

```
index.html
css/style.css
js/script.js
assets/              logo e bandeiras em SVG
docs/screenshot.png
```

## Cotações

Os dados vêm da [API Frankfurter](https://frankfurter.dev/), gratuita e sem chave.

- Cotação atual: `GET https://api.frankfurter.dev/v2/rate/{origem}/{destino}`
- Cotação anterior: o mesmo endereço, com `?date=AAAA-MM-DD`

São **taxas de referência**, atualizadas periodicamente (em geral, nos dias úteis), e não cotações em tempo real. A API combina dados de bancos centrais e outras autoridades monetárias.

## Limitações conhecidas

- Os valores não incluem IOF, tarifas nem spread de bancos ou casas de câmbio.
- A linha do pulso indica a direção da variação; não é um gráfico histórico.
- Há somente quatro moedas e não há modo offline.
- A API limita requisições em excesso.

## Testes

Testes manuais feitos pelo autor no Chrome: conversão com a API, carregamento das bandeiras, console, responsividade e as funcionalidades de pulso, cópia e valores rápidos.

## Próximas melhorias

- Gráfico com o histórico da cotação
- Mais moedas
- Testes automatizados

## Créditos

- Exercício e referência funcional: DevClub, professor Rodolfo Mori
- Cotações: Frankfurter
- Desenvolvido por [marquesdevbr](https://github.com/marquesdevbr), com apoio de IA (Claude) na mentoria e no código
