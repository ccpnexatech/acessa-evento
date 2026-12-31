/**
 * Página pública do evento (ADR 0047): o link que a pessoa compartilha pelo
 * celular. Mostra nome, datas, local e acessibilidade, traz as etiquetas Open
 * Graph para a prévia no WhatsApp e um botão que abre o evento no app.
 * HTML puro, sem script; todo texto que vem do banco passa por `escapar`.
 */
import type { DetalheEvento } from '../../domain/inscricao.ts';
import { ESTILO } from '../../../../shared/pagina/estilo.ts';
import { capaDo, etiquetasOpenGraph, listaDeRecursos } from './partes-da-pagina.ts';
import { ESQUEMA_APP, escapar, periodo, resumoDoEvento } from './texto-do-evento.ts';

export { ESQUEMA_APP, escapar, periodo, resumoDoEvento } from './texto-do-evento.ts';

/** Quem abre um link antigo precisa saber logo que o evento mudou. */
const avisoDaSituacao = (evento: DetalheEvento): string =>
  ({ confirmado: '', adiado: '<p><strong>Mudou de dia. A data abaixo é a nova.</strong></p>', cancelado: '<p><strong>Este evento foi cancelado.</strong></p>' })[evento.situacao ?? 'confirmado'];

export function paginaDoEvento(evento: DetalheEvento): string {
  const nome = escapar(evento.nome);
  const resumo = escapar(resumoDoEvento(evento));
  const linkApp = `${ESQUEMA_APP}://evento/${encodeURIComponent(evento.slug)}`;
  const capa = capaDo(evento);
  const etiquetas = etiquetasOpenGraph(nome, resumo, capa);
  const recursos = listaDeRecursos(evento);
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${nome} · Picote</title>
<meta name="description" content="${resumo}">
${etiquetas}
<style>${ESTILO}</style>
</head>
<body>
<main>
${capa ? `<img src="${capa.url}" alt="${capa.alt}">` : ''}
<h1>${nome}</h1>
${avisoDaSituacao(evento)}
<p>${escapar(periodo(evento.inicio, evento.fim))}</p>
<p class="suave">${escapar(evento.local)}</p>
${evento.organizacao ? `<p class="suave">Organização: ${escapar(evento.organizacao)}</p>` : ''}
${evento.descricao ? `<p>${escapar(evento.descricao)}</p>` : ''}
<h2>Acessibilidade oferecida</h2>
${recursos}
<a class="botao" href="${escapar(linkApp)}">Abrir no app Picote</a>
</main>
</body>
</html>
`;
}

export function paginaSemEvento(): string {
  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Evento não encontrado · Picote</title><style>${ESTILO}</style></head>
<body><main><h1>Evento não encontrado</h1><p class="suave">O link pode ter mudado, ou o evento saiu do ar.</p></main></body>
</html>
`;
}
