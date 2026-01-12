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

   