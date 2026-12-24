import type { Translations } from '@/lib/i18n/locales/zh-TW'

const paymentAmounts = ['NT$680', 'NT$320'] as const

export function LandingHeroLedger({ t }: { t: Translations['landing']['heroA3'] }) {
  return (
    <>
      <section className="landing-a3-ledger" aria-label={t.ledgerAria}>
        <header className="landing-a3-ledger-heading">
          <h2>{t.ledgerTitle}</h2>
          <span>{t.ledgerSplit}</span>
        </header>
        <ul className="landing-a3-payments" role="list">
          {t.payments.map(({ avatar, item, payer }, index) => (
            <li key={item}>
              <span className="landing-a3-avatar" aria-hidden="true">{avatar}</span>
              <span className="landing-a3-payment-details">
                <strong>{item}</strong>
                <span>{payer}</span>
              </span>
              <strong className="landing-a3-amount">{paymentAmounts[index]}</strong>
            </li>
          ))}
        </ul>
        <div className="landing-a3-balance">
          <p>
            <span>{t.balanceLabel}</span>
            <strong>{t.balanceSentence}</strong>
          </p>
          <strong className="landing-a3-amount">NT$180</strong>
        </div>
      </section>
      <p className="landing-a3-sample-note">{t.sampleNote}</p>
    </>
  )
}
