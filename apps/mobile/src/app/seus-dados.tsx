import { Share } from 'react-native';
import { TelaSeusDados } from '../features/perfil/TelaSeusDados';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function SeusDados() {
  const { estado, api, excluirConta } = useSessao();
  const voltar = useVoltar('/perfil');
  if (estado.tipo !== 'logado') return null;
  const baixar = async () => {
    // O menu do sistema deixa salvar em Arquivos, mandar por e-mail ou para outro app; nada fica no aparelho.
    const dados = await api.exportarDados();
    await Share.share({ title: 'meus-dados-picote.json', message: JSON.stringify(dados, null, 2) });
  };
  return <TelaSeusDados nome={estado.conta.nomeCracha ?? ''} email={estado.conta.email} onBaixarDados={baixar} onExcluirConta={excluirConta} onVoltar={voltar} />;
}
