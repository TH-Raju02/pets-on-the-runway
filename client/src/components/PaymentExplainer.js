import { PAYMENT_TERMS } from '@/content/copy';

export default function PaymentExplainer() {
  return (
    <section aria-labelledby="pay-h" className="card">
      <h3 id="pay-h">Deposit and balance</h3>
      <div className="price-split">
        <div className="price-box deposit">
          <span className="lbl">Pay now, to confirm</span>
          <span className="amt">$250</span>
          Nonrefundable booking deposit, per breeder booking, regardless of the number of pets.
        </div>
        <div className="price-box">
          <span className="lbl">Pay at delivery</span>
          <span className="amt">Balance</span>
          Remaining transportation balance, due at the destination on drop-off, paid directly to the designated flight nanny.
        </div>
      </div>
      <p style={{ marginBottom: 0 }}>{PAYMENT_TERMS}</p>
      <p className="hint" style={{ marginTop: '.6rem' }}>There is no online payment on this website.</p>
    </section>
  );
}
