<template>
  <main class="auth-page">
    <div class="top-bar">
      <div class="top-bar-inner">
        <div class="top-bar-logo">
          <img src="@/assets/images/tmp-app-icon.png" alt="TestMyPlan" class="top-bar-logo-mark" />
          <span class="top-bar-logo-text">TestMyPlan</span>
        </div>
      </div>
    </div>
    <div class="container">
      <div class="auth-wrapper">
        <div class="auth-left">

          <!-- STEP: requesting the OTP (brief, auto-fires on page load) -->
          <template v-if="stage === 'requesting'">
            <div class="otp-card requesting-card">
              <div class="site-tag requesting-tag"><span>Live</span>Verifying your identity</div>
              <span class="otp-icon requesting-icon">
                <svg class="requesting-plane" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 3L3 10.5l7 2.5m11-10l-4 17-7-6.5m11-10.5L10 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <h1 class="title"><span class="title-plain">Confirming it's</span> <span class="title-accent">you…</span></h1>
              <p class="step-para requesting-para">We're sending a code to your Slack DM.</p>
            </div>
          </template>

          <!-- STEP: enter the OTP that was just DMed to them in Slack -->
          <template v-else-if="stage === 'otp'">
            <div class="otp-card">
              <div class="otp-tag-row">
                <div class="site-tag otp-tag"><span>Secure</span>Slack-verified</div>
              </div>
              <span class="otp-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3.5l7 2.6v5.4c0 4.4-2.98 8.28-7 9.5-4.02-1.22-7-5.1-7-9.5V6.1l7-2.6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                  <path d="M9 12.2l2.1 2.1L15.3 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <h1 class="otp-title">Verify your identity</h1>
              <p class="otp-subtitle">A one-time password (OTP) has been sent to your Slack Bot.</p>

              <div class="otp-digits">
                <input
                  v-for="(d, i) in otpDigits"
                  :key="i"
                  :ref="el => setOtpDigitRef(el, i)"
                  v-model="otpDigits[i]"
                  class="otp-digit"
                  maxlength="1"
                  inputmode="numeric"
                  :disabled="verifying"
                  @input="onOtpDigitInput(i)"
                  @keydown="onOtpDigitKeydown($event, i)"
                  @paste="onOtpPaste($event)"
                />
              </div>

              <p v-if="errorMessage" class="form-error">{{ errorMessage }}</p>

              <p class="resend-row">
                <button v-if="resendCooldown > 0" class="resend-link resend-link-disabled" disabled>
                  Resend OTP in {{ formattedCooldown }}
                </button>
                <button v-else class="resend-link" :disabled="resending" @click="resendCode">
                  {{ resending ? "Sending a new code…" : "Resend OTP" }}
                </button>
              </p>

              <button class="btn-primary otp-submit" :disabled="verifying || otpCode.length !== 6" @click="verifyCode">
                {{ verifying ? "Checking…" : "Verify & Continue →" }}
              </button>
            </div>
          </template>

          <!-- STEP: real scenario data, loaded fresh after a verified OTP -->
          <template v-else-if="stage === 'review'">
            <div class="review-header">
              <div class="review-header-top">
                <div class="site-tag"><span>Live drill</span>From your TestMyPlan Slack workspace</div>
                <div v-if="approved" class="approved-banner">✅ Approved</div>
              </div>
              <h1 class="title"><span class="title-plain">Decision</span> <span class="title-accent">cards</span></h1>
            </div>

            <div class="context-card">
              <div v-if="scenario?.threat_label" class="context-col">
                <span class="context-label">Threat</span>
                <span class="context-value">{{ scenario.threat_label }}</span>
              </div>
              <div v-if="scenario?.incident_name" class="context-col">
                <span class="context-label">Scenario</span>
                <span class="context-value">{{ scenario.incident_name }}</span>
              </div>
              <div v-if="scenario?.cause_name" class="context-col">
                <span class="context-label">Cause</span>
                <span class="context-value">{{ scenario.cause_name }}</span>
              </div>
            </div>

            <div class="summary-card">
              <h2 class="phases-heading">PHASES</h2>
              <div class="phase-tabs">
                <template v-for="(phase, pi) in phasesWithInjects" :key="phase.name">
                  <button
                    class="phase-tab"
                    :class="{
                      'phase-tab-active': activePhaseTab === phase.name,
                      'phase-tab-done': pi < phasesWithInjects.findIndex((p) => p.name === activePhaseTab),
                    }"
                    @click="activePhaseTab = phase.name"
                  >
                    <span class="phase-tab-num">
                      <svg
                        v-if="pi < phasesWithInjects.findIndex((p) => p.name === activePhaseTab)"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                      <template v-else>{{ pi + 1 }}</template>
                    </span>
                    {{ phase.name }}
                  </button>
                  <span
                    v-if="pi < phasesWithInjects.length - 1"
                    class="phase-tab-connector"
                    :class="{ 'phase-tab-connector-done': pi < phasesWithInjects.findIndex((p) => p.name === activePhaseTab) }"
                  ></span>
                </template>
              </div>
            </div>

            <div class="phase-block">
              <div v-for="inject in activePhaseInjects" :key="inject.inject_id" class="inject-card">
                <div class="inject-meta">
                  <span class="inject-num">{{ String(inject.seq).padStart(2, "0") }}</span>
                  <div class="inject-meta-text">
                    <span class="inject-eyebrow">Decision {{ inject.seq }} of {{ scenario?.injects.length || 0 }}</span>
                    <span class="inject-title">{{ inject.title }}</span>
                  </div>
                  <div class="inject-owner">
                    <span class="inject-eyebrow">Owner</span>
                    <span class="inject-sub">To: {{ inject.target_role }}</span>
                  </div>
                </div>
                <div class="inject-divider"></div>
                <div class="inject-grid">
                  <div class="inject-col">
                    <span class="inject-eyebrow">Inject</span>
                    <p class="inject-message">{{ inject.inject_message }}</p>
                  </div>
                  <div class="inject-col">
                    <template v-if="inject.decision_question">
                      <span class="inject-eyebrow inject-eyebrow-decision">Decision</span>
                      <p class="inject-question">{{ inject.decision_question }}</p>
                    </template>
                    <div v-if="inject.options?.length" class="inject-options">
                      <div v-for="(opt, oi) in inject.options" :key="oi" class="inject-option">
                        <span class="option-tag" :class="`option-tag-${(opt.rating || '').toLowerCase()}`">
                          {{ opt.rating }} · {{ opt.score }}
                        </span>
                        <span class="option-text">{{ opt.option_text }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="!approved" class="review-actions">
              <p class="step-para approve-note">To approve, go back to Slack and click "Approve this scenario" in the command center.</p>
            </div>
          </template>

          <!-- STEP: came here directly, not via the Slack link -->
          <template v-else-if="stage === 'need_slack'">
            <h1 class="title">Open this from Slack</h1>
            <p class="step-para">{{ errorMessage }}</p>
          </template>

          <!-- STEP: anything that stops the flow (bad/expired link, etc.) -->
          <template v-else-if="stage === 'error'">
            <h1 class="title">Something's not right</h1>
            <p class="step-para">{{ errorMessage }}</p>
          </template>
        </div>
      </div>
    </div>
  </main>
</template>

<script lang="ts">
import { defineComponent } from "vue";

interface InjectOption {
  option: string;
  option_text: string;
  score: number;
  rating: string;
  feedback?: string;
  triggers_inject?: string;
}

interface Inject {
  inject_id: string;
  type: string;
  phase: string;
  seq: number;
  title: string;
  target_role: string;
  inject_message: string;
  decision_id?: string;
  decision_question?: string;
  options?: InjectOption[];
}

interface Scenario {
  id: string;
  threat_label: string;
  incident_name: string;
  cause_name: string;
  phases: string[];
  injects: Inject[];
  consequence_injects: Inject[];
  status: string;
}

export default defineComponent({
  name: "ScenarioPortal",
  data() {
    return {
      stage: "requesting" as "requesting" | "otp" | "review" | "need_slack" | "error",
      otpId: "",
      otpDigits: ["", "", "", "", "", ""] as string[],
      otpDigitRefs: [] as (HTMLInputElement | null)[],
      resendCooldown: 0,
      resendCooldownTimer: 0 as number | ReturnType<typeof setInterval>,
      verifying: false,
      resending: false,
      errorMessage: "",
      scenario: null as Scenario | null,
      activePhaseTab: "",
    };
  },
  mounted() {
    this.requestOtp();
  },
  beforeUnmount() {
    clearInterval(this.resendCooldownTimer as number);
  },
  computed: {
    otpCode(): string {
      return this.otpDigits.join("");
    },
    formattedCooldown(): string {
      const m = Math.floor(this.resendCooldown / 60);
      const s = this.resendCooldown % 60;
      return `${m}:${String(s).padStart(2, "0")}`;
    },
    approved(): boolean {
      return this.scenario?.status === "approved";
    },
    phasesWithInjects(): { name: string; injects: Inject[] }[] {
      if (!this.scenario) return [];
      return this.scenario.phases
        .map((name) => ({
          name,
          injects: this.scenario!.injects
            .filter((inj) => inj.phase === name)
            .sort((a, b) => (a.seq || 0) - (b.seq || 0)),
        }))
        .filter((p) => p.injects.length > 0);
    },
    activePhaseInjects(): Inject[] {
      return this.phasesWithInjects.find((p) => p.name === this.activePhaseTab)?.injects || [];
    },
  },
  methods: {
    apiBase(): string {
      return import.meta.env.VITE_API_BASE_URL as string;
    },
    apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
      return fetch(`${this.apiBase()}${path}`, {
        ...options,
        headers: { ...(options.headers || {}), "ngrok-skip-browser-warning": "true" },
      });
    },
    async requestOtp() {
      const token = (this.$route.query.token as string) || "";
      if (!token) {
        this.stage = "need_slack";
        this.errorMessage = "To review this scenario, go to Slack and click \"View on website\" on the scenario card -- that link brings you here signed in.";
        return;
      }
      try {
        const resp = await this.apiFetch("/api/scenario-portal/otp/request/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          this.stage = "error";
          this.errorMessage =
            data.error === "invalid_or_expired_token"
              ? "This link has expired -- go back to Slack and click \"View on website\" again."
              : "Couldn't send your code. Please try again from Slack.";
          return;
        }
        this.otpId = data.otp_id;
        this.stage = "otp";
        this.otpDigits = ["", "", "", "", "", ""];
        this.startResendCooldown();
        this.$nextTick(() => this.otpDigitRefs[0]?.focus());
      } catch {
        this.stage = "error";
        this.errorMessage = "Couldn't reach TestMyPlan. Check your connection and try again.";
      }
    },
    async resendCode() {
      this.resending = true;
      this.errorMessage = "";
      try {
        await this.requestOtp();
      } finally {
        this.resending = false;
      }
    },
    startResendCooldown() {
      clearInterval(this.resendCooldownTimer as number);
      this.resendCooldown = 30;
      this.resendCooldownTimer = setInterval(() => {
        if (this.resendCooldown <= 1) {
          this.resendCooldown = 0;
          clearInterval(this.resendCooldownTimer as number);
        } else {
          this.resendCooldown -= 1;
        }
      }, 1000);
    },
    setOtpDigitRef(el: unknown, i: number) {
      this.otpDigitRefs[i] = el as HTMLInputElement | null;
    },
    onOtpDigitInput(i: number) {
      const value = this.otpDigits[i] || "";
      if (value.length > 1) {
        this.otpDigits[i] = value.slice(-1);
      }
      if (this.otpDigits[i] && i < 5) {
        this.otpDigitRefs[i + 1]?.focus();
      }
    },
    onOtpDigitKeydown(event: KeyboardEvent, i: number) {
      if (event.key === "Backspace" && !this.otpDigits[i] && i > 0) {
        this.otpDigitRefs[i - 1]?.focus();
      }
    },
    onOtpPaste(event: ClipboardEvent) {
      const pasted = (event.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!pasted) return;
      event.preventDefault();
      for (let i = 0; i < 6; i++) {
        this.otpDigits[i] = pasted[i] || "";
      }
      const lastIndex = Math.min(pasted.length, 6) - 1;
      if (lastIndex >= 0) this.otpDigitRefs[lastIndex]?.focus();
    },
    async verifyCode() {
      if (this.verifying) return;
      if (this.otpCode.length !== 6) {
        this.errorMessage = "Enter the full 6-digit code.";
        return;
      }
      this.verifying = true;
      this.errorMessage = "";
      try {
        const resp = await this.apiFetch("/api/scenario-portal/otp/verify/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ otp_id: this.otpId, code: this.otpCode }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          this.errorMessage =
            data.error === "incorrect_code"
              ? "That code's wrong -- check your Slack DM and try again."
              : data.error === "expired_otp"
                ? "That code's expired -- request a new one."
                : data.error === "too_many_attempts"
                  ? "Too many wrong attempts -- request a new code."
                  : "Couldn't verify that code. Please try again.";
          return;
        }
        await this.loadScenario();
      } catch {
        this.errorMessage = "Couldn't reach TestMyPlan. Check your connection and try again.";
      } finally {
        this.verifying = false;
      }
    },
    async loadScenario() {
      const resp = await this.apiFetch("/api/scenario-portal/scenario/", { credentials: "include" });
      if (!resp.ok) {
        this.stage = "error";
        this.errorMessage = "Couldn't load this scenario. Please try again from Slack.";
        return;
      }
      const data = await resp.json();
      this.scenario = data.scenario;
      this.stage = "review";
      this.activePhaseTab = this.phasesWithInjects[0]?.name || "";
    },
  },
});
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@500;600;700;800&display=swap");

.auth-page {
  --bg-cream: #fbf9f8;
  --ink: #141516;
  --muted: #625e5d;
  --teal: #0e6e69;
  --teal-bg: #dff1ee;
  --card-bg: #ffffff;
  --card-border: #e5e2e1;
  --brand-red: #e2141b;
  --brand-yellow: #ffc21a;
  --pink-bg: #fdecee;
  --green: #16a34a;
  --green-bg: #dcfce7;
  --orange: #c2650a;
  --orange-bg: #fef0dc;
  --font-disp: "Sora", system-ui, sans-serif;
  --font-ui: "Manrope", system-ui, sans-serif;
}

* {
  box-sizing: border-box;
  font-family: var(--font-ui);
}

h1, h2, h3, .title, .otp-title, .phases-heading {
  font-family: var(--font-disp);
}

.auth-page {
  min-height: 100vh;
  background: var(--bg-cream);
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.top-bar {
  background: rgba(251, 249, 248, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--card-border);
  position: sticky;
  top: 0;
  z-index: 20;
}

.top-bar-inner {
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 32px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.top-bar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.top-bar-logo-mark {
  height: 44px;
  width: 44px;
  border-radius: 10px;
  object-fit: cover;
  display: block;
}

.top-bar-logo-text {
  font-family: var(--font-disp);
  font-weight: 700;
  font-size: 19px;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.auth-wrapper {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 32px 24px 64px;
}

.title {
  font-size: clamp(26px, 3.6vw, 38px);
  font-weight: 800;
  letter-spacing: -0.03em;
  margin-bottom: 6px;
  color: var(--ink);
}

.title-plain {
  color: var(--ink);
}

.title-accent {
  color: var(--brand-red);
}

.step-para {
  font-size: 16px;
  color: var(--muted);
  margin-bottom: 24px;
}

.review-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.context-card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 14px;
  margin-bottom: 20px;
  overflow: hidden;
}

.context-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 20px;
  border-left: 1px solid var(--card-border);
}

.context-col:first-child {
  border-left: none;
}

.context-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--brand-red);
}

.context-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
}

@media (max-width: 700px) {
  .context-col {
    border-left: none;
    border-top: 1px solid var(--card-border);
  }

  .context-col:first-child {
    border-top: none;
  }
}

.summary-card {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 14px;
  padding: 24px;
  margin-bottom: 20px;
}

.summary-card .phase-tabs {
  margin-bottom: 0;
}

.phases-heading {
  font-size: 18px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 10px;
}

.approve-note {
  margin-bottom: 0;
}

.form-error {
  color: var(--brand-red);
  font-size: 14px;
  margin-bottom: 12px;
}

.btn-primary {
  background: var(--brand-red);
  color: #fff;
  border: none;
  padding: 14px 22px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  width: 260px;
  height: 52px;
  transition: transform 0.15s ease, background 0.15s ease;
}

.btn-primary:hover:not(:disabled) {
  background: #b2111a;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.otp-submit {
  width: 100%;
}

.otp-card {
  max-width: 400px;
  margin: 40px auto 0;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 20px;
  padding: 24px 32px 36px;
  text-align: center;
}

.requesting-card {
  padding: 36px 32px;
}

.site-tag.requesting-tag {
  display: flex;
  width: fit-content;
  margin: 0 auto 20px;
}

.requesting-icon {
  position: relative;
}

.requesting-plane {
  width: 30px;
  height: 30px;
  animation: requesting-send 1.6s ease-in-out infinite;
}

@keyframes requesting-send {
  0% {
    transform: translate(-3px, 3px);
    opacity: 0.4;
  }
  50% {
    transform: translate(3px, -3px);
    opacity: 1;
  }
  100% {
    transform: translate(-3px, 3px);
    opacity: 0.4;
  }
}

.requesting-para {
  margin-bottom: 0;
}

.otp-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--pink-bg);
  color: var(--brand-red);
  margin-bottom: 20px;
}

.otp-icon svg {
  width: 32px;
  height: 32px;
}

.otp-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 10px;
}

.otp-subtitle {
  font-size: 14px;
  color: var(--muted);
  margin-bottom: 24px;
  line-height: 1.5;
}

.otp-digits {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 18px;
}

.otp-digit {
  width: 44px;
  height: 52px;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  border: 1.5px solid var(--card-border);
  border-radius: 10px;
  color: var(--ink);
}

.otp-digit:focus {
  outline: none;
  border-color: var(--brand-red);
}

.resend-row {
  margin-bottom: 20px;
}

.resend-link {
  display: block;
  margin-top: 14px;
  background: none;
  border: none;
  color: var(--brand-red);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}

.resend-link:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.resend-link-disabled {
  color: var(--muted) !important;
  cursor: default;
}

.review-header {
  margin-bottom: 8px;
}

.otp-tag-row {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.otp-tag {
  margin-bottom: 20px;
}

.site-tag {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 999px;
  padding: 6px 14px 6px 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 14px;
}

.site-tag span {
  background: var(--brand-yellow);
  color: var(--ink);
  font-weight: 800;
  font-size: 12px;
  border-radius: 999px;
  padding: 3px 10px;
}

.approved-banner {
  display: inline-block;
  background: var(--green-bg);
  color: var(--green);
  font-weight: 700;
  padding: 8px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.phase-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0;
  margin-bottom: 20px;
}

.phase-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--card-bg);
  border: 1.5px solid var(--card-border);
  border-radius: 10px;
  padding: 7px 16px 7px 7px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}

.phase-tab-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--surface-2, #f4f1f0);
  color: var(--muted);
  font-size: 12px;
  font-weight: 800;
}

.phase-tab-num svg {
  width: 13px;
  height: 13px;
}

.phase-tab-connector {
  width: 20px;
  height: 2px;
  background: var(--card-border);
  flex-shrink: 0;
}

.phase-tab-connector-done {
  background: var(--brand-yellow);
}

.phase-tab:hover {
  border-color: var(--brand-red);
  transform: translateY(-1px);
}

.phase-tab-done .phase-tab-num {
  background: rgba(255, 194, 26, 0.3);
  color: #8a6400;
}

.phase-tab-done {
  border-color: rgba(255, 194, 26, 0.5);
}

.phase-tab-active {
  background: var(--brand-red);
  border-color: var(--brand-red);
  color: #fff;
  box-shadow: 0 2px 8px rgba(226, 20, 27, 0.25);
}

.phase-tab-active .phase-tab-num {
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
}

.phase-block {
  margin-bottom: 28px;
}

.phase-title {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--brand-red);
  margin-bottom: 12px;
}

.inject-card {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-left: 4px solid var(--brand-red);
  border-radius: 14px;
  padding: 18px 20px;
  margin-bottom: 14px;
  transition: border-color 0.15s ease;
}

.inject-card:hover {
  border-color: var(--line-strong, #d6d2d1);
}

.inject-meta {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.inject-num {
  flex-shrink: 0;
  color: var(--brand-red);
  font-weight: 800;
  font-size: 32px;
  font-family: var(--font-disp);
  line-height: 1;
}

.inject-meta-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.inject-owner {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
  text-align: right;
  flex-shrink: 0;
}

.inject-title {
  font-weight: 700;
  color: var(--ink);
  font-size: 18px;
}

.inject-sub {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
}

.inject-divider {
  border-top: 1px solid var(--card-border);
  margin-bottom: 16px;
}

.inject-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

@media (max-width: 760px) {
  .inject-meta {
    flex-wrap: wrap;
  }

  .inject-owner {
    align-items: flex-start;
    text-align: left;
  }

  .inject-grid {
    grid-template-columns: 1fr;
  }
}

.inject-eyebrow {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--brand-red);
  margin-bottom: 6px;
}

.inject-eyebrow-decision {
  color: var(--teal);
  margin-top: 0;
}

.inject-message {
  font-size: 15px;
  color: var(--ink);
  margin-bottom: 10px;
  line-height: 1.5;
}

.inject-question {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 10px;
}

.inject-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.inject-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--surface-2, #f4f1f0);
  transition: background 0.15s ease;
}

.inject-option:hover {
  background: var(--card-border);
}

.option-tag {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--teal-bg);
  color: var(--teal);
}

.option-tag-best {
  background: var(--green-bg);
  color: var(--green);
}

.option-tag-partial {
  background: var(--orange-bg);
  color: var(--orange);
}

.option-tag-poor {
  background: var(--surface-2, #f4f1f0);
  color: var(--muted);
}

.option-text {
  font-size: 14px;
  color: var(--ink);
}

.review-actions {
  margin-top: 24px;
}
</style>
