/**
 * Adaptadores Postgres das portas do módulo conta. Cada operação abre a
 * própria transação com o contexto mínimo que a RLS exige (ADR 0002).
 */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { Auditoria, RegistrosAcesso, RepositorioCodigos, RepositorioPessoas, RepositorioSessoes } from '../../application/portas.ts';

const bytes = (b: Uint8Array): Buffer => Buffer.from(b.buffer, b.byteOffset, b.byteLength);

export function repositorioCodigos(banco: Banco): RepositorioCodigos {
  return {
    async contarDesde(emailHash, desde) {
      const [linha] = await banco.transacao({}, (executor) =>
        executor.consultar<{ total: string }>('select count(*) as total from codigo_acesso where email_hash = $1 and criado_em >= $2', [bytes(emailHash), desde]));
      return Number(linha?.total ?? 0);
    },
    async salvar(d) {
      await banco.transacao({}, (executor) =>
        executor.consultar('insert into codigo_acesso (email_hash, codigo_hash, expira_em) values ($1, $2, $3)', [bytes(d.emailHash), bytes(d.codigoHash), d.expiraEm]));
    },
    async ultimoNaoUsado(emailHash) {
      const [l] = await banco.transacao({}, (executor) =>
        executor.consultar<{ id: string; codigo_hash: Buffer; expira_em: Date; tentativas: number }>(
          `select id, codigo_hash, expira_em, tentativas from codigo_acesso
           where email_hash = $1 and usado_em is null order by criado_em desc, id desc limit 1`, [bytes(emailHash)]));
      return l ? { id: l.id, codigoHash: l.codigo_hash, expiraEm: l.expira_em, tentativas: l.tentativas } : null;
    },
    async registrarErro(id) {
      const [l] = await banco.transacao({}, (executor) =>
        executor.consultar<{ tentativas: number }>('update codigo_acesso set tentativas = least(tentativas + 1, 5) where id = $1 returning tentativas', [id]));
      return l?.tentativas ?? 0;
    },
    async marcarUsado(id) {
      await banco.transacao({}, (executor) => executor.consultar('update codigo_acesso set usado_em = now() where id = $1', [id]));
    },
  };
}

export function repositorioPessoas(banco: Banco): RepositorioPessoas {
  return {
    async idPorEmailHash(emailHash) {
      const [l] = await banco.transacao({}, (executor) => executor.consultar<{ id: string | null }>('select pessoa_por_email_hash($1) as id', [bytes(emailHash)]));
      return l?.id ?? null;
    },
    async criar(d) {
      await banco.transacao({ pessoaId: d.id }, (executor) =>
        executor.consultar('insert into pessoa (id, email_cifrado, email_hash) values ($1, $2, $3)', [d.id, bytes(d.emailCifrado), bytes(d.emailHash)]));
    },
    async obter(id) {
      const [l] = await banco.transacao({ pessoaId: id }, (executor) =>
        executor.consultar<{ id: string; email_cifrado: Buffer; nome_cracha: string | null; criada_em: Date; termos: string[] }>(
          `select p.id, p.email_cifrado, p.nome_cracha, p.criada_em,
                  coalesce(array_agg(c.versao_termos order by c.versao_termos) filter (where c.versao_termos is not null), '{}') as termos
           from pessoa p left join consentimento c on c.pessoa_id = p.id
           where p.id = $1 and p.excluida_em is null group by p.id`, [id]));
      return l ? { id: l.id, emailCifrado: l.email_cifrado, nomeCracha: l.nome_cracha, criadaEm: l.criada_em, termosAceitos: l.termos } : null;
    },
    async concluirPrimeiroAcesso(id, nome, versao) {
      await banco.transacao({ pessoaId: id }, async (executor) => {
        await executor.consultar('update pessoa set nome_cracha = $2 where id = $1', [id, nome]);
        await executor.consultar('insert into consentimento (pessoa_id, versao_termos) values ($1, $2) on conflict do nothing', [id, versao]);
      });
    },
    async dadosParaExportar(id) {
      return banco.transacao({ pessoaId: id }, async (executor) => ({
        consentimentos: await executor.consultar('select versao_termos as "versaoTermos", aceito_em as "aceitoEm" from consentimento where pessoa_id = $1 order by aceito_em', [id]),
        sessoes: await executor.consultar(
          'select criada_em as "criadaEm", ultimo_uso_em as "ultimoUsoEm", expira_em as "expiraEm", revogada_em as "revogadaEm" from sessao where pessoa_id = $1 order by criada_em', [id]),
        organizacao: await executor.consultar(
          'select e.nome as evento, m.papel, m.criado_em as "desde" from membro_organizacao m join evento e on e.id = m.evento_id where m.pessoa_id = $1', [id]),
        pedidos: await executor.consultar(
          `select e.nome as evento, t.nome as ingresso, p.valor_centavos as "valorCentavos", p.metodo, p.status,
                  p.cartao_final as "cartaoFinal", p.criado_em as "criadoEm"
           from pedido p join evento e on e.id = p.evento_id join tipo_ingresso t on t.id = p.tipo_ingresso_id
           where p.pessoa_id = $1 order by p.criado_em`, [id]),
        ingressos: await executor.consultar(
          'select e.nome as evento, i.emitido_em as "emitidoEm", i.cancelado_em as "canceladoEm" from ingresso i join evento e on e.id = i.evento_id where i.pessoa_id = $1', [id]),
        acessibilidade: await executor.consultar(
          'select e.nome as evento, a.recursos, a.apagar_apos as "apagarApos" from pedido_acessibilidade a join evento e on e.id = a.evento_id where a.pessoa_id = $1', [id]),
        // Área do organizador (ADRs 0025 a 0028): o que passou a existir sobre a pessoa também sai na exportação.
        organizacoes: await executor.consultar(
          'select o.nome as organizacao, m.papel, m.criado_em as "desde" from organizacao_membro m join organizacao o on o.id = m.organizacao_id where m.pessoa_id = $1', [id]),
        credenciais: await executor.consultar(
          `select e.nome as evento, c.categoria::text as categoria, c.emitida_em as "emitidaEm", c.revogada_em as "revogadaEm", c.motivo
           from credencial c join evento e on e.id = c.evento_id where c.pessoa_id = $1 order by c.emitida_em`, [id]),
        meiaEntrada: await executor.consultar(
          `select e.nome as evento, m.motivo, m.declarada_em as "declaradaEm", m.resultado, m.apagar_apos as "apagarApos"
           from elegibilidade_meia m join evento e on e.id = m.evento_id where m.pessoa_id = $1`, [id]),
        parceiros: await executor.consultar(
          `select e.nome as evento, coalesce(pa.nome_fantasia, pa.razao_social) as parceiro, m.papel, m.criado_em as "desde"
           from membro_parceiro m join parceiro_evento pe on pe.id = m.parceiro_evento_id join parceiro pa on pa.id = pe.parceiro_id
           join evento e on e.id = m.evento_id where m.pessoa_id = $1`, [id]),
        favoritos: await executor.consultar(
          'select a.titulo from favorito f join atividade a on a.id = f.atividade_id where f.pessoa_id = $1', [id]),
      }));
    },
    async excluir(id) {
      await banco.transacao({ pessoaId: id }, (executor) => executor.consultar('delete from pessoa where id = $1', [id]));
    },
  };
}

export function repositorioSessoes(banco: Banco): RepositorioSessoes {
  return {
    async criar(d) {
      await banco.transacao({ pessoaId: d.pessoaId }, (executor) =>
        executor.consultar('insert into sessao (pessoa_id, token_hash, expira_em) values ($1, $2, $3)', [d.pessoaId, bytes(d.tokenHash), d.expiraEm]));
    },
    async validar(tokenHash) {
      const [l] = await banco.transacao({}, (executor) =>
        executor.consultar<{ sessao_id: string; pessoa_id: string }>('select sessao_id, pessoa_id from sessao_validar($1)', [bytes(tokenHash)]));
      return l ? { sessaoId: l.sessao_id, pessoaId: l.pessoa_id } : null;
    },
    async revogar(pessoaId, sessaoId) {
      await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar('update sessao set revogada_em = now() where id = $1 and revogada_em is null', [sessaoId]));
    },
  };
}

export function auditoriaPostgres(banco: Banco): Auditoria {
  return {
    async registrar(e) {
      await banco.transacao(e.atorId ? { pessoaId: e.atorId } : {}, (executor) =>
        executor.consultar('insert into auditoria (ator_id, acao, dados) values ($1, $2, $3)', [e.atorId, e.acao, e.dados ?? {}]));
    },
  };
}

/**
 * Registros de acesso do Marco Civil (ADR 0040). A entrada sempre grava; o uso grava
 * uma vez por pessoa, IP e dia (UTC), lembrado em memória para não escrever a cada requisição.
 * Reiniciar a API só repete um registro do dia, o que não faz mal.
 */
export function registrosAcessoPostgres(banco: Banco, agora: () => Date = () => new Date()): RegistrosAcesso {
  const vistos = new Set<string>();
  let dia = '';
  return {
    async registrar(r) {
      const hoje = agora().toISOString().slice(0, 10);
      if (hoje !== dia) {
        vistos.clear();
        dia = hoje;
      }
      const chave = `${r.pessoaId}|${r.ip}`;
      if (r.evento === 'uso' && vistos.has(chave)) return;
      await banco.transacao({ pessoaId: r.pessoaId }, (executor) => executor.consultar('select registrar_acesso($1, $2::inet, $3)', [r.pessoaId, r.ip, r.evento]));
      // Só depois de gravar: se o banco falhar, a próxima requisição tenta de novo.
      vistos.add(chave);
    },
  };
}
