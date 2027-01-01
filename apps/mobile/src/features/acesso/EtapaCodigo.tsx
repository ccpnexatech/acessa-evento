/** Acesso sem senha, passo 2: os 6 números enviados por e-mail. */
import { useState } from 'react';
import { Botao, CampoTexto, CenaDaSala, MensagemErro, PaginaComFolha } from '@acessa-evento/ui';
import { erroDoCodigo, limparCodigo } from './regras';
import { mensagemDaFalha, useEnvio } from '../../shared/hooks/useEnvio';

interface Props {
  readonly email: string;
  readonly onEntrar: (codigo: string) => Promise<void>;
  readonly onReenviar: () => Promise<void>;
  readonly onVoltar: () => void;
}

export function EtapaCodigo({ email, onEntrar, onReenviar, onVoltar }: Props) {
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const envio = useEnvio();
  const entrar = () => {
    const erro = erroDoCodigo(codigo);
    return erro ? envio.setErro(erro) : void envio.enviar(() => onEntrar(codigo), () => setCodigo(''));
  };
  const reenviar = async () => {
    envio.setErro(null);
    try {
      await onReenviar();
      setAviso('Enviamos um novo código.');
    } catch (falha) {
      envio.setErro(mensagemDaFalha(falha));
    }
  };
  return (
    <PaginaComFolha cena={<CenaDaSala cheios={codigo.length} />} fundo="petroleo" folha={412} titulo="Digite o código" texto={`Enviamos 6 números para ${email}. Vale por 10 minutos.`} voltar={onVoltar} rotuloVoltar="Voltar e trocar o e-mail"
      rodape={<><Botao rotulo="Entrar" rotuloCarregando="Entrando…" carregando={envio.enviando} onPress={entrar} /><Botao variante="texto" rotulo="Enviar outro código" onPress={() => void reenviar()} /></>}>
      <CampoTexto rotulo="Código de 6 números" dica="Confira também a caixa de spam" erro={envio.erro} grande value={codigo} onChangeText={(texto) => setCodigo(limparCodigo(texto))}
        keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} onSubmitEditing={entrar} />
      <MensagemErro texto={aviso} tom="info" />
    </PaginaComFolha>
  );
}
