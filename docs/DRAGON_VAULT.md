# DRAGON VAULT — Security and handover

DRAGON VAULT is a private owner-only asset register and site-handover checklist. It is **not** a password manager and it does not store or reveal provider credentials.

## Access requirements

Vault access requires all of the following:

1. An authenticated account whose database profile role is exactly `owner` (not `admin`).
2. A verified Supabase Auth TOTP factor and a current session at assurance level `aal2`.
3. A separate 20+ character Vault passphrase, verified against a server-side scrypt hash.
4. HTTPS. The page will not display a password or TOTP form when the incoming request is not HTTPS.
5. A signed, HttpOnly, Secure, SameSite=Strict cookie scoped to `/owner/vault`, valid for 15 minutes.
6. Five failed passphrase attempts cause a 15-minute in-process cooldown. The cooldown is intentionally a small extra guard; the high-entropy passphrase and TOTP are the main controls.

The database tables use RLS with the `private.has_staff_role(['owner'])` helper. `anon` has no grants. Only the exact owner role may access vault assets, transfer records and audit events. The app also checks the owner role on every page/action.

## Configure the extra passphrase on the VPS

Run from the project directory on the production VPS:

```bash
cd /var/www/Dragon-STORE-
node scripts/create-dragon-vault-hash.mjs
```

The script reads a passphrase without echoing it, asks for confirmation, and prints a single quoted `DRAGON_VAULT_ACCESS_HASH=...` line. The passphrase must be at least 20 characters. Save the passphrase in your password manager and paste only the generated hash line into `.env.production` on the VPS. Do not send either value through chat, email, screenshots, GitHub, or a browser form.

Protect the environment file:

```bash
chmod 600 /var/www/Dragon-STORE-/.env.production
```

After updating the environment, restart the application with `pm2 restart dragon-store --update-env`.

## HTTPS is a hard requirement

The production storefront previously ran on an IP address over HTTP. Do not unlock DRAGON VAULT on that URL. Configure a domain and TLS certificate first, then make sure the Nginx reverse proxy forwards:

```nginx
proxy_set_header X-Forwarded-Proto $scheme;
```

The app checks `X-Forwarded-Proto: https` before it renders any TOTP or Vault passphrase input. Re-test on the HTTPS hostname after TLS is active.

## Never put credentials in the Vault

Do not enter or attach any of the following to asset labels, identifiers, notes or buyer information:

- Supabase secret keys, legacy `service_role` keys, personal access tokens, or database passwords.
- GitHub PATs, deploy keys, private SSH keys, root passwords, `.env` files or recovery codes.
- Resend, SMS-provider, payment-gateway, webhook or callback secrets.
- TOTP seeds or one-time codes.

The Vault accepts only provider names, public project/repository identifiers, HTTPS dashboard links and non-secret handover notes. It checks for common credential patterns as a secondary filter, but that filter is not a guarantee. Never paste secrets into free-text fields.

Keep real secrets in a managed password manager and server-side environment variables. Use a separate credential per service where possible. Rotate secrets during sale handover and revoke the seller's old credentials after the buyer has confirmed access.

## Site sale / transfer workflow

The "انتقال سایت" workflow creates a buyer-specific checklist and audit trail. It does **not** call GitHub, Supabase or the VPS provider to grant access automatically. The owner must complete each transfer in the provider's official dashboard, confirm that the buyer can administer the service, and only then record final handover in this app.

Official procedures change and each provider has its own restrictions:

- GitHub repository transfer: https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository
- Supabase project transfer: https://supabase.com/docs/guides/platform/project-transfer
- Supabase project/organization ownership handover: https://supabase.com/docs/guides/platform/project-transfer/transfer-ownership

Supabase projects belong to organizations. Moving a project and handing over an entire organization are different procedures. A transfer can affect billing, organization-scoped tokens, integrations and source-organization access; read Supabase's current checklist before proceeding. VPS account ownership must be arranged with the hosting provider. DNS/domain, email, payment, SMS, backups and billing must each be handled separately.

Do not remove the seller's access or delete the original account until the buyer has tested the production site, Owner dashboard, order flow, backups, DNS/TLS and recovery access.

## Audit trail and limitations

The event table records Vault unlocks, asset changes and handover checklist transitions. It deliberately does not record submitted passphrases or credential field values. The failed-attempt cooldown uses process memory and resets on a server restart; it is not a distributed rate limiter. Keep PM2 on a single application process unless a shared rate limiter is added.

This feature does not transfer a VPS, move a GitHub repository, change Supabase organization membership, rotate API keys, or change billing automatically. Those actions remain explicit provider-side operations.
