/**
 * Etapas do acesso sem senha (prototipo: 1 Entrar, 2 Código, 3 Primeiro acesso).
 * Cada etapa recebe callbacks; quem decide o próximo passo é o FluxoAcesso.
 */
import { useState } from 'react';
import { Botao, CaixaMarcar, CampoTexto, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { TelaTexto } from '../../shared/termos/TelaTexto';
import { PRIVACIDADE, TERMOS } from '../../shared/termos/textos';
import type { Documento } from '../../shared/termos/textos';
import { ErroApi } from '../../shared/api/cliente';

const mensagem = (erro: unknown): string => (erro instanceof ErroApi ? erro.message : 'Algo deu errado. Tente de novo.');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;

export function EtapaEntrar({ onPedirCodigo, onExplorar }: { onPedirCodigo: (email: string) => Promise<void>; onExplorar?: () => void }) {
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const limpo = email.trim();
    if (!EMAIL.test(limpo)) {
      setErro('Confira o e-mail. Ele precisa ter @ e um domínio, como nome@exemplo.com.br.');
      return;
    }
    setErro(null);
    setEnviando(true);
    try {
      await onPedirCodigo(limpo);
    } catch (falha) {
      setErro(mensagem(falha));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Tela
      titulo="Entre para ver seu ingresso e a agenda"
      largura="formulario"
      rodape={<Botao rotulo="Receber código" rotuloCarregando="Enviando…" carregando={enviando} onPress={enviar} />}
    >
      <Paragrafo secundario>Use o e-mail da sua inscrição. Vamos enviar um código de 6 números. Não precisa de senha.</Paragrafo>
      <CampoTexto
        rotulo="E-mail"
        dica="O mesmo e-mail usado na inscrição"
        erro={erro}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={enviar}
        placeholder="voce@exemplo.com.br"
      />
      <Paragrafo secundario>Primeira vez aqui? É o mesmo caminho: o código cria a sua conta.</Paragrafo>
      {onExplorar ? <Botao variante="texto" rotulo="Ver eventos sem entrar" onPress={onExplorar} /> : null}
    </Tela>
  );
}

interface PropsCodigo {
  readonly email: string;
  readonly onEntrar: (codigo: string) => Promise<void>;
  readonly onReenviar: () => Promise<void>;
  readonly onVoltar: () => void;
}

export function EtapaCodigo({ email, onEntrar, onReenviar, onVoltar }: PropsCodigo) {
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const entrar = async () => {
    if (!/^\d{6}$/.test(codigo)) {
      setErro('Código inválido. Confira os 6 números do e-mail.');
      return;
    }
    setErro(null);
    setEnviando(true);
    try {
      await onEntrar(codigo);
    } catch (falha) {
      setErro(mensagem(falha));
      setCodigo('');
    } finally {
      setEnviando(false);
    }
  };

  const reenviar = async () => {
    setErro(null);
    try {
      await onReenviar();
      setAviso('Enviamos um novo código.');
    } catch (falha) {
      setErro(mensagem(falha));
    }
  };

  return (
    <Tela titulo="Digite o código" largura="formulario" voltar={onVoltar} rotuloVoltar="Voltar e trocar o e-mail" rodape={<Botao rotulo="Entrar" rotuloCarregando="Entrando…" carregando={enviando} onPress={entrar} />}>
      <Paragrafo secundario>{`Enviamos 6 números para ${email}. O código vale por 10 minutos.`}</Paragrafo>
      <CampoTexto
        rotulo="Código de 6 números"
        dica="Confira também a caixa de spam"
        erro={erro}
        grande
        value={codigo}
        onChangeText={(texto) => setCodigo(texto.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        onSubmitEditing={entrar}
      />
      <Botao variante="texto" rotulo="Enviar outro código" onPress={reenviar} />
      <MensagemErro texto={aviso} tom="info" />
    </Tela>
  );
}

interface PropsPrimeiroAcesso {
  readonly nomeInicial: string;
  readonly onConcluir: (dados: { nomeCracha: string; aceitaTermos: boolean }) => Promise<void>;
}

export function EtapaPrimeiroAcesso({ nomeInicial, onConcluir }: PropsPrimeiroAcesso) {
  const [nome, setNome] = useState(nomeInicial);
  const [aceite, setAceite] = useState(false);
  const [erroNome, setErroNome] = useState<string | null>(null);
  const [erroAceite, setErroAceite] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  // Ler os termos não pode apagar o que a pessoa já escreveu: abre por cima, no mesmo componente (relatório U1).
  const [lendo, setLendo] = useState<Documento | null>(null);

  const concluir = async () => {
    const limpo = nome.trim();
    const nomeOk = limpo.length >= 3 && limpo.length <= 60;
    setErroNome(nomeOk ? null : 'Escreva o nome do crachá com 3 a 60 letras.');
    setErroAceite(aceite ? null : 'Para continuar, aceite os termos.');
    if (!nomeOk || !aceite) return;
    setErroGeral(null);
    setEnviando(true);
    try {
      await onConcluir({ nomeCracha: limpo, aceitaTermos: true });
    } catch (erro) {
      setErroGeral(mensagem(erro));
    } finally {
      setEnviando(false);
    }
  };

  if (lendo) return <TelaTexto documento={lendo} onVoltar={() => setLendo(null)} />;
  return (
    <Tela titulo="Boas-vindas" largura="formulario" rodape={<Botao rotulo="Continuar" rotuloCarregando="Salvando…" carregando={enviando} onPress={concluir} />}>
      <Paragrafo secundario>Falta só confirmar duas coisas.</Paragrafo>
      <CampoTexto rotulo="Nome no crachá" dica="Como você quer ser chamado no evento" erro={erroNome} value={nome} onChangeText={setNome} autoComplete="name" textContentType="name" />
      <CaixaMarcar
        rotulo="Li e aceito os Termos de uso e a Política de privacidade"
        dica="Menos de 18 anos: peça a quem é responsável por você para ler junto."
        marcado={aceite}
        onMudar={setAceite}
        erro={erroAceite}
        extra={
          <>
            <Botao variante="texto" rotulo="Ler os Termos de uso" onPress={() => setLendo(TERMOS)} />
            <Botao variante="texto" rotulo="Ler a Política de privacidade" onPress={() => setLendo(PRIVACIDADE)} />
          </>
        }
      />
      <Paragrafo secundario>Você pode baixar ou apagar seus dados a qualquer momento, no Perfil.</Paragrafo>
      <MensagemErro texto={erroGeral} />
    </Tela>
  );
}
