/** Acesso sem senha, passo 3 (só na primeira vez): nome do crachá e aceite dos termos. */
import { useState } from 'react';
import { Botao, CaixaMarcar, CampoTexto, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { erroDoNomeCracha } from './regras';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { TelaTexto } from '../../shared/termos/TelaTexto';
import { PRIVACIDADE, TERMOS } from '../../shared/termos/textos';
import type { Documento } from '../../shared/termos/textos';

interface Props {
  readonly nomeInicial: string;
  readonly onConcluir: (dados: { nomeCracha: string; aceitaTermos: boolean }) => Promise<void>;
}

export function EtapaPrimeiroAcesso({ nomeInicial, onConcluir }: Props) {
  const [nome, setNome] = useState(nomeInicial);
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<{ nome: string | null; aceite: string | null }>({ nome: null, aceite: null });
  // Ler os termos não pode apagar o que a pessoa já escreveu: abre por cima, no mesmo componente (relatório U1).
  const [lendo, setLendo] = useState<Documento | null>(null);
  const envio = useEnvio();
  const concluir = () => {
    const encontrados = { nome: erroDoNomeCracha(nome), aceite: aceite ? null : 'Para continuar, aceite os termos.' };
    setErros(encontrados);
    if (!encontrados.nome && !encontrados.aceite) void envio.enviar(() => onConcluir({ nomeCracha: nome.trim(), aceitaTermos: true }));
  };
  const leituras = (
    <>
      <Botao variante="texto" rotulo="Ler os Termos de uso" onPress={() => setLendo(TERMOS)} />
      <Botao variante="texto" rotulo="Ler a Política de privacidade" onPress={() => setLendo(PRIVACIDADE)} />
    </>
  );

  if (lendo) return <TelaTexto documento={lendo} onVoltar={() => setLendo(null)} />;
  return (
    <Tela titulo="Boas-vindas" largura="formulario" rodape={<Botao rotulo="Continuar" rotuloCarregando="Salvando…" carregando={envio.enviando} onPress={concluir} />}>
      <Paragrafo secundario>Falta só confirmar duas coisas.</Paragrafo>
      <CampoTexto rotulo="Nome no crachá" dica="Como você quer ser chamado no evento" erro={erros.nome} value={nome} onChangeText={setNome} autoComplete="name" textContentType="name" />
      <CaixaMarcar rotulo="Li e aceito os Termos de uso e a Política de privacidade" dica="Menos de 18 anos: peça a quem é responsável por você para ler junto."
        marcado={aceite} onMudar={setAceite} erro={erros.aceite} extra={leituras} />
      <Paragrafo secundario>Você pode baixar ou apagar seus dados a qualquer momento, no Perfil.</Paragrafo>
      <MensagemErro texto={envio.erro} />
    </Tela>
  );
}
