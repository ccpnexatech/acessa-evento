/** Eventos em que a pessoa trabalha, com o que cada papel libera: o dia, o leitor e a capa. */
import { View } from 'react-native';
import { Bloco, Linha, Secao, Texto } from '@acessa-evento/ui';
import { periodoCurto } from '../../shared/formato';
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
      {eventos.map(({ slug, nome, papeis, ...evento }) => (
        <Bloco key={slug}>
          <View className="gap-1 px-5 pb-2 pt-[18px]">
            <Texto variante="titulo" accessibilityRole="header">{nome}</Texto>
            {[periodoCurto(evento.inicio, evento.fim), `Seus papéis: ${papeisPorExtenso(papeis)}.`, situacaoDoEvento(evento)].filter(Boolean).map((linha) => <Texto key={linha} variante="legenda" tom="suave">{linha}</Texto>)}
          </View>
          {podeLer(papeis) ? <Linha destacada icone="leitor" titulo="Abrir a portaria" rotulo={`Usar este celular como leitor: ${nome}`} onPress={() => onLeitor(slug)} /> : null}
          <Linha icone="numeros" titulo="Como está o dia" rotulo={`Chegou o dia: ${nome}`} onPress={() => onHoje(slug, podeLer(papeis))} />
          {onCapa && podeAdministrar(papeis) ? <Linha icone="camera" titulo="Foto da capa" rotulo={`Foto da capa: ${nome}`} onPress={() => onCapa(slug)} /> : null}
        </Bloco>
      ))}
    </Secao>
  );
}
