"use client";

import { useState, type FormEvent } from "react";
import { createInvoice } from "@/app/(dashboard)/earnings/actions";

interface ClientOption {
  id: string;
  name: string;
  company: string;
}

interface InvoiceFormProps {
  clients: ClientOption[];
}

export function InvoiceForm({ clients }: InvoiceFormProps) {
  const [clientId, setClientId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [projectName, setProjectName] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<"USD" | "KES">("USD");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    const parsedAmount = Number(amount);

    if (
      !clientId ||
      !invoiceNumber.trim() ||
      !projectName.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      !dueDate
    ) {
      setMessage("Please complete all required fields.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const result = await createInvoice({
        client_id: clientId,
        invoice_number: invoiceNumber.trim(),
        project_name: projectName.trim(),
        amount: parsedAmount,
        currency,
        due_date: dueDate,
        notes: notes.trim(),
      });

      if (!result.success) {
        setMessage(result.error ?? "Unable to create invoice.");
        return;
      }

      setMessage("Invoice created successfully!");
      window.location.reload();
    } catch {
      setMessage("Something went wrong while creating the invoice.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card-surface p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-white">
        Create Invoice
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        Create an invoice for an existing freelance client.
      </p>

      {clients.length === 0 ? (
        <p className="mt-4 text-sm text-amber-300">
          Add a client before creating an invoice.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="invoice-client" className="mb-1 block text-sm text-slate-300">
              Client
            </label>
            <select
              id="invoice-client"
              required
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              className="glass-input w-full px-3 py-2.5"
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} - {client.company}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="invoice-number" className="mb-1 block text-sm text-slate-300">
                Invoice Number
              </label>
              <input
                id="invoice-number"
                required
                maxLength={100}
                value={invoiceNumber}
                onChange={(event) => setInvoiceNumber(event.target.value)}
                placeholder="INV-001"
                className="glass-input w-full px-3 py-2.5"
              />
            </div>

            <div>
              <label htmlFor="invoice-project" className="mb-1 block text-sm text-slate-300">
                Project Name
              </label>
              <input
                id="invoice-project"
                required
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="Website Development"
                className="glass-input w-full px-3 py-2.5"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="invoice-amount" className="mb-1 block text-sm text-slate-300">
                Amount
              </label>
              <input
                id="invoice-amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="glass-input w-full px-3 py-2.5"
              />
            </div>

            <div>
              <label htmlFor="invoice-currency" className="mb-1 block text-sm text-slate-300">
                Currency
              </label>
              <select
                id="invoice-currency"
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value as "USD" | "KES")
                }
                className="glass-input w-full px-3 py-2.5"
              >
                <option value="USD">USD</option>
                <option value="KES">KES</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="invoice-due-date" className="mb-1 block text-sm text-slate-300">
              Due Date
            </label>
            <input
              id="invoice-due-date"
              type="date"
              required
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="glass-input w-full px-3 py-2.5"
            />
          </div>

          <div>
            <label htmlFor="invoice-notes" className="mb-1 block text-sm text-slate-300">
              Notes (Optional)
            </label>
            <textarea
              id="invoice-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="glass-input w-full px-3 py-2.5"
            />
          </div>

          {message && (
            <p role="status" className="text-sm text-sky-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Creating Invoice..." : "Create Invoice"}
          </button>
        </form>
      )}
    </section>
  );
}
