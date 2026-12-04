const ONG = {
    nome: 'Projeto Patinhas',
    endereco: 'Rua Hercílio Regino Souza, s/n — Cajazeiras/PB',
    lat: -6.88892588052836, 
    lng: -38.56383445206629
};

// Custos usados na calculadora de impacto (valores ilustrativos, em R$).
const IMPACTO = [
    { icone: '🍖', singular: 'animal alimentado por um mês', plural: 'animais alimentados por um mês', acao: 'alimentar 1 animal por um mês', custo: 25 },
    { icone: '💉', singular: 'animal vacinado', plural: 'animais vacinados', acao: 'vacinar 1 animal', custo: 50 },
    { icone: '✂️', singular: 'castração realizada', plural: 'castrações realizadas', acao: 'custear 1 castração', custo: 200 }
];

/* ---------- Utilidades ---------- */

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const formatarMoeda = (v, m) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: m }).format(v);

function escapar(texto) {
    const d = document.createElement('div');
    d.textContent = texto;
    return d.innerHTML;
}

const inputValor = $('#valor_brl');
const selectMoeda = $('#moeda_destino');
const saidaConversao = $('#resultado_conversao');
const saidaImpacto = $('#resultado_impacto');

let cotacoes = { USD: null, EUR: null }; // quanto vale 1 unidade em reais

async function buscarCotacoes() {
    const caixa = $('#cotacoes');
    try {
        const resp = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL');
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const dados = await resp.json();

        cotacoes.USD = parseFloat(dados.USDBRL.bid);
        cotacoes.EUR = parseFloat(dados.EURBRL.bid);

        caixa.innerHTML = ['USDBRL', 'EURBRL'].map(par => {
            const d = dados[par];
            const v = parseFloat(d.pctChange);
            return `<span class="cotacao"><strong>${escapar(d.code)}</strong> ${brl.format(parseFloat(d.bid))}
                <span class="${v >= 0 ? 'sobe' : 'desce'}">${v >= 0 ? '▲' : '▼'} ${Math.abs(v).toFixed(2)}%</span></span>`;
        }).join('') + `<br><small>Atualizado em ${escapar(dados.USDBRL.create_date)} · AwesomeAPI</small>`;
    } catch (erro) {
        console.warn('Falha ao buscar cotações:', erro);
        caixa.innerHTML = '<p class="erro_api">Não foi possível carregar as cotações agora.</p>' +
            '<button type="button" id="btn_recarregar">Tentar de novo</button>';
        $('#btn_recarregar').addEventListener('click', () => {
            caixa.innerHTML = '<p>Carregando cotações…</p>';
            buscarCotacoes();
        });
    }
    atualizarConversao();
}

function lerValor() {
    const v = parseFloat(inputValor.value);
    return Number.isFinite(v) && v > 0 ? v : null;
}

function atualizarConversao() {
    const valor = lerValor();
    const moeda = selectMoeda.value;

    if (valor === null) {
        saidaConversao.textContent = inputValor.value === '' ? 'Informe um valor para converter.' : 'Digite um valor maior que zero.';
        saidaImpacto.innerHTML = '<p>Informe um valor ao lado ou escolha uma opção em Doações.</p>';
        return;
    }

    saidaConversao.innerHTML = cotacoes[moeda] === null
        ? 'Aguardando cotação…'
        : `${brl.format(valor)} ≈ <strong>${formatarMoeda(valor / cotacoes[moeda], moeda)}</strong>`;

    saidaImpacto.innerHTML = '<ul>' + IMPACTO.map(i => {
        const qtd = Math.floor(valor / i.custo);
        const frase = qtd === 0
            ? `Faltam ${brl.format(i.custo - valor)} para ${i.acao}`
            : `<strong>${qtd}</strong> ${qtd === 1 ? i.singular : i.plural}`;
        return `<li>${i.icone} ${frase}</li>`;
    }).join('') + '</ul>';
}

inputValor.addEventListener('input', atualizarConversao);
selectMoeda.addEventListener('change', atualizarConversao);

// Escolher um valor nas opções de doação preenche o conversor
$$('input[name="opcao"]').forEach(radio => {
    radio.addEventListener('change', () => {
        inputValor.value = radio.value;
        atualizarConversao();
    });
});

// Botão "Doar" (continua limpando o formulário como antes, mas agora agradece)
$('.doacao button').addEventListener('click', () => {
    const msg = $('#msg_doacao');
    const marcado = $('input[name="opcao"]:checked');
    if (!marcado) {
        msg.className = 'mensagem erro_msg';
        msg.textContent = 'Escolha um valor para doar.';
        return;
    }
    msg.className = 'mensagem ok_msg';
    msg.textContent = `Obrigado! 🐾 Para concluir sua doação de ${brl.format(Number(marcado.value))}, use o e-mail ou os telefones da seção Nossos Contatos.`;
});

const formVol = $('#form_voluntario');

const regras = {
    nome: v => v.trim().split(/\s+/).filter(p => p.length > 1).length >= 2 || 'Informe nome e sobrenome.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Digite um e-mail válido (ex.: nome@dominio.com).',
    telefone: v => /^\d{10,11}$/.test(v.replace(/\D/g, '')) || 'Digite DDD + número (10 ou 11 dígitos).',
    disponibilidade: v => v !== '' || 'Escolha uma opção.',
    senha: v => v.length >= 8 || 'A senha precisa ter pelo menos 8 caracteres.',
    senha2: v => (v !== '' && v === $('#senha').value) || 'As senhas não coincidem.',
    cep: v => /^\d{8}$/.test(v.replace(/\D/g, '')) || 'CEP deve ter 8 dígitos.',
    numero: v => v.trim() !== '' || 'Informe o número.',
    logradouro: v => v.trim().length >= 3 || 'Informe a rua.',
    bairro: v => v.trim().length >= 2 || 'Informe o bairro.',
    cidade: v => v.trim().length >= 2 || 'Informe a cidade.',
    uf: v => /^[A-Za-z]{2}$/.test(v.trim()) || 'Use a sigla com 2 letras.',
    termos: (v, campo) => campo.checked || 'É necessário concordar para continuar.'
};

function validarCampo(campo) {
    const resultado = regras[campo.id](campo.value, campo);
    const ok = resultado === true;
    const aviso = $(`[data-erro-para="${campo.id}"]`);
    campo.classList.toggle('invalido', !ok);
    campo.classList.toggle('valido', ok);
    campo.setAttribute('aria-invalid', String(!ok));
    if (aviso) aviso.textContent = ok ? '' : resultado;
    return ok;
}

// Valida enquanto o usuário digita (depois que ele mexeu no campo)
formVol.addEventListener('input', (e) => {
    const c = e.target;
    if (!(c.id in regras)) return;
    c.dataset.tocado = '1';
    validarCampo(c);
    if (c.id === 'senha') {
        atualizarForca(c.value);
        if ($('#senha2').dataset.tocado) validarCampo($('#senha2'));
    }
});
formVol.addEventListener('change', (e) => {
    if (e.target.id in regras) { e.target.dataset.tocado = '1'; validarCampo(e.target); }
});
formVol.addEventListener('focusout', (e) => {
    if ((e.target.id in regras) && e.target.dataset.tocado) validarCampo(e.target);
});

function atualizarForca(senha) {
    let pontos = 0;
    if (senha.length >= 8) pontos++;
    if (/[A-Z]/.test(senha) && /[a-z]/.test(senha)) pontos++;
    if (/\d/.test(senha)) pontos++;
    if (/[^A-Za-z0-9]/.test(senha)) pontos++;
    const barra = $('#barra_forca');
    barra.style.width = (pontos * 25) + '%';
    barra.style.background = ['transparent', '#d9534f', '#f0ad4e', '#9acd32', '#3d8a1e'][pontos];
}

// Máscaras
$('#telefone').addEventListener('input', (e) => {
    let d = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 10) d = d.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
    else if (d.length > 6) d = d.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    else if (d.length > 2) d = d.replace(/^(\d{2})(\d{0,5}).*/, '($1) $2');
    else if (d.length) d = '(' + d;
    e.target.value = d;
});

const campoCep = $('#cep');
campoCep.addEventListener('input', (e) => {
    let d = e.target.value.replace(/\D/g, '').slice(0, 8);
    if (d.length > 5) d = d.slice(0, 5) + '-' + d.slice(5);
    e.target.value = d;
    if (d.replace('-', '').length === 8) buscarCep(d.replace('-', ''));
});

// ViaCEP: preenche rua, bairro, cidade e UF
async function buscarCep(cep) {
    const aviso = $('[data-erro-para="cep"]');
    aviso.textContent = 'Buscando endereço…';
    try {
        const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const d = await resp.json();
        if (d.erro) {
            campoCep.classList.add('invalido');
            aviso.textContent = 'CEP não encontrado. Preencha o endereço manualmente.';
            return;
        }
        Object.entries({ logradouro: d.logradouro, bairro: d.bairro, cidade: d.localidade, uf: d.uf }).forEach(([id, valor]) => {
            const c = $('#' + id);
            c.value = valor || '';
            c.dataset.tocado = '1';
            if (valor) validarCampo(c);
        });
        aviso.textContent = '';
        validarCampo(campoCep);
        $('#numero').focus();
    } catch (erro) {
        console.warn('Falha no ViaCEP:', erro);
        aviso.textContent = 'Não foi possível consultar o CEP agora. Preencha manualmente.';
    }
}

formVol.addEventListener('submit', (e) => {
    e.preventDefault();
    const campos = $$('input, select', formVol).filter(c => c.id in regras);
    campos.forEach(c => c.dataset.tocado = '1');
    const invalidos = campos.filter(c => !validarCampo(c));
    const saida = $('#resultado_voluntario');

    if (invalidos.length) {
        saida.className = 'mensagem erro_msg';
        saida.textContent = `Corrija ${invalidos.length} campo(s) destacado(s) para continuar.`;
        invalidos[0].focus();
        return;
    }

    const v = Object.fromEntries(campos.map(c => [c.id, c.value]));
    saida.className = 'mensagem ok_msg';
    // A senha nunca é exibida nem guardada
    saida.innerHTML = `<strong>Obrigado, ${escapar(v.nome.trim().split(/\s+/)[0])}! 🐾</strong><br>
        Recebemos seu cadastro e entraremos em contato por <em>${escapar(v.email)}</em>.<br>
        <small>${escapar(v.logradouro)}, ${escapar(v.numero)} — ${escapar(v.bairro)}, ${escapar(v.cidade)}/${escapar(v.uf.toUpperCase())} · Disponibilidade: ${escapar(v.disponibilidade)}</small>`;
    formVol.reset();
    campos.forEach(c => { delete c.dataset.tocado; c.classList.remove('valido', 'invalido'); });
    atualizarForca('');
});


function distanciaKm(lat1, lon1, lat2, lon2) { // Haversine
    const rad = x => x * Math.PI / 180;
    const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(a));
}

function iniciarMapa() {
    const alvo = $('#mapa_ong');
    const info = $('#info_mapa');
    $('#link_rota').href = `https://www.google.com/maps/dir/?api=1&destination=${ONG.lat},${ONG.lng}`;

    if (typeof L === 'undefined') {
        alvo.innerHTML = '<p class="erro_api">Não foi possível carregar o mapa. Verifique sua conexão.</p>';
        return;
    }

    const mapa = L.map(alvo, { scrollWheelZoom: false }).setView([ONG.lat, ONG.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; Colaboradores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);

    const icone = L.divIcon({ className: 'marcador_patinha', html: '🐾', iconSize: [34, 34], iconAnchor: [17, 30], popupAnchor: [0, -28] });
    const marcador = L.marker([ONG.lat, ONG.lng], { icon: icone }).addTo(mapa)
        .bindPopup(`<strong>${ONG.nome}</strong><br>${ONG.endereco}`).openPopup();

    
    mapa.on('click', () => mapa.scrollWheelZoom.enable());
    mapa.on('mouseout', () => mapa.scrollWheelZoom.disable());

    $('#btn_centralizar').addEventListener('click', () => {
        mapa.flyTo([ONG.lat, ONG.lng], 16);
        marcador.openPopup();
    });

    let marcadorUsuario = null;
    $('#btn_minha_loc').addEventListener('click', () => {
        if (!navigator.geolocation) {
            info.className = 'mensagem erro_msg';
            info.textContent = 'Seu navegador não permite geolocalização.';
            return;
        }
        info.className = 'mensagem';
        info.textContent = 'Obtendo sua localização…';
        navigator.geolocation.getCurrentPosition(pos => {
            const { latitude, longitude } = pos.coords;
            const km = distanciaKm(latitude, longitude, ONG.lat, ONG.lng);
            if (marcadorUsuario) mapa.removeLayer(marcadorUsuario);
            marcadorUsuario = L.circleMarker([latitude, longitude], { radius: 8, color: '#1a73e8', fillOpacity: .8 })
                .addTo(mapa).bindPopup('Você está aqui');
            mapa.fitBounds([[latitude, longitude], [ONG.lat, ONG.lng]], { padding: [40, 40] });
            info.className = 'mensagem ok_msg';
            info.textContent = `Você está a aproximadamente ${km.toFixed(1).replace('.', ',')} km do Projeto Patinhas (em linha reta).`;
        }, () => {
            info.className = 'mensagem erro_msg';
            info.textContent = 'Não foi possível obter sua localização (permissão negada ou indisponível).';
        }, { timeout: 10000 });
    });

    // Evita mapa cinza quando iniciado fora da tela
    new IntersectionObserver((entradas, obs) => {
        if (entradas[0].isIntersecting) { mapa.invalidateSize(); obs.disconnect(); }
    }).observe(alvo);
}



function iniciarRolagem() {
    const topo = $('#btn_topo');
    window.addEventListener('scroll', () => { topo.hidden = window.scrollY < 400; }, { passive: true });
    topo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Rolagem suave nos links do menu
    $('.barra_navegacao').addEventListener('click', (e) => {
        const a = e.target.closest('a');
        const destino = a && $(a.getAttribute('href'));
        if (destino) { e.preventDefault(); destino.scrollIntoView({ behavior: 'smooth' }); }
    });
}

/* ---------- Início ---------- */
buscarCotacoes();
iniciarMapa();
iniciarRolagem();
