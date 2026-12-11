<!-- SignupModal.vue -->
<template>
    <!-- Centered popup (Bootstrap modal) -->
    <div class="modal fade signup-modal" id="signupModal" tabindex="-1" aria-labelledby="signupModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable signup-modal-dialog">
            <div class="modal-content signup-modal-content">
                <div class="signup-topbar">
                    <button type="button" class="modal-close" data-bs-dismiss="modal" aria-label="Close">
                        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                            <path d="M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                        </svg>
                    </button>
                </div>

                <div class="modal-body signup-modal-body">
                    <div class="modal-header-block">
                        <img class="org-logo" src="/marketing/assets/tmp-logo.svg" alt="TestMyPlan" />
                        <h2 class="org-form-title">Tell us about your organization</h2>
                    </div>

                    <div class="org-field">
                        <label>Organization name <span class="req">*</span></label>
                        <div class="org-input-wrap">
                            <i class="bi bi-building org-input-icon"></i>
                            <input type="text" class="org-input" v-model="orgProfile.org_name" placeholder="e.g. Acme Health Systems" />
                        </div>
                    </div>

                    <div class="org-field">
                        <label>Industry <span class="req">*</span></label>
                        <div class="select-dropdown" :class="{ open: industryDropdownOpen }" ref="industryDropdown">
                            <button type="button" class="org-input select-trigger" :class="{ open: industryDropdownOpen, placeholder: !orgProfile.industry }" @click="toggleIndustry">
                                <span>{{ orgProfile.industry || "Select…" }}</span>
                                <svg class="select-chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                                    <path d="M3.5 6L8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </button>
                            <div class="select-panel" v-if="industryDropdownOpen">
                                <button type="button" v-for="opt in industryOptions" :key="opt" class="select-option" :class="{ active: orgProfile.industry === opt }" @click="pickIndustry(opt)">
                                    {{ opt }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="org-field">
                        <label>Sub-industry</label>
                        <div class="select-dropdown" :class="{ open: subIndustryDropdownOpen }" ref="subIndustryDropdown">
                            <button type="button" class="org-input select-trigger" :class="{ open: subIndustryDropdownOpen, placeholder: !orgProfile.sub_industry }" @click="toggleSubIndustry">
                                <span>{{ orgProfile.sub_industry || "Select…" }}</span>
                                <svg class="select-chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                                    <path d="M3.5 6L8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </button>
                            <div class="select-panel" v-if="subIndustryDropdownOpen">
                                <div v-if="subIndustryOptions.length === 0" class="select-option select-option-note">Select an industry first</div>
                                <button type="button" v-for="opt in subIndustryOptions" :key="opt" class="select-option" :class="{ active: orgProfile.sub_industry === opt }" @click="pickSubIndustry(opt)">
                                    {{ opt }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="org-field">
                        <label>Company size</label>
                        <div class="select-dropdown" :class="{ open: companySizeDropdownOpen }" ref="companySizeDropdown">
                            <button type="button" class="org-input select-trigger" :class="{ open: companySizeDropdownOpen, placeholder: !orgProfile.company_size }" @click="toggleCompanySize">
                                <span>{{ orgProfile.company_size || "Select…" }}</span>
                                <svg class="select-chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                                    <path d="M3.5 6L8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </button>
                            <div class="select-panel" v-if="companySizeDropdownOpen">
                                <button type="button" v-for="opt in companySizeOptions" :key="opt" class="select-option" :class="{ active: orgProfile.company_size === opt }" @click="pickCompanySize(opt)">
                                    {{ opt }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="org-field">
                        <label>Website URL <span class="req">*</span></label>
                        <div class="org-input-wrap">
                            <i class="bi bi-globe2 org-input-icon"></i>
                            <input type="text" class="org-input" v-model="orgProfile.website_url" placeholder="https://yourcompany.com" />
                        </div>
                    </div>

                    <div class="org-field">
                        <label>Which countries do you operate in?</label>
                        <div class="country-dropdown" ref="countryDropdown">
                            <div class="org-input country-input-field" @click="focusCountrySearch">
                                <span v-for="r in orgProfile.regions" :key="r" class="country-tag">
                                    {{ r }}
                                    <button type="button" class="country-tag-remove" @click.stop="togglePill(orgProfile.regions, r)">×</button>
                                </span>
                                <input
                                    type="text"
                                    ref="countrySearchInput"
                                    class="country-inline-input"
                                    v-model="countrySearch"
                                    :placeholder="orgProfile.regions.length === 0 ? 'Select countries…' : ''"
                                    @focus="countryDropdownOpen = true"
                                />
                            </div>
                            <div class="country-dropdown-panel" v-if="countryDropdownOpen">
                                <div class="country-option-list">
                                    <div
                                        v-for="r in filteredRegionOptions"
                                        :key="r"
                                        class="country-option-plain"
                                        @click="selectCountry(r)"
                                    >
                                        {{ r }}
                                    </div>
                                    <div v-if="filteredRegionOptions.length === 0" class="country-option-empty">No matches</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="org-field">
                        <label>Regulations that apply (if known)</label>
                        <div class="pill-group">
                            <div class="pill-row">
                                <button type="button" v-for="r in regulationOptions" :key="r" class="org-pill"
                                    :class="{ active: orgProfile.regulations.includes(r) }" @click="togglePill(orgProfile.regulations, r)">
                                    {{ r }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <p v-if="formError" class="org-form-error">{{ formError }}</p>

                    <div class="connect-row">
                        <button class="btn-connect btn-connect-slack" @click="handleConnect('slack')">
                            <img class="connect-mark" src="/marketing/assets/logos/slack-mark.png" alt="" />
                            Sign up with Slack
                        </button>

                        <button
                            type="button"
                            class="btn-connect btn-connect-teams btn-connect-disabled"
                            aria-disabled="true"
                            title="Coming soon"
                            @click.prevent
                        >
                            <img class="connect-mark" src="/marketing/assets/logos/teams-mark.png" alt="" />
                            Sign up with Microsoft Teams
                            <span class="connect-soon">Coming soon</span>
                        </button>

                        <button
                            type="button"
                            class="btn-connect btn-connect-google btn-connect-disabled"
                            aria-disabled="true"
                            title="Coming soon"
                            @click.prevent
                        >
                            Sign up with <img class="gw-logo" src="/marketing/assets/logos/google-workspace.png" alt="Google Workspace" />
                            <span class="connect-soon">Coming soon</span>
                        </button>
                    </div>

                    <div class="terms-text text-black">
                        By signing up, you agree to Testmyplan
                        <a href="#">Terms of Service</a> and acknowledge the
                        <a href="#">Privacy Statement</a>.
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts">
interface BootstrapModalInstance {
    show: () => void;
    hide: () => void;
}
interface BootstrapWindow extends Window {
    bootstrap: {
        Modal: {
            new(element: Element, options?: { backdrop?: boolean | "static"; keyboard?: boolean }): BootstrapModalInstance;
            getOrCreateInstance: (element: Element) => BootstrapModalInstance;
        };
    };
    openSignupModal?: () => void;
}

export default {
    name: "SignupModal",

    data() {
        return {
            orgProfile: {
                org_name: "",
                industry: "",
                sub_industry: "",
                company_size: "",
                website_url: "",
                regions: [] as string[],
                regulations: [] as string[],
            },
            industryOptions: [
                "Healthcare", "Financial Services", "Banking", "Retail", "Manufacturing", "Technology",
                "Legal", "Education", "Government", "Energy", "Other",
            ],
            subIndustryOptionsMap: {
                Healthcare: ["Hospitals", "Clinics", "Health Insurance", "Pharmaceuticals", "Other"],
                "Financial Services": ["Capital Markets", "Insurance", "Asset Management", "Payments", "Fintech", "Other"],
                Banking: ["Retail Banking", "Commercial Banking", "Investment Banking", "Capital Markets", "Payments", "Other"],
                Retail: ["Grocery", "E-commerce", "Specialty Retail", "Other"],
                Manufacturing: ["Industrial", "Consumer Goods", "Automotive", "Other"],
                Technology: ["Software", "IT Services", "Telecom", "Other"],
                Legal: ["Law Firm", "Legal Services", "Other"],
                Education: ["Schools", "Higher Education", "EdTech", "Other"],
                Government: ["Central Government", "Local Government", "Public Sector", "Other"],
                Energy: ["Oil & Gas", "Power & Utilities", "Renewables", "Other"],
                Other: ["Other"],
            } as Record<string, string[]>,
            companySizeOptions: ["1-50", "51-200", "201-1000", "1000+"],
            GLOBAL_REGION: "Global (All Countries)",
            countrySearchAliases: {
                "United States": ["usa", "us", "america", "united states of america", "united state", "united state america", "united states america"],
            } as Record<string, string[]>,
            regionOptions: [
                "United States", "Canada", "United Kingdom", "Ireland", "Germany", "France", "Netherlands",
                "Spain", "Italy", "Switzerland", "Sweden", "Norway", "Denmark", "Finland", "Poland",
                "Belgium", "Austria", "Portugal", "Greece", "Czech Republic", "Romania",
                "Saudi Arabia", "United Arab Emirates", "Qatar", "Kuwait", "Bahrain", "Oman", "Egypt",
                "Jordan", "Israel", "Turkey", "South Africa", "Nigeria", "Kenya",
                "India", "Pakistan", "Bangladesh", "Sri Lanka", "China", "Japan", "South Korea",
                "Singapore", "Malaysia", "Indonesia", "Philippines", "Vietnam", "Thailand",
                "Australia", "New Zealand", "Hong Kong", "Taiwan",
                "Brazil", "Mexico", "Argentina", "Chile", "Colombia", "Peru",
                "Other",
            ],
            regulationOptions: ["GDPR", "HIPAA", "NIS2", "DSPT", "SOC 2", "PCI DSS", "KSA PDPL", "Bahrain PDPL", "NCA", "NIST", "Not sure yet"],
            formError: "",
            countryDropdownOpen: false,
            countrySearch: "",
            industryDropdownOpen: false,
            subIndustryDropdownOpen: false,
            companySizeDropdownOpen: false,
        };
    },

    computed: {
        subIndustryOptions(this: any): string[] {
            return this.subIndustryOptionsMap[this.orgProfile.industry] || [];
        },

        filteredRegionOptions(this: any): string[] {
            // Once "Global (All Countries)" is picked, it replaces the
            // whole list (sir's call -- operating everywhere shouldn't
            // mean clicking every country one by one), so no point
            // offering individual countries underneath it anymore.
            if (this.orgProfile.regions.includes(this.GLOBAL_REGION)) return [];

            const q = this.countrySearch.trim().toLowerCase();
            const notYetSelected = this.regionOptions.filter((r: string) => !this.orgProfile.regions.includes(r));
            const withGlobal = q ? [] : [this.GLOBAL_REGION];
            if (!q) return [...withGlobal, ...notYetSelected];
            return notYetSelected.filter((r: string) => {
                const name = r.toLowerCase();
                if (name.includes(q)) return true;
                const aliases = (this.countrySearchAliases[r] || []).map((alias: string) => alias.toLowerCase());
                return aliases.some((alias: string) => alias.includes(q));
            });
        },
    },

    mounted() {
        const modalEl = document.getElementById("signupModal");
        if (!modalEl) return;

        const win = window as unknown as BootstrapWindow;
        const signupModal = win.bootstrap.Modal.getOrCreateInstance(modalEl);

        // 👇 expose a function on window so the navbar (or anywhere else)
        // can open this without needing a shared store -- same pattern as
        // CookiesModal's window.openCookiesModal.
        win.openSignupModal = () => {
            this.formError = "";
            this.industryDropdownOpen = false;
            this.subIndustryDropdownOpen = false;
            this.companySizeDropdownOpen = false;
            this.countryDropdownOpen = false;
            signupModal.show();
        };

        document.addEventListener("mousedown", this.handleCountryDropdownOutsideClick);
    },

    beforeUnmount() {
        document.removeEventListener("mousedown", this.handleCountryDropdownOutsideClick);
    },

    methods: {
        handleCountryDropdownOutsideClick(this: any, e: MouseEvent) {
            const target = e.target as Node;
            const country = this.$refs.countryDropdown as HTMLElement | undefined;
            if (country && !country.contains(target)) this.countryDropdownOpen = false;
            const industry = this.$refs.industryDropdown as HTMLElement | undefined;
            if (industry && !industry.contains(target)) this.industryDropdownOpen = false;
            const subIndustry = this.$refs.subIndustryDropdown as HTMLElement | undefined;
            if (subIndustry && !subIndustry.contains(target)) this.subIndustryDropdownOpen = false;
            const size = this.$refs.companySizeDropdown as HTMLElement | undefined;
            if (size && !size.contains(target)) this.companySizeDropdownOpen = false;
        },

        toggleIndustry(this: any) {
            this.industryDropdownOpen = !this.industryDropdownOpen;
            if (this.industryDropdownOpen) {
                this.subIndustryDropdownOpen = false;
                this.companySizeDropdownOpen = false;
                this.countryDropdownOpen = false;
            }
        },

        pickIndustry(this: any, opt: string) {
            const nextSubs = this.subIndustryOptionsMap[opt] || [];
            if (!nextSubs.includes(this.orgProfile.sub_industry)) this.orgProfile.sub_industry = "";
            this.orgProfile.industry = opt;
            this.industryDropdownOpen = false;
        },

        toggleSubIndustry(this: any) {
            this.subIndustryDropdownOpen = !this.subIndustryDropdownOpen;
            if (this.subIndustryDropdownOpen) {
                this.industryDropdownOpen = false;
                this.companySizeDropdownOpen = false;
                this.countryDropdownOpen = false;
            }
        },

        pickSubIndustry(this: any, opt: string) {
            this.orgProfile.sub_industry = opt;
            this.subIndustryDropdownOpen = false;
        },

        toggleCompanySize(this: any) {
            this.companySizeDropdownOpen = !this.companySizeDropdownOpen;
            if (this.companySizeDropdownOpen) {
                this.industryDropdownOpen = false;
                this.subIndustryDropdownOpen = false;
                this.countryDropdownOpen = false;
            }
        },

        pickCompanySize(this: any, opt: string) {
            this.orgProfile.company_size = opt;
            this.companySizeDropdownOpen = false;
        },

        focusCountrySearch(this: any) {
            this.countryDropdownOpen = true;
            this.industryDropdownOpen = false;
            this.subIndustryDropdownOpen = false;
            this.companySizeDropdownOpen = false;
            this.$nextTick(() => (this.$refs.countrySearchInput as HTMLInputElement | undefined)?.focus());
        },

        selectCountry(this: any, country: string) {
            if (country === this.GLOBAL_REGION) {
                // Exclusive -- replaces any individual countries already
                // picked instead of sitting alongside them as just one
                // more tag.
                this.orgProfile.regions = [this.GLOBAL_REGION];
            } else {
                this.orgProfile.regions.push(country);
            }
            this.countrySearch = "";
            this.$nextTick(() => (this.$refs.countrySearchInput as HTMLInputElement | undefined)?.focus());
        },

        togglePill(list: string[], value: string) {
            const i = list.indexOf(value);
            if (i === -1) list.push(value);
            else list.splice(i, 1);
        },

        isValidWebsiteUrl(value: string): boolean {
            try {
                const url = new URL(value);
                // Any real http(s) address, dot in the domain or not (e.g.
                // internal/local addresses are fine too) -- just needs to be
                // an actual URL, not a bare word or a different protocol
                // (e.g. "mailto:x").
                return url.protocol === "http:" || url.protocol === "https:";
            } catch {
                return false;
            }
        },

        async handleConnect(this: any, provider: "slack" | "teams" | "google") {
            if (provider === "teams" || provider === "google") return;
            this.formError = "";
            const { org_name, industry, website_url } = this.orgProfile;
            if (!org_name.trim() || !industry || !website_url.trim()) {
                this.formError = "Please fill in organization name, industry and website URL first.";
                return;
            }
            if (!this.isValidWebsiteUrl(website_url.trim())) {
                this.formError = "Please enter a valid website URL.";
                return;
            }

            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string;

            // Save Organization Details first so it's already in Slack the
            // moment they land there -- the Slack card just shows/edits it
            // after this, it doesn't collect it again.
            let profileToken = "";
            try {
                const resp = await fetch(`${apiBaseUrl}/api/auth/org-profile/pending/`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(this.orgProfile),
                });
                const data = await resp.json();
                profileToken = data.token || "";
            } catch (e) {
                // Don't block signup if this fails -- Slack's own Organization
                // Details card can always be filled in/corrected afterwards.
                profileToken = "";
            }

            // Slack/Teams sign-in is handled by the backend's OAuth flow, not
            // the SPA router: it redirects the whole browser to Slack/Microsoft,
            // then back to our callback, then to the frontend.
            const query = profileToken ? `?profile_token=${encodeURIComponent(profileToken)}` : "";
            window.location.href = `${apiBaseUrl}/api/auth/${provider}/${query}`;
        },
    },
};
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Manrope:wght@500;600;700;800&display=swap");

.signup-modal {
    /* The navbar uses z-index: 2000, higher than Bootstrap's own modal
    default (1055) -- without this the navbar rendered ON TOP of the
    popup, hiding its title/close button underneath it. */
    z-index: 2100 !important;
}

.signup-modal-dialog {
    /* Sit over the right half of the page (where the hero's "Start
    Preparedness Now" column is), not dead-center -- margin-left: auto
    pushes it toward the right edge, margin-right keeps a gap from it.
    Width is capped to the viewport so the close button stays on screen. */
    width: min(640px, calc(100vw - 48px));
    max-width: min(640px, calc(100vw - 48px));
    margin-left: auto !important;
    margin-right: max(24px, 6vw) !important;
}

@media (max-width: 992px) {
    .signup-modal-dialog {
        margin-left: auto !important;
        margin-right: auto !important;
    }
}

.signup-modal-content {
    border-radius: 20px;
    border: 1px solid #e5e2e1;
    border-top: 3px solid #e2141b;
    padding: 0;
    max-height: 90vh;
    background: #fbf9f8;
    font-family: "Manrope", system-ui, sans-serif;
    color: #2c2b2b;
    box-shadow: 0 40px 80px -36px rgba(20, 21, 22, 0.45), 0 2px 6px rgba(20, 21, 22, 0.06);
    overflow: hidden;
}

.signup-topbar {
    position: relative;
    flex: none;
    height: 52px;
    background: #fbf9f8;
    border-bottom: 1px solid #f4f1f0;
}

.signup-modal-body {
    overflow-y: auto;
    padding: 18px 22px 24px;
    scrollbar-width: thin;
    scrollbar-color: #d6d2d1 transparent;
}

.modal-close {
    position: absolute;
    top: 10px;
    right: 12px;
    z-index: 2;
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border-radius: 50%;
    border: 1px solid #e5e2e1;
    background: #f4f1f0;
    color: #141516;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.modal-close:hover {
    background: #e2141b;
    border-color: #e2141b;
    color: #fff;
}

.modal-header-block {
    text-align: center;
    padding-bottom: 18px;
    margin-bottom: 22px;
    border-bottom: 1px solid #e5e2e1;
}

.org-logo {
    width: 42px;
    height: 42px;
    display: block;
    margin: 4px auto 12px;
}

.org-form-title {
    font-family: "Sora", system-ui, sans-serif;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.2;
    color: #141516;
    margin: 0;
    text-align: center;
}

.org-form-sub {
    font-size: 0.82rem;
    color: #666;
    margin: 0;
    text-align: center;
    line-height: 1.4;
}

.org-field {
    width: 100%;
    margin-bottom: 13px;
    text-align: left;
}

.org-field label {
    display: block;
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 13px;
    font-weight: 800;
    color: #141516;
    margin-bottom: 6px;
}

.req {
    color: #e2141b;
}

.org-input-wrap {
    position: relative;
}

.org-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #948f8e;
    font-size: 15px;
    pointer-events: none;
}

.org-input {
    width: 100%;
    box-sizing: border-box;
    height: 46px;
    padding: 0 14px;
    border-radius: 10px;
    border: 1px solid #e5e2e1;
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 15px;
    font-weight: 500;
    color: #141516;
    background: #fff;
}

.org-input:hover {
    border-color: #d6d2d1;
}

.org-input-wrap .org-input {
    padding-left: 36px;
}

.org-input:focus {
    outline: 2px solid #e2141b;
    outline-offset: -1px;
    border-color: #e2141b;
    background: #fff;
}

.select.org-input {
    appearance: auto;
}

.select-dropdown {
    position: relative;
}

.select-dropdown.open {
    z-index: 40;
}

.select-trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    text-align: left;
    cursor: pointer;
}

.select-trigger.placeholder span {
    color: #948f8e;
    font-weight: 500;
}

.select-chevron {
    flex: none;
    color: #948f8e;
    transition: transform 0.15s ease, color 0.15s ease;
}

.select-trigger.open {
    border-color: #e2141b;
    outline: 2px solid #e2141b;
    outline-offset: -1px;
}

.select-trigger.open .select-chevron {
    transform: rotate(180deg);
    color: #e2141b;
}

.select-panel {
    position: absolute;
    top: calc(100% + 6px);
    bottom: auto;
    left: 0;
    right: 0;
    z-index: 30;
    background: #fff;
    border: 1px solid #e5e2e1;
    border-radius: 10px;
    box-shadow: 0 18px 40px -24px rgba(20, 21, 22, 0.45);
    padding: 6px;
    max-height: 240px;
    overflow-y: auto;
}

.select-option {
    display: block;
    width: 100%;
    text-align: left;
    border: none;
    background: transparent;
    border-radius: 8px;
    padding: 9px 12px;
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 14.5px;
    font-weight: 600;
    color: #141516;
    cursor: pointer;
}

.select-option:hover {
    background: #fdeceb;
    color: #b2111a;
}

.select-option.active {
    background: #fdeceb;
    color: #b2111a;
    font-weight: 800;
}

.select-option-note {
    color: #948f8e;
    cursor: default;
    font-weight: 600;
}

.pill-group {
    background: #fff;
    border: 1px solid #e5e2e1;
    border-radius: 10px;
    padding: 12px;
}

.country-dropdown {
    position: relative;
}

.country-input-field {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-height: 42px;
    height: auto;
    cursor: text;
    padding: 6px 8px;
}

.country-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #141516;
    color: #fff;
    border-radius: 6px;
    padding: 3px 6px 3px 10px;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
}

.country-tag-remove {
    background: none;
    border: none;
    color: #fff;
    font-size: 1rem;
    line-height: 1;
    padding: 0 2px;
    cursor: pointer;
}

.country-tag-remove:hover {
    color: #c81440;
}

.country-inline-input {
    flex: 1 1 80px;
    min-width: 80px;
    border: none;
    outline: none;
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 15px;
    font-weight: 500;
    color: #141516;
    background: transparent;
    height: 28px;
}

.country-dropdown-panel {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    right: 0;
    z-index: 10;
    background: #fff;
    border: 1px solid #e5e2e1;
    border-radius: 10px;
    box-shadow: 0 18px 40px -24px rgba(20, 21, 22, 0.35);
    padding: 8px;
}

.country-option-list {
    max-height: 200px;
    overflow-y: auto;
}

.country-option-plain {
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 14.5px;
    font-weight: 600;
    color: #141516;
    cursor: pointer;
}

.country-option-plain:hover {
    background: #f4f1f0;
}

.country-option-empty {
    padding: 8px;
    font-size: 0.82rem;
    color: #9aa0a6;
    text-align: center;
}

.pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.org-pill {
    padding: 7px 14px;
    border-radius: 8px;
    border: 1px solid #d6d2d1;
    background: #fff;
    color: #141516;
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
}

.org-pill:hover {
    background: #fdeceb;
    border-color: #e2141b;
    color: #b2111a;
}

.org-pill.active {
    background: #e2141b;
    border-color: #e2141b;
    color: #fff;
}

.org-form-error {
    color: #e2141b;
    font-size: 13px;
    font-weight: 700;
    margin: 0 0 12px 0;
    text-align: left;
}

.btn {
    font-weight: 500;
    font-size: 0.95rem;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 48px;
    transition: all 0.3s ease;
}

.btn i {
    font-size: 1.1rem;
}

.btn-continue {
    background: #111;
    color: #fff;
    border-radius: 25px;
    margin-top: 4px;
}

.connect-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}

@media (max-width: 480px) {
    .connect-row {
        grid-template-columns: 1fr;
    }
}

.btn-connect {
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    height: 52px;
    padding: 0 14px;
    border-radius: 10px;
    border: 1px solid transparent;
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 14.5px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

.btn-connect:hover {
    transform: translateY(-1px);
}

.btn-connect-disabled {
    position: relative;
    cursor: not-allowed;
    opacity: 1;
}

.btn-connect-disabled:hover {
    transform: none;
    box-shadow: none;
}

.connect-soon {
    position: absolute;
    top: -8px;
    right: 10px;
    background: #141516;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0;
    padding: 4px 8px;
    border-radius: 999px;
    line-height: 1;
    pointer-events: none;
}

.connect-mark {
    width: 18px;
    height: 18px;
    object-fit: contain;
    flex: none;
}

.btn-connect-slack {
    background: #141516;
    color: #fff;
}

.btn-connect-slack:hover {
    color: #fff;
    box-shadow: 0 10px 24px -10px rgba(20, 21, 22, 0.55);
}

.btn-connect-teams {
    background: #fff;
    color: #141516;
    border-color: #d6d2d1;
}

.btn-connect-teams:hover {
    color: #141516;
    border-color: #141516;
}

.btn-connect-google {
    grid-column: 1 / -1;
    background: #fff;
    color: #141516;
    border-color: #d6d2d1;
}

.btn-connect-google:hover {
    background: #fff;
    color: #141516;
    border-color: #141516;
}

.gw-logo {
    height: 18px;
    width: auto;
    display: block;
}

.back-row {
    text-align: center;
    margin: 18px 0 8px 0;
}

.back-link {
    background: none;
    border: none;
    padding: 0;
    color: #5b6bf5;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
}

.back-link:hover {
    text-decoration: underline;
}

.terms-text {
    font-family: "Manrope", system-ui, sans-serif;
    font-size: 13px;
    color: #625e5d;
    line-height: 1.6;
    text-align: center;
    margin-top: 16px;
    padding-bottom: 4px;
}

.terms-text a {
    color: #b2111a;
    font-weight: 700;
    text-decoration: underline;
}

@media (max-width: 576px) {
    .modal-dialog {
        margin: 12px;
    }
}
</style>

<style>
/* Unscoped on purpose -- Bootstrap mounts the dimmed backdrop as a sibling
in <body>, outside this component, so a scoped selector can't reach it.
Same navbar z-index (2000) issue as the panel itself: without this the
backdrop sat behind the navbar, leaving it undimmed while open. */
.modal-backdrop.show {
    z-index: 2050 !important;
}
</style>
