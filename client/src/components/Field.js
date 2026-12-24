export function Field({ id, label, required, hint, error, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="err" id={`${id}-err`} role="alert">{error}</span>}
    </div>
  );
}

export function Input({ id, label, required, hint, error, value, onChange, type = 'text', ...rest }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({ id, label, required, hint, error, value, onChange, rows = 4, ...rest }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        name={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        {...rest}
      />
    </Field>
  );
}

export function Select({ id, label, required, hint, error, value, onChange, options, placeholder }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <select
        id={id}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field>
  );
}

export function Honeypot({ value, onChange }) {
  return (
    <div className="hp" aria-hidden="true">
      <label htmlFor="website_url">Leave this field empty</label>
      <input
        type="text"
        id="website_url"
        name="website_url"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function SubmitBar({ sending, formError, label }) {
  return (
    <div>
      {formError && <p className="alert" role="alert">{formError}</p>}
      <button type="submit" className="btn btn-primary" disabled={sending} style={{ marginTop: '1rem' }}>
        {sending ? 'Sending…' : label}
      </button>
    </div>
  );
}

export function Success({ title, reference, children }) {
  return (
    <div className="success-box" role="status" tabIndex={-1}>
      <h2>{title}</h2>
      {reference && (
        <>
          <p>Your reference number is:</p>
          <p className="ref">{reference}</p>
          <p>Please keep it. Quote it if you contact us about this request.</p>
        </>
      )}
      {children}
    </div>
  );
}
