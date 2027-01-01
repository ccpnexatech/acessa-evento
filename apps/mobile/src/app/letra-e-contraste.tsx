import { TelaLetraContraste } from '../features/perfil/TelaLetraContraste';
import { useVoltar } from '../shared/navegacao/useVoltar';

export default function LetraEContraste() {
  return <TelaLetraContraste onVoltar={useVoltar('/perfil')} />;
}
