/** Certificado de participação: página pública, sem script, pronta para imprimir ou salvar em PDF. */
import { ESTILO } from '../../../../shared/pagina/estilo.ts';
import { escapar, periodo } from '../../../../shared/pagina/texto.ts';
import type { Certificado } from '../../application/participacao.ts';

export function paginaDoCertificado(certificado: Certificado): string {
  const horas = certificado.horas === 1 ? '1 hora' : `${certificado.horas} horas`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Certificado · ${escapar(certificado.evento)} · Picote</title>
<style>${ESTILO}</style>
</head>
<body>
<main>
<p class="suave">Certificado de participação</p>
<h1>${escapar(certificado.nome)}</h1>
<p>participou de <strong>${escapar(certificado.evento)}</strong>, ${escapar(periodo(certificado.inicio, certificado.fim))}, com carga de ${horas}.</p>
<p class="suave">Organização: ${escapar(certificado.organizacao)}</p>
<p class="suave">Emitido pelo Picote a partir da entrada registrada na portaria. O endereço desta página confirma que o certificado é verdadeiro.</p>
</main>
</body>
</html>
`;
}
