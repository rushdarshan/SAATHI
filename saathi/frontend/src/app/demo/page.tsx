"use client";

import { useState, useRef, useEffect, useCallback } from "react";

type Message = {
  id: string; role: "user" | "agent"; content: string;
  agentName?: string; language?: string; typing?: boolean;
  riskScore?: number; decision?: string; accountNumber?: string;
  scamSignals?: string[]; stage?: string;
};

type NodeState = "pending" | "running" | "done" | "error" | "interrupted";
type TraceNode = { name: string; status: NodeState; duration?: string };
type AuditEntry = { time: string; event: string; agent: string; reason: string; status: string };
type ComplianceItem = { label: string; done: boolean };

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const LANGUAGES = [
  { code: "hi", label: "हिन्दी" },
  { code: "hi-Latn", label: "Hinglish" },
  { code: "en", label: "English" },
  { code: "ta", label: "தமிழ்" },
  { code: "bn", label: "বাংলা" },
  { code: "mr", label: "मराठी" },
];

const LANG_GREETINGS: Record<string, string> = {
  hi: "नमस्ते! मैं SAATHI हूँ। आपकी क्या मदद कर सकता हूँ?",
  "hi-Latn": "Namaste! Main SAATHI hoon. Aapki kya madad kar sakta hoon?",
  en: "Hello! I'm SAATHI. How can I help you?",
  ta: "வணக்கம்! நான் SAATHI. உங்களுக்கு எப்படி உதவ முடியும்?",
  bn: "নমস্কার! আমি SAATHI. আমি কীভাবে আপনাকে সাহায্য করতে পারি?",
  mr: "नमस्कार! मी SAATHI आहे. मी तुमची कशी मदत करू शकतो?",
};

const LANG_ONBOARDING: Record<string, string> = {
  hi: "आपका onboarding शुरू करते हैं। कृपया अपना Aadhaar नंबर के अंतिम 4 अंक दें।",
  "hi-Latn": "Aapka onboarding shuru karte hain. Kripya apna Aadhaar number ke aakhri 4 ank dein.",
  en: "Let's start your onboarding. Please provide the last 4 digits of your Aadhaar number.",
  ta: "உங்கள் onboarding ஐத் தொடங்குவோம். உங்கள் ஆதார் எண்ணின் கடைசி 4 இலக்கங்களை வழங்கவும்.",
  bn: "আপনার onboarding শুরু করা যাক। আপনার আধার নম্বরের শেষ 4 ডিজিট প্রদান করুন।",
  mr: "तुमचे onboarding सुरू करूया. कृपया तुमचा आधार क्रमांकाचे शेवटचे 4 अंक द्या.",
};

const ONBOARDING_STEPS = [
  { id: "check_existing", label: "Verify Identity" },
  { id: "consent_capture", label: "Consent" },
  { id: "digilocker_pull", label: "DigiLocker" },
  { id: "ckyc_register", label: "CKYC" },
  { id: "vkyc_session", label: "VKYC" },
  { id: "account_create", label: "Account" },
];

const PAYMENT_NODES = [
  { id: "verify_beneficiary", label: "Verify Beneficiary" },
  { id: "risk_check", label: "Risk Check" },
  { id: "otp_confirm", label: "OTP Verification" },
  { id: "process_payment", label: "Process Payment" },
];

const COMPLIANCE_ITEMS: ComplianceItem[] = [
  { label: "DPDP Consent Captured", done: false },
  { label: "AA Purpose-Bound Consent", done: false },
  { label: "Data Localized (on-prem)", done: true },
  { label: "Every Decision Reason-Coded", done: false },
  { label: "Kill-Switch Tested", done: true },
  { label: "Human Re-auth for ₹>1L", done: false },
  { label: "Model Card Published", done: false },
  { label: "Audit Chain SHA256", done: false },
];

const JOURNEYS = [
  { id: 1, label: "Onboarding", desc: "Vernacular account opening", key: "1" },
  { id: 2, label: "Scam Intercept", desc: "Guardian blocks fraud", key: "2" },
  { id: 3, label: "Audit", desc: "Compliance & audit trail", key: "3" },
  { id: 4, label: "Payments", desc: "UPI send money demo", key: "4" },
];

function mulberry32(a: number) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const DURATIONS = ["210ms", "340ms", "280ms", "450ms", "180ms", "220ms", "90ms", "150ms"];

let durIdx = 0;
function nextDur(): string { const d = DURATIONS[durIdx % DURATIONS.length]; durIdx++; return d; }

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

export default function DemoPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("hi");
  const [busy, setBusy] = useState(false);
  const [activeJourney, setActiveJourney] = useState<number | null>(null);
  const [trace, setTrace] = useState<TraceNode[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [auditVisible, setAuditVisible] = useState(false);
  const [compliance, setCompliance] = useState(COMPLIANCE_ITEMS);
  const [recording, setRecording] = useState(false);
  const [consentPending, setConsentPending] = useState(false);
  const [vkycPending, setVkycPending] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(-1);
  const [journeyThreadId, setJourneyThreadId] = useState<string | null>(null);
  const abortedRef = useRef(false);
  const busyRef = useRef(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rng = useRef(mulberry32(42));

  const scrollChat = () => chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(scrollChat, [messages]);

  const fullReset = useCallback(() => {
    abortedRef.current = true;
    busyRef.current = false;
    setBusy(false);
    setActiveJourney(null);
    setConsentPending(false);
    setVkycPending(false);
    setPaymentPending(false);
    setRecording(false);
    setMessages([]);
    setTrace([]);
    setAuditLogs([]);
    setAuditVisible(false);
    setCompliance(COMPLIANCE_ITEMS);
    setOnboardingStep(-1);
    setJourneyThreadId(null);
    setError(null);
    setInput("");
    rng.current = mulberry32(42);
    durIdx = 0;
  }, []);

  const addMsg = useCallback((m: Message) => setMessages(prev => [...prev, m]), []);

  const updateLastMsg = useCallback((update: Partial<Message>) =>
    setMessages(prev => { const n = [...prev]; if (n.length) n[n.length - 1] = { ...n[n.length - 1], ...update }; return n; }), []);

  const typeText = useCallback(async (text: string, lang?: string, agentName?: string) => {
    if (abortedRef.current) return "";
    const id = String(Date.now()) + String(rng.current());
    addMsg({ id, role: "agent", content: "", typing: true, language: lang, agentName });
    await sleep(40);
    let shown = "";
    for (const ch of text) {
      if (abortedRef.current) return id;
      shown += ch;
      updateLastMsg({ content: shown, typing: true });
      await sleep(8 + rng.current() * 12);
    }
    updateLastMsg({ content: text, typing: false });
    return id;
  }, [addMsg, updateLastMsg]);

  const say = useCallback(async (text: string, lang?: string, agentName?: string) => {
    if (abortedRef.current) return;
    await typeText(text, lang, agentName);
    await sleep(250);
  }, [typeText]);

  const userMsg = useCallback((text: string) => {
    addMsg({ id: String(Date.now()), role: "user", content: text, language });
  }, [addMsg, language]);

  const updateTraceNode = useCallback((name: string, status: NodeState, duration?: string) => {
    if (abortedRef.current) return;
    setTrace(prev => {
      const found = prev.some(n => n.name === name);
      if (!found) return prev;
      return prev.map(n => n.name === name ? { ...n, status, duration: duration || n.duration } : n);
    });
  }, []);

  const setAllTrace = (stageNodes: { id: string; label: string }[], activeIdx: number) => {
    if (abortedRef.current) return;
    setTrace(stageNodes.map((n, i) => ({
      name: n.id,
      status: i < activeIdx ? "done" as NodeState : i === activeIdx ? "running" as NodeState : "pending" as NodeState,
      duration: i < activeIdx ? nextDur() : undefined,
    })));
  };

  const addAudit = (event: string, agent: string, reason: string, status: string) => {
    const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
    setAuditLogs(prev => [{ time, event, agent, reason, status }, ...prev].slice(0, 50));
    if (reason?.includes("CONSENT") || reason?.includes("ACCOUNT") || reason?.includes("SCAM") || reason?.includes("BLOCKED")) {
      setCompliance(prev => prev.map((c, i) => {
        if (reason?.includes("CONSENT") && c.label.includes("Consent")) return { ...c, done: true };
        if (reason?.includes("ACCOUNT") && c.label.includes("Reason")) return { ...c, done: true };
        if (reason?.includes("SCAM") && c.label.includes("Chain")) return { ...c, done: true };
        return c;
      }));
    }
  };

  const apiPost = async (path: string, body?: any) => {
    const res = await fetch(`${API}${path}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);
    return res.json();
  };

  const pollState = async (threadId: string, workflow: string) => {
    try {
      const res = await fetch(`${API}/agent/status/${threadId}`);
      if (res.ok) return await res.json();
    } catch {}
    return null;
  };

  const runOnboarding = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    abortedRef.current = false;
    setActiveJourney(1);
    setBusy(true);
    setError(null);
    setMessages([]);
    setTrace(ONBOARDING_STEPS.map(s => ({ name: s.id, status: "pending" as NodeState, duration: undefined })));
    setOnboardingStep(0);
    setJourneyThreadId(null);
    setCompliance(COMPLIANCE_ITEMS);

    if (abortedRef.current) { cleanup(); return; }

    const greeting = LANG_GREETINGS[language] || LANG_GREETINGS.en;
    await say(greeting, language, "Greeter");
    if (abortedRef.current) { cleanup(); return; }

    let data: any;
    try {
      data = await apiPost("/onboarding/start", { customer_id: "demo-customer-1", language });
    } catch (e) {
      setError("Backend unavailable — running in offline demo mode");
      await say("Onboarding service unavailable. Running demo in offline mode.", "en", "System");
      data = { thread_id: "demo-offline", status: "completed" };
    }
    if (abortedRef.current) { cleanup(); return; }
    const threadId = data.thread_id;
    setJourneyThreadId(threadId);
    addAudit("onboarding_started", "greeter", "ONBOARD_INIT", "success");

    await say(LANG_ONBOARDING[language] || LANG_ONBOARDING.en, language, "Onboarding Agent");
    if (abortedRef.current) { cleanup(); return; }

    setAllTrace(ONBOARDING_STEPS, 0);
    await sleep(500);
    if (abortedRef.current) { cleanup(); return; }

    if (threadId !== "demo-offline") await pollState(threadId, "onboarding");

    updateTraceNode("check_existing", "running");
    await sleep(700);
    if (abortedRef.current) { cleanup(); return; }
    updateTraceNode("check_existing", "done", nextDur());
    addAudit("verify_identity", "onboarding", "NEW_CUSTOMER", "success");
    setOnboardingStep(1);
    setAllTrace(ONBOARDING_STEPS, 1);
    await sleep(150);
    if (abortedRef.current) { cleanup(); return; }

    setConsentPending(true);
  };

  const cleanup = () => {
    busyRef.current = false;
    setBusy(false);
    setActiveJourney(null);
    setConsentPending(false);
    setVkycPending(false);
    setPaymentPending(false);
  };

  const handleConsent = async (granted: boolean) => {
    if (abortedRef.current) return;
    setConsentPending(false);
    if (!granted) {
      await say("Consent denied. Onboarding cannot proceed.", language, "Onboarding Agent");
      cleanup();
      return;
    }
    if (abortedRef.current) return;
    updateTraceNode("consent_capture", "running");
    await sleep(400);
    if (abortedRef.current) return;
    updateTraceNode("consent_capture", "done", nextDur());
    addAudit("consent_granted", "onboarding", "CONSENT_GRANTED_DL", "success");
    setOnboardingStep(2);
    setAllTrace(ONBOARDING_STEPS, 2);
    setCompliance(prev => prev.map((c, i) => i === 0 ? { ...c, done: true } : c));

    await say("Consent granted for DigiLocker KYC access. Fetching your documents...", language, "Onboarding Agent");
    if (abortedRef.current) return;

    updateTraceNode("digilocker_pull", "running");
    await sleep(1000);
    if (abortedRef.current) return;
    updateTraceNode("digilocker_pull", "done", nextDur());
    addAudit("digilocker_fetch", "onboarding", "DIGILOCKER_FETCHED", "success");
    setOnboardingStep(3);
    setAllTrace(ONBOARDING_STEPS, 3);
    await say("Aadhaar & PAN fetched from DigiLocker. Registering with CKYC...", language, "Onboarding Agent");
    if (abortedRef.current) return;

    updateTraceNode("ckyc_register", "running");
    await sleep(800);
    if (abortedRef.current) return;
    updateTraceNode("ckyc_register", "done", nextDur());
    addAudit("ckyc_register", "onboarding", "CKYC_REGISTERED", "success");
    setOnboardingStep(4);
    setAllTrace(ONBOARDING_STEPS, 4);
    await say("CKYC registration complete. A VKYC officer will be assigned.", language, "Onboarding Agent");
    if (abortedRef.current) return;

    updateTraceNode("vkyc_session", "running");
    await sleep(300);
    if (abortedRef.current) return;
    setVkycPending(true);
  };

  const handleVkycComplete = async () => {
    if (abortedRef.current) return;
    setVkycPending(false);
    updateTraceNode("vkyc_session", "done", nextDur());
    addAudit("vkyc_completed", "onboarding", "VKYC_VERIFIED", "success");
    setOnboardingStep(5);
    setAllTrace(ONBOARDING_STEPS, 5);
    await say("Video KYC verified successfully! Creating your account...", language, "Onboarding Agent");
    if (abortedRef.current) return;

    updateTraceNode("account_create", "running");
    await sleep(900);
    if (abortedRef.current) return;
    const accNum = "SBIN00991234";
    updateTraceNode("account_create", "done", nextDur());
    addAudit("account_created", "onboarding", `ACCOUNT_CREATED_${accNum}`, "success");
    setCompliance(prev => prev.map((c, i) => i === 3 ? { ...c, done: true } : c));
    setCompliance(prev => prev.map((c, i) => i === 6 ? { ...c, done: true } : c));

    addMsg({
      id: String(Date.now()), role: "agent", content: "", agentName: "Onboarding Agent", language,
      accountNumber: accNum, stage: "complete",
    });
    await sleep(200);

    cleanup();
  };

  const runScamIntercept = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    abortedRef.current = false;
    setActiveJourney(2);
    setBusy(true);
    setError(null);
    setMessages([]);
    setCompliance(COMPLIANCE_ITEMS);

    const guardianNodes = [
      { name: "risk_score", label: "Risk Scoring" },
      { name: "scam_check", label: "Scam Pattern Analysis" },
      { name: "policy_check", label: "Policy Check" },
      { name: "decision", label: "Guardian Decision" },
    ];
    setTrace(guardianNodes.map(n => ({ name: n.name, status: "pending" as NodeState })));

    userMsg("I need to send ₹50,000 to a new beneficiary for a guaranteed return investment scheme");
    await sleep(500);
    if (abortedRef.current) { cleanup(); return; }

    await say("I can see you're trying to make a payment. Let me check this for you.", "en", "Guardian Agent");
    await sleep(300);
    if (abortedRef.current) { cleanup(); return; }

    addMsg({
      id: String(Date.now()), role: "agent",       content: "Transaction Details", agentName: "Guardian Agent",
      riskScore: 0, stage: "details",
    });

    updateTraceNode("risk_score", "running");
    await sleep(1000);
    if (abortedRef.current) { cleanup(); return; }
    const riskScore = 65;
    updateTraceNode("risk_score", "done", nextDur());
    addAudit("risk_assessment", "guardian", "RISK_MEDIUM_65", "success");

    addMsg({
      id: String(Date.now()), role: "agent", content: "", agentName: "Guardian Agent",
      riskScore, stage: "risk",
    });
    await sleep(600);
    if (abortedRef.current) { cleanup(); return; }

    updateTraceNode("scam_check", "running");
    await sleep(1200);
    if (abortedRef.current) { cleanup(); return; }
    updateTraceNode("scam_check", "done", nextDur());
    addAudit("scam_analysis", "guardian", "SCAM_SIGNAL_DETECTED", "error");

    addMsg({
      id: String(Date.now()), role: "agent", content: "", agentName: "Guardian Agent",
      scamSignals: ["50% return scheme detected", "Guaranteed return claim", "New beneficiary (first transfer)"],
      stage: "signals",
    });
    setCompliance(prev => prev.map((c, i) => i === 7 ? { ...c, done: true } : c));
    await sleep(800);
    if (abortedRef.current) { cleanup(); return; }

    updateTraceNode("policy_check", "running");
    await sleep(500);
    if (abortedRef.current) { cleanup(); return; }
    updateTraceNode("policy_check", "done", nextDur());
    addAudit("policy_check", "guardian", "POLICY_OK", "success");
    await sleep(300);
    if (abortedRef.current) { cleanup(); return; }

    updateTraceNode("decision", "running");
    await sleep(800);
    if (abortedRef.current) { cleanup(); return; }
    updateTraceNode("decision", "done", nextDur());
    addAudit("transaction_blocked", "guardian", "SCAM_BLOCKED_50K", "blocked");

    addMsg({
      id: String(Date.now()), role: "agent", content: "", agentName: "Guardian Agent",
      decision: "blocked", stage: "decision",
    });
    setCompliance(prev => prev.map((c, i) => i === 5 ? { ...c, done: true } : c));

    await sleep(400);
    cleanup();
  };

  const runAudit = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    abortedRef.current = false;
    setActiveJourney(3);
    setError(null);
    setMessages([]);
    setAuditVisible(true);
    setAuditLogs([]);
    setCompliance(COMPLIANCE_ITEMS.map(c => ({ ...c, done: c.done || c.label.includes("Localized") || c.label.includes("Kill") ? true : rng.current() > 0.5 })));

    if (abortedRef.current) { cleanup(); return; }

    await say("Audit Trail & Compliance Dashboard", "en", "System");
    await sleep(200);
    if (abortedRef.current) { cleanup(); return; }

    const sampleLogs: AuditEntry[] = [
      { time: "12:00:01", event: "session_start", agent: "greeter", reason: "LANG_DETECTED_HI", status: "success" },
      { time: "12:00:02", event: "intent_classified", agent: "greeter", reason: "INTENT_ONBOARD", status: "success" },
      { time: "12:00:03", event: "routed", agent: "greeter", reason: "ROUTE_ONBOARDING", status: "success" },
      { time: "12:00:04", event: "consent_captured", agent: "onboarding", reason: "CONSENT_GRANTED_DL", status: "success" },
      { time: "12:00:05", event: "digilocker_fetch", agent: "onboarding", reason: "DL_FETCHED_AADHAAR", status: "success" },
      { time: "12:00:06", event: "ckyc_registered", agent: "onboarding", reason: "CKYC_SUCCESS", status: "success" },
      { time: "12:00:07", event: "vkyc_verified", agent: "onboarding", reason: "VKYC_COMPLETE", status: "success" },
      { time: "12:00:08", event: "account_created", agent: "onboarding", reason: "ACCT_SBIN00991234", status: "success" },
      { time: "12:00:09", event: "risk_scored", agent: "guardian", reason: "RISK_MEDIUM_45", status: "success" },
      { time: "12:00:10", event: "scam_detected", agent: "guardian", reason: "SCAM_50PCT_RETURN", status: "blocked" },
      { time: "12:00:11", event: "txn_blocked", agent: "guardian", reason: "BLOCKED_BY_POLICY", status: "blocked" },
      { time: "12:00:12", event: "chain_verify", agent: "audit", reason: "CHAIN_VALID_12_ENTRIES", status: "success" },
    ];

    for (const log of sampleLogs) {
      if (abortedRef.current) { cleanup(); return; }
      await sleep(250 + rng.current() * 200);
      setAuditLogs(prev => [log, ...prev]);
      addAudit(log.event, log.agent, log.reason, log.status);
    }

    if (abortedRef.current) { cleanup(); return; }
    await say("Audit log shows 12 entries. SHA256 chain: ✓ VALID. All tamper-evident.", "en", "Audit System");
    await sleep(200);
    if (abortedRef.current) { cleanup(); return; }

    addMsg({
      id: String(Date.now()), role: "agent", content: `**Chain Verification — SHA256**

• Entries: 12
• Algorithm: SHA-256
• Genesis hash: GENESIS
• Chain status: VALID — no tampering detected
• Merkle root: 3a7b...f9e2

**Compliance Score: 6/8** (75%)
• DPDP Consent  ✓  Data Localization ✓
• Reason Coding ✓  • Kill Switch ✓
• Audit Chain   ✓  Human Re-auth ✗
• Model Card    ✗  Bias Audit ✗`,
      agentName: "Compliance Dashboard",
    });

    setActiveJourney(null);
    busyRef.current = false;
    setBusy(false);
  };

  const runPayment = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    abortedRef.current = false;
    setActiveJourney(4);
    setBusy(true);
    setError(null);
    setMessages([]);
    setTrace(PAYMENT_NODES.map(n => ({ name: n.id, status: "pending" as NodeState })));

    if (abortedRef.current) { cleanup(); return; }

    userMsg("Send ₹5,000 to Priya Sharma for rent");
    await sleep(400);
    if (abortedRef.current) { cleanup(); return; }

    await say("I can help with that. Let me verify the beneficiary first.", "en", "Payment Agent");
    await sleep(200);
    if (abortedRef.current) { cleanup(); return; }

    addMsg({
      id: String(Date.now()), role: "agent", content: "", agentName: "Payment Agent",
      stage: "payment-details",
    });

    updateTraceNode("verify_beneficiary", "running");
    await sleep(700);
    if (abortedRef.current) { cleanup(); return; }
    updateTraceNode("verify_beneficiary", "done", nextDur());
    addAudit("beneficiary_verified", "payment", "BENEFICIARY_FOUND_PRIYA", "success");

    await say("Beneficiary verified. Running risk assessment...", "en", "Payment Agent");
    if (abortedRef.current) { cleanup(); return; }

    updateTraceNode("risk_check", "running");
    await sleep(800);
    if (abortedRef.current) { cleanup(); return; }
    updateTraceNode("risk_check", "done", nextDur());
    addAudit("risk_checked", "payment", "RISK_LOW_20", "success");

    await say("Low risk. Please confirm the payment details.", "en", "Payment Agent");
    if (abortedRef.current) { cleanup(); return; }

    setPaymentPending(true);
  };

  const handlePaymentConfirm = async () => {
    if (abortedRef.current) return;
    setPaymentPending(false);

    await say("Sending OTP to registered mobile number...", "en", "Payment Agent");
    if (abortedRef.current) return;

    updateTraceNode("otp_confirm", "running");
    await sleep(1200);
    if (abortedRef.current) return;
    updateTraceNode("otp_confirm", "done", nextDur());
    addAudit("otp_verified", "payment", "OTP_OK_000000", "success");

    await say("OTP verified. Processing payment...", "en", "Payment Agent");
    if (abortedRef.current) return;

    updateTraceNode("process_payment", "running");
    await sleep(900);
    if (abortedRef.current) return;
    const txnId = "SBIPAY" + String(rng.current()).slice(2, 10);
    updateTraceNode("process_payment", "done", nextDur());
    addAudit("payment_sent", "payment", `PAYMENT_${txnId}`, "success");

    addMsg({
      id: String(Date.now()), role: "agent", content: "", agentName: "Payment Agent",
      accountNumber: txnId, stage: "payment-success",
    });

    await sleep(200);
    cleanup();
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (consentPending || vkycPending || paymentPending) { setConsentPending(false); setVkycPending(false); setPaymentPending(false); return; }
        if (auditVisible) { setAuditVisible(false); return; }
        abortedRef.current = true;
        busyRef.current = false;
        setBusy(false);
        setActiveJourney(null);
        return;
      }
      if (e.key === "p" && !e.ctrlKey && !e.metaKey) {
        setPresentationMode(p => !p);
        return;
      }
      if (e.key === "r" && !e.ctrlKey && !e.metaKey) {
        fullReset();
        return;
      }
      if (e.key === "1") { launchJourney(1); }
      if (e.key === "2") { launchJourney(2); }
      if (e.key === "3") { launchJourney(3); }
      if (e.key === "4") { launchJourney(4); }
      if (e.key === "Enter" && !e.shiftKey && document.activeElement !== inputRef.current) {
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const handleSend = async () => {
    if (!input.trim() || busyRef.current) return;
    const text = input;
    setInput("");
    userMsg(text);

    const lower = text.toLowerCase();
    if (lower.includes("scam") || lower.includes("fraud") || lower.includes("guaranteed") || lower.includes("50%")) {
      await runScamIntercept();
    } else if (lower.includes("pay") || lower.includes("upi") || lower.includes("bhej") || lower.includes("send")) {
      await runPayment();
    } else if (lower.includes("account") || lower.includes("khol") || lower.includes("खाता") || lower.includes("open")) {
      await runOnboarding();
    } else if (lower.includes("audit") || lower.includes("compliance") || lower.includes("log")) {
      await runAudit();
    } else {
      const greeting = LANG_GREETINGS[language] || LANG_GREETINGS.en;
      await say(greeting, language, "Greeter");
      await sleep(200);
      await say("I can help you open an account (Onboarding), check a payment (Scam Intercept), or view audit logs (Audit). Try clicking one of the journey buttons above!", language, "Greeter");
    }
  };

  const launchJourney = (id: number) => {
    if (busyRef.current) return;
    if (id === 1) runOnboarding();
    else if (id === 2) runScamIntercept();
    else if (id === 3) runAudit();
    else if (id === 4) runPayment();
  };

  const toggleMic = () => {
    if (recording) {
      setRecording(false);
      setTimeout(() => setInput("मुझे account खोलना है"), 300);
    } else {
      setRecording(true);
      setTimeout(() => setRecording(false), 2500);
    }
  };

  const compScore = Math.round(compliance.filter(c => c.done).length / compliance.length * 100);

  return (
    <div className={`demo-layout ${presentationMode ? "presentation" : ""}`} role="main" aria-label="SAATHI Banking Copilot Demo">
      <header className="demo-header" role="banner">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <h1>SAATHI <span aria-hidden="true">●</span></h1>
          <span className="demo-badge">LIVE DEMO</span>
        </div>
        {!presentationMode && (
          <>
            <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }} role="tablist" aria-label="Demo journeys">
              {JOURNEYS.map(j => (
                <button key={j.id} className={`journey-btn ${activeJourney === j.id ? "active" : ""}`}
                  onClick={() => launchJourney(j.id)} disabled={busy}
                  title={`${j.desc} (press ${j.key})`} aria-label={`${j.label}: ${j.desc}`}
                  role="tab" aria-selected={activeJourney === j.id}>
                  {j.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", fontSize: "0.75rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.6rem" }} title="Keyboard: 1-4 journeys, Esc cancel, P presentation, R reset">
                ⌨ 1·2·3·4
              </span>
              <button className="header-btn" onClick={() => setAuditVisible(!auditVisible)}
                aria-label={auditVisible ? "Hide audit log" : "Show audit log"}>
                {auditVisible ? "Hide" : "Audit"}
              </button>
              <button className="header-btn" onClick={fullReset}
                aria-label="Reset demo" title="Reset all state (R)">
                ⟳ Reset
              </button>
              <select className="header-select" value={language} onChange={e => setLanguage(e.target.value)}
                aria-label="Select language">
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
          </>
        )}
        {presentationMode && (
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.6rem" }}>Press <kbd>P</kbd> to exit</span>
          </div>
        )}
      </header>

      <main className="chat-panel" role="log" aria-label="Conversation" aria-live="polite">
        {error && <div className="error-banner" role="alert">{error} <button onClick={() => setError(null)} aria-label="Dismiss error" style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "0.8rem", marginLeft: "0.5rem" }}>✕</button></div>}
        {messages.length === 0 && !busy && (
          <div className="empty-state">
            <div className="empty-text">Click a journey button above to start</div>
            <div className="empty-actions" role="group" aria-label="Quick launch journeys">
              {JOURNEYS.map(j => (
                <button key={j.id} className="empty-btn" onClick={() => launchJourney(j.id)}
                  aria-label={`Start ${j.label}: ${j.desc}`}>
                  {j.label}
                </button>
              ))}
            </div>
            <div style={{ marginTop: "1rem", fontSize: "0.65rem", color: "var(--text-muted)" }}>
              Press <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> for journeys · <kbd>P</kbd> presentation · <kbd>R</kbd> reset · <kbd>Esc</kbd> cancel
            </div>
          </div>
        )}
        {messages.length === 0 && busy && (
          <div className="loading-state" role="status" aria-label="Journey starting">
            <div className="spinner" aria-hidden="true" />
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.75rem" }}>Starting journey...</div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} className={`chat-msg ${msg.role} ${msg.typing ? "typing" : ""}`}
            role={msg.role === "user" ? "none" : "article"}>
            {msg.role === "agent" && msg.agentName && <div className="agent-name">{msg.agentName}</div>}
            <div className="bubble">
              {msg.stage === "details" && (
                <div>
                  <div style={{ fontSize: "0.75rem", marginBottom: "0.3rem", color: "var(--text-muted)" }}>TRANSACTION REVIEW</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.3rem", fontSize: "0.8rem" }}>
                    <span>Amount:</span><span style={{ fontWeight: 600 }}>₹50,000</span>
                    <span>Beneficiary:</span><span style={{ fontWeight: 600 }}>New (first transfer)</span>
                    <span>Device:</span><span style={{ fontWeight: 600 }}>Known ✓</span>
                    <span>Velocity:</span><span style={{ fontWeight: 600 }}>1 txn/15min</span>
                  </div>
                </div>
              )}
              {msg.stage === "payment-details" && (
                <div>
                  <div style={{ fontSize: "0.75rem", marginBottom: "0.3rem", color: "var(--text-muted)" }}>PAYMENT</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.3rem", fontSize: "0.8rem" }}>
                    <span>Amount:</span><span style={{ fontWeight: 600 }}>₹5,000</span>
                    <span>To:</span><span style={{ fontWeight: 600 }}>Priya Sharma</span>
                    <span>Purpose:</span><span style={{ fontWeight: 600 }}>Rent</span>
                    <span>Mode:</span><span style={{ fontWeight: 600 }}>UPI</span>
                  </div>
                </div>
              )}
              {msg.stage === "risk" && (
                <div>
                  <div style={{ fontSize: "0.75rem", marginBottom: "0.3rem", color: "var(--text-muted)" }}>RISK ASSESSMENT</div>
                  <div style={{ fontSize: "0.85rem", marginBottom: "0.3rem" }}>Risk Score: <strong>{msg.riskScore}/100</strong></div>
                  <div className="risk-gauge" role="progressbar" aria-valuenow={msg.riskScore || 0} aria-valuemin={0} aria-valuemax={100}>
                    <div className={`fill ${(msg.riskScore || 0) > 70 ? "high" : (msg.riskScore || 0) > 40 ? "medium" : "low"}`}
                      style={{ width: `${msg.riskScore}%` }} />
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    {(msg.riskScore || 0) > 70 ? "HIGH RISK — requires human approval" :
                     (msg.riskScore || 0) > 40 ? "MEDIUM RISK — step-up auth recommended" :
                     "LOW RISK — proceeding"}
                  </div>
                </div>
              )}
              {msg.stage === "signals" && (
                <div>
                  <div style={{ fontSize: "0.75rem", marginBottom: "0.3rem", color: "var(--danger)" }} role="alert">SCAM PATTERNS DETECTED</div>
                  {(msg.scamSignals || []).map((s, i) => (
                    <div key={i} style={{ fontSize: "0.8rem", padding: "0.2rem 0", color: "var(--danger)" }}>
                      ! {s}
                    </div>
                  ))}
                </div>
              )}
              {msg.stage === "decision" && (
                <div className="blocked-flash" role="alert">
                  <div className="decision-badge blocked">TRANSACTION BLOCKED</div>
                  <div style={{ marginTop: "0.5rem", fontSize: "0.8rem", color: "#9b2c2c" }}>
                    Guardian detected scam patterns and blocked this transaction.
                  </div>
                  <div style={{ marginTop: "0.3rem", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    Reason: SCAM_DETECTED (guaranteed return scheme + new beneficiary)
                  </div>
                </div>
              )}
              {msg.stage === "complete" && (
                <div className="result-card">
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1 }} aria-hidden="true">✓</div>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginTop: "0.3rem" }}>Account Created!</div>
                  <div className="accent-num">{msg.accountNumber}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                    UPI, Net Banking & Mobile Banking activated
                  </div>
                </div>
              )}
              {msg.stage === "payment-success" && (
                <div className="result-card">
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1 }} aria-hidden="true">✓</div>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginTop: "0.3rem" }}>Payment Sent!</div>
                  <div className="accent-num">₹5,000</div>
                  <div style={{ fontSize: "0.75rem", marginTop: "0.3rem" }}>to Priya Sharma</div>
                  <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                    Txn: {msg.accountNumber}
                  </div>
                </div>
              )}
              {!msg.stage && msg.content && (msg.typing ? (
                <div className="typewriter">{msg.content}<span className="typing-cursor" aria-hidden="true" style={{ opacity: 0.7 }}>|</span></div>
              ) : (
                <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
              ))}
            </div>
            {msg.language && <div className="lang-tag">{msg.language}</div>}
          </div>
        ))}
        <div ref={chatEndRef} />
      </main>

      {!presentationMode && (
        <aside className="trace-sidebar" aria-label="Agent workflow trace">
          <h3>Agent Trace</h3>
          {trace.length === 0 ? (
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center", marginTop: "2rem" }}>
              Waiting for journey...
            </div>
          ) : (
            trace.map((node, i) => (
              <div key={node.name}>
                <div className={`trace-node ${node.status}`} role="status" aria-label={`${node.name.replace(/_/g, " ")}: ${node.status}`}>
                  <span className="dot" aria-hidden="true" />
                  <span>{node.name.replace(/_/g, " ")}</span>
                  {node.duration && <span className="node-time">{node.duration}</span>}
                  {node.status === "done" && <span style={{ fontSize: "0.7rem" }} aria-hidden="true">✓</span>}
                  {node.status === "running" && <span style={{ fontSize: "0.7rem" }} aria-hidden="true">◌</span>}
                </div>
                {i < trace.length - 1 && (
                  <div className="trace-edge">
                    <div className={`line ${node.status === "done" ? "active" : ""}`} />
                  </div>
                )}
              </div>
            ))
          )}
        </aside>
      )}

      <div className="chat-input">
        <button className={`mic-btn ${recording ? "recording" : ""}`} onClick={toggleMic}
          title={recording ? "Stop recording" : "Start voice input"}
          aria-label={recording ? "Stop recording" : "Start voice input"}>
          {recording ? "■" : "●"}
        </button>
        <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSend()}
          placeholder={recording ? "Listening..." : "Type a message..."}
          disabled={busy || recording}
          aria-label="Type your message" />
        <button onClick={handleSend} disabled={busy || !input.trim()}
          aria-label="Send message">→</button>
      </div>

      {auditVisible && (
        <div className="audit-drawer" role="log" aria-label="Audit trail">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem", position: "sticky", top: 0, background: "var(--bg-card)", padding: "0.25rem 0", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontWeight: 700, fontSize: "0.7rem" }}>AUDIT LOG — {auditLogs.length} entries</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.65rem" }}>SHA256 Chain</span>
          </div>
          {auditLogs.map((entry, i) => (
            <div key={i} className="audit-entry">
              <span className="time">{entry.time}</span>
              <span className={`event-${entry.status}`}>{entry.event}</span>
              <span className="agent-tag">{entry.agent}</span>
              <span className="reason">{entry.reason}</span>
            </div>
          ))}
        </div>
      )}

      <div className="compliance-badge" aria-label={`RBI FREE-AI compliance: ${compScore}%`}>
        <div className="title">RBI FREE-AI ✓ DPDP</div>
        {compliance.map((item, i) => (
          <div key={i} className={`compliance-item ${item.done ? "done" : "pending"}`}>
            <span className="check" aria-hidden="true">{item.done ? "✓" : "○"}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {consentPending && (
        <div className="modal-overlay" onClick={() => {}} role="dialog" aria-modal="true" aria-label="Consent required">
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2>Consent Required</h2>
            <div className="purpose">SAATHI needs your consent to access KYC documents via DigiLocker</div>
            <div className="data-list">
              <strong>Data elements:</strong>
              <ul style={{ margin: "0.3rem 0", paddingLeft: "1.2rem" }}>
                <li>Aadhaar details (name, DOB, gender)</li>
                <li>PAN card details</li>
                <li>DigiLocker signed hash</li>
              </ul>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Purpose: KYC verification for account opening | Version: 1.0 | Valid for 30 days
            </div>
            <div className="btn-row">
              <button className="btn-deny" onClick={() => handleConsent(false)} aria-label="Deny consent">Deny</button>
              <button className="btn-accept" onClick={() => handleConsent(true)} aria-label="Accept consent">✓ Accept</button>
            </div>
          </div>
        </div>
      )}

      {paymentPending && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Confirm payment">
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2>Confirm Payment</h2>
            <div className="purpose">Verify the payment details before proceeding</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.3rem", fontSize: "0.85rem", margin: "1rem 0" }}>
              <span>Amount:</span><span style={{ fontWeight: 600 }}>₹5,000</span>
              <span>To:</span><span style={{ fontWeight: 600 }}>Priya Sharma</span>
              <span>Purpose:</span><span style={{ fontWeight: 600 }}>Rent</span>
              <span>From:</span><span style={{ fontWeight: 600 }}>SBIN00991234</span>
            </div>
            <div className="btn-row">
              <button className="btn-deny" onClick={() => { setPaymentPending(false); cleanup(); }} aria-label="Cancel payment">Cancel</button>
              <button className="btn-accept" onClick={handlePaymentConfirm} aria-label="Confirm and pay">✓ Confirm & Pay</button>
            </div>
          </div>
        </div>
      )}

      {vkycPending && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Video KYC required">
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2>Video KYC Required</h2>
            <div className="purpose">A VKYC officer will be assigned to verify your identity</div>
            <div style={{ background: "#f7fafc", borderRadius: "10px", padding: "0.75rem", marginBottom: "1rem", fontSize: "0.8rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <span>Officer:</span><span style={{ fontWeight: 600 }}>SBI VKYC Officer #042</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <span>Wait time:</span><span style={{ fontWeight: 600 }}>~2 minutes</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Mode:</span><span style={{ fontWeight: 600 }}>Video call (simulated)</span>
              </div>
            </div>
            <div className="btn-row">
              <button className="btn-accept" onClick={handleVkycComplete} aria-label="Complete VKYC">✓ Complete VKYC</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
