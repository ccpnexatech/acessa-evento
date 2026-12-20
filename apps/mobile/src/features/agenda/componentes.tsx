/**
 * Peças da agenda, montadas com o kit: aviso de conexão, abas de dia,
 * chips de filtro, selos de acessibilidade e cartão da atividade.
 */
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import type { NomeIcone } from '@acessa-evento/ui';
import { useTema } from '../../shared/tema/TemaProvider';
import { Tocavel } from '../../shared/ui/Tocavel';
import { Avatar, Cartao, Icone, Selo, Texto } from '../../shared/ui/componentes';
import { NOME_RECURSO, hora } from './modelo';
import type { Atividade, Dia, Recurso } from './modelo';
import type { Conexao } from './ProvedorAgenda';

const ICONE_RECURSO: Readonly<Record<Recurso, NomeIcone>> = { libras: 'libras', legenda: 'legenda', audiodescricao: 'audio' };

export function AvisoConexao({ conexao, pendentes, salvaHaTempo }: { conexao: Conexao; pendentes: number; salvaHaTempo: boolean }) {
  const { cartela: c } = useTema();
  const texto = conexao === 'online' ? null : conexao === 'sincronizando'
    ? 'Atualizando a agenda.'
    : pendentes
      ? `Sem internet. ${pendentes === 1 ? '1 favorito será enviado' : `${pendentes} favoritos serão enviados`} quando a conexão voltar.`
      : salvaHaTempo
        ? 'Sem internet. Você está vendo a última agenda salva.'
        : 'Sem internet. Seu ingresso e a agenda continuam disponíveis.';
  // O Android anuncia sozinho pela região viva; o iOS precisa do anúncio explícito.
  // "Atualizando" não é anunciado, para não falar a cada sincronização.
  useEffect(() => {
    if (texto && conexao === 'offline' && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(texto);
  }, [texto, conexao]);
  if (!texto) return null;
  const sincronizando = conexao === 'sincronizando';
  return (
    <View accessibilityRole="text" accessibilityLiveRegion="polite" style={[estilos.aviso, { backgroundColor: sincronizando ? c.marcaClara : c.avisoSuave }]}>
      <Icone nome={sincronizando ? 'atualizar' : 'semInternet'} cor={sincronizando ? c.marcaForte : c.aviso} tamanho={20} />
      <Texto variante="corpoForte" style={[estilos.flex, { color: sincronizando ? c.marcaForte : c.aviso }]}>{texto}</Texto>
    </View>
  );
}

export function AbasDias({ dias, ativo, onMudar }: { dias: readonly Dia[]; ativo: string | null; onMudar: (id: string) => void }) {
  const { cartela: c, modo } = useTema();
  return (
    <View accessibilityRole="tablist" style={estilos.abas}>
      {dias.map((d) => {
        const on = d.id === ativo;
        return (
          <Tocavel
            key={d.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={d.extenso}
            vibracao="selecao"
            onPress={() => onMudar(d.id)}
            style={[
              estilos.aba,
              { backgroundColor: on ? c.marca : c.superficie, borderColor: on ? c.marca : modo === 'alto-contraste' ? c.texto : c.borda },
              modo === 'alto-contraste' && { borderWidth: 2 },
            ]}
          >
            <Texto variante="rotulo" style={{ color: on ? c.sobreMarca : c.textoSuave }}>{d.semana}</Texto>
            <Texto variante="titulo" style={{ color: on ? c.sobreMarca : c.texto }}>{d.data}</Texto>
          </Tocavel>
        );
      })}
    </View>
  );
}

export function Chip({ rotulo, ligado, onMudar, icone }: { rotulo: string; ligado: boolean; onMudar: (v: boolean) => void; icone?: NomeIcone }) {
  const { cartela: c, modo } = useTema();
  return (
    <Tocavel
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: ligado }}
      accessibilityLabel={rotulo}
      vibracao="selecao"
      onPress={() => onMudar(!ligado)}
      style={[
        estilos.chip,
        { backgroundColor: ligado ? c.marcaSuave : c.superficie, borderColor: ligado ? c.marca : c.bordaControle },
        modo === 'alto-contraste' && { borderWidth: 2, borderColor: c.texto },
      ]}
    >
      {ligado ? <Icone nome="certo" tamanho={18} cor={c.sobreMarcaSuave} /> : icone ? <Icone nome={icone} tamanho={18} cor={c.textoSuave} /> : null}
      <Texto variante="corpoForte" style={{ color: ligado ? c.sobreMarcaSuave : c.texto }}>{rotulo}</Texto>
    </Tocavel>
  );
}

export function Selos({ recursos }: { recursos: readonly Recurso[] }) {
  if (!recursos.length) return null;
  return (
    <View accessible accessibilityLabel={`Recursos: ${recursos.map((r) => NOME_RECURSO[r]).join(', ')}`} style={estilos.selos}>
      {recursos.map((r) => <Selo key={r} rotulo={NOME_RECURSO[r]} icone={ICONE_RECURSO[r]} />)}
    </View>
  );
}

export function BotaoFavorito({ titulo, ligado, onPress }: { titulo: string; ligado: boolean; onPress: () => void }) {
  const { cartela: c } = useTema();
  return (
    <Tocavel
      accessibilityRole="togglebutton"
      accessibilityLabel={`Favoritar ${titulo}`}
      accessibilityState={{ checked: ligado }}
      hitSlop={8}
      vibracao="selecao"
      onPress={onPress}
      style={estilos.fav}
    >
      {/* Âmbar sobre fundo claro não chega a 3:1 (WCAG 1.4.11): a estrela marcada usa a marca forte. */}
      <Icone nome={ligado ? 'favoritado' : 'favorito'} tamanho={26} cor={ligado ? c.marcaForte : c.textoSuave} />
    </Tocavel>
  );
}

interface PropsCartao {
  readonly atividade: Atividade;
  readonly fuso: string;
  readonly agora: boolean;
  readonly favorita: boolean;
  readonly onAbrir: () => void;
  readonly onFavoritar: () => void;
}

export function CartaoAtividade({ atividade: a, fuso, agora, favorita, onAbrir, onFavoritar }: PropsCartao) {
  const { cartela: c } = useTema();
  const horario = `${hora(a.inicio, fuso)} às ${hora(a.fim, fuso)}`;
  return (
    <Cartao destaque={agora} style={estilos.cartao}>
      <Tocavel
        accessibilityRole="button"
        accessibilityLabel={`${a.titulo}. ${horario}${a.sala ? `, ${a.sala.nome}` : ''}${agora ? '. Acontecendo agora' : ''}`}
        accessibilityHint="Abre os detalhes"
        onPress={onAbrir}
        style={({ pressed }) => [estilos.cartaoCorpo, { opacity: pressed ? 0.88 : 1 }]}
      >
        <View style={estilos.linha}>
          <Icone nome="hora" tamanho={18} cor={c.textoSuave} />
          <Texto variante="corpoForte" tom="suave">{horario}</Texto>
          {agora ? <Selo rotulo="Agora" tom="vivo" /> : null}
        </View>
        <Texto variante="titulo">{a.titulo}</Texto>
        {a.sala ? (
          <View style={estilos.linha}>
            <Icone nome="local" tamanho={18} cor={c.textoSuave} />
            <Texto tom="suave" style={estilos.flex}>{`${a.sala.nome} · ${a.sala.local}`}</Texto>
          </View>
        ) : null}
        {a.palestrantes.length ? (
          <View style={estilos.linha}>
            <View style={estilos.rostos}>
              {a.palestrantes.slice(0, 3).map((p, i) => <View key={p.nome} style={i ? estilos.rostoSobreposto : null}><Avatar nome={p.nome} tamanho={28} /></View>)}
            </View>
            <Texto tom="suave" style={estilos.flex}>{a.palestrantes.map((p) => p.nome).join(', ')}</Texto>
          </View>
        ) : null}
        <Selos recursos={a.recursos} />
      </Tocavel>
      <BotaoFavorito titulo={a.titulo} ligado={favorita} onPress={onFavoritar} />
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  aviso: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco['2'], padding: espaco['3'], borderRadius: raio.md },
  abas: { flexDirection: 'row', gap: espaco['2'] },
  aba: { flex: 1, minHeight: 64, borderRadius: raio.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: espaco['2'] },
  chip: { flexDirection: 'row', alignItems: 'center', gap: espaco['1'], minHeight: tamanho.touchMin, paddingHorizontal: espaco['4'], borderRadius: raio.pill, borderWidth: 1 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'], marginTop: espaco['1'] },
  fav: { width: tamanho.touchMin, height: tamanho.touchMin, alignItems: 'center', justifyContent: 'center' },
  cartao: { flexDirection: 'row', alignItems: 'flex-start', paddingRight: espaco['1'] },
  cartaoCorpo: { flex: 1, gap: espaco['2'], minHeight: tamanho.touchMin },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], flexWrap: 'wrap' },
  rostos: { flexDirection: 'row' },
  rostoSobreposto: { marginLeft: -8 },
});
