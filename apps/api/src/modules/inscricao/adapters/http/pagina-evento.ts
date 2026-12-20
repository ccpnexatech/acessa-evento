/**
 * Página pública do evento (ADR 0047): o link que a pessoa compartilha pelo
 * celular. Mostra nome, datas, local e acessibilidade, traz as etiquetas Open
 * Graph para a prévia no WhatsApp e um botão que abre o evento no app.
 * HTML puro, sem script; todo texto que vem do banco passa por `escapar`.
 */
import type { DetalheEvento, RecursoEvento } from '../../domain/inscricao.ts';

/** Esquema do app (apps/mobile/app.json). */
export const ESQUEMA_APP = 'acessaevento';

const NOME_RECURSO: Readonly<Record<RecursoEvento, string>> = {
  libras: 'Intérprete de Libras',
  legenda: 'Legenda ao vivo',
  audiodescricao: 'Audiodescrição',
  acesso_sem_degraus: 'Acesso sem degraus',
};

export function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** "1 a 3 de julho de 2026", como no app. As datas chegam como AAAA-MM-DD. */
export function periodo(inicio: string, fim: string): string {
  const f = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...o }).format(new Date(`${d}T12:00:00Z`));
  const completo: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  if (inicio === fim) return f(inicio, completo);
  if (inicio.slice(0, 4) !== fim.slice(0, 4)) return `${f(inicio, completo)} a ${f(fim, completo)}`;
  return inicio.slice(0, 7) === fim.slice(0, 7)
    ? `${f(inicio, { day: 'numeric' })} a ${f(fim, completo)}`
    : `${f(inicio, { day: 'numeric', month: 'long' })} a ${f(fim, completo)}`;
}

/** Resumo de uma linha para a prévia do link. */
export function resumoDoEvento(e: DetalheEvento): string {
  const partes = [periodo(e.inicio, e.fim), e.local];
  if (e.recursosOferecidos.length) partes.push(`Com ${e.recursosOferecidos.map((r) => NOME_RECURSO[r].toLowerCase()).join(', ')}`);
  return partes.join(' · ');
}

const ESTILO = [
  // Cartela padrão do kit (chave "petroleo"), claro e escuro, gerada por packages/ui/src/cor/gerar.ts.
  ':root{color-scheme:light dark;--fundo:#f4f7f8;--texto:#0b1315;--suave:#5c6567;--marca:#0a5c69;--sobre:#ffffff}',
  '@media (prefers-color-scheme:dark){:root{--fundo:#090e0f;--texto:#edf3f4;--suave:#98a0a2;--marca:#7ec4d3;--sobre:#090e0f}}',
  '*{box-sizing:border-box}body{margin:0;background:var(--fundo);color:var(--texto);font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
  'main{max-width:560px;margin:0 auto;padding:24px 20px 48px}',
  'img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px}',
  'h1{font-size:2.2rem;line-height:1.15;letter-spacing:-.02em;margin:24px 0 8px}',
  'p{margin:0 0 12px}.suave{color:var(--suave)}',
  'ul{padding-left:1.2em;margin:0 0 24px}h2{font-size:1.2rem;margin:24px 0 8px}',
  '.botao{display:block;text-align:center;background:var(--marca);color:var(--sobre);font-weight:700;text-decoration:none;padding:16px;border-radius:999px;min-height:56px;margin-top:24px}',
  '.botao:focus-visible{outline:3px solid var(--texto);outline-offset:3px}',
].join('');

export function paginaDoEvento(e: DetalheEvento): string {
  const nome = escapar(e.nome);
  const resumo = escapar(resumoDoEvento(e));
  const linkApp = `${ESQUEMA_APP}://evento/${encodeURIComponent(e.slug)}`;
  const capa = e.capaUrl && e.capaDescricao ? { url: escapar(e.capaUrl), alt: escapar(e.capaDescricao) } : null;
  const og = [
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="pt_BR">`,
    `<meta property="og:site_name" content="Acessa Evento">`,
    `<meta property="og:title" content="${nome}">`,
    `<meta property="og:description" content="${resumo}">`,
    ...(capa ? [`<meta property="og:image" content="${capa.url}">`, `<meta property="og:image:alt" content="${capa.alt}">`] : []),
    `<meta name="twitter:card" content="${capa ? 'summary_large_image' : 'summary'}">`,
  ].join('\n');
  const recursos = e.recursosOferecidos.length
    ? `<ul>${e.recursosOferecidos.map((r) => `<li>${escapar(NOME_RECURSO[r])}</li>`).join('')}</ul>`
    : '<p class="suave">A organização ainda não informou.</p>';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${nome} · Acessa Evento</title>
<meta name="description" content="${resumo}">
${og}
<style>${ESTILO}</style>
</head>
<body>
<main>
${capa ? `<img src="${capa.url}" alt="${capa.alt}">` : ''}
<h1>${nome}</h1>
<p>${escapar(periodo(e.inicio, e.fim))}</p>
<p class="suave">${escapar(e.local)}</p>
${e.organizacao ? `<p class="suave">Organização: ${escapar(e.organizacao)}</p>` : ''}
${e.descricao ? `<p>${escapar(e.descricao)}</p>` : ''}
<h2>Acessibilidade oferecida</h2>
${recursos}
<a class="botao" href="${escapar(linkApp)}">Abrir no app Acessa Evento</a>
</main>
</body>
</html>
`;
}

export function paginaSemEvento(): string {
  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Evento não encontrado · Acessa Evento</title><style>${ESTILO}</style></head>
<body><main><h1>Evento não encontrado</h1><p class="suave">O link pode ter mudado, ou o evento saiu do ar.</p></main></body>
</html>
`;
}
