import { AccessibilityInfo } from 'react-native';
import { render } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { AvisoConexao } from './AvisoConexao';

describe('AvisoConexao', () => {
  beforeEach(() => jest.clearAllMocks());

  it('anuncia a queda de conexão ao leitor de tela do iPhone', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    await render(<ProvedorKit><AvisoConexao conexao="offline" pendentes={2} salvaHaTempo /></ProvedorKit>);
    expect(anunciar).toHaveBeenCalledWith('Sem internet. 2 favoritos serão enviados quando a conexão voltar.');
  });

  it('não anuncia a sincronização de rotina', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    await render(<ProvedorKit><AvisoConexao conexao="sincronizando" pendentes={0} salvaHaTempo={false} /></ProvedorKit>);
    expect(anunciar).not.toHaveBeenCalled();
  });
});
