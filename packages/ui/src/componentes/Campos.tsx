/**
 * Campos do kit. Rótulo sempre visível acima do campo, dica e erro em texto
 * ligados a ele e anunciados pelo leitor de tela. Erro nunca só pela cor.
 */
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../tema/ProvedorKit.tsx';
import { estiloDeTipo } from '../tipos.ts';
import { Icone } from './Icone.tsx';
import { Texto } from './Texto.tsx';
import { Tocavel } from './Tocavel.tsx';

export function Paragrafo({ children, secundario = false }: { readonly children: ReactNode; readonly secundario?: boolean }) {
  return <Texto variante="corpoGrande" tom={secundario ? 'suave' : 'texto'}>{children}</Texto>;
}

export function MensagemErro({ texto, nativeID, tom = 'erro' }: { readonly texto: string | null; readonly nativeID?: string; readonly tom?: 'erro' | 'info' }) {
  useEffect(() => {
    if (texto) AccessibilityInfo.announceForAccessibility(texto);
  }, [texto]);
  if (!texto) return null;
  return (
    <View style={estilos.mensagem}>
      <IconeDoTom tom={tom} />
      <Texto
        {...(nativeID ? { nativeID } : {})}
        accessibilityRole={tom === 'erro' ? 'alert' : 'text'}
        accessibilityLiveRegion={tom === 'erro' ? 'assertive' : 'polite'}
        variante="corpoForte"
        tom={tom === 'erro' ? 'erro' : 'sucesso'}
        style={estilos.flex}
      >
        {texto}
      </Texto>
    </View>
  );
}

export interface PropsCampo extends Omit<TextInputProps, 'style'> {
  readonly rotulo: string;
  readonly dica?: string;
  readonly erro?: string | null;
  readonly grande?: boolean;
}

export function CampoTexto({ rotulo, dica, erro, grande = false, ...resto }: PropsCampo) {
  const { cartela: c, fontes, modo } = useTema();
  const descricao = [dica, erro].filter(Boolean).join('. ');
  return (
    <View style={estilos.campo}>
      <Texto variante="rotulo">{rotulo}</Texto>
      {dica ? <Texto variante="legenda" tom="suave">{dica}</Texto> : null}
      <TextInput
        accessibilityLabel={rotulo}
        accessibilityHint={descricao || undefined}
        placeholderTextColor={c.textoSuave}
        selectionColor={c.marca}
        style={[
          estiloDeTipo(grande ? 'tituloGrande' : 'corpoGrande', fontes),
          estilos.entrada,
          grande && estilos.entradaGrande,
          {
            color: c.texto,
            backgroundColor: c.superficie,
            borderColor: erro ? c.erro : c.bordaControle,
            borderWidth: erro || modo === 'alto-contraste' ? 2 : 1,
          },
        ]}
        {...resto}
      />
      <MensagemErro texto={erro ?? null} />
    </View>
  );
}

/** Campo de busca: ícone de lupa e dica curta, que não corta com fonte grande (AC2). */
export function CampoBusca({ rotulo, ...resto }: Omit<TextInputProps, 'style'> & { readonly rotulo: string }) {
  const { cartela: c, fontes } = useTema();
  return (
    <View style={[estilos.busca, { backgroundColor: c.superficieSuave }]}>
      <Icone nome="buscar" cor={c.textoSuave} />
      <TextInput
        accessibilityLabel={rotulo}
        placeholder="Buscar"
        placeholderTextColor={c.textoSuave}
        selectionColor={c.marca}
        returnKeyType="search"
        style={[estiloDeTipo('corpoGrande', fontes), estilos.flex, { color: c.texto, minHeight: tamanho.touchLg }]}
        {...resto}
      />
    </View>
  );
}

export function CaixaMarcar({ rotulo, dica, marcado, onMudar, erro, extra }: {
  readonly rotulo: string;
  readonly dica?: string;
  readonly marcado: boolean;
  readonly onMudar: (v: boolean) => void;
  readonly erro?: string | null;
  /** Conteúdo fora da área de toque da caixa (links dos termos, relatório U1). */
  readonly extra?: ReactNode;
}) {
  const { cartela: c } = useTema();
  return (
    <View style={estilos.campo}>
      <Tocavel
        accessibilityRole="checkbox"
        accessibilityState={{ checked: marcado }}
        accessibilityLabel={rotulo}
        {...(dica ? { accessibilityHint: dica } : {})}
        vibracao="selecao"
        onPress={() => onMudar(!marcado)}
        style={estilos.marcar}
      >
        <View style={[estilos.caixa, { borderColor: erro ? c.erro : marcado ? c.marca : c.bordaControle, backgroundColor: marcado ? c.marca : c.superficie }]}>
          {marcado ? <Icone nome="certo" tamanho={20} cor={c.sobreMarca} /> : null}
        </View>
        <View style={estilos.flex}>
          <Texto variante="corpoGrande">{rotulo}</Texto>
          {dica ? <Texto tom="suave">{dica}</Texto> : null}
        </View>
      </Tocavel>
      {extra}
      <MensagemErro texto={erro ?? null} />
    </View>
  );
}

export interface PropsOpcao {
  readonly rotulo: string;
  readonly dica?: string | null;
  /** Texto à direita, como o preço. */
  readonly valor?: string;
  readonly marcado: boolean;
  readonly desabilitado?: boolean;
  /** Motivo de estar desabilitado, dito em voz e escrito na tela ("Esgotado"). */
  readonly motivo?: string;
  readonly onPress: () => void;
}

/** Uma opção de escolha única (role radio). Desabilitada aparece riscada e com o motivo escrito. */
export function OpcaoRadio({ rotulo, dica, valor, marcado, desabilitado = false, motivo, onPress }: PropsOpcao) {
  const { cartela: c } = useTema();
  const nome = [rotulo, valor, desabilitado && motivo ? motivo : null].filter(Boolean).join(', ');
  const riscado = desabilitado ? ({ textDecorationLine: 'line-through' } as const) : null;
  return (
    <Tocavel
      accessibilityRole="radio"
      accessibilityState={{ checked: marcado, disabled: desabilitado }}
      accessibilityLabel={nome}
      {...(dica ? { accessibilityHint: dica } : {})}
      disabled={desabilitado}
      vibracao="selecao"
      onPress={onPress}
      style={[
        estilos.opcao,
        { borderColor: marcado ? c.marca : c.bordaControle, backgroundColor: desabilitado ? c.superficieSuave : marcado ? c.marcaClara : c.superficie },
      ]}
    >
      <View style={[estilos.bolinha, { borderColor: marcado ? c.marca : c.bordaControle }]}>
        {marcado ? <View style={[estilos.miolo, { backgroundColor: c.marca }]} /> : null}
      </View>
      <View style={estilos.flex}>
        <Texto variante="subtitulo" tom={desabilitado ? 'suave' : 'texto'} style={riscado}>{rotulo}</Texto>
        {dica ? <Texto tom="suave">{dica}</Texto> : null}
        {desabilitado && motivo ? <Texto variante="corpoForte">{motivo}</Texto> : null}
      </View>
      {valor ? <Texto variante="subtitulo" tom={desabilitado ? 'suave' : 'texto'} style={riscado}>{valor}</Texto> : null}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  mensagem: { flexDirection: 'row', gap: espaco['2'], alignItems: 'flex-start' },
  campo: { gap: espaco['1'] },
  entrada: { minHeight: tamanho.touchLg, paddingHorizontal: espaco['4'], borderRadius: raio.md },
  entradaGrande: { letterSpacing: 8, textAlign: 'center' },
  busca: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], paddingHorizontal: espaco['4'], borderRadius: raio.pill },
  marcar: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco['3'], minHeight: tamanho.touchMin, paddingVertical: espaco['2'] },
  caixa: { width: 28, height: 28, borderWidth: 2, borderRadius: raio.sm, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'], minHeight: tamanho.touchLg, padding: espaco['4'], borderWidth: 2, borderRadius: raio.md },
  bolinha: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  miolo: { width: 12, height: 12, borderRadius: 6 },
});

function IconeDoTom({ tom }: { readonly tom: 'erro' | 'info' }) {
  const { cartela: c } = useTema();
  return <Icone nome={tom === 'erro' ? 'erro' : 'sucesso'} tamanho={20} cor={tom === 'erro' ? c.erro : c.sucesso} />;
}
