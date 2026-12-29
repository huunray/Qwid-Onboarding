/* ============================================================
   Code boxes (email / phone codes, PIN). One digit per box:
   typing moves on, Backspace moves back, paste fills the row,
   and Tab on an unfinished row fills it with a demo code.
   The parent drives it through a ref: value(), clear(), focus(),
   invalid() (shake), valid(), reset().
   ============================================================ */

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";

const Otp = forwardRef(function Otp(props, ref) {
  const { id, len, mask, className, ariaLabel, masked } = props;
  const maskedAttr = mask === "1";
  const [digits, setDigits] = useState(() => Array(len).fill(""));
  const digitsRef = useRef(digits);
  const [flags, setFlags] = useState({ valid: false, invalid: false });
  const boxRef = useRef(null);
  const inputs = useRef([]);
  const cb = useRef(props);
  cb.current = props;

  function write(next) {
    digitsRef.current = next;
    setDigits(next);
  }
  function value() { return digitsRef.current.join(""); }
  function changed(next) {
    setFlags((f) => (f.invalid ? { ...f, invalid: false } : f));
    if (cb.current.onChange) cb.current.onChange(next.join(""));
  }
  function fill(from, text, base) {
    const d = String(text).replace(/\D/g, "").split("");
    const next = base.slice();
    for (let j = from; j < len && d.length; j++) next[j] = d.shift();
    write(next);
    const nextEmpty = next.findIndex((x) => !x);
    (inputs.current[nextEmpty] || inputs.current[len - 1]).focus();
    changed(next);
  }
  function clear() {
    const blank = Array(len).fill("");
    write(blank);
    changed(blank);
  }

  useImperativeHandle(ref, () => ({
    value,
    clear,
    focus() { setTimeout(() => inputs.current[0] && inputs.current[0].focus(), 30); },
    invalid() {
      flushSync(() => setFlags((f) => ({ ...f, invalid: false })));
      void boxRef.current.offsetWidth;          // restart the shake
      write(Array(len).fill(""));
      setFlags((f) => ({ ...f, invalid: true }));
      inputs.current[0].focus();
    },
    valid() { setFlags((f) => ({ ...f, valid: true })); },
    reset() {
      setFlags({ valid: false, invalid: false });
      clear();
    }
  }));

  function onInput(i, e) {
    const v = e.target.value.replace(/\D/g, "");
    if (v.length > 1) {
      const base = digitsRef.current.slice();
      base[i] = "";
      fill(i, v, base);
      return;
    }
    const next = digitsRef.current.slice();
    next[i] = v;
    write(next);
    if (v && inputs.current[i + 1]) inputs.current[i + 1].focus();
    changed(next);
  }

  function onKeyDown(i, e) {
    const cur = digitsRef.current;
    if (e.key === "Backspace" && !cur[i] && inputs.current[i - 1]) {
      const next = cur.slice();
      next[i - 1] = "";
      write(next);
      inputs.current[i - 1].focus();
      changed(next);
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && inputs.current[i - 1]) {
      inputs.current[i - 1].focus();
      e.preventDefault();
    } else if (e.key === "ArrowRight" && inputs.current[i + 1]) {
      inputs.current[i + 1].focus();
      e.preventDefault();
    } else if (e.key === "Enter" && value().length === len && cb.current.onEnter) {
      cb.current.onEnter();
    } else if (e.key === "Tab" && !e.shiftKey && value().length < len && cb.current.autoValue) {
      e.preventDefault();
      // commit now, so the step's button is already enabled when focus moves to it
      flushSync(() => fill(0, cb.current.autoValue(), Array(len).fill("")));
      if (cb.current.onAutoFilled) cb.current.onAutoFilled();
    }
  }

  function onPaste(i, e) {
    e.preventDefault();
    fill(i, (e.clipboardData || window.clipboardData).getData("text"), digitsRef.current.slice());
  }

  const cls = className + (flags.valid ? " is-valid" : "") + (flags.invalid ? " is-invalid" : "");
  return (
    <div className={cls} id={id} data-len={String(len)} data-mask={mask} role="group" aria-label={ariaLabel} ref={boxRef}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type={masked ? "password" : "text"}
          inputMode="numeric"
          autoComplete={i === 0 && !maskedAttr ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={(maskedAttr ? "PIN digit " : "Digit ") + (i + 1)}
          className={d ? "is-filled" : undefined}
          value={d}
          onChange={(e) => onInput(i, e)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => onPaste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
});

export default Otp;
