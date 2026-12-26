import { Component, type ReactNode } from 'react'

/** Sem isto, uma falha ao carregar uma página deixaria a tela em branco. */
export class ErrorBoundary extends Component<{ page: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidUpdate(before: { page: string }) { if (this.state.failed && before.page !== this.props.page) this.setState({ failed: false }) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="wrap broken" role="alert">
        <h1>Esta página não carregou</h1>
        <p className="lead">Verifique a conexão e tente de novo. O que você salvou continua neste aparelho.</p>
        <p className="actions"><button type="button" className="btn" onClick={() => location.reload()}>Recarregar</button></p>
      </div>
    )
  }
}
