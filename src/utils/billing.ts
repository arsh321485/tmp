// Pricing page checkout -- calls tmb-backend's Stripe integration (billing
// app) and redirects the whole tab to the returned Checkout URL. Same
// backend as everything else (VITE_API_BASE_URL), no separate service.
// After payment, Stripe should return to /billing/success?session_id={CHECKOUT_SESSION_ID}.
function backendBase(): string {
    const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
    return configured ? configured.replace(/\/$/, "") : "";
}

export async function startCheckout(plan: string): Promise<void> {
    const base = backendBase();
    if (!base) return;
    try {
        const origin = window.location.origin;
        const res = await fetch(`${base}/api/billing/checkout`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                plan,
                success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${origin}/home/pricing`,
            }),
        });
        const body = await res.json();
        if (res.ok && body.url) {
            window.location.href = body.url;
        }
    } catch {
        // Stripe not reachable -- leave the user on the pricing page.
    }
}
