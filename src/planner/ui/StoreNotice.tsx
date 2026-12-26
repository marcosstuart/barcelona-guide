import { Notice } from '../../components/Notice'
import { useStoreProblem, useUnread } from '../store'

/** Avisa quando o navegador não está guardando as viagens, ou quando há viagens que esta versão não lê. */
export default function StoreNotice() {
  const problem = useStoreProblem(), unread = useUnread()
  return (
    <div role="status">
      {problem && (
        <Notice kind="atencao" title={problem === 'cheio' ? 'O armazenamento deste navegador está cheio.' : 'Este navegador não está guardando dados.'}>
          As alterações valem só enquanto esta página estiver aberta. Para não perder a viagem, use “Enviar ou baixar”, depois “Compartilhar o link”, e guarde-o{problem === 'cheio' ? ', ou apague viagens antigas' : '; o modo privado e o bloqueio de dados de sites costumam causar isto'}.
        </Notice>
      )}
      {unread > 0 && <Notice kind="atencao" title={unread === 1 ? 'Uma viagem salva não pôde ser lida.' : `${unread} viagens salvas não puderam ser lidas.`}>Podem ter sido criadas por outra versão do guia. Continuam guardadas neste aparelho; recarregue a página mais tarde.</Notice>}
    </div>
  )
}
