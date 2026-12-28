import { canOrgWide } from '@/domain/permissions';
import { canAnywhere, type TenantContext } from './context';

/** Which owner settings this user may open. The sidebar shows Settings when any is true. */
export interface SettingsAccess {
  team: boolean;
  catalogue: boolean;
  branches: boolean;
  /** Export my data (Sprint 3, T40). */
  export: boolean;
  /** Doctor profiles and hours (Sprint 4, LET-166). */
  doctors: boolean;
  /** The printed header on bills (Sprint 5, LET-174). Owner only. */
  print: boolean;
  /** Medicines and prescription templates (Sprint 5, LET-172). */
  medicines: boolean;
  /** Clinic name and the parallel-run switch (Sprint 7). Owner only. */
  clinic: boolean;
  /** Reminder rules and wording (Sprint 8). Owner only. */
  reminders: boolean;
  /** Bring your data: patients and coming appointments (Sprint 9). Owner only. */
  import: boolean;
  /** What the clinic pays for, and how to reach us (UX audit, 28 Dec). */
  plan: boolean;
  /** Who did what. */
  activity: boolean;
  /** Test bills or real ones (ADR-024). */
  realBills: boolean;
}

export function settingsAccess(ctx: TenantContext): SettingsAccess {
  return {
    team: canOrgWide(ctx.grants, 'staff.manage'),
    catalogue: canAnywhere(ctx, 'catalogue.manage'),
    branches: canAnywhere(ctx, 'branch.manage'),
    export: canOrgWide(ctx.grants, 'data.export'),
    doctors: canAnywhere(ctx, 'provider.manage'),
    print: canAnywhere(ctx, 'branch.manage'),
    medicines: canAnywhere(ctx, 'medicine.manage'),
    clinic: canOrgWide(ctx.grants, 'staff.manage'),
    reminders: canOrgWide(ctx.grants, 'staff.manage'),
    import: canOrgWide(ctx.grants, 'staff.manage'),
    // An owner whose trial is over keeps only looking and exporting, and needs this page most.
    plan: canOrgWide(ctx.grants, 'data.export'),
    activity: canOrgWide(ctx.grants, 'data.export'),
    realBills: canOrgWide(ctx.grants, 'staff.manage'),
  };
}

export function hasAnySettings(a: SettingsAccess): boolean {
  return Object.values(a).some(Boolean);
}
