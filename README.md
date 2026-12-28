# MacroSprout

A private, on-device meal variety and food exposure journal for parents and caregivers.

> **Important Notice:** MacroSprout is strictly a personal meal journal. It does **not** provide food advice, nutritional guidance, or medical advice, and must never be used for medical purposes or allergy management. Always rely on guidance from your pediatrician and authorized medical and childcare organizations.

---

## Key Principles

- **\$0 Operating Cost / Free Forever:** Works 100% offline with a built-in food dictionary and 1-tap manual tag editing. No developer servers, databases, or bundled API keys.
- **Privacy by Design:** Zero accounts, zero analytics, and zero sensitive child data (no child name, birthdate, or health records). All meal logs stay locally on the user's device, with JSON backup/import and CSV export.
- **Optional BYOK AI Tagging:** Parents who want AI tagging for unusual dishes can optionally add their own Google AI Studio Gemini API key in **Settings**. The key stays strictly on-device, is omitted from exported backups, and is restricted to neutral food-tag classification (never dietary or medical advice).

---

## Local Development & Verification

```bash
npm install
npm run dev        # Start local dev server on http://localhost:3000
npm run lint       # TypeScript typecheck (tsc --noEmit)
npm test           # Unit tests (offline parser, normalization, backup/CSV safety)
npm run build      # Production bundle into dist/
```

---

## Packaging for iOS App Store & Google Play (Capacitor)

MacroSprout is pre-configured with [Capacitor](https://capacitorjs.com/) (`capacitor.config.ts`, `appId: com.farangas.macrosprout`).

### 1. Generate Native Projects & Populate Icons/Splashes (run once on your build machine)

Pre-generated App Store / Play Store source PNGs are already included in `assets/` (`icon-only.png`, `icon-foreground.png`, `icon-background.png`, `splash.png`, `splash-dark.png`) and `public/` (`icon-512.png`, `apple-touch-icon.png`).

```bash
npm run build
npm run cap:add:ios       # Requires macOS + Xcode
npm run cap:add:android   # Requires Android Studio + JDK 17+
npm run cap:assets        # Generates all native iOS & Android icon and splash sizes
```

### 2. Sync Web Assets After Code Changes

```bash
npm run cap:sync
```

### 3. Open Native IDEs to Sign & Submit

```bash
npm run cap:open:ios      # Archive & upload to App Store Connect via Xcode
npm run cap:open:android  # Generate signed AAB for Google Play Console
```

---

## GitHub Pages Auto-Deploy (Free Privacy & Support URLs)

`.github/workflows/deploy-pages.yml` automatically typechecks, tests, builds, and deploys MacroSprout to GitHub Pages on every push to `main`:

1. In GitHub, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Once the workflow completes, your live URLs for App Store Connect & Google Play Console are:
   - **App URL:** `https://farangas.github.io/MacroSprout/`
   - **Privacy Policy URL:** `https://farangas.github.io/MacroSprout/privacy.html`
   - **Support URL:** `https://farangas.github.io/MacroSprout/support.html`

---

## App Store & Google Play Submission Checklist

1. **Enable GitHub Pages:** Switch **Settings → Pages → Source** to **GitHub Actions** so `privacy.html` and `support.html` are live over HTTPS.
2. **Native Icons & Splash Screens:** Run `npm run cap:assets` after `cap:add:ios` / `cap:add:android` (uses the opaque `1024×1024` `assets/icon-only.png`, adaptive foreground/background PNGs, and `2732×2732` light/dark splash PNGs).
3. **App Privacy Labels:** Because MacroSprout collects no user data and uses no accounts or tracking SDKs, declare **Data Not Collected** (and note optional client-side user-initiated API requests in the Privacy Policy).
4. **Target Audience:** Set the target audience to **Parents / Caregivers (18+)**—do not enroll in child-operated "Kids" / "Families" categories.
5. **Google Play Closed Testing:** New personal Google Play Console accounts require a 14-day closed test with at least 12 opted-in testers before production release.
