"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ImagePlus, LoaderCircle, X } from "lucide-react";

export function QuoteDialog({ product = "" }: { product?: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsUnavailable, setProductsUnavailable] = useState(false);
  const [artworkFileName, setArtworkFileName] = useState("");
  const [scrollStep, setScrollStep] = useState(0);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  function openForm() {
    setSuccess(false);
    setProductsLoading(true);
    setProductsUnavailable(false);
    setSelectedProduct("");
    setArtworkFileName("");
    setScrollStep(0);
    setOpen(true);
  }
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch("/api/products/options", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load products");
        return await response.json() as { id: string; name: string }[];
      })
      .then((availableProducts) => {
        setProducts(availableProducts);
        if (availableProducts.some((availableProduct) => availableProduct.name === product)) setSelectedProduct(product);
      })
      .catch(() => {
        if (!controller.signal.aborted) setProductsUnavailable(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setProductsLoading(false);
      });
    return () => controller.abort();
  }, [open, product]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/quotes", { method: "POST", body: new FormData(event.currentTarget) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not send your request.");
      setSuccess(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not send your request."); }
    finally { setBusy(false); }
  }
  return <>
    <button className="button button-accent" onClick={openForm}>Request a quote <span aria-hidden>↗</span></button>
    {open && createPortal(<div className="dialog-backdrop quote-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <section className="quote-dialog" role="dialog" aria-modal="true" aria-labelledby="quote-title">
        <button className="dialog-close" aria-label="Close quote form" onClick={() => setOpen(false)}><X size={20}/></button>
        {!success && <nav className="quote-scroll-dots" aria-label="Quote form scroll positions">{Array.from({ length: 5 }, (_, index) => <button key={index} type="button" className={scrollStep === index ? "active" : ""} aria-label={`Scroll to form position ${index + 1} of 5`} aria-current={scrollStep === index ? "step" : undefined} onClick={() => { const panel = dialogContentRef.current; if (panel) panel.scrollTo({ top: (panel.scrollHeight - panel.clientHeight) * index / 4, behavior: "smooth" }); }}/>)}</nav>}
        <div className="quote-dialog-content" ref={dialogContentRef} onScroll={(event) => { const panel = event.currentTarget; const maxScroll = panel.scrollHeight - panel.clientHeight; setScrollStep(maxScroll > 0 ? Math.round(panel.scrollTop / maxScroll * 4) : 0); }}>
        {success ? <div className="quote-success"><span className="success-icon"><Check/></span><p className="eyebrow">Request received</p><h2 id="quote-title">We’ll be in touch.</h2><p>Your project details are with our team. We’ll follow up using the contact information you shared.</p><button className="button button-dark" onClick={() => setOpen(false)}>Done</button></div> : <>
          <p className="eyebrow">Tell us about your project</p><h2 id="quote-title">Let us know</h2><p className="dialog-intro">Share a few details and our team will help shape the next step.</p>
          <form className="quote-form" onSubmit={submit}>
            <label>Your name<input name="name" required minLength={2} autoComplete="name" placeholder="Full name"/></label>
            <label>Work email<input name="email" required type="email" autoComplete="email" placeholder="you@company.com"/></label>
            <div className="form-row"><label>Company <span>optional</span><input name="company" autoComplete="organization" placeholder="Company name"/></label><label>Phone <span>optional</span><input name="phone" type="tel" autoComplete="tel" placeholder="Phone number"/></label></div>
            <div className="form-row"><label>Quantity <span>optional</span><input name="quantity" placeholder="Approx. units"/></label><label>Size or shape <span>optional</span><input name="size" placeholder="Dimensions or garment sizes"/></label></div>
            <div className="form-row"><label>Colors <span>optional</span><input name="colors" placeholder="Colors or references"/></label><label>Target timing <span>optional</span><input name="timeline" placeholder="When do you need it?"/></label></div>
            <label>What are you looking to make?<select name="productName" value={selectedProduct} required disabled={productsLoading} onChange={(event) => setSelectedProduct(event.target.value)}><option value="">{productsLoading ? "Loading products…" : "Choose a product"}</option>{products.map((availableProduct) => <option key={availableProduct.id} value={availableProduct.name}>{availableProduct.name}</option>)}<option value="Other / not sure yet">Other / not sure yet</option></select>{productsUnavailable && <span role="status">The product list could not load. You can choose “Other / not sure yet” or try reopening the form.</span>}</label>
            <label>Project notes<textarea name="details" required minLength={10} rows={3} placeholder="Tell us about the design, timeline or anything else we should know."/></label>
            <label>Artwork or reference file <span>optional · 10 MB max</span><span className="artwork-picker"><ImagePlus size={23} strokeWidth={1.7} aria-hidden="true"/><span className="artwork-picker-copy"><strong>Choose a reference image</strong><small>{artworkFileName || "Image, PDF or artwork file"}</small></span><input name="artwork" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.ai,.eps" aria-label="Choose artwork or reference image" onChange={(event) => setArtworkFileName(event.currentTarget.files?.[0]?.name || "")}/></span></label>
            <div className="hp" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-accent quote-submit" disabled={busy}>{busy ? <><LoaderCircle className="spinner" size={18}/> Sending…</> : <>Send project request <span>↗</span></>}</button>
            <p className="privacy-note">Your project details are only shared with our team.</p>
          </form>
        </>}
        </div>
      </section>
    </div>, document.body)}
  </>;
}
