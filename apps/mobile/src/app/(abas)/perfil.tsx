import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import { TelaPerfil } from '../../features/perfil/TelaPerfil';
import { eventosDaEquipe } from '../../features/credenciamento/equipe';
import { useCarga } from '../../shared/hooks/useCarga';
import { useSessao } from '../../shared/sessao/ProvedorSessao';
import { pendentesDaEquipe } from '../../shared/sessao/dadosDaEquipe';

export default function Perfil() {
  const { estado, sair, excluirConta, api, requisitar, cofre } = useSessao();
  const router = useRouter();
  const equipe = useCarga(() => eventosDaEquipe(requisitar, cofre), [requisitar, cofre]);
  const nome = estado.tipo === 'logado' ? (estado.conta.nomeCracha ?? estado.conta.email) : '';
  const email = estado.tipo === 'logado' ? estado.conta.email : '';
  return (
    <TelaPerfil
      nome={nome}
      email={email}
      onOrganizar={() => router.push('/meus-eventos')}
      onAvisos={() => router.push('/avisos')}
      onSalvos={() => router.push('/salvos')}
      onBoasVindas={() => router.push('/boas-vindas')}
      onSair={() => void sair()}
      contarPendentes={() => pendentesDaEquipe(cofre)}
      onBaixarDados={async () => {
        // O menu do sistema deixa salvar em Arquivos, mandar por e-mail ou para outro app; nada fica no aparelho.
        const dados = await api.exportarDados();
        await Share.share({ title: 'meus-dados-picote.json', message: JSON.stringify(dados, null, 2) });
      }}
      onExcluirConta={excluirConta}
      onTermos={() => router.push('/termos')}
      onPrivacidade={() => router.push('/privacidade')}
      onAssistente={() => router.push('/assistente')}
      onAreas={() => router.push('/areas')}
      {...(equipe.dados?.length ? { onCredenciamento: () => router.push('/credenciamento') } : {})}
    />
  );
}
