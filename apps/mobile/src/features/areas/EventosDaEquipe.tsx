/** Eventos em que a pessoa trabalha, com o que cada papel libera: o dia, o leitor e a capa. */
import { Botao, Secao } from '@acessa-evento/ui';
import { periodoCurto } from '../../shared/formato';
import { CartaoDeArea } from './CartaoDeArea';
import { papeisPorExtenso, podeAdministrar, podeLer, situacaoDoEvento } from './modelo';
import type { EventoOrganizado } from './modelo';

export interface AcoesDoEvento {
  /** `leitor`: o papel da pessoa permite usar o celular como leitor (relatório F5). */
  readonly onHoje: (slug: string, leitor: boolean) => void;
  readonly onLeitor: (slug: string) => void;
  /** Foto da capa, para quem administra o evento (ADR 0048). */
  readonly onCapa?: (slug: string) => void;
}

export function EventosDaEquipe({ eventos, onHoje, onLeitor, onCapa }: AcoesDoEvento & { readonly eventos: readonly EventoOrganizado[] }) {
  if (!eventos.length) return null;
  return (
    <Secao titulo="Eventos em que você trabalha">
      {eventos.map((evento) => (
        <CartaoDeArea key={evento.slug} titulo={evento.nome} linhas={[periodoCurto(evento.inicio, evento.fim), `Seus papéis: ${papeisPorExtenso(evento.papeis)}.`, situacaoDoEvento(evento)]}>
          <Botao rotulo={`Chegou o dia: ${evento.nome}`} onPress={() => onHoje(evento.slug, podeLer(evento.papeis))} />
          {podeLer(evento.papeis) ? <Botao variante="secundario" rotulo={`Usar este celular como leitor: ${evento.nome}`} onPress={() => onLeitor(evento.slug)} /> : null}
          {onCapa && podeAdministrar(evento.papeis) ? <Botao variante="secundario" icone="camera" rotulo={`Foto da capa: ${evento.nome}`} onPress={() => onCapa(evento.slug)} /> : null}
        </CartaoDeArea>
      ))}
    </Secao>
  );
}
