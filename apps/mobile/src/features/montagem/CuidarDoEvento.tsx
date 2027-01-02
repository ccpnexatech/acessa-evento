/** O que só existe depois de aberto: quem vai, o dinheiro e mudar os planos. */
import { Bloco, LinhaComSinal, Secao } from '@acessa-evento/ui';

const CUIDADOS = [['pessoas', 'Quem vai'], ['receber', 'Receber o dinheiro'], ['mudar', 'Cancelar ou adiar']] as const;

export const CuidarDoEvento = ({ onIr }: { readonly onIr: (tela: string) => void }) => (
  <Secao forte titulo="Cuidar do evento">
    <Bloco>{CUIDADOS.map(([tela, nome]) => <LinhaComSinal key={tela} nome={nome} sinal="seguir" onPress={() => onIr(tela)} />)}</Bloco>
  </Secao>
);
