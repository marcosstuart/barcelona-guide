import { useState } from 'react'
import LazyMap from '../components/LazyMap'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Paged } from '../components/Paged'
import { TransitSteps } from '../components/TransitSteps'
import { Icon } from '../components/ui'
import { busStop, home } from '../data/home'
import { useTitle } from '../lib'

const dest = encodeURIComponent(home.street)
const Src = ({ href }: { href: string }) => <a href={href} target="_blank" rel="noreferrer">Fonte</a>

export default function Arrive() {
  useTitle('Do aeroporto a casa')
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard?.writeText(home.address).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500) }, () => undefined)
  return (
    <>
      <PageHeader title="Do aeroporto a casa" crumbs={[{ to: '/', label: 'Início' }]}>
        <p className="lead">Há duas formas simples: o ônibus, que para a cinco minutos a pé, ou um carro até a porta.</p>
      </PageHeader>
      <Paged parts={[{ id: 'endereco', title: 'O endereço' }, { id: 'onibus', title: 'De ônibus' }, { id: 'taxi', title: 'De táxi ou Uber' }, { id: 'telefones', title: 'Telefones úteis' }]}>
      <div className="wrap">
        <section id="endereco" tabIndex={-1} className="home-address" aria-labelledby="h-morada">
          <h2 id="h-morada">O endereço</h2>
          <p className="home-street">Carrer de la Diputació, 218<br />Piso 2<br />08011 Barcelona</p>
          <p className="actions">
            <button type="button" className="btn" onClick={copy}>{copied ? 'Endereço copiado' : 'Copiar endereço'}</button>
            <a className="btn btn-quiet" href={`https://www.google.com/maps/search/?api=1&query=${dest}`} target="_blank" rel="noreferrer">Google Maps</a>
            <a className="btn btn-quiet" href={`https://maps.apple.com/?q=${dest}`} target="_blank" rel="noreferrer">Apple Maps</a>
          </p>
          <p className="sr" aria-live="polite">{copied && 'Endereço copiado'}</p>
        </section>
        <Notice title="Qual escolher?">Uma pessoa com pouca bagagem: ônibus. Três ou quatro pessoas, muitas malas ou chegada tarde: táxi, que por pessoa sai por um preço parecido.</Notice>
      </div>

      <div className="wrap"><section id="onibus" tabIndex={-1} className="grp" aria-labelledby="h-bus">
        <h2 id="h-bus">De ônibus</h2>
        <div className="arrive">
        <div>
          <p>O <strong>Aerobús</strong> liga os dois terminais ao centro, 24 horas por dia, todos os dias do ano. A viagem demora 30 a 35 minutos. <Src href="https://aerobusbarcelona.es/en/faqs/" /></p>
          <TransitSteps options={[{
            from: 'Aeroporto, saída do desembarque (T1 ou T2)', line: 'Aerobús A1 (do T1) ou A2 (do T2)', to: 'Plaça Universitat', lastLeg: 'Cerca de 300 m a pé, 5 min', back: 'Plaça Catalunya ou Carrer Sepúlveda (não é em Plaça Universitat)',
            source: { line: 'https://aerobusbarcelona.es/en/faqs/' },
          }]} />
          <ol className="steps">
            <li>Veja em que terminal você vai desembarcar. No <strong>T1</strong>, pegue a linha <strong>A1</strong>. No <strong>T2</strong>, a linha <strong>A2</strong>. Siga as placas «Aerobús» na saída do desembarque.</li>
            <li>Compre a passagem na internet, na máquina do ponto ou no próprio ônibus, com cartão ou dinheiro.</li>
            <li>Desça em <strong>Plaça Universitat</strong>. É a última parada antes de Plaça Catalunya.</li>
            <li>Com o prédio antigo da universidade à sua direita, siga pela Gran Via até o Carrer d’Aribau. Vire à direita e suba um quarteirão.</li>
            <li>Vire à esquerda no Carrer de la Diputació. O 218 fica logo ali, do lado esquerdo.</li>
          </ol>
          <p className="actions"><a className="btn" href={`https://www.google.com/maps/dir/?api=1&origin=${busStop.lat},${busStop.lng}&destination=${dest}&travelmode=walking`} target="_blank" rel="noreferrer">Do ponto até em casa, a pé<Icon name="out" /></a></p>
          <dl className="glance">
            <div><dt>Preço</dt><dd>7,75 € por pessoa, só ida; 13,30 € ida e volta</dd></div>
            <div><dt>A pé, no fim</dt><dd>Cerca de 300 m, 5 minutos</dd></div>
            <div><dt>Crianças</dt><dd>Grátis até os 4 anos</dd></div>
          </dl>
          <p className="fine">Preço das normas de uso do operador, versão de março de 2026. <Src href="https://aerobusbarcelona.es/wp-content/uploads/2026/04/Normas-de-Uso-Aerobus-0326.pdf" /></p>
          <p><strong>Na volta para o aeroporto</strong>, o Aerobús não pega passageiros em Plaça Universitat. Pegue o ônibus em Plaça Catalunya ou no Carrer Sepúlveda. <Src href="https://aerobusbarcelona.es/en/faqs/" /></p>
        </div>
        <div className="where-map">
          <LazyMap label="Mapa: do ponto do Aerobús até em casa" fitZoom={17} labelZoom={15} pins={[{ key: 'bus', name: 'Ponto do Aerobús', label: '1', lat: busStop.lat, lng: busStop.lng }, { key: 'home', name: 'Casa', label: '2', lat: home.lat, lng: home.lng }]} />
        </div>
        </div>
      </section></div>

      <div className="wrap"><section id="taxi" tabIndex={-1} className="grp" aria-labelledby="h-car">
        <h2 id="h-car">De táxi ou Uber</h2>
        <p className="lead">Cerca de 20 a 30 minutos, conforme o trânsito. Mostre o endereço ao motorista: «Diputació, dos-cents divuit, tocant a Aribau».</p>
        <div className="arrive-two">
          <section>
            <h3>Táxi</h3>
            <p>Os táxis oficiais são pretos e amarelos. Use só o ponto oficial, na saída do desembarque dos dois terminais, e recuse quem abordar você lá dentro.</p>
            <dl className="glance">
              <div><dt>Quanto custa</dt><dd>Calcule de 26 € a 36 €, sem trânsito</dd></div>
              <div><dt>Mínimo</dt><dd>21 €, com suplementos</dd></div>
            </dl>
            <p>Não há preço fixo até o centro: vale o taxímetro, que já soma 4,60 € de aeroporto. À noite, aos sábados e nos feriados, o quilômetro é mais caro. Malas e pagamento com cartão não têm custo extra. Peça o recibo. <a href="https://taxi.amb.cat/en/usuari/tarifes" target="_blank" rel="noreferrer">Tarifas oficiais</a>, <a href="https://www.barcelona.com/transportation/barcelona-airport-bcn/taxi" target="_blank" rel="noreferrer">estimativa</a></p>
          </section>
          <section>
            <h3>Uber</h3>
            <p>Peça o carro só depois de pegar as malas. O aplicativo indica o ponto de embarque do seu terminal, que não é o ponto de táxi.</p>
            <dl className="glance">
              <div><dt>Quanto custa</dt><dd>Em média, cerca de 30 €</dd></div>
              <div><dt>Destino</dt><dd>Carrer de la Diputació, 218</dd></div>
            </dl>
            <p>O preço aparece antes de você confirmar e sobe quando há muita demanda. Compare com a Cabify e a Bolt, que também atendem no aeroporto. <Src href="https://www.barcelona.com/transportation/barcelona-airport-bcn/taxi" /></p>
          </section>
        </div>
      </section></div>
      <div className="wrap"><section id="telefones" tabIndex={-1} className="grp" aria-labelledby="h-tel">
        <h2 id="h-tel">Telefones úteis</h2>
        <dl className="glance">
          <div><dt>Emergências</dt><dd><a href="tel:112">112</a>: polícia, bombeiros e ambulância</dd></div>
          <div><dt>Saúde</dt><dd><a href="tel:061">061</a>: urgências médicas (CatSalut Respon)</dd></div>
          <div><dt>Prefeitura</dt><dd><a href="tel:010">010</a>: informações da cidade (pode ser cobrada)</dd></div>
        </dl>
        <p className="fine">Em perigo ou acidente, ligue sempre para o 112. <Src href="https://www.barcelona.cat/en/living-in-bcn/useful-phone-numbers" /></p>
      </section></div>
      <div className="wrap"><p className="fine">Consultado em dezembro de 2026. As tarifas de táxi são as de 2026 e podem mudar em janeiro. Confirme antes de viajar.</p></div>
      </Paged>
    </>
  )
}
