// Hand-written types matching the Supabase schema in
// `Shared Folder/dtf-dashboard/schema.sql`.
// Replace with generated types once you run `supabase gen types typescript`.

export type PrintJobStatus = "queued" | "printed" | "reprinted" | "failed";

export interface PrintJob {
  id: string;
  printavo_visual_id: string;
  printavo_invoice_id: string | null;
  printavo_imprint_id: string;
  old_mockup_id: string;
  new_mockup_id: string;
  filename: string;
  nickname: string | null;
  customer_name: string | null;
  lig_quantity: number;
  is_dtf: boolean;
  decoration_type: string | null;
  status: PrintJobStatus;
  first_printed_at: string | null;
  total_print_count: number;
  created_at: string;
  updated_at: string;
}

export interface PrintJobWithCosts extends PrintJob {
  total_materials_spent: number;
  total_white_ink_cost: number;
  total_ink_cost: number;
  total_film_cost: number;
  costing_record_count: number;
}

export interface PrintCostingLog {
  id: string;
  print_job_id: string | null;
  filename: string;
  rip_job_code: string | null;
  printed_at: string | null;
  print_area_inches_w: number | null;
  print_area_inches_h: number | null;
  material_cost: number | null;
  ink_cost_black: number | null;
  ink_cost_cyan: number | null;
  ink_cost_magenta: number | null;
  ink_cost_yellow: number | null;
  ink_cost_white: number | null;
  ink_cost_total: number | null;
  total_cost: number;
  raw_csv_path: string | null;
  created_at: string;
}

export interface PrintJobEvent {
  id: string;
  print_job_id: string;
  event_type:
    | "created"
    | "printed"
    | "reprinted"
    | "failed"
    | "flagged"
    | "note";
  notes: string | null;
  created_at: string;
}

export type ConsumableType = "ink" | "film" | "surface_treatment" | "other";

export interface Consumable {
  id: string;
  name: string;
  consumable_type: ConsumableType;
  ink_color: string | null;
  unit: string;
  current_stock: number;       // baseline measurement (set when refill or manual edit)
  reorder_at: number;
  unit_cost: number | null;
  lead_time_days: number;
  supplier: string | null;
  notes: string | null;
  active: boolean;
  waste_multiplier: number;    // applied to RIP-derived burn
  baseline_set_at: string;     // when current_stock was last set
  created_at: string;
  updated_at: string;
}

export interface ConsumableForecast extends Consumable {
  daily_burn: number;                       // 30-day, waste-multiplier applied
  daily_burn_7d: number;                    // 7-day, waste-multiplier applied
  effective_stock: number;                  // current_stock - consumption since baseline (waste-adjusted)
  raw_consumed_since_baseline: number;      // raw RIP consumption (no multiplier)
}

export interface ConsumableRefill {
  id: string;
  consumable_id: string;
  refilled_at: string;
  quantity_added: number;
  level_before: number | null;
  level_after: number;
  rip_predicted_consumption: number | null;
  actual_consumption: number | null;
  implied_waste_multiplier: number | null;
  notes: string | null;
  created_at: string;
}
