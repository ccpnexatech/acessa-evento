/** Um dia da lista: o título e os ingressos dos eventos, um aberto por vez. */
import { View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { EntradaNaLista, Titulo } from '@acessa-evento/ui';
import { CartaoEvento } from './CartaoEvento';
import type { GrupoDoDia as Grupo } from './porDia';
import { contagemDeEventos } from './vitrine';

export interface AcoesDaLista {
  /** Endereço do evento com o resumo aberto. */
  readonly aberto: string | null;
  readonly selecionado?: string | undefined;
  readonly comIngresso: ReadonlySet<string>;
  readonly aoAlternar: (slug: string) => void;
  readonly aoAbrir: (slug: string) => void;
  readonly aoVerIngresso: (slug: string) => void;
}

export function GrupoDoDia({ grupo, hoje, acoes, aoMedir }: { readonly grupo: Grupo; readonly hoje: string; readonly acoes: AcoesDaLista; readonly aoMedir: (evento: LayoutChangeEvent) => void }) {
  return (
    <View onLayout={aoMedir} className="gap-[18px]" accessibilityRole="list" accessibilityLabel={`${grupo.titulo}, ${contagemDeEventos(grupo.eventos.length)}`}>
      <View className="pt-2"><Titulo nivel="secao">{grupo.titulo}</Titulo></View>
      {grupo.eventos.map((evento, indice) => (
        <EntradaNaLista key={evento.id} indice={indice}>
          <CartaoEvento evento={evento} hoje={hoje} aberto={acoes.aberto === evento.slug} vai={acoes.comIngresso.has(evento.slug)} selecionado={acoes.selecionado === evento.slug}
            onAlternar={() => acoes.aoAlternar(evento.slug)} onAbrir={() => acoes.aoAbrir(evento.slug)} onVerIngresso={() => acoes.aoVerIngresso(evento.slug)} />
        </EntradaNaLista>
      ))}
    </View>
  );
}
