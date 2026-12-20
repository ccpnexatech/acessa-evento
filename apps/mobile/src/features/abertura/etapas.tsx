/**
 * Passos das boas-vindas (B+ do design): cada um numa tela, com voltar,
 * continuar e pular. Nenhuma permissão do aparelho é pedida aqui.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { Aviso, Botao, CaixaMarcar, Cartao, Chip, OpcaoRadio, Paragrafo, Secao, Selo, Tela, Texto, useTema } from '@acessa-evento/ui';
import { OPCOES_CONTRASTE, nomeDoContraste } from '../../shared/preferencias/opcoes';
import { FILTROS_RECURSO, TIPOS_EVENTO } from '../../shared/vitrine/vocabulario';
import type { Interesses } from '../../shared/vitrine/interesses';
import { Xilo } from '../../shared/xilo/Xilo';
import { PEDIDOS, contagem } from './modelo';
import type { Passo } from './modelo';

interface PropsPasso {
  readonly passo: Passo;
  readonly onVoltar: () => void;
  readonly onContinuar: () => void;
  readonly onPular: () => void;
}

/** Moldura comum: título, "Passo N de 4" com barra, e os botões no rodapé. */
function Moldura({ passo, titulo, onVoltar, onContinuar, onPular, children }: PropsPasso & { titulo: string; children: ReactNode }) {
  const { cartela: c } = useTema();
  const texto = contagem(passo);
  const [n, total] = (texto?.match(/\d+/g) ?? ['0', '1']).map(Number) as [number, number];
  return (
    <Tela
      titulo={titulo}
      {...(texto ? { sobretitulo: texto } : {})}
      voltar={onVoltar}
      rodape={(
        <>
          <Botao rotulo="Continuar" onPress={onContinuar} />
          <Botao variante="texto" rotulo="Pular as boas-vindas" onPress={onPular} />
        </>
      )}
    >
      {texto ? (
        <View style={[estilos.trilho, { backgroundColor: c.superficieSuave }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <View style={[estilos.barra, { backgroundColor: c.marca, width: `${(n / total) * 100}%` }]} />
        </View>
      ) : null}
      {children}
    </Tela>
  );
}

export function EtapaOi({ onComecar, onEntrar, onExplorar }: { onComecar: () => void; onEntrar: () => void; onExplorar: () => void }) {
  const { width } = useWindowDimensions();
  return (
    <Tela
      titulo="Acessa Evento"
      rodape={(
        <>
          <Botao rotulo="Começar" icone="seguir" onPress={onComecar} />
          <Botao variante="secundario" rotulo="Entrar ou criar conta" onPress={onEntrar} />
          <Botao variante="texto" rotulo="Ver eventos sem entrar" onPress={onExplorar} />
        </>
      )}
    >
      <View style={estilos.cena}><Xilo nome="boasVindas" largura={Math.min(width - espaco['4'] * 2, 300)} /></View>
      <Texto variante="display">Evento bom é evento em que todo mundo chega.</Texto>
      <Paragrafo>Ache shows, cursos, feiras e congressos que dizem antes que acessibilidade oferecem. Seu ingresso funciona sem internet.</Paragrafo>
      <Paragrafo secundario>Em 4 passos rápidos, o app fica do seu jeito. Dá para mudar tudo depois, no Perfil.</Paragrafo>
    </Tela>
  );
}

export function EtapaVer(props: PropsPasso) {
  const { contraste, definirContraste } = useTema();
  return (
    <Moldura {...props} titulo="Como você prefere ver">
      <Secao titulo="Alto contraste">
        <View accessibilityRole="radiogroup" accessibilityLabel="Alto contraste" style={estilos.grupo}>
          {OPCOES_CONTRASTE.map((o) => (
            <OpcaoRadio key={o.valor} rotulo={o.rotulo} dica={o.dica} marcado={o.valor === contraste} onPress={() => definirContraste(o.valor)} />
          ))}
        </View>
      </Secao>
      <Secao titulo="Assim fica">
        <Cartao>
          <View style={estilos.selos}>
            <Selo rotulo="Show" icone="show" tom={1} />
            <Selo rotulo="Inscrições abertas" tom="sucesso" icone="sucesso" />
          </View>
          <Texto variante="titulo">Forró pé de serra acessível</Texto>
          <Texto tom="suave">Sábado, 20h, Centro Dragão do Mar</Texto>
          <View style={estilos.selos}>
            <Selo rotulo="Libras" tom="neutro" />
            <Selo rotulo="Sem degraus" tom="neutro" />
          </View>
        </Cartao>
      </Secao>
      <Aviso titulo="O tamanho do texto segue o do seu celular.">
        <Texto>Para letras maiores, aumente nos ajustes de acessibilidade do celular. O app acompanha sem cortar nada.</Texto>
      </Aviso>
    </Moldura>
  );
}

export function EtapaSentir(props: PropsPasso) {
  const { vibracaoLigada, definirVibracao, reduzirMovimento, vibrar } = useTema();
  return (
    <Moldura {...props} titulo="Movimento e vibração">
      <CaixaMarcar
        rotulo="Vibrar de leve ao tocar"
        dica="A vibração sempre vem junto de um aviso na tela, nunca sozinha."
        marcado={vibracaoLigada}
        onMudar={(v) => {
          definirVibracao(v);
          if (v) vibrar('sucesso');
        }}
      />
      <Aviso
        tom={reduzirMovimento ? 'sucesso' : 'info'}
        titulo={reduzirMovimento ? 'Seu celular pede menos movimento, e o app obedece.' : 'Animações curtas e sem piscar.'}
      >
        <Texto>{reduzirMovimento ? 'As transições ficam paradas.' : 'Se preferir sem animação, ligue "Reduzir movimento" nos ajustes de acessibilidade do celular.'}</Texto>
      </Aviso>
    </Moldura>
  );
}

export function EtapaInteresses({ interesses, onMudar, ...props }: PropsPasso & { interesses: Interesses; onMudar: (i: Interesses) => void }) {
  const alternar = <T,>(lista: readonly T[], v: T, ligado: boolean) => (ligado ? [...lista, v] : lista.filter((x) => x !== v));
  return (
    <Moldura {...props} titulo="O que te interessa">
      <Paragrafo secundario>Escolha quantos quiser. A vitrine mostra esses eventos primeiro, em "Para você". Fica só neste celular.</Paragrafo>
      <Secao titulo="Acessibilidade que você usa">
        <View style={estilos.chips}>
          {FILTROS_RECURSO.map((r) => (
            <Chip key={r.valor} rotulo={r.rotulo} icone={r.icone} ligado={interesses.recursos.includes(r.valor)}
              onMudar={(l) => onMudar({ ...interesses, recursos: alternar(interesses.recursos, r.valor, l) })} />
          ))}
        </View>
      </Secao>
      <Secao titulo="Tipos de evento">
        <View style={estilos.chips}>
          {TIPOS_EVENTO.map((t) => (
            <Chip key={t.valor} rotulo={t.rotulo} icone={t.icone} ligado={interesses.tipos.includes(t.valor)}
              onMudar={(l) => onMudar({ ...interesses, tipos: alternar(interesses.tipos, t.valor, l) })} />
          ))}
        </View>
      </Secao>
    </Moldura>
  );
}

export function EtapaPedidos(props: PropsPasso) {
  const { cartela: c } = useTema();
  return (
    <Moldura {...props} titulo="O que o app pede, e por quê">
      {PEDIDOS.map((p) => (
        <View key={p.titulo} accessible style={[estilos.item, { backgroundColor: c.superficie }]}>
          <Xilo nome={p.simbolo} largura={28} cor={c.marcaForte} decorativa />
          <View style={estilos.flex}>
            <Texto variante="subtitulo">{p.titulo}</Texto>
            <Texto variante="corpoGrande">{p.texto}</Texto>
          </View>
        </View>
      ))}
    </Moldura>
  );
}

export function EtapaPronto({ interesses, rever, onEntrar, onExplorar }: { interesses: Interesses; rever: boolean; onEntrar: () => void; onExplorar: () => void }) {
  const { contraste, vibracaoLigada } = useTema();
  const n = interesses.recursos.length + interesses.tipos.length;
  return (
    <Tela
      titulo="Tudo pronto"
      rodape={rever ? <Botao rotulo="Concluir" icone="certo" onPress={onEntrar} /> : (
        <>
          <Botao rotulo="Explorar eventos" icone="explorar" onPress={onExplorar} />
          <Botao variante="secundario" rotulo="Entrar ou criar conta" onPress={onEntrar} />
        </>
      )}
    >
      <View style={estilos.cena}><Xilo nome="tudoPronto" largura={180} /></View>
      <Secao titulo="Do seu jeito">
        <Texto>{`Alto contraste: ${nomeDoContraste(contraste).toLowerCase()}`}</Texto>
        <Texto>{`Vibração: ${vibracaoLigada ? 'ligada' : 'desligada'}`}</Texto>
        <Texto>{n ? `Interesses: ${n} escolhido${n === 1 ? '' : 's'}` : 'Interesses: nenhum por enquanto'}</Texto>
      </Secao>
      <Paragrafo secundario>Para mudar, abra o Perfil quando quiser.</Paragrafo>
    </Tela>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  cena: { alignItems: 'center' },
  grupo: { gap: espaco['2'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  item: { flexDirection: 'row', gap: espaco['3'], padding: espaco['4'], borderRadius: raio.lg, alignItems: 'flex-start' },
  trilho: { height: 6, borderRadius: raio.pill, overflow: 'hidden' },
  barra: { height: 6, borderRadius: raio.pill },
});
