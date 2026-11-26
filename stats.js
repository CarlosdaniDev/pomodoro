'use strict';

/* ─────────────────────────────────────────
   FUNÇÕES PURAS (estatísticas e regras do timer)
   Nada aqui mexe na tela nem no localStorage: recebem dados e devolvem um
   resultado. É isso que permite testar com o Node (pasta tests/) sem
   navegador. No navegador ficam em window.PomodoroStats; no Node, em
   module.exports.
───────────────────────────────────────── */
(function (root) {
    const TASK_MAX = 60;

    /* Tira espaços sobrando e limita o tamanho do texto da tarefa. */
    function normalizeTask(text) {
        return String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, TASK_MAX);
    }

    /* counts[0] = hoje, counts[1] = ontem, ... (sessões por dia).
       Dias seguidos com pelo menos 1 sessão. Se hoje ainda está zerado, a
       sequência não quebra: conta a partir de ontem (o dia não acabou). */
    function calcStreak(counts) {
        const start = counts[0] > 0 ? 0 : 1;
        let streak = 0;
        for (let i = start; i < counts.length; i++) {
            if (counts[i] > 0) streak++;
            else break;
        }
        return streak;
    }

    /* Dia com mais sessões. Em caso de empate, vale o mais recente. */
    function calcBestDay(counts) {
        let best = { count: 0, daysAgo: 0 };
        counts.forEach((count, daysAgo) => {
            if (count > best.count) best = { count, daysAgo };
        });
        return best;
    }

    /* Média só dos dias em que houve sessão (dia zerado não puxa a média). */
    function calcAveragePerActiveDay(counts) {
        const active = counts.filter((count) => count > 0);
        if (!active.length) return 0;
        return active.reduce((sum, count) => sum + count, 0) / active.length;
    }

    function formatMinutes(total) {
        const h = Math.floor(total / 60);
        const m = total % 60;
        if (!h) return `${m}min`;
        return m ? `${h}h ${m}min` : `${h}h`;
    }

    /* Soma tempo e quantidade por tarefa, só das sessões a partir de `since`
       (ms). Agrupa sem diferenciar maiúsculas e mostra o texto como foi
       escrito da primeira vez. Ordena do maior tempo para o menor. */
    function groupByTask(sessions, since) {
        const groups = new Map();
        sessions.filter((s) => s.t >= since).forEach((s) => {
            const key = s.task.toLowerCase();
            const group = groups.get(key) || { name: s.task || 'Sem tarefa', minutes: 0, count: 0 };
            group.minutes += s.min;
            group.count++;
            groups.set(key, group);
        });
        return [...groups.values()].sort((a, b) => b.minutes - a.minutes);
    }

    /* Segundos que faltam até endTime, sempre pelo relógio real e
       arredondando para cima (00:00 só aparece quando acabou mesmo). */
    function remainingSeconds(endTime, now) {
        return Math.ceil((endTime - now) / 1000);
    }

    /* Depois de concluir a sessão de número `completedCount`, qual pausa vem:
       a cada 4 sessões, pausa longa. */
    function nextBreakType(completedCount) {
        return completedCount > 0 && completedCount % 4 === 0 ? 'long' : 'short';
    }

    const api = {
        TASK_MAX,
        normalizeTask,
        calcStreak,
        calcBestDay,
        calcAveragePerActiveDay,
        formatMinutes,
        groupByTask,
        remainingSeconds,
        nextBreakType
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.PomodoroStats = api;
})(this);
