/** "A cara do seu evento": a foto entra no ingresso na hora, e quem não enxerga ouve a descrição (ADR 0060). */
import { useState } from 'react';
import { arteDoEvento, BilheteDoRascunho, Botao, CampoTexto, MensagemErro, Secao, Tela } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { canhotoDoPainel, lugarNoIngresso } from './aparencia';
import { faltaNaFoto } from './foto';
import { useMontagem } from './ProvedorDaMontagem';

export function TelaFoto({ onVoltar }: { readonly onVoltar: () => void }) {
  const { evento, alterar } = useMontagem();
  const [endereco, setEndereco] = useState(evento.capaUrl ?? '');
  const [descricao, setDescricao] = useState(evento.capaDescricao ?? '');
  const { enviando, erro, setErro, enviar } = useEnvio();
  const guardar = (valores: { capaUrl: string | null; capaDescricao: string | null }) => void enviar(async () => { await alterar(valores); onVoltar(); });
  const usar = () => {
    const falta = faltaNaFoto(endereco, descricao);
    if (falta) return setErro(falta);
    guardar({ capaUrl: endereco.trim(), capaDescricao: descricao.trim() });
  };
  const pronta = !faltaNaFoto(endereco, 'descrita');
  return (
    <Tela titulo="A cara do seu evento" voltar={onVoltar} rodape={<><MensagemErro texto={erro} /><Botao rotulo="Usar esta foto" carregando={enviando} onPress={usar} />{evento.capaUrl ? <Botao variante="textoPerigo" rotulo="Tirar a foto" onPress={() => guardar({ capaUrl: null, capaDescricao: null })} /> : null}</>}>
      <BilheteDoRascunho nome={evento.nome} arte={arteDoEvento(evento.arte, evento.tipo)} criado lugar={lugarNoIngresso(evento)} {...canhotoDoPainel(evento)} {...(pronta ? { foto: endereco.trim() } : {})} />
      <Secao titulo="Onde está a foto?"><CampoTexto rotulo="Endereço da foto" rotuloNoTitulo value={endereco} onChangeText={(texto) => { setEndereco(texto); setErro(null); }} placeholder="https://" keyboardType="url" autoCapitalize="none" autoCorrect={false} maxLength={300} /></Secao>
      <Secao titulo="O que tem na foto?"><CampoTexto rotulo="O que tem na foto" rotuloNoTitulo value={descricao} onChangeText={(texto) => { setDescricao(texto); setErro(null); }} placeholder="Três potes de barro sobre uma mesa" dica="Quem não enxerga ouve essa frase." maxLength={200} /></Secao>
    </Tela>
  );
}
