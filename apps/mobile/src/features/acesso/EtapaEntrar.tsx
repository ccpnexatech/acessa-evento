/** Acesso sem senha, passo 1: o e-mail que recebe o código. */
import { useState } from 'react';
import { Botao, CampoTexto, Paragrafo, Tela } from '@acessa-evento/ui';
import { erroDoEmail } from './regras';
import { useEnvio } from '../../shared/hooks/useEnvio';

interface Props {
  readonly onPedirCodigo: (email: string) => Promise<void>;
  readonly onExplorar?: () => void;
}

export function EtapaEntrar({ onPedirCodigo, onExplorar }: Props) {
  const [email, setEmail] = useState('');
  const envio = useEnvio();
  const pedir = () => {
    const erro = erroDoEmail(email);
    return erro ? envio.setErro(erro) : void envio.enviar(() => onPedirCodigo(email.trim()));
  };
  return (
    <Tela titulo="Entre para ver seu ingresso e a agenda" largura="formulario" rodape={<Botao rotulo="Receber código" rotuloCarregando="Enviando…" carregando={envio.enviando} onPress={pedir} />}>
      <Paragrafo secundario>Use o e-mail da sua inscrição. Vamos enviar um código de 6 números. Não precisa de senha.</Paragrafo>
      <CampoTexto rotulo="E-mail" dica="O mesmo e-mail usado na inscrição" erro={envio.erro} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
        autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={pedir} placeholder="voce@exemplo.com.br" />
      <Paragrafo secundario>Primeira vez aqui? É o mesmo caminho: o código cria a sua conta.</Paragrafo>
      {onExplorar ? <Botao variante="texto" rotulo="Ver eventos sem entrar" onPress={onExplorar} /> : null}
    </Tela>
  );
}
