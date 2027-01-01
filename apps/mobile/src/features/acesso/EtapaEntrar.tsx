/** Acesso sem senha, passo 1: o e-mail que recebe o código. */
import { useState } from 'react';
import { Botao, CampoTexto, CenaDoCinema, PaginaComFolha } from '@acessa-evento/ui';
import { erroDoEmail } from './regras';
import { useEnvio } from '../../shared/hooks/useEnvio';

interface Props {
  readonly onPedirCodigo: (email: string) => Promise<void>;
  readonly onVoltar?: () => void;
}

export function EtapaEntrar({ onPedirCodigo, onVoltar }: Props) {
  const [email, setEmail] = useState('');
  const envio = useEnvio();
  const pedir = () => {
    const erro = erroDoEmail(email);
    return erro ? envio.setErro(erro) : void envio.enviar(() => onPedirCodigo(email.trim()));
  };
  return (
    <PaginaComFolha cena={<CenaDoCinema />} fundo="roxo" folha={464} titulo="Qual é o seu e-mail?" texto="Mandamos um código de 6 números. Não precisa de senha."
      {...(onVoltar ? { voltar: onVoltar } : {})} rodape={<Botao rotulo="Receber código" rotuloCarregando="Enviando…" carregando={envio.enviando} onPress={pedir} />}>
      <CampoTexto rotulo="E-mail" erro={envio.erro} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
        autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={pedir} placeholder="voce@exemplo.com.br" />
    </PaginaComFolha>
  );
}
