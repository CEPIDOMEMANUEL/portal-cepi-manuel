// Dados de exemplo para horários
const dadosHorarios = {
    "6º Ano A": {
        1: [
            { h: "07:30", m: "Matemática", p: "Marcos" },
            { h: "08:20", m: "Português", p: "Cláudia" },
            { h: "09:10", m: "História", p: "João" }
        ],
        2: [
            { h: "07:30", m: "Ciências", p: "Helena" },
            { h: "08:20", m: "Inglês", p: "Laura" }
        ],
        3: [{ h: "07:30", m: "Artes", p: "Ricardo" }],
        4: [{ h: "07:30", m: "Ed. Física", p: "Bruno" }],
        5: [{ h: "07:30", m: "Geografia", p: "Sílvia" }]
    },
    "9º Ano A": {
        1: [
            { h: "07:30", m: "Física", p: "Roberto" },
            { h: "08:20", m: "Química", p: "Ana" }
        ]
    }
};

let turmaAtual = "";
let diaAtual = 1;

function irPara(pagina) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + pagina).classList.add('active');
    
    if(pagina === 'home') {
        document.getElementById('header-title').innerText = "CEPI DOM EMANUEL";
        document.getElementById('header-subtitle').innerText = "Portal do Aluno 2026";
    }
}

function abrirHorario(turma) {
    turmaAtual = turma;
    document.getElementById('titulo-turma').innerText = "Horário: " + turma;
    document.getElementById('header-title').innerText = turma;
    document.getElementById('header-subtitle').innerText = "Cronograma Semanal";
    
    mudarDia(1, document.querySelector('.btn-dia'));
    irPara('horario');
}

function mudarDia(dia, btn) {
    diaAtual = dia;
    
    // UI Update
    document.querySelectorAll('.btn-dia').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const lista = document.getElementById('lista-aulas');
    lista.innerHTML = "";

    const aulas = (dadosHorarios[turmaAtual] && dadosHorarios[turmaAtual][dia]) || [];

    if(aulas.length === 0) {
        lista.innerHTML = "<p style='color: #94a3b8; font-size: 14px;'>Sem aulas registadas para este dia.</p>";
        return;
    }

    aulas.forEach(aula => {
        const item = document.createElement('div');
        item.className = 'aula-item';
        item.innerHTML = `
            <div style="width: 60px; font-weight: bold; color: #64748b;">${aula.h}</div>
            <div style="flex: 1; font-weight: 600;">${aula.m}</div>
            <div style="color: #94a3b8; font-size: 12px;">${aula.p}</div>
        `;
        lista.appendChild(item);
    });
}

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    // Certifica que a página home está ativa
    if (document.getElementById('page-home')) {
        irPara('home');
    }
});

/* ====== MURAL DINÂMICO COM GOOGLE SHEETS ====== */

const PLANILHA_ID = '13V-1d6BePeiX_oUCmIUR3SKmLa9UXYXKXdEpYAyceCM';
const URL_PLANILHA = `https://opensheet.elk.sh/${PLANILHA_ID}/1`;

// Função para carregar recados da planilha
async function carregarRecados() {
    try {
        console.log('📡 Carregando recados da planilha...');
        
        const response = await fetch(URL_PLANILHA);
        if (!response.ok) throw new Error('Erro ao carregar planilha');
        
        const recados = await response.json();
        console.log(`✅ ${recados.length} recados carregados`);
        
        // Atualiza o mural COM FILTRO
        atualizarMural(mostrarRecadosInteligentes(recados));
        
    } catch (error) {
        console.error('❌ Erro ao carregar recados:', error);
        usarRecadosPadrao();
    }
}

// Função para atualizar o HTML com os recados - CORRIGIDA
function atualizarMural(recados) {
    const container = document.querySelector('#page-home .section-card:first-child');
    if (!container) {
        console.log('Container do mural não encontrado');
        return;
    }
    
    // Remove recados antigos
    const recadosAntigos = container.querySelectorAll('.recado');
    recadosAntigos.forEach(r => r.remove());
    
    // Adiciona cada recado novo
    recados.forEach(recado => {
        const divRecado = document.createElement('div');
        divRecado.className = `recado ${recado.Urgente === 'SIM' ? 'urgente' : ''}`;
        
        divRecado.innerHTML = `
            <strong>${recado.Título || ''}</strong>
            <div style="font-size: 13px; margin-top: 5px;">
                ${recado.Mensagem || ''}
            </div>
            <div style="font-size: 12px; color: #64748b; margin-top: 8px;">
                <i class="fas fa-calendar"></i> ${recado.Data || ''} 
                <i class="fas fa-tag" style="margin-left: 10px;"></i> ${recado.Tipo || ''}
                ${recado.Turmas && recado.Turmas !== 'Todas' ? 
                    `<i class="fas fa-users" style="margin-left: 10px;"></i> ${recado.Turmas}` : ''}
            </div>
        `;
        
        container.appendChild(divRecado);
    });
    
    // Se não houver recados
    if (recados.length === 0) {
        const semRecados = document.createElement('div');
        semRecados.className = 'recado';
        semRecados.innerHTML = '<em>Nenhum recado no momento. Volte mais tarde!</em>';
        container.appendChild(semRecados);
    }
}

// Função de filtro - MOVIDA PARA FORA do event listener
function mostrarRecadosInteligentes(recados) {
    // 1. Remove linhas vazias
    const recadosValidos = recados.filter(r => 
        r.Data && r.Data.trim() && 
        r.Título && r.Título.trim()
    );
    
    // 2. Ordena do MAIS RECENTE para o MAIS ANTIGO
    const ordenados = recadosValidos.sort((a, b) => {
        try {
            const [diaA, mesA, anoA] = a.Data.split('/').map(Number);
            const [diaB, mesB, anoB] = b.Data.split('/').map(Number);
            
            const dataA = new Date(anoA, mesA - 1, diaA);
            const dataB = new Date(anoB, mesB - 1, diaB);
            
            return dataB - dataA; // Mais recente primeiro
        } catch {
            return 0;
        }
    });
    
    // 3. Pega apenas os 5 MAIS RECENTES
    const ultimosCinco = ordenados.slice(0, 5);
    
    // 4. Ordena para exibição: MAIS ANTIGO primeiro
    return ultimosCinco.reverse();
}

// Fallback: recados padrão
function usarRecadosPadrao() {
    const recadosPadrao = [
        {
            Data: '15/03/2024',
            Tipo: 'Reunião',
            Título: 'Reunião de Pais',
            Mensagem: 'Próxima quarta-feira às 19h.',
            Urgente: 'SIM',
            Turmas: 'Todas'
        },
        {
            Data: '16/03/2024',
            Tipo: 'Evento',
            Título: 'Feira de Ciências',
            Mensagem: 'Inscrições abertas até dia 15/05.',
            Urgente: 'NÃO',
            Turmas: '6º ao 9º Ano'
        }
    ];
    
    atualizarMural(mostrarRecadosInteligentes(recadosPadrao));
}

// Event listener CORRIGIDO
document.addEventListener('DOMContentLoaded', function() {
    // Código original
    if (document.getElementById('page-home')) {
        irPara('home');
    }
    
    // Novo: Carrega os recados
    setTimeout(carregarRecados, 500);
    
    // Atualiza a cada 10 minutos
    setInterval(carregarRecados, 10 * 60 * 1000);
});