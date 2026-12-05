"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { c, labels as l } from "@/lib/content";
import {
  environments,
  industries,
  schema,
  type RequestData,
} from "@/lib/discovery";

export default function ContactSection() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [env, setEnv] = useState<(typeof environments)[number]>("SAP S/4HANA");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RequestData>({
    resolver: zodResolver(schema),
    defaultValues: { environment: "SAP S/4HANA" },
  });

  async function onSubmit(data: RequestData) {
    setStatus("");
    try {
      const r = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, environment: env }),
      });
      if (!r.ok || !(await r.json()).success) throw new Error("Failed");
      setStatus("ok");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      className="contact-band section-pad"
      id="contact"
    >
      <div className="container">
        <div className="contact-top-bar">
          <span className="eyebrow">CONTACT // ADVISORY &amp; DELIVERY</span>
        </div>

        <h2>{c.contact.title}</h2>

        <div className="contact-actions">
          <a className="nordan-link" href={`mailto:${c.email}`}>
            <span>{c.email}</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </a>

          <button
            type="button"
            className="nordan-link"
            aria-expanded={drawerOpen}
            aria-controls="assessment-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <span>{c.contact.triggerLabel}</span>
            <span className="arrow" aria-hidden="true">
              {drawerOpen ? "↓" : "→"}
            </span>
          </button>
        </div>

        {drawerOpen && (
          <div id="assessment-drawer" className="contact-drawer" aria-live="polite">
            {status === "ok" ? (
              <div className="form-status" role="status">
                {l.success}
              </div>
            ) : (
              <form
                className="contact-form"
                noValidate
                onSubmit={handleSubmit(onSubmit)}
              >
                <div className="full-row">
                  <label>Primary Environment</label>
                  <div
                    className="env-pills"
                    role="group"
                    aria-label="Primary environment"
                  >
                    {environments.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={env === item}
                        onClick={() => {
                          setEnv(item);
                          setValue("environment", item);
                        }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {(["name", "email", "company", "industry", "decision"] as const).map(
                  (k, i) => {
                    const props = {
                      ...register(k),
                      id: k,
                      required: true,
                      "aria-invalid": !!errors[k],
                      "aria-describedby": errors[k] ? k + "Error" : undefined,
                    };
                    return (
                      <div
                        key={k}
                        className={k === "decision" ? "full-row" : undefined}
                      >
                        <label htmlFor={k}>{l.fields[i]}</label>
                        {k === "industry" ? (
                          <select {...props}>
                            <option value="">{l.choose}</option>
                            {industries.map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        ) : k === "decision" ? (
                          <textarea rows={4} {...props} />
                        ) : (
                          <input
                            type={k === "email" ? "email" : "text"}
                            autoComplete={k === "company" ? "organization" : k}
                            {...props}
                          />
                        )}
                        {errors[k] && (
                          <span className="field-error" id={k + "Error"}>
                            {errors[k]?.message}
                          </span>
                        )}
                      </div>
                    );
                  },
                )}

                <input
                  hidden
                  tabIndex={-1}
                  autoComplete="off"
                  {...register("website")}
                />

                <div className="full-row">
                  <button
                    type="submit"
                    className="submit-btn"
                    disabled={isSubmitting}
                  >
                    <span>{isSubmitting ? l.busy : l.send}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <p className="form-note full-row">{l.demo}</p>

                {(status === "error" || errors.website) && (
                  <p className="field-error full-row" role="alert">
                    {l.error}
                  </p>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
