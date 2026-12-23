import { z } from "zod";

const httpsUrl = z.string().url().refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && !url.search
      && !url.hash;
  } catch {
    return false;
  }
}, "Only clean HTTPS URLs are allowed.");

const nonEmptyLabel = z.string().trim().min(2).max(160);

/**
 * Public handover manifest only.
 *
 * Deliberately strict schemas prevent callers from adding arbitrary fields such
 * as password, token, apiKey, privateKey, secretValue or raw environment values.
 * This manifest is metadata; it is not a credential store or backup exporter.
 */
export const dragonVaultHandoverManifestSchema = z.strictObject({
  format: z.literal("dragon-store-handover"),
  version: z.literal(1),
  createdAt: z.string().datetime(),
  project: z.strictObject({
    name: nonEmptyLabel,
    repositoryUrl: httpsUrl,
    sourceCommit: z.string().regex(/^[a-f0-9]{40}$/i).optional(),
    productionOrigin: httpsUrl.optional(),
    deploymentTarget: z.enum(["vps", "managed_host", "other"]),
    nodeVersion: z.string().trim().max(40).optional(),
    packageManager: z.string().trim().max(40).optional(),
  }),
  assets: z.array(z.strictObject({
    key: z.string().regex(/^[a-z0-9][a-z0-9_-]{1,63}$/),
    label: nonEmptyLabel,
    provider: nonEmptyLabel,
    category: z.enum([
      "source", "database", "hosting", "domain", "email",
      "payments", "messaging", "backup", "operations", "other",
    ]),
    dashboardUrl: httpsUrl.optional(),
    publicIdentifier: z.string().trim().max(240).optional(),
    ownership: z.enum([
      "project_owned",
      "seller_personal",
      "third_party",
      "buyer_owned",
      "unknown",
    ]),
    status: z.enum([
      "connected", "pending", "not_configured", "retired", "unknown",
    ]),
    transferInstructions: z.string().trim().max(2000).optional(),
    verifiedAt: z.string().datetime().optional(),
  })).max(100),
  environmentVariables: z.array(z.strictObject({
    name: z.string().regex(/^[A-Z][A-Z0-9_]{1,127}$/),
    scope: z.enum(["public", "server"]),
    required: z.boolean(),
    purpose: z.string().trim().min(2).max(300),
    providerAssetKey: z.string().regex(/^[a-z0-9][a-z0-9_-]{1,63}$/).optional(),
  })).max(200),
  secretReferences: z.array(z.strictObject({
    name: z.string().regex(/^[A-Z][A-Z0-9_]{1,127}$/),
    provider: nonEmptyLabel,
    storageLocation: z.enum(["secret_manager", "vps_environment", "provider_dashboard", "not_configured"]),
    keyVersion: z.string().trim().max(80).optional(),
    rotationRequired: z.boolean(),
  })).max(200),
  backups: z.array(z.strictObject({
    kind: z.enum(["database", "storage", "source", "configuration"]),
    artifactReference: z.string().trim().min(2).max(500),
    createdAt: z.string().datetime(),
    sha256: z.string().regex(/^[a-f0-9]{64}$/i),
    restoreTested: z.boolean(),
  })).max(100),
  securityChecks: z.strictObject({
    httpsVerified: z.boolean(),
    ownerMfaVerified: z.boolean(),
    persistentRateLimitVerified: z.boolean(),
    rlsReviewed: z.boolean(),
    backupRestoreVerified: z.boolean(),
  }),
  handover: z.strictObject({
    buyerAccepted: z.boolean(),
    credentialRotationCompleted: z.boolean(),
    sellerAccessRevoked: z.boolean(),
    completedAt: z.string().datetime().optional(),
  }),
}).strict();

export type DragonVaultHandoverManifest = z.infer<typeof dragonVaultHandoverManifestSchema>;

/** Validate a metadata-only handover manifest before it is stored or exported. */
export function parseDragonVaultHandoverManifest(input: unknown): DragonVaultHandoverManifest {
  return dragonVaultHandoverManifestSchema.parse(input);
}
