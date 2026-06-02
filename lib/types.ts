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
