'use strict';

/* Testes das funções puras do stats.js.
   Rodam com o test runner que já vem no Node (sem instalar nada):
       npm test        (ou: node --test) */
const test = require('node:test');
const assert = require('node:assert/strict');

const {
    TASK_MAX,
    normalizeTask,
    calcStreak,
    calcBestDay,
    calcAveragePerActiveDay,
    formatMinutes,
    groupByTask,
    remainingSeconds,
    nextBreakType
} = require('../stats.js');

test('normalizeTask: limpa espaços e limita o tamanho', () => {
    assert.equal(normalizeTask('  estudar    Banco   de Dados  '), 'estudar Banco de Dados');
    assert.equal(normalizeTask(null), '');
    assert.equal(normalizeTask(undefined), '');
    assert.equal(normalizeTask(42), '42');
    assert.equal(normalizeTask('a'.repeat(100)).length, TASK_MAX);
});

test('calcStreak: conta dias seguidos a partir de hoje', () => {
    // [hoje, ontem, anteontem, ...]
    assert.equal(calcStreak([2, 3, 1, 0, 5]), 3);
});

test('calcStreak: hoje zerado não quebra a sequência de ontem para trás', () => {
    assert.equal(calcStreak([0, 4, 6, 2, 0, 3]), 3);
});

test('calcStreak: hoje e ontem zerados dão sequência 0', () => {
    assert.equal(calcStreak([0, 0, 5, 5]), 0);
});

test('calcStreak: sem histórico nenhum', () => {
    assert.equal(calcStreak([]), 0);
    assert.equal(calcStreak([0, 0, 0]), 0);
});

test('calcBestDay: pega o dia com mais sessões', () => {
    assert.deepEqual(calcBestDay([1, 4, 6, 2]), { count: 6, daysAgo: 2 });
});

test('calcBestDay: empate fica com o dia mais recente', () => {
    assert.deepEqual(calcBestDay([0, 5, 2, 5]), { count: 5, daysAgo: 1 });
});

test('calcBestDay: tudo zerado', () => {
    assert.deepEqual(calcBestDay([0, 0, 0]), { count: 0, daysAgo: 0 });
});

test('calcAveragePerActiveDay: ignora os dias zerados', () => {
    assert.equal(calcAveragePerActiveDay([0, 4, 6, 2, 0, 3]), 15 / 4);
    assert.equal(calcAveragePerActiveDay([0, 0]), 0);
});

test('formatMinutes: minutos e horas', () => {
    assert.equal(formatMinutes(0), '0min');
    assert.equal(formatMinutes(25), '25min');
    assert.equal(formatMinutes(60), '1h');
    assert.equal(formatMinutes(85), '1h 25min');
    assert.equal(formatMinutes(300), '5h');
});

test('groupByTask: junta maiúsculas/minúsculas e ordena pelo tempo', () => {
    const sessions = [
        { t: 100, min: 25, task: 'Inglês' },
        { t: 200, min: 25, task: 'inglês' },
        { t: 300, min: 50, task: 'Banco de Dados' },
        { t: 400, min: 25, task: 'Inglês' }
    ];
    assert.deepEqual(groupByTask(sessions, 0), [
        { name: 'Inglês', minutes: 75, count: 3 }, // nome como foi escrito da 1ª vez
        { name: 'Banco de Dados', minutes: 50, count: 1 }
    ]);
});

test('groupByTask: sessão sem texto vira "Sem tarefa"', () => {
    const result = groupByTask([{ t: 1, min: 25, task: '' }], 0);
    assert.deepEqual(result, [{ name: 'Sem tarefa', minutes: 25, count: 1 }]);
});

test('groupByTask: só conta sessões a partir da data pedida', () => {
    const sessions = [
        { t: 100, min: 25, task: 'antiga' },
        { t: 500, min: 25, task: 'nova' }
    ];
    assert.deepEqual(groupByTask(sessions, 500), [{ name: 'nova', minutes: 25, count: 1 }]);
    assert.deepEqual(groupByTask([], 0), []);
});

test('remainingSeconds: arredonda para cima pelo relógio real', () => {
    const now = 1_000_000;
    assert.equal(remainingSeconds(now + 1500 * 1000, now), 1500);
    assert.equal(remainingSeconds(now + 1500, now), 2);   // 1,5s ainda mostra 00:02
    assert.equal(remainingSeconds(now + 1, now), 1);      // 1ms ainda não é 00:00
    assert.equal(remainingSeconds(now, now), 0);
    assert.ok(remainingSeconds(now - 5000, now) <= 0);   // passou do fim (aba em segundo plano)
});

test('nextBreakType: pausa longa a cada 4 sessões', () => {
    assert.equal(nextBreakType(1), 'short');
    assert.equal(nextBreakType(3), 'short');
    assert.equal(nextBreakType(4), 'long');
    assert.equal(nextBreakType(5), 'short');
    assert.equal(nextBreakType(8), 'long');
    assert.equal(nextBreakType(0), 'short');
});
