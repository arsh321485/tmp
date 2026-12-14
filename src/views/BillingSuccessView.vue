<template>
  <main class="pay">
    <section class="card" aria-live="polite">
      <img class="logo" src="/marketing/assets/tmp-logo.svg" alt="TestMyPlan" />

      <div v-if="phase === 'confirming'" class="state">
        <div class="spin" aria-hidden="true"></div>
        <h1>Confirming your payment</h1>
        <p>Stripe is activating your subscription. This usually takes a few seconds.</p>
      </div>

      <div v-else-if="phase === 'ready'" class="state">
        <div class="mark" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <path d="M7.5 12.5 10.5 15.5 16.5 9" />
          </svg>
        </div>
        <p class="eyebrow">Subscription active</p>
        <h1>You're all set!</h1>
        <p>Head back to Slack to see your drills and start testing.</p>
        <a class="slack" :href="slackUrl">
          <img src="/marketing/assets/logos/slack-mark.png" alt="" />
          Open Slack
        </a>
      </div>

      <div v-else class="state">
        <h1>No payment found</h1>
        <p>This page opens after Stripe finishes a payment. Start again from pricing.</p>
        <router-link class="back" to="/home/pricing">Back to pricing</router-link>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const phase = ref<"confirming" | "ready" | "missing">("confirming");
const slackUrl = ref("https://app.slack.com");
let timer = 0;

function isPaidSession(value: unknown): value is string {
  return typeof value === "string" && /^cs_(test|live)_/.test(value);
}

function backendBase(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  return configured ? configured.replace(/\/$/, "") : "";
}

async function loadWorkspaceLink(sessionId: string) {
  const base = backendBase();
  if (!base) return;
  try {
    const res = await fetch(`${base}/api/billing/checkout-session-info?session_id=${encodeURIComponent(sessionId)}`);
    const body = await res.json();
    if (res.ok && body.team_id) {
      // Pointing at the specific channel (when we have it) lands the
      // user straight on the real command center -- without it, Slack
      // just reopens whatever channel they had open last, which right
      // after paying is usually the pricing channel they were just on.
      slackUrl.value = body.channel_id
        ? `https://app.slack.com/client/${body.team_id}/${body.channel_id}`
        : `https://app.slack.com/client/${body.team_id}`;
    }
  } catch {
    // Falls back to the generic app.slack.com link.
  }
}

onMounted(() => {
  const sessionId = route.query.session_id;
  if (!isPaidSession(sessionId)) {
    phase.value = "missing";
    router.replace("/home/pricing");
    return;
  }
  loadWorkspaceLink(sessionId);
  timer = window.setTimeout(() => {
    phase.value = "ready";
  }, 2200);
});

onUnmounted(() => {
  if (timer) window.clearTimeout(timer);
});
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Manrope:wght@500;600;700;800&display=swap");

.pay {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  background: #fbf9f8;
  font-family: "Manrope", system-ui, sans-serif;
  color: #2c2b2b;
}

.card {
  width: min(440px, 100%);
  background: #fff;
  border: 1px solid #e5e2e1;
  border-top: 3px solid #e2141b;
  border-radius: 20px;
  padding: 36px 32px 32px;
  text-align: center;
  box-shadow: 0 24px 48px -28px rgba(20, 21, 22, 0.35);
}

.logo {
  width: 52px;
  height: 52px;
  display: block;
  margin: 0 auto 22px;
}

.state h1 {
  margin: 12px 0 0;
  font-family: "Sora", system-ui, sans-serif;
  font-size: 28px;
  line-height: 1.15;
  letter-spacing: -0.03em;
  font-weight: 700;
  color: #141516;
}

.state p {
  margin: 12px 0 0;
  font-size: 16px;
  line-height: 1.55;
  color: #625e5d;
}

.eyebrow {
  margin: 14px 0 0;
  font-family: "Sora", system-ui, sans-serif;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #006767;
}

.spin {
  width: 36px;
  height: 36px;
  margin: 8px auto 0;
  border: 3px solid #f4f1f0;
  border-top-color: #e2141b;
  border-radius: 50%;
  animation: turn 0.8s linear infinite;
}

.mark {
  width: 56px;
  height: 56px;
  margin: 0 auto;
}

.mark svg {
  width: 56px;
  height: 56px;
}

.mark circle {
  fill: #e7f5f5;
  stroke: none;
}

.mark path {
  fill: none;
  stroke: #006767;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.slack,
.back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 26px;
  height: 48px;
  padding: 0 22px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
}

.slack {
  background: #141516;
  color: #fff;
}

.slack img {
  width: 18px;
  height: 18px;
}

.back {
  background: #e2141b;
  color: #fff;
}

@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
</style>
