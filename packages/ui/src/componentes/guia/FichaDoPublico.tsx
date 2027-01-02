/** A ficha de baixo da demonstração, com cara de ingresso: cada resposta brota no lugar em que o público vai ver. */
import { StyleSheet, View } from 'react-native';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { resultadoEm } from './modelo.ts';
import type { Guia } from './modelo.ts';

const PRETO = '#111113';
const SUAVE = '#44444b';

export function FichaDoPublico({ guia, passo, fundo }: { readonly guia: Guia; readonly passo: number; readonly fundo: string }) {
  const em = (lugar: Parameters<typeof resultadoEm>[1]) => resultadoEm(guia, lugar, passo);
  const [titulo, frase, etiqueta, dono] = [em('titulo'), em('frase'), em('etiqueta'), em('dono')];
  return (
    <View style={estilos.ficha}>
      <View style={estilos.topo}>
        <Texto variante="legenda" style={{ color: '#55555c' }}>{guia.embaixo ?? 'O público vê'}</Texto>
        <View style={[estilos.onde, { backgroundColor: fundo }]}><Texto variante="legenda" tom="branco" peso="500" style={estilos.pequeno}>{guia.onde}</Texto></View>
      </View>
      <View style={estilos.corpo}>
        {titulo ? <Anima key={titulo} jeito="brota"><Texto variante="titulo" peso="700" style={{ color: PRETO }}>{titulo}</Texto></Anima> : null}
        {frase ? <Anima key={frase} jeito="brota"><Texto variante="rotulo" peso="400" style={{ color: SUAVE }}>{frase}</Texto></Anima> : null}
        {etiqueta ? <Anima key={etiqueta} jeito="brota" style={estilos.etiqueta}><Texto variante="legenda" peso="500" style={{ color: PRETO }}>{etiqueta}</Texto></Anima> : null}
      </View>
      <View style={estilos.picote} />
      <View style={[estilos.furo, { left: -11, backgroundColor: fundo }]} /><View style={[estilos.furo, { right: -11, backgroundColor: fundo }]} />
      <View style={estilos.rodape}>
        {dono ? <Anima key={dono} jeito="brota" style={estilos.linha}><Icone nome="cadeado" tamanho={17} traco={2} cor={SUAVE} /><Texto variante="legenda" style={[estilos.pequeno, { color: SUAVE }]}><Texto variante="legenda" peso="600" style={[estilos.pequeno, { color: SUAVE }]}>Só você: </Texto>{dono}</Texto></Anima> : null}
        {!dono && passo >= guia.campos.length * 2 ? <Anima jeito="brota"><Texto variante="legenda" style={[estilos.pequeno, { color: SUAVE }]}>Dá para mudar depois.</Texto></Anima> : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  ficha: { height: 226, borderRadius: 32, backgroundColor: '#ffffff', overflow: 'hidden' },
  topo: { height: 58, paddingLeft: 20, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  onde: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 17 },
  pequeno: { fontSize: 14, lineHeight: 19 },
  corpo: { height: 122, paddingLeft: 20, paddingRight: 48, gap: 6 },
  etiqueta: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 13, paddingVertical: 6, borderRadius: 16, backgroundColor: '#ececf0' },
  picote: { position: 'absolute', left: 20, right: 20, bottom: 42, borderTopWidth: 3, borderStyle: 'dotted', borderColor: '#c9c9d1' },
  furo: { position: 'absolute', bottom: 33, width: 22, height: 22, borderRadius: 11 },
  rodape: { position: 'absolute', left: 20, right: 20, bottom: 0, height: 42, justifyContent: 'center' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
