import Image from "next/image";
import { LockKeyhole } from "lucide-react";
import { ProductLogo } from "@/components/ProductLogo";
import runner from "@/assets/runner.webp";
import styles from "./AgenPazDemo.module.css";

export type CheckoutStep = "approve" | "placing" | "done";

// Adapted from the AgenPaz buyer UI (PIVOTA-Agent b44f2c084, src/agenpas).
// Render only the three screens for this fictional order. No checkout script,
// session, authentication, card capture or purchase request is involved.
const store = "stridesupply.example";
const card = "Visa ending 4242";
const maximum = "$28.00";
const total = "$26.50";

function Summary({ step }: { step: CheckoutStep }) {
  const done = step === "done";
  return (
    <div className={styles.summary}>
      {!done && (
        <p className={styles.cap}>
          {step === "placing" ? "You approved up to " : "You'll approve up to "}{maximum}
        </p>
      )}
      <p className={styles.store}>{store}</p>
      {done && <p className="mb-1 text-sm font-semibold opacity-75">Total charged</p>}
      <p className={styles.amount}>{done ? total : maximum}</p>
      {!done && (
        <dl className={styles.parts}>
          <div><dt>Item</dt><dd>$22.00</dd></div>
          <div><dt>Tax allowance</dt><dd>$2.00</dd></div>
          <div><dt>Shipping allowance</dt><dd>$4.00</dd></div>
        </dl>
      )}
      <div className={styles.item}>
        <Image src={runner} unoptimized width={44} height={44} alt="" className="size-11 rounded-lg bg-white object-contain" />
        <div>
          <p className="font-semibold">Retro Runner</p>
          <p className="mt-0.5 text-balance text-xs opacity-75">Orange / Cream · US&nbsp;9 · Qty&nbsp;1</p>
        </div>
      </div>
    </div>
  );
}

function Approval({ onApprove }: { onApprove: () => void }) {
  return (
    <>
      <h3>Approve your purchase</h3>
      <p>With Face ID or fingerprint, on our payment partner&apos;s secure page.</p>
      <dl className={styles.rows}>
        <div><dt>Pay with</dt><dd>{card}</dd></div>
        <div>
          <dt>Ship to</dt>
          <dd>Alex Sample<br />123 Example St<br />Portland ME 04101, US</dd>
        </div>
      </dl>
      <button type="button" className={styles.approve} onClick={onApprove}>
        Approve {maximum}<span className="text-sm font-normal"> · Demo</span>
      </button>
      <p className={styles.assure}>
        This is the most you&apos;re approving, including an allowance for shipping and tax.
        The store&apos;s final total may be lower.
      </p>
    </>
  );
}

function Receipt() {
  return (
    <>
      <h3 className={styles.confirmed}>
        <span className={styles.success} aria-hidden />
        Your order is placed
      </h3>
      <p>Your order at {store} is confirmed.</p>
      <dl className={styles.rows}>
        <div><dt>Order number</dt><dd>#1024</dd></div>
        <div><dt>Items</dt><dd>$22.00</dd></div>
        <div><dt>Shipping</dt><dd>$3.00</dd></div>
        <div><dt>Tax</dt><dd>$1.50</dd></div>
        <div><dt>Total charged</dt><dd>{total}</dd></div>
        <div><dt>Paid with</dt><dd>{card}</dd></div>
        <div><dt>Store</dt><dd>{store}</dd></div>
      </dl>
      <p className={styles.assure}>You can go back to the chat now.</p>
    </>
  );
}

export function AgenPazDemo({ step, onApprove }: { step: CheckoutStep; onApprove: () => void }) {
  return (
    <div className={styles.shell}>
      <div className={styles.bar}>
        <ProductLogo product="AgenPaz" height={22} />
        <span><LockKeyhole size={14} aria-hidden /> Secure</span>
      </div>
      <p className={styles.context}>Started in your chat</p>
      <div className={styles.checkout}>
        <Summary step={step} />
        <div className={styles.sheet}>
          {step === "approve" && <Approval onApprove={onApprove} />}
          {step === "placing" && (
            <>
              <span className={styles.spinner} aria-hidden />
              <h3>Placing your order at {store}…</h3>
              <p>This usually takes under a minute. You can keep this page open.</p>
            </>
          )}
          {step === "done" && <Receipt />}
        </div>
        <p className={styles.foot}>
          You enter your card on our payment partner&apos;s page. We do not ask for or keep your card number.
        </p>
      </div>
    </div>
  );
}
