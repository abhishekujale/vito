import { useMemo, useState } from "react";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

const initialForm = {
  ownerName: "",
  pan: "",
  businessType: "retail",
  monthlyRevenue: "",
  requestedAmount: "",
  tenureMonths: "",
  loanPurpose: "",
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [decision, setDecision] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = useMemo(() => {
    return Object.values(form).every(Boolean);
  }, [form]);

  function onInputChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setDecision(null);
    setError("");
    setIsLoading(true);

    try {
      const businessPayload = {
        ownerName: form.ownerName,
        pan: form.pan.toUpperCase(),
        businessType: form.businessType,
        monthlyRevenue: Number(form.monthlyRevenue),
      };

      const loanPayload = {
        requestedAmount: Number(form.requestedAmount),
        tenureMonths: Number(form.tenureMonths),
        loanPurpose: form.loanPurpose,
      };

      const profileResponse = await fetch(`${API_BASE_URL}/business-profiles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(businessPayload),
      });
      const profileData = await profileResponse.json();
      if (!profileResponse.ok) {
        throw new Error(profileData?.error?.details?.join(", ") || profileData?.error?.message || "Profile submission failed");
      }

      const loanResponse = await fetch(`${API_BASE_URL}/loan-applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...loanPayload,
          businessProfileId: profileData.data.businessProfileId,
        }),
      });
      const loanData = await loanResponse.json();
      if (!loanResponse.ok) {
        throw new Error(loanData?.error?.details?.join(", ") || loanData?.error?.message || "Loan submission failed");
      }

      const decisionResponse = await fetch(`${API_BASE_URL}/decisions/${loanData.data.loanApplicationId}`);
      const decisionData = await decisionResponse.json();
      if (!decisionResponse.ok) {
        throw new Error(decisionData?.error?.message || "Decision fetch failed");
      }

      setDecision(decisionData.data);
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="container">
      <header>
        <h1>Vitto MSME Lending Decision System</h1>
        <p className="subtitle">
          Capture an MSME profile, evaluate credit risk, and return decision reasoning.
        </p>
      </header>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Business Owner Name
          <input name="ownerName" value={form.ownerName} onChange={onInputChange} />
        </label>
        <label>
          PAN (e.g. ABCDE1234F)
          <input name="pan" value={form.pan} onChange={onInputChange} maxLength={10} />
        </label>
        <label>
          Business Type
          <select name="businessType" value={form.businessType} onChange={onInputChange}>
            <option value="retail">Retail</option>
            <option value="manufacturing">Manufacturing</option>
            <option value="services">Services</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Monthly Revenue (INR)
          <input
            name="monthlyRevenue"
            type="number"
            min="1"
            value={form.monthlyRevenue}
            onChange={onInputChange}
          />
        </label>
        <label>
          Requested Loan Amount (INR)
          <input
            name="requestedAmount"
            type="number"
            min="1"
            value={form.requestedAmount}
            onChange={onInputChange}
          />
        </label>
        <label>
          Repayment Tenure (Months)
          <input
            name="tenureMonths"
            type="number"
            min="3"
            max="84"
            value={form.tenureMonths}
            onChange={onInputChange}
          />
        </label>
        <label className="full">
          Loan Purpose
          <textarea name="loanPurpose" value={form.loanPurpose} onChange={onInputChange} />
        </label>
        <button type="submit" disabled={!canSubmit || isLoading}>
          {isLoading ? "Processing..." : "Get Lending Decision"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {decision && (
        <section className="decision">
          <h2>Decision Result</h2>
          <p>
            <strong>Status:</strong>{" "}
            <span className={decision.decision === "Approved" ? "approved" : "rejected"}>
              {decision.decision}
            </span>
          </p>
          <p>
            <strong>Credit Score:</strong> {decision.score}
          </p>
          <p>
            <strong>Reason Codes:</strong> {decision.reasons.join(", ")}
          </p>
        </section>
      )}
    </main>
  );
}

export default App;
