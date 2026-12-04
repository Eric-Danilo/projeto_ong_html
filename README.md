# 🐾 Projeto Patinhas

Site institucional de uma ONG de proteção animal, feito com HTML, CSS e JavaScript puro (sem frameworks).

Nesta etapa, o site ganhou interatividade com JavaScript: o conteúdo e o estilo da página passam a ser alterados dinamicamente a partir de cliques, envios de formulário, digitação e rolagem, além de consumir dados de APIs externas.

## Funcionalidades escolhidas

### 1. Conversor de doações e calculadora de impacto (AwesomeAPI)

**Onde fica:** seção "Conversor e Impacto da Doação", logo abaixo de "Doações".

**Como funciona:**
- O usuário digita um valor em Real (BRL), ou clica em uma das opções de doação (R$ 25, 50, 100 ou 200), que preenche o campo automaticamente.
- Ao carregar a página, o JavaScript faz uma requisição (`fetch`) à [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas) e busca a cotação atual de USD e EUR em relação ao BRL.
- As cotações aparecem na tela de forma estruturada (moeda, valor, variação do dia e horário da atualização).
- Conforme o usuário digita, o valor é convertido para Dólar ou Euro, mostrando quanto a ONG receberia em moeda internacional.
- A **calculadora de impacto** mostra o que o valor doado pode fazer (ex.: "5 animais alimentados por um mês"). Os custos usados (R$ 25 de ração, R$ 50 de vacina, R$ 200 de castração) são **ilustrativos** e ficam na constante `IMPACTO` do `script.js`.
- Se a API estiver fora do ar, a página mostra uma mensagem de erro e um botão "Tentar de novo".

### 2. Formulário "Seja um Voluntário" com validação em tempo real e ViaCEP

**Onde fica:** seção "Seja um Voluntário".

**Como funciona:**
- Cada campo é validado **enquanto o usuário digita**: nome e sobrenome, e-mail válido, telefone (com máscara), senha com no mínimo 8 caracteres, confirmação de senha, CEP, endereço e aceite dos termos.
- Campos inválidos ficam com borda vermelha e mensagem de erro; campos corretos ficam com borda verde (o JS adiciona/remove classes CSS).
- Um medidor mostra a força da senha.
- Ao digitar um CEP completo, o JS consulta a [ViaCEP](https://viacep.com.br/) e **preenche automaticamente** rua, bairro, cidade e UF. Se o CEP não existir ou a API falhar, o usuário é avisado e pode preencher manualmente.
- No envio, o formulário é validado por completo. Se tudo estiver certo, uma mensagem de agradecimento é inserida na página (a senha nunca é exibida nem armazenada); se não, o foco vai para o primeiro campo com erro.

### 3. Mapa interativo da ONG (Leaflet + OpenStreetMap)

**Onde fica:** seção "Onde estamos".

**Como funciona:**
- O mapa é criado com a biblioteca [Leaflet](https://leafletjs.com/) usando os mapas do OpenStreetMap, com um marcador 🐾 e um popup com o nome e o endereço da ONG.
- **Centralizar na ONG:** volta o mapa para o marcador.
- **Distância até mim:** pede a localização do usuário (geolocalização do navegador), mostra a posição no mapa e calcula a distância em linha reta até a ONG (fórmula de Haversine).
- **Como chegar:** abre a rota no Google Maps.
- As coordenadas e o endereço ficam na constante `ONG` no início do `script.js`. Os valores atuais são de exemplo e devem ser trocados pelos reais.

## Outros recursos de JavaScript

- **Cliques:** botão "Doar" (mostra mensagem de agradecimento), opções de valor, botões do mapa e botão "Voltar ao topo".
- **Envio de formulário:** validação e mensagem de resultado no formulário de voluntário.
- **Rolagem de tela:** o botão "Voltar ao topo" aparece depois de rolar a página, e os links do menu rolam suavemente até a seção.
- **Dados externos:** AwesomeAPI (cotação) e ViaCEP (endereço).

## Estrutura do projeto

```
├── index.html     # estrutura da página
├── styles.css     # estilos (as novas seções ficam no final, dentro de .extra)
├── script.js      # toda a lógica em JavaScript
└── src/           # imagens
```

## Como executar

Basta abrir o `index.html` no navegador. É necessária conexão com a internet para as fontes, o mapa e as APIs. Se preferir, rode um servidor local, por exemplo:

```bash
python3 -m http.server 8000
```

e acesse `http://localhost:8000`.

## Tecnologias

HTML5 · CSS3 · JavaScript (ES6+) · [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas) · [ViaCEP](https://viacep.com.br/) · [Leaflet](https://leafletjs.com/) · [OpenStreetMap](https://www.openstreetmap.org/)
