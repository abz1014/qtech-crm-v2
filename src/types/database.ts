
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "archive_settings": {
                  Row: {
                    "cutoff": string,"enabled": boolean,"id": number,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cutoff"?: string,"enabled"?: boolean,"id"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "cutoff"?: string,"enabled"?: boolean,"id"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "archive_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"archive_unhidden": {
                  Row: {
                    "entity": string,"row_id": string,"unhidden_at": string,"unhidden_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "entity": string,"row_id": string,"unhidden_at"?: string,"unhidden_by"?: string | null
                  }
                  Update: {
                    "entity"?: string,"row_id"?: string,"unhidden_at"?: string,"unhidden_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "archive_unhidden_unhidden_by_fkey"
      columns: ["unhidden_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"attachments": {
                  Row: {
                    "bucket": string,"clarification_id": string | null,"created_at": string,"created_by": string | null,"expense_id": string | null,"file_name": string,"has_prices": boolean,"id": string,"invoice_id": string | null,"is_customer_po": boolean,"mime_type": string,"order_id": string | null,"path": string,"rfq_id": string | null,"size_bytes": number
                  }
                  ComputedFields: never
                  Insert: {
                    "bucket": string,"clarification_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"expense_id"?: string | null,"file_name": string,"has_prices"?: boolean,"id"?: string,"invoice_id"?: string | null,"is_customer_po"?: boolean,"mime_type": string,"order_id"?: string | null,"path": string,"rfq_id"?: string | null,"size_bytes": number
                  }
                  Update: {
                    "bucket"?: string,"clarification_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"expense_id"?: string | null,"file_name"?: string,"has_prices"?: boolean,"id"?: string,"invoice_id"?: string | null,"is_customer_po"?: boolean,"mime_type"?: string,"order_id"?: string | null,"path"?: string,"rfq_id"?: string | null,"size_bytes"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "attachments_clarification_id_fkey"
      columns: ["clarification_id"]
isOneToOne: false
      referencedRelation: "clarifications"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attachments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attachments_expense_id_fkey"
      columns: ["expense_id"]
isOneToOne: false
      referencedRelation: "expenses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attachments_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attachments_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "v_invoice_state"
      referencedColumns: ["invoice_id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "attachments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "attachments_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attachments_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    }
                  ]
                },"audit_log": {
                  Row: {
                    "action": string,"changed_at": string,"changed_by": string | null,"id": string,"new_value": Json | null,"old_value": Json | null,"record_id": string,"table_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"changed_at"?: string,"changed_by"?: string | null,"id"?: string,"new_value"?: Json | null,"old_value"?: Json | null,"record_id": string,"table_name": string
                  }
                  Update: {
                    "action"?: string,"changed_at"?: string,"changed_by"?: string | null,"id"?: string,"new_value"?: Json | null,"old_value"?: Json | null,"record_id"?: string,"table_name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"brands": {
                  Row: {
                    "created_at": string,"created_by": string | null,"curated": boolean,"id": string,"kind": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"curated"?: boolean,"id"?: string,"kind"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"curated"?: boolean,"id"?: string,"kind"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "brands_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"cash_counts": {
                  Row: {
                    "counted_on": string,"counted_pkr": number,"created_at": string,"created_by": string | null,"difference_pkr": number | null,"expected_pkr": number | null,"id": string,"is_opening": boolean,"note": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "counted_on"?: string,"counted_pkr": number,"created_at"?: string,"created_by"?: string | null,"difference_pkr"?: never,"expected_pkr"?: number | null,"id"?: string,"is_opening"?: boolean,"note"?: string | null
                  }
                  Update: {
                    "counted_on"?: string,"counted_pkr"?: number,"created_at"?: string,"created_by"?: string | null,"difference_pkr"?: never,"expected_pkr"?: number | null,"id"?: string,"is_opening"?: boolean,"note"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cash_counts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"cash_topups": {
                  Row: {
                    "amount_pkr": number,"created_at": string,"created_by": string | null,"drawn_on": string,"id": string,"note": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "amount_pkr": number,"created_at"?: string,"created_by"?: string | null,"drawn_on"?: string,"id"?: string,"note"?: string | null
                  }
                  Update: {
                    "amount_pkr"?: number,"created_at"?: string,"created_by"?: string | null,"drawn_on"?: string,"id"?: string,"note"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cash_topups_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"checked_findings": {
                  Row: {
                    "checked_at": string,"checked_by": string,"finding_key": string,"message_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_at"?: string,"checked_by"?: string,"finding_key": string,"message_hash": string
                  }
                  Update: {
                    "checked_at"?: string,"checked_by"?: string,"finding_key"?: string,"message_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "checked_findings_checked_by_fkey"
      columns: ["checked_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"clarifications": {
                  Row: {
                    "answer": string | null,"answered_at": string | null,"ask_count": number,"created_at": string,"created_by": string | null,"first_asked_at": string | null,"id": string,"last_asked_at": string | null,"last_asked_by": string | null,"question": string,"raised_by_inquiry_id": string | null,"rfq_id": string,"rfq_item_id": string | null,"withdrawn_at": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "answer"?: string | null,"answered_at"?: string | null,"ask_count"?: number,"created_at"?: string,"created_by"?: string | null,"first_asked_at"?: string | null,"id"?: string,"last_asked_at"?: string | null,"last_asked_by"?: string | null,"question": string,"raised_by_inquiry_id"?: string | null,"rfq_id": string,"rfq_item_id"?: string | null,"withdrawn_at"?: string | null
                  }
                  Update: {
                    "answer"?: string | null,"answered_at"?: string | null,"ask_count"?: number,"created_at"?: string,"created_by"?: string | null,"first_asked_at"?: string | null,"id"?: string,"last_asked_at"?: string | null,"last_asked_by"?: string | null,"question"?: string,"raised_by_inquiry_id"?: string | null,"rfq_id"?: string,"rfq_item_id"?: string | null,"withdrawn_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "clarifications_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clarifications_last_asked_by_fkey"
      columns: ["last_asked_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clarifications_raised_by_inquiry_id_fkey"
      columns: ["raised_by_inquiry_id"]
isOneToOne: false
      referencedRelation: "supplier_inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clarifications_raised_by_inquiry_id_fkey"
      columns: ["raised_by_inquiry_id"]
isOneToOne: false
      referencedRelation: "v_inquiry_state"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "clarifications_raised_by_inquiry_id_fkey"
      columns: ["raised_by_inquiry_id"]
isOneToOne: false
      referencedRelation: "v_supplier_activity"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "clarifications_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clarifications_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "clarifications_rfq_item_id_fkey"
      columns: ["rfq_item_id"]
isOneToOne: false
      referencedRelation: "rfq_items"
      referencedColumns: ["id"]
    }
                  ]
                },"closed_months": {
                  Row: {
                    "closed_at": string,"closed_by": string,"month": string,"note": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "closed_at"?: string,"closed_by"?: string,"month": string,"note"?: string | null
                  }
                  Update: {
                    "closed_at"?: string,"closed_by"?: string,"month"?: string,"note"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "closed_months_closed_by_fkey"
      columns: ["closed_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"companies": {
                  Row: {
                    "city": string | null,"country": string | null,"created_at": string,"created_by": string | null,"id": string,"invoice_address": string | null,"legacy_flags": (string)[],"legacy_source": Json | null,"name": string,"notes": string | null,"ntn": string | null,"quote_code": string | null,"sales_tax_registered": boolean | null,"strn": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"country"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"invoice_address"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"name": string,"notes"?: string | null,"ntn"?: string | null,"quote_code"?: string | null,"sales_tax_registered"?: boolean | null,"strn"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "city"?: string | null,"country"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"invoice_address"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"name"?: string,"notes"?: string | null,"ntn"?: string | null,"quote_code"?: string | null,"sales_tax_registered"?: boolean | null,"strn"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "companies_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"company_brands": {
                  Row: {
                    "brand_id": string,"company_id": string,"created_at": string,"created_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_id": string,"company_id": string,"created_at"?: string,"created_by"?: string | null
                  }
                  Update: {
                    "brand_id"?: string,"company_id"?: string,"created_at"?: string,"created_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "company_brands_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "company_brands_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "company_brands_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "company_brands_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "company_brands_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "company_brands_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"company_profile": {
                  Row: {
                    "address": string | null,"bank_account_title": string | null,"bank_iban": string | null,"bank_name": string | null,"default_payment_terms_days": number,"email": string | null,"id": number,"legal_name": string | null,"ntn": string | null,"phone": string | null,"po_terms": string | null,"quotation_closing": string | null,"quotation_terms": string | null,"quotation_validity_days": number,"quotation_warranty": string | null,"quote_next_number": number,"sales_email": string | null,"sales_phone": string | null,"strn": string | null,"updated_at": string,"updated_by": string | null,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"bank_account_title"?: string | null,"bank_iban"?: string | null,"bank_name"?: string | null,"default_payment_terms_days"?: number,"email"?: string | null,"id"?: number,"legal_name"?: string | null,"ntn"?: string | null,"phone"?: string | null,"po_terms"?: string | null,"quotation_closing"?: string | null,"quotation_terms"?: string | null,"quotation_validity_days"?: number,"quotation_warranty"?: string | null,"quote_next_number"?: number,"sales_email"?: string | null,"sales_phone"?: string | null,"strn"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"website"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"bank_account_title"?: string | null,"bank_iban"?: string | null,"bank_name"?: string | null,"default_payment_terms_days"?: number,"email"?: string | null,"id"?: number,"legal_name"?: string | null,"ntn"?: string | null,"phone"?: string | null,"po_terms"?: string | null,"quotation_closing"?: string | null,"quotation_terms"?: string | null,"quotation_validity_days"?: number,"quotation_warranty"?: string | null,"quote_next_number"?: number,"sales_email"?: string | null,"sales_phone"?: string | null,"strn"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"website"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "company_profile_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"company_sites": {
                  Row: {
                    "address": string | null,"company_id": string,"created_at": string,"created_by": string | null,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"company_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string
                  }
                  Update: {
                    "address"?: string | null,"company_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "company_sites_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "company_sites_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "company_sites_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "company_sites_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "company_sites_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"contacts": {
                  Row: {
                    "company_id": string,"created_at": string,"created_by": string | null,"email": string | null,"id": string,"job_title": string | null,"name": string,"notes": string | null,"phone": string | null,"site_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id": string,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"id"?: string,"job_title"?: string | null,"name": string,"notes"?: string | null,"phone"?: string | null,"site_id"?: string | null
                  }
                  Update: {
                    "company_id"?: string,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"id"?: string,"job_title"?: string | null,"name"?: string,"notes"?: string | null,"phone"?: string | null,"site_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "contacts_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contacts_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "contacts_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "contacts_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "contacts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contacts_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "company_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"credit_applications": {
                  Row: {
                    "amount": number,"applied_on": string,"company_id": string,"created_at": string,"created_by": string | null,"from_order_id": string | null,"id": string,"note": string | null,"to_order_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"applied_on"?: string,"company_id": string,"created_at"?: string,"created_by"?: string | null,"from_order_id"?: string | null,"id"?: string,"note"?: string | null,"to_order_id": string
                  }
                  Update: {
                    "amount"?: number,"applied_on"?: string,"company_id"?: string,"created_at"?: string,"created_by"?: string | null,"from_order_id"?: string | null,"id"?: string,"note"?: string | null,"to_order_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "credit_applications_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_applications_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "credit_applications_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "credit_applications_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "credit_applications_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_from_order_id_fkey"
      columns: ["from_order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_applications_to_order_id_fkey"
      columns: ["to_order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"credit_notes": {
                  Row: {
                    "company_id": string | null,"created_at": string,"created_by": string | null,"gst_amount": number,"id": string,"invoice_id": string,"issued_on": string,"net_amount": number,"number": string,"order_id": string | null,"reason": string
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"gst_amount": number,"id"?: string,"invoice_id": string,"issued_on"?: string,"net_amount": number,"number": string,"order_id"?: string | null,"reason": string
                  }
                  Update: {
                    "company_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"gst_amount"?: number,"id"?: string,"invoice_id"?: string,"issued_on"?: string,"net_amount"?: number,"number"?: string,"order_id"?: string | null,"reason"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "credit_notes_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_notes_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "credit_notes_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "credit_notes_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "credit_notes_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_notes_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_notes_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "v_invoice_state"
      referencedColumns: ["invoice_id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "credit_notes_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"customer_refunds": {
                  Row: {
                    "amount": number,"bank_month": string | null,"company_id": string,"created_at": string,"created_by": string | null,"id": string,"order_id": string | null,"paid_via": string,"reason": string | null,"reference": string | null,"refunded_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"bank_month"?: string | null,"company_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"order_id"?: string | null,"paid_via"?: string,"reason"?: string | null,"reference"?: string | null,"refunded_on"?: string
                  }
                  Update: {
                    "amount"?: number,"bank_month"?: string | null,"company_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"order_id"?: string | null,"paid_via"?: string,"reason"?: string | null,"reference"?: string | null,"refunded_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_refunds_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customer_refunds_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "customer_refunds_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "customer_refunds_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "customer_refunds_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "customer_refunds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"delivery_challans": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deliver_to": string | null,"id": string,"issued_on": string,"lines": NonNullable<Json>,"notes": string | null,"number": string,"order_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deliver_to"?: string | null,"id"?: string,"issued_on"?: string,"lines": NonNullable<Json>,"notes"?: string | null,"number": string,"order_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deliver_to"?: string | null,"id"?: string,"issued_on"?: string,"lines"?: NonNullable<Json>,"notes"?: string | null,"number"?: string,"order_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "delivery_challans_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "delivery_challans_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"expense_categories": {
                  Row: {
                    "active": boolean,"created_at": string,"created_by": string | null,"default_paid_via": string,"group_id": string,"grp": string,"id": string,"is_misc": boolean,"monthly_budget_pkr": number | null,"name": string,"sort": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"created_by"?: string | null,"default_paid_via"?: string,"group_id": string,"grp": string,"id"?: string,"is_misc"?: boolean,"monthly_budget_pkr"?: number | null,"name": string,"sort"?: number
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"created_by"?: string | null,"default_paid_via"?: string,"group_id"?: string,"grp"?: string,"id"?: string,"is_misc"?: boolean,"monthly_budget_pkr"?: number | null,"name"?: string,"sort"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_categories_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_categories_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "expense_groups"
      referencedColumns: ["id"]
    }
                  ]
                },"expense_claims": {
                  Row: {
                    "amount_pkr": number,"category_id": string | null,"created_at": string,"created_by": string | null,"decided_at": string | null,"decided_by": string | null,"expense_id": string | null,"id": string,"note": string | null,"order_id": string | null,"paid_how": string | null,"reject_reason": string | null,"rfq_id": string | null,"spent_on": string,"status": string,"visit_id": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "amount_pkr": number,"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"decided_at"?: string | null,"decided_by"?: string | null,"expense_id"?: string | null,"id"?: string,"note"?: string | null,"order_id"?: string | null,"paid_how"?: string | null,"reject_reason"?: string | null,"rfq_id"?: string | null,"spent_on"?: string,"status"?: string,"visit_id"?: string | null
                  }
                  Update: {
                    "amount_pkr"?: number,"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"decided_at"?: string | null,"decided_by"?: string | null,"expense_id"?: string | null,"id"?: string,"note"?: string | null,"order_id"?: string | null,"paid_how"?: string | null,"reject_reason"?: string | null,"rfq_id"?: string | null,"spent_on"?: string,"status"?: string,"visit_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_claims_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_claims_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "v_month_expense_category"
      referencedColumns: ["category_id"]
    },{
      foreignKeyName: "expense_claims_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_claims_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_claims_expense_id_fkey"
      columns: ["expense_id"]
isOneToOne: true
      referencedRelation: "expenses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expense_claims_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expense_claims_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expense_claims_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "expense_claims_visit_id_fkey"
      columns: ["visit_id"]
isOneToOne: false
      referencedRelation: "order_visits"
      referencedColumns: ["id"]
    }
                  ]
                },"expense_groups": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"kind": string,"name": string,"sort": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"kind": string,"name": string,"sort"?: number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: string,"name"?: string,"sort"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_groups_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"expenses": {
                  Row: {
                    "amount_pkr": number,"auto_booked": boolean,"bank_month": string | null,"category_id": string,"created_at": string,"created_by": string | null,"description": string | null,"fx_amount": number | null,"fx_currency": string | null,"id": string,"input_tax_pkr": number,"legacy_flags": (string)[],"legacy_source": Json | null,"order_id": string | null,"paid_on": string,"paid_via": string,"payee_id": string | null,"period": string | null,"recurring_id": string | null,"reference": string | null,"rfq_id": string | null,"supplier_order_id": string | null,"visit_id": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "amount_pkr": number,"auto_booked"?: boolean,"bank_month"?: string | null,"category_id": string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"fx_amount"?: number | null,"fx_currency"?: string | null,"id"?: string,"input_tax_pkr"?: number,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"order_id"?: string | null,"paid_on"?: string,"paid_via": string,"payee_id"?: string | null,"period"?: string | null,"recurring_id"?: string | null,"reference"?: string | null,"rfq_id"?: string | null,"supplier_order_id"?: string | null,"visit_id"?: string | null
                  }
                  Update: {
                    "amount_pkr"?: number,"auto_booked"?: boolean,"bank_month"?: string | null,"category_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"fx_amount"?: number | null,"fx_currency"?: string | null,"id"?: string,"input_tax_pkr"?: number,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"order_id"?: string | null,"paid_on"?: string,"paid_via"?: string,"payee_id"?: string | null,"period"?: string | null,"recurring_id"?: string | null,"reference"?: string | null,"rfq_id"?: string | null,"supplier_order_id"?: string | null,"visit_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "v_month_expense_category"
      referencedColumns: ["category_id"]
    },{
      foreignKeyName: "expenses_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expenses_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "expenses_payee_id_fkey"
      columns: ["payee_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_payee_id_fkey"
      columns: ["payee_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "expenses_payee_id_fkey"
      columns: ["payee_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "expenses_payee_id_fkey"
      columns: ["payee_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "expenses_recurring_id_fkey"
      columns: ["recurring_id"]
isOneToOne: false
      referencedRelation: "recurring_expenses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "expenses_supplier_order_id_fkey"
      columns: ["supplier_order_id"]
isOneToOne: false
      referencedRelation: "supplier_orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_visit_id_fkey"
      columns: ["visit_id"]
isOneToOne: false
      referencedRelation: "order_visits"
      referencedColumns: ["id"]
    }
                  ]
                },"fx_fetch_log": {
                  Row: {
                    "batch_id": string | null,"created_at": string,"currency": string | null,"detail": string | null,"id": string,"kind": string,"priority": number | null,"processed_at": string | null,"request_id": number | null,"response_at": string | null,"response_body": string | null,"response_status": number | null,"source": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "batch_id"?: string | null,"created_at"?: string,"currency"?: string | null,"detail"?: string | null,"id"?: string,"kind": string,"priority"?: number | null,"processed_at"?: string | null,"request_id"?: number | null,"response_at"?: string | null,"response_body"?: string | null,"response_status"?: number | null,"source"?: string | null
                  }
                  Update: {
                    "batch_id"?: string | null,"created_at"?: string,"currency"?: string | null,"detail"?: string | null,"id"?: string,"kind"?: string,"priority"?: number | null,"processed_at"?: string | null,"request_id"?: number | null,"response_at"?: string | null,"response_body"?: string | null,"response_status"?: number | null,"source"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"fx_rates": {
                  Row: {
                    "as_of": string,"created_at": string,"created_by": string | null,"currency": string,"id": string,"provider": string | null,"rate_pkr": number,"source": string
                  }
                  ComputedFields: never
                  Insert: {
                    "as_of"?: string,"created_at"?: string,"created_by"?: string | null,"currency": string,"id"?: string,"provider"?: string | null,"rate_pkr": number,"source"?: string
                  }
                  Update: {
                    "as_of"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"id"?: string,"provider"?: string | null,"rate_pkr"?: number,"source"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fx_rates_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"gst_deadline_overrides": {
                  Row: {
                    "month": string,"note": string | null,"pay_by": string | null,"return_by": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "month": string,"note"?: string | null,"pay_by"?: string | null,"return_by"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "month"?: string,"note"?: string | null,"pay_by"?: string | null,"return_by"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "gst_deadline_overrides_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"gst_deadline_settings": {
                  Row: {
                    "id": number,"pay_day": number,"return_day": number,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: number,"pay_day"?: number,"return_day"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "id"?: number,"pay_day"?: number,"return_day"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "gst_deadline_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"history_sources": {
                  Row: {
                    "child_table": string,"label_col": string | null,"parent_col": string,"parent_table": string,"roles": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "child_table": string,"label_col"?: string | null,"parent_col": string,"parent_table": string,"roles": (string)[]
                  }
                  Update: {
                    "child_table"?: string,"label_col"?: string | null,"parent_col"?: string,"parent_table"?: string,"roles"?: (string)[]
                  }
                  Relationships: [
                    
                  ]
                },"imported_notes": {
                  Row: {
                    "note": string,"parent_id": string,"row_id": string,"stored_at": string,"table_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "note": string,"parent_id": string,"row_id": string,"stored_at"?: string,"table_name": string
                  }
                  Update: {
                    "note"?: string,"parent_id"?: string,"row_id"?: string,"stored_at"?: string,"table_name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"inquiry_item_declines": {
                  Row: {
                    "created_at": string,"created_by": string | null,"inquiry_id": string,"reason": string,"rfq_item_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"inquiry_id": string,"reason": string,"rfq_item_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"inquiry_id"?: string,"reason"?: string,"rfq_item_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_item_declines_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_item_declines_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "supplier_inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_item_declines_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_inquiry_state"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "inquiry_item_declines_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_supplier_activity"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "inquiry_item_declines_rfq_item_id_fkey"
      columns: ["rfq_item_id"]
isOneToOne: false
      referencedRelation: "rfq_items"
      referencedColumns: ["id"]
    }
                  ]
                },"inquiry_item_waits": {
                  Row: {
                    "created_at": string,"created_by": string | null,"inquiry_id": string,"note": string | null,"rfq_item_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"inquiry_id": string,"note"?: string | null,"rfq_item_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"inquiry_id"?: string,"note"?: string | null,"rfq_item_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_item_waits_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_item_waits_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "supplier_inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_item_waits_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_inquiry_state"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "inquiry_item_waits_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_supplier_activity"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "inquiry_item_waits_rfq_item_id_fkey"
      columns: ["rfq_item_id"]
isOneToOne: false
      referencedRelation: "rfq_items"
      referencedColumns: ["id"]
    }
                  ]
                },"invoices": {
                  Row: {
                    "client_received_on": string | null,"company_id": string | null,"copy_received_on": string | null,"created_at": string,"created_by": string | null,"gst_amount": number,"id": string,"invoice_date": string | null,"last_reminded_on": string | null,"legacy_flags": (string)[],"legacy_review": string | null,"legacy_source": Json | null,"net_amount": number,"notes": string | null,"number": string | null,"order_id": string | null,"psid": string | null,"reminder_count": number,"settled_before_cutover": boolean,"tax_bank_month": string | null,"tax_deposit_amount": number | null,"tax_deposited_on": string | null,"tcs_number": string | null,"tcs_sent_on": string | null,"updated_at": string,"void_reason": string | null,"voided_at": string | null,"voided_by": string | null,"voided_gst": number | null,"voided_net": number | null,"wasif_receipt_on": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "client_received_on"?: string | null,"company_id"?: string | null,"copy_received_on"?: string | null,"created_at"?: string,"created_by"?: string | null,"gst_amount": number,"id"?: string,"invoice_date"?: string | null,"last_reminded_on"?: string | null,"legacy_flags"?: (string)[],"legacy_review"?: string | null,"legacy_source"?: Json | null,"net_amount": number,"notes"?: string | null,"number"?: string | null,"order_id"?: string | null,"psid"?: string | null,"reminder_count"?: number,"settled_before_cutover"?: boolean,"tax_bank_month"?: string | null,"tax_deposit_amount"?: number | null,"tax_deposited_on"?: string | null,"tcs_number"?: string | null,"tcs_sent_on"?: string | null,"updated_at"?: string,"void_reason"?: string | null,"voided_at"?: string | null,"voided_by"?: string | null,"voided_gst"?: number | null,"voided_net"?: number | null,"wasif_receipt_on"?: string | null
                  }
                  Update: {
                    "client_received_on"?: string | null,"company_id"?: string | null,"copy_received_on"?: string | null,"created_at"?: string,"created_by"?: string | null,"gst_amount"?: number,"id"?: string,"invoice_date"?: string | null,"last_reminded_on"?: string | null,"legacy_flags"?: (string)[],"legacy_review"?: string | null,"legacy_source"?: Json | null,"net_amount"?: number,"notes"?: string | null,"number"?: string | null,"order_id"?: string | null,"psid"?: string | null,"reminder_count"?: number,"settled_before_cutover"?: boolean,"tax_bank_month"?: string | null,"tax_deposit_amount"?: number | null,"tax_deposited_on"?: string | null,"tcs_number"?: string | null,"tcs_sent_on"?: string | null,"updated_at"?: string,"void_reason"?: string | null,"voided_at"?: string | null,"voided_by"?: string | null,"voided_gst"?: number | null,"voided_net"?: number | null,"wasif_receipt_on"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "invoices_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_voided_by_fkey"
      columns: ["voided_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"month_snapshots": {
                  Row: {
                    "adjust": NonNullable<Json>,"aging": NonNullable<Json>,"categories": NonNullable<Json>,"details": Json | null,"gst": Json | null,"month": string,"payables": NonNullable<Json>,"payments": NonNullable<Json>,"pnl": NonNullable<Json>,"status": NonNullable<Json>,"taken_at": string,"team": NonNullable<Json>,"via": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "adjust": NonNullable<Json>,"aging": NonNullable<Json>,"categories": NonNullable<Json>,"details"?: Json | null,"gst"?: Json | null,"month": string,"payables": NonNullable<Json>,"payments": NonNullable<Json>,"pnl": NonNullable<Json>,"status": NonNullable<Json>,"taken_at"?: string,"team": NonNullable<Json>,"via": NonNullable<Json>
                  }
                  Update: {
                    "adjust"?: NonNullable<Json>,"aging"?: NonNullable<Json>,"categories"?: NonNullable<Json>,"details"?: Json | null,"gst"?: Json | null,"month"?: string,"payables"?: NonNullable<Json>,"payments"?: NonNullable<Json>,"pnl"?: NonNullable<Json>,"status"?: NonNullable<Json>,"taken_at"?: string,"team"?: NonNullable<Json>,"via"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "month_snapshots_month_fkey"
      columns: ["month"]
isOneToOne: true
      referencedRelation: "closed_months"
      referencedColumns: ["month"]
    }
                  ]
                },"order_costs": {
                  Row: {
                    "costs_complete_at": string | null,"costs_complete_by": string | null,"created_at": string,"created_by": string | null,"expected_cost_pkr": number | null,"freight_estimate_pkr": number | null,"order_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "costs_complete_at"?: string | null,"costs_complete_by"?: string | null,"created_at"?: string,"created_by"?: string | null,"expected_cost_pkr"?: number | null,"freight_estimate_pkr"?: number | null,"order_id": string,"updated_at"?: string
                  }
                  Update: {
                    "costs_complete_at"?: string | null,"costs_complete_by"?: string | null,"created_at"?: string,"created_by"?: string | null,"expected_cost_pkr"?: number | null,"freight_estimate_pkr"?: number | null,"order_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_costs_costs_complete_by_fkey"
      columns: ["costs_complete_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_costs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_costs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"order_engineers": {
                  Row: {
                    "order_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "order_id": string,"user_id": string
                  }
                  Update: {
                    "order_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_engineers_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_engineers_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "brand_id": string | null,"created_at": string,"created_by": string | null,"description": string,"family_id": string | null,"gst_rate": number,"id": string,"is_service": boolean,"legacy_flags": (string)[],"legacy_source": Json | null,"model_tokens": (string)[],"order_id": string,"position": number,"qty": number,"rfq_item_id": string | null,"supplier_order_id": string | null,"supplier_unit_price": number | null,"unit": string | null,"unit_price_net": number
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"description": string,"family_id"?: string | null,"gst_rate"?: number,"id"?: string,"is_service"?: boolean,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"model_tokens"?: never,"order_id": string,"position"?: number,"qty"?: number,"rfq_item_id"?: string | null,"supplier_order_id"?: string | null,"supplier_unit_price"?: number | null,"unit"?: string | null,"unit_price_net": number
                  }
                  Update: {
                    "brand_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string,"family_id"?: string | null,"gst_rate"?: number,"id"?: string,"is_service"?: boolean,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"model_tokens"?: never,"order_id"?: string,"position"?: number,"qty"?: number,"rfq_item_id"?: string | null,"supplier_order_id"?: string | null,"supplier_unit_price"?: number | null,"unit"?: string | null,"unit_price_net"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_items_rfq_item_id_fkey"
      columns: ["rfq_item_id"]
isOneToOne: false
      referencedRelation: "rfq_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_supplier_order_id_fkey"
      columns: ["supplier_order_id"]
isOneToOne: false
      referencedRelation: "supplier_orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_visits": {
                  Row: {
                    "created_at": string,"created_by": string | null,"done_on": string | null,"engineer_id": string | null,"id": string,"notes": string | null,"order_id": string,"updated_at": string,"visit_on": string | null,"visit_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"done_on"?: string | null,"engineer_id"?: string | null,"id"?: string,"notes"?: string | null,"order_id": string,"updated_at"?: string,"visit_on"?: string | null,"visit_type"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"done_on"?: string | null,"engineer_id"?: string | null,"id"?: string,"notes"?: string | null,"order_id"?: string,"updated_at"?: string,"visit_on"?: string | null,"visit_type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_visits_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_visits_engineer_id_fkey"
      columns: ["engineer_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "order_visits_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "cancel_reason": string | null,"cancelled_on": string | null,"commissioning_done_on": string | null,"commissioning_planned_on": string | null,"commissioning_time": string | null,"company_id": string,"contact_id": string | null,"created_at": string,"created_by": string | null,"customer_po_number": string | null,"id": string,"legacy_flags": (string)[],"legacy_review": string | null,"legacy_source": Json | null,"needs_commissioning": boolean,"notes": string | null,"number": number,"ordered_on": string | null,"owner_id": string | null,"payment_terms_days": number | null,"repeat_of_order_id": string | null,"rfq_id": string | null,"site_id": string | null,"updated_at": string,"visit_type": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "cancel_reason"?: string | null,"cancelled_on"?: string | null,"commissioning_done_on"?: string | null,"commissioning_planned_on"?: string | null,"commissioning_time"?: string | null,"company_id": string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_po_number"?: string | null,"id"?: string,"legacy_flags"?: (string)[],"legacy_review"?: string | null,"legacy_source"?: Json | null,"needs_commissioning"?: boolean,"notes"?: string | null,"number"?: never,"ordered_on"?: string | null,"owner_id"?: string | null,"payment_terms_days"?: number | null,"repeat_of_order_id"?: string | null,"rfq_id"?: string | null,"site_id"?: string | null,"updated_at"?: string,"visit_type"?: string | null
                  }
                  Update: {
                    "cancel_reason"?: string | null,"cancelled_on"?: string | null,"commissioning_done_on"?: string | null,"commissioning_planned_on"?: string | null,"commissioning_time"?: string | null,"company_id"?: string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_po_number"?: string | null,"id"?: string,"legacy_flags"?: (string)[],"legacy_review"?: string | null,"legacy_source"?: Json | null,"needs_commissioning"?: boolean,"notes"?: string | null,"number"?: never,"ordered_on"?: string | null,"owner_id"?: string | null,"payment_terms_days"?: number | null,"repeat_of_order_id"?: string | null,"rfq_id"?: string | null,"site_id"?: string | null,"updated_at"?: string,"visit_type"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "orders_contact_id_fkey"
      columns: ["contact_id"]
isOneToOne: false
      referencedRelation: "contacts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "orders_repeat_of_order_id_fkey"
      columns: ["repeat_of_order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "orders_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "orders_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "company_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"payments_in": {
                  Row: {
                    "amount": number,"bank_month": string | null,"corrects_payment_id": string | null,"created_at": string,"created_by": string | null,"credited_user_id": string | null,"id": string,"invoice_id": string | null,"legacy_flags": (string)[],"legacy_source": Json | null,"order_id": string,"paid_via": string,"received_on": string,"reference": string | null,"void_reason": string | null,"voided_at": string | null,"voided_by": string | null,"wht_amount": number,"wht_certificate_name": string | null,"wht_certificate_no": string | null,"wht_certificate_path": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "amount": number,"bank_month"?: string | null,"corrects_payment_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"credited_user_id"?: string | null,"id"?: string,"invoice_id"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"order_id": string,"paid_via"?: string,"received_on"?: string,"reference"?: string | null,"void_reason"?: string | null,"voided_at"?: string | null,"voided_by"?: string | null,"wht_amount"?: number,"wht_certificate_name"?: string | null,"wht_certificate_no"?: string | null,"wht_certificate_path"?: string | null
                  }
                  Update: {
                    "amount"?: number,"bank_month"?: string | null,"corrects_payment_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"credited_user_id"?: string | null,"id"?: string,"invoice_id"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"order_id"?: string,"paid_via"?: string,"received_on"?: string,"reference"?: string | null,"void_reason"?: string | null,"voided_at"?: string | null,"voided_by"?: string | null,"wht_amount"?: number,"wht_certificate_name"?: string | null,"wht_certificate_no"?: string | null,"wht_certificate_path"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_in_corrects_payment_id_fkey"
      columns: ["corrects_payment_id"]
isOneToOne: false
      referencedRelation: "payments_in"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_corrects_payment_id_fkey"
      columns: ["corrects_payment_id"]
isOneToOne: false
      referencedRelation: "v_payment_net"
      referencedColumns: ["payment_id"]
    },{
      foreignKeyName: "payments_in_corrects_payment_id_fkey"
      columns: ["corrects_payment_id"]
isOneToOne: false
      referencedRelation: "v_wht_deducted"
      referencedColumns: ["payment_id"]
    },{
      foreignKeyName: "payments_in_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_credited_user_id_fkey"
      columns: ["credited_user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "v_invoice_state"
      referencedColumns: ["invoice_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_voided_by_fkey"
      columns: ["voided_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"purchase_orders": {
                  Row: {
                    "created_at": string,"created_by": string | null,"currency": string,"delivery_terms": string | null,"id": string,"incoterm": string | null,"issued_on": string,"lines": NonNullable<Json>,"notes": string | null,"number": number,"payment_terms": string | null,"pdf_path": string | null,"revision": number,"ship_to": string | null,"signatory_id": string,"supplier_order_id": string,"total": number,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"currency": string,"delivery_terms"?: string | null,"id"?: string,"incoterm"?: string | null,"issued_on"?: string,"lines": NonNullable<Json>,"notes"?: string | null,"number": number,"payment_terms"?: string | null,"pdf_path"?: string | null,"revision"?: number,"ship_to"?: string | null,"signatory_id"?: string,"supplier_order_id": string,"total": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"currency"?: string,"delivery_terms"?: string | null,"id"?: string,"incoterm"?: string | null,"issued_on"?: string,"lines"?: NonNullable<Json>,"notes"?: string | null,"number"?: number,"payment_terms"?: string | null,"pdf_path"?: string | null,"revision"?: number,"ship_to"?: string | null,"signatory_id"?: string,"supplier_order_id"?: string,"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "purchase_orders_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "purchase_orders_signatory_id_fkey"
      columns: ["signatory_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "purchase_orders_supplier_order_id_fkey"
      columns: ["supplier_order_id"]
isOneToOne: false
      referencedRelation: "supplier_orders"
      referencedColumns: ["id"]
    }
                  ]
                },"quotations": {
                  Row: {
                    "contact_id": string | null,"created_at": string,"created_by": string | null,"delivery_text": string | null,"gst_total": number,"id": string,"issued_on": string,"lines": NonNullable<Json>,"net_total": number,"notes": string | null,"number": number,"payment_terms": string | null,"pdf_path": string | null,"quote_code": string | null,"revision": number,"rfq_id": string,"signatory_id": string,"valid_until": string,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"delivery_text"?: string | null,"gst_total": number,"id"?: string,"issued_on"?: string,"lines": NonNullable<Json>,"net_total": number,"notes"?: string | null,"number": number,"payment_terms"?: string | null,"pdf_path"?: string | null,"quote_code"?: string | null,"revision"?: number,"rfq_id": string,"signatory_id"?: string,"valid_until": string
                  }
                  Update: {
                    "contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"delivery_text"?: string | null,"gst_total"?: number,"id"?: string,"issued_on"?: string,"lines"?: NonNullable<Json>,"net_total"?: number,"notes"?: string | null,"number"?: number,"payment_terms"?: string | null,"pdf_path"?: string | null,"quote_code"?: string | null,"revision"?: number,"rfq_id"?: string,"signatory_id"?: string,"valid_until"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quotations_contact_id_fkey"
      columns: ["contact_id"]
isOneToOne: false
      referencedRelation: "contacts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "quotations_signatory_id_fkey"
      columns: ["signatory_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"recurring_expenses": {
                  Row: {
                    "active": boolean,"amount": number,"auto_book": boolean,"category_id": string,"created_at": string,"created_by": string | null,"day_of_month": number | null,"id": string,"label": string,"notes": string | null,"paid_via": string | null,"start_month": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"amount": number,"auto_book"?: boolean,"category_id": string,"created_at"?: string,"created_by"?: string | null,"day_of_month"?: number | null,"id"?: string,"label": string,"notes"?: string | null,"paid_via"?: string | null,"start_month"?: string | null
                  }
                  Update: {
                    "active"?: boolean,"amount"?: number,"auto_book"?: boolean,"category_id"?: string,"created_at"?: string,"created_by"?: string | null,"day_of_month"?: number | null,"id"?: string,"label"?: string,"notes"?: string | null,"paid_via"?: string | null,"start_month"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recurring_expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recurring_expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "v_month_expense_category"
      referencedColumns: ["category_id"]
    },{
      foreignKeyName: "recurring_expenses_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"rfq_items": {
                  Row: {
                    "brand_id": string | null,"created_at": string,"created_by": string | null,"description": string,"family_id": string | null,"gst_rate": number,"id": string,"legacy_flags": (string)[],"legacy_source": Json | null,"model_tokens": (string)[],"position": number,"qty": number,"quoted_lead_time": string | null,"quoted_unit_price_net": number | null,"rfq_id": string,"unit": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"description": string,"family_id"?: string | null,"gst_rate"?: number,"id"?: string,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"model_tokens"?: never,"position"?: number,"qty"?: number,"quoted_lead_time"?: string | null,"quoted_unit_price_net"?: number | null,"rfq_id": string,"unit"?: string | null
                  }
                  Update: {
                    "brand_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string,"family_id"?: string | null,"gst_rate"?: number,"id"?: string,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"model_tokens"?: never,"position"?: number,"qty"?: number,"quoted_lead_time"?: string | null,"quoted_unit_price_net"?: number | null,"rfq_id"?: string,"unit"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "rfq_items_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfq_items_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfq_items_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfq_items_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfq_items_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    }
                  ]
                },"rfqs": {
                  Row: {
                    "close_note": string | null,"close_reason": string | null,"closed_on": string | null,"company_id": string,"contact_id": string | null,"created_at": string,"created_by": string | null,"customer_ref": string | null,"due_on": string | null,"due_time": string | null,"id": string,"is_priority": boolean,"legacy_flags": (string)[],"legacy_source": Json | null,"notes": string | null,"number": number,"owner_id": string | null,"quoted_on": string | null,"received_on": string,"site_id": string | null,"updated_at": string,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "close_note"?: string | null,"close_reason"?: string | null,"closed_on"?: string | null,"company_id": string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_ref"?: string | null,"due_on"?: string | null,"due_time"?: string | null,"id"?: string,"is_priority"?: boolean,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"notes"?: string | null,"number"?: never,"owner_id"?: string | null,"quoted_on"?: string | null,"received_on"?: string,"site_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "close_note"?: string | null,"close_reason"?: string | null,"closed_on"?: string | null,"company_id"?: string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_ref"?: string | null,"due_on"?: string | null,"due_time"?: string | null,"id"?: string,"is_priority"?: boolean,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"notes"?: string | null,"number"?: never,"owner_id"?: string | null,"quoted_on"?: string | null,"received_on"?: string,"site_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "rfqs_contact_id_fkey"
      columns: ["contact_id"]
isOneToOne: false
      referencedRelation: "contacts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfqs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfqs_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfqs_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "company_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"snoozes": {
                  Row: {
                    "created_at": string,"id": string,"rule": string,"subject_id": string,"until_change": boolean,"until_on": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"rule": string,"subject_id": string,"until_change"?: boolean,"until_on": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"rule"?: string,"subject_id"?: string,"until_change"?: boolean,"until_on"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "snoozes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"supplier_inquiries": {
                  Row: {
                    "asked_item_ids": (string)[] | null,"chase_count": number,"created_at": string,"created_by": string | null,"id": string,"last_chased_by": string | null,"last_chased_on": string | null,"last_relayed_at": string | null,"legacy_flags": (string)[],"legacy_source": Json | null,"no_offer_on": string | null,"no_offer_reason": string | null,"notes": string | null,"rfq_id": string,"sent_confirmed_at": string | null,"sent_on": string | null,"supplier_id": string,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "asked_item_ids"?: (string)[] | null,"chase_count"?: number,"created_at"?: string,"created_by"?: string | null,"id"?: string,"last_chased_by"?: string | null,"last_chased_on"?: string | null,"last_relayed_at"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"no_offer_on"?: string | null,"no_offer_reason"?: string | null,"notes"?: string | null,"rfq_id": string,"sent_confirmed_at"?: string | null,"sent_on"?: string | null,"supplier_id": string
                  }
                  Update: {
                    "asked_item_ids"?: (string)[] | null,"chase_count"?: number,"created_at"?: string,"created_by"?: string | null,"id"?: string,"last_chased_by"?: string | null,"last_chased_on"?: string | null,"last_relayed_at"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"no_offer_on"?: string | null,"no_offer_reason"?: string | null,"notes"?: string | null,"rfq_id"?: string,"sent_confirmed_at"?: string | null,"sent_on"?: string | null,"supplier_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "supplier_inquiries_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_last_chased_by_fkey"
      columns: ["last_chased_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    }
                  ]
                },"supplier_orders": {
                  Row: {
                    "cancelled_with_supplier_on": string | null,"chase_count": number,"created_at": string,"created_by": string | null,"currency": string | null,"delivered_on": string | null,"expected_on": string | null,"id": string,"inquiry_id": string | null,"last_chased_by": string | null,"last_chased_on": string | null,"legacy_flags": (string)[],"legacy_source": Json | null,"order_id": string,"placed_on": string | null,"received_on": string | null,"reference": string | null,"supplier_id": string,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Insert: {
                    "cancelled_with_supplier_on"?: string | null,"chase_count"?: number,"created_at"?: string,"created_by"?: string | null,"currency"?: string | null,"delivered_on"?: string | null,"expected_on"?: string | null,"id"?: string,"inquiry_id"?: string | null,"last_chased_by"?: string | null,"last_chased_on"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"order_id": string,"placed_on"?: string | null,"received_on"?: string | null,"reference"?: string | null,"supplier_id": string
                  }
                  Update: {
                    "cancelled_with_supplier_on"?: string | null,"chase_count"?: number,"created_at"?: string,"created_by"?: string | null,"currency"?: string | null,"delivered_on"?: string | null,"expected_on"?: string | null,"id"?: string,"inquiry_id"?: string | null,"last_chased_by"?: string | null,"last_chased_on"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"order_id"?: string,"placed_on"?: string | null,"received_on"?: string | null,"reference"?: string | null,"supplier_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "supplier_orders_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_orders_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "supplier_inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_orders_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_inquiry_state"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "supplier_orders_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_supplier_activity"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "supplier_orders_last_chased_by_fkey"
      columns: ["last_chased_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "supplier_orders_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "supplier_orders_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_orders_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_orders_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_orders_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    }
                  ]
                },"supplier_quote_lines": {
                  Row: {
                    "created_at": string,"created_by": string | null,"currency": string,"fx_rate_on": string | null,"fx_rate_pkr": number | null,"id": string,"in_stock": boolean | null,"inquiry_id": string,"lead_time": string | null,"legacy_flags": (string)[],"legacy_source": Json | null,"notes": string | null,"origin": string | null,"rfq_item_id": string,"unit_price": number,"weight": number | null,"weight_unit": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"currency": string,"fx_rate_on"?: string | null,"fx_rate_pkr"?: number | null,"id"?: string,"in_stock"?: boolean | null,"inquiry_id": string,"lead_time"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"notes"?: string | null,"origin"?: string | null,"rfq_item_id": string,"unit_price": number,"weight"?: number | null,"weight_unit"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"currency"?: string,"fx_rate_on"?: string | null,"fx_rate_pkr"?: number | null,"id"?: string,"in_stock"?: boolean | null,"inquiry_id"?: string,"lead_time"?: string | null,"legacy_flags"?: (string)[],"legacy_source"?: Json | null,"notes"?: string | null,"origin"?: string | null,"rfq_item_id"?: string,"unit_price"?: number,"weight"?: number | null,"weight_unit"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "supplier_quote_lines_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_quote_lines_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "supplier_inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_quote_lines_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_inquiry_state"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "supplier_quote_lines_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "v_supplier_activity"
      referencedColumns: ["inquiry_id"]
    },{
      foreignKeyName: "supplier_quote_lines_rfq_item_id_fkey"
      columns: ["rfq_item_id"]
isOneToOne: false
      referencedRelation: "rfq_items"
      referencedColumns: ["id"]
    }
                  ]
                },"targets": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"note": string | null,"quarter": number,"target_net_pkr": number,"updated_at": string,"user_id": string,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"note"?: string | null,"quarter": number,"target_net_pkr": number,"updated_at"?: string,"user_id": string,"year": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"note"?: string | null,"quarter"?: number,"target_net_pkr"?: number,"updated_at"?: string,"user_id"?: string,"year"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "targets_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "targets_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"users": {
                  Row: {
                    "created_at": string,"deactivated_at": string | null,"id": string,"job_title": string | null,"name": string,"phone": string | null,"role": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"deactivated_at"?: string | null,"id": string,"job_title"?: string | null,"name": string,"phone"?: string | null,"role": string
                  }
                  Update: {
                    "created_at"?: string,"deactivated_at"?: string | null,"id"?: string,"job_title"?: string | null,"name"?: string,"phone"?: string | null,"role"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "v_cash_month": {
                  Row: {
                    "gross_received": number | null,"gst_received": number | null,"money_out": number | null,"month": string | null,"net_received": number | null,"refunds_out": number | null,"unresolved_count": number | null,"unresolved_gross": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_company_credit": {
                  Row: {
                    "applied": number | null,"balance": number | null,"company_id": string | null,"overpaid": number | null,"refunded": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_company_roles": {
                  Row: {
                    "company_id": string | null,"is_customer": boolean | null,"is_prospect": boolean | null,"is_supplier": boolean | null,"name": string | null,"role": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_enquiry_costs": {
                  Row: {
                    "company_name": string | null,"cost_count": number | null,"last_paid_on": string | null,"rfq_id": string | null,"rfq_number": number | null,"spent_net": number | null,"state": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_fx_latest": {
                  Row: {
                    "age_days": number | null,"as_of": string | null,"currency": string | null,"rate_pkr": number | null,"source": string | null,"staleness": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_gst_month": {
                  Row: {
                    "credit_gst": number | null,"credit_net": number | null,"credit_note_count": number | null,"deposited_amount": number | null,"deposited_count": number | null,"gst": number | null,"gst_to_deposit": number | null,"input_tax": number | null,"invoice_count": number | null,"month": string | null,"net": number | null,"psid_set_count": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_gst_register": {
                  Row: {
                    "against_invoice_id": string | null,"against_number": string | null,"company_id": string | null,"company_name": string | null,"courier_state": string | null,"fbr_exception": boolean | null,"fbr_state": string | null,"gross_amount": number | null,"gst_amount": number | null,"invoice_date": string | null,"invoice_id": string | null,"invoice_month": string | null,"needs_fbr_attention": boolean | null,"net_amount": number | null,"number": string | null,"order_id": string | null,"order_number": number | null,"psid": string | null,"row_kind": string | null,"tax_deposit_amount": number | null,"tax_deposited_on": string | null,"void_reason": string | null,"voided_at": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_inquiry_state": {
                  Row: {
                    "answers_to_relay": number | null,"blocked_state": string | null,"chase_count": number | null,"contact_state": string | null,"inquiry_id": string | null,"items_quoted": number | null,"items_total": number | null,"last_chased_on": string | null,"open_questions": number | null,"quote_received_on": string | null,"response_state": string | null,"rfq_id": string | null,"sent_on": string | null,"supplier_id": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Relationships: [
                    {
      foreignKeyName: "supplier_inquiries_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    }
                  ]
                },"v_invoice_state": {
                  Row: {
                    "company_id": string | null,"courier_state": string | null,"fbr_exception": boolean | null,"fbr_state": string | null,"gross_amount": number | null,"gst_amount": number | null,"invoice_date": string | null,"invoice_id": string | null,"last_reminded_on": string | null,"needs_fbr_attention": boolean | null,"net_amount": number | null,"number": string | null,"order_id": string | null,"reminder_count": number | null,"reminder_state": string | null,"void_reason": string | null,"voided_at": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Relationships: [
                    {
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "invoices_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"v_jobs": {
                  Row: {
                    "cancelled_orders": number | null,"company_id": string | null,"is_history": boolean | null,"items_summary": string | null,"job_key": string | null,"kind": string | null,"last_activity_on": string | null,"order_id": string | null,"owner_id": string | null,"repeat_of_job_key": string | null,"rfq_id": string | null,"site_id": string | null,"stage": string | null,"stage_detail": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Relationships: [
                    
                  ]
                },"v_month_cash_flow": {
                  Row: {
                    "expenses_count": number | null,"frozen": boolean | null,"money_in": number | null,"money_out": number | null,"month": string | null,"payments_count": number | null,"refunds_count": number | null,"refunds_out": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_month_cash_out_detail": {
                  Row: {
                    "category_id": string | null,"detail": string | null,"expense_count": number | null,"gross_paid": number | null,"last_paid_on": string | null,"month": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "expense_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "v_month_expense_category"
      referencedColumns: ["category_id"]
    }
                  ]
                },"v_month_expense_category": {
                  Row: {
                    "category": string | null,"category_id": string | null,"category_sort": number | null,"expense_count": number | null,"gross_paid": number | null,"grp": string | null,"month": string | null,"net_cost": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_month_pnl": {
                  Row: {
                    "adj_gst_in": number | null,"adj_net_in": number | null,"adj_non_pnl_out": number | null,"adj_order_costs": number | null,"adj_overheads": number | null,"adj_unresolved_gross": number | null,"adjust_result": number | null,"after_drawings": number | null,"cash_out_total": number | null,"frozen": boolean | null,"frozen_at": string | null,"gst_in": number | null,"input_tax": number | null,"month": string | null,"net_in": number | null,"non_pnl_out": number | null,"order_costs": number | null,"overheads": number | null,"result": number | null,"unresolved_gross": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_month_pnl_live": {
                  Row: {
                    "cash_out_total": number | null,"gst_in": number | null,"input_tax": number | null,"month": string | null,"net_in": number | null,"non_pnl_out": number | null,"order_costs": number | null,"overheads": number | null,"unresolved_gross": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_month_profit": {
                  Row: {
                    "input_tax_paid": number | null,"invoice_count": number | null,"month": string | null,"non_pnl_paid": number | null,"order_costs_matched": number | null,"order_costs_paid": number | null,"overheads": number | null,"profit": number | null,"sales_gst": number | null,"sales_net": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_month_team": {
                  Row: {
                    "month": string | null,"net_credited": number | null,"payment_count": number | null,"quarter_achieved_net": number | null,"quarter_gap": number | null,"quarter_target_net": number | null,"user_id": string | null,"user_name": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "payments_in_credited_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"v_order_basis": {
                  Row: {
                    "basis": string | null,"g": number | null,"invoice_count": number | null,"invoice_gross": number | null,"invoice_net": number | null,"items_gross": number | null,"items_net": number | null,"n": number | null,"order_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_order_items_total": {
                  Row: {
                    "gross": number | null,"gst": number | null,"net": number | null,"order_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_order_margin": {
                  Row: {
                    "courier": number | null,"expected_margin": number | null,"freight": number | null,"freight_booked": number | null,"freight_estimate": number | null,"freight_source": string | null,"net_sale": number | null,"order_id": string | null,"supplier_cost": number | null,"supplier_lines_left_out": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_order_money": {
                  Row: {
                    "actual_cost": number | null,"basis": string | null,"company_id": string | null,"costs_state": string | null,"data_trust": string | null,"due_on": string | null,"expected_cost": number | null,"gross_target": number | null,"margin": number | null,"margin_state": string | null,"net_sale": number | null,"order_id": string | null,"order_number": number | null,"overpaid_by": number | null,"owner_id": string | null,"payment_state": string | null,"receivable": number | null,"settled": number | null,"settled_ok": boolean | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "orders_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"v_order_profit": {
                  Row: {
                    "actual_cost": number | null,"basis": string | null,"cash_profit": number | null,"company_id": string | null,"costs_state": string | null,"expected_cost": number | null,"margin": number | null,"margin_state": string | null,"net_sale": number | null,"order_id": string | null,"order_number": number | null,"paid_out": number | null,"payment_state": string | null,"received": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    }
                  ]
                },"v_order_state": {
                  Row: {
                    "commissioning_state": string | null,"company_id": string | null,"data_trust": string | null,"goods_state": string | null,"gross": number | null,"gst": number | null,"invoiced": number | null,"invoicing_state": string | null,"is_done": boolean | null,"lifecycle": string | null,"net": number | null,"number": number | null,"order_id": string | null,"owner_id": string | null,"rfq_id": string | null,"site_id": string | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Relationships: [
                    {
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "orders_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "orders_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "company_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"v_payment_net": {
                  Row: {
                    "amount": number | null,"basis": string | null,"counts_in_cash_net": boolean | null,"counts_in_target": boolean | null,"credited_user_id": string | null,"excluded_reason": string | null,"g": number | null,"gst_portion": number | null,"n": number | null,"net_portion": number | null,"order_id": string | null,"payment_id": string | null,"received_on": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "payments_in_credited_user_id_fkey"
      columns: ["credited_user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                },"v_report_clarification_turnaround": {
                  Row: {
                    "answered": number | null,"asked": number | null,"avg_days": number | null,"month": string | null,"slowest_days": number | null,"still_open": number | null,"total_days": number | null,"withdrawn": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_report_float": {
                  Row: {
                    "closed": number | null,"items_quoted": number | null,"items_total": number | null,"rfqs": number | null,"sourcing_state": string | null,"still_open": number | null,"won": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_report_repeat_customers": {
                  Row: {
                    "company_id": string | null,"first_order_on": string | null,"is_repeat": boolean | null,"last_order_on": string | null,"name": string | null,"orders": number | null,"rfqs": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_report_rfq_outcomes": {
                  Row: {
                    "close_reason": string | null,"outcome": string | null,"rfqs": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_rfq_state": {
                  Row: {
                    "bid_state": string | null,"clarification_state": string | null,"close_reason": string | null,"closed_on": string | null,"company_id": string | null,"days_to_due": number | null,"due_on": string | null,"floated": number | null,"is_overdue": boolean | null,"is_priority": boolean | null,"items_quoted": number | null,"items_total": number | null,"items_uncovered": number | null,"number": number | null,"outcome": string | null,"outcome_clash": boolean | null,"owner_id": string | null,"quotation_valid_until": string | null,"quoted_on": string | null,"received_on": string | null,"responders": number | null,"rfq_id": string | null,"sourcing_state": string | null,"to_ask": number | null,"to_relay": number | null,"waiting": number | null,"waiting_days": number | null,"archived": boolean | null
                  }
                  ComputedFields: "archived"
                  Relationships: [
                    {
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "rfqs_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "rfqs_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"v_supplier_activity": {
                  Row: {
                    "first_reply_on": string | null,"inquiry_id": string | null,"is_legacy": boolean | null,"no_offer": boolean | null,"quoted": boolean | null,"replied": boolean | null,"reply_days": number | null,"rfq_id": string | null,"sent_on": string | null,"supplier_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "supplier_inquiries_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "rfqs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_rfq_id_fkey"
      columns: ["rfq_id"]
isOneToOne: false
      referencedRelation: "v_rfq_state"
      referencedColumns: ["rfq_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "supplier_inquiries_supplier_id_fkey"
      columns: ["supplier_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    }
                  ]
                },"v_supplier_category_evidence": {
                  Row: {
                    "asked": number | null,"family_id": string | null,"last_asked_on": string | null,"no_offer": number | null,"ordered": number | null,"quoted": number | null,"replied": number | null,"supplier_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_supplier_stats": {
                  Row: {
                    "asked": number | null,"brand_ids": (string)[] | null,"brand_names": (string)[] | null,"chosen": number | null,"chosen_of": number | null,"deliveries": number | null,"last_contact": string | null,"late": number | null,"legacy_asked": number | null,"median_days_late": number | null,"median_reply_days": number | null,"no_offer": number | null,"orders_count": number | null,"prices_hidden": number | null,"quoted": number | null,"replied": number | null,"reply_days_n": number | null,"supplier_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_target_progress": {
                  Row: {
                    "achieved_net": number | null,"behind_pace": number | null,"excluded_count": number | null,"gap": number | null,"on_pace_net": number | null,"quarter": number | null,"quarter_end": string | null,"quarter_start": string | null,"target_net": number | null,"user_id": string | null,"year": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_wht_deducted": {
                  Row: {
                    "certificate_missing": boolean | null,"certificate_name": string | null,"certificate_no": string | null,"certificate_path": string | null,"company_id": string | null,"company_name": string | null,"month": string | null,"order_id": string | null,"order_number": number | null,"payment_id": string | null,"received_on": string | null,"wht_amount": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_company_roles"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_report_repeat_customers"
      referencedColumns: ["company_id"]
    },{
      foreignKeyName: "orders_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "v_supplier_stats"
      referencedColumns: ["supplier_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_basis"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_items_total"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_margin"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_money"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_profit"
      referencedColumns: ["order_id"]
    },{
      foreignKeyName: "payments_in_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "v_order_state"
      referencedColumns: ["order_id"]
    }
                  ]
                }
          }
          Functions: {
            "admin_health":
{ Args: Record<PropertyKey, never>; Returns: {
              "db_bytes": number,"last_backup_at": string,"last_backup_bytes": number,"last_backup_objects": number,"last_backup_storage_bytes": number,"last_decrypt_test_at": string,"last_drill_at": string,"last_drill_ok": boolean,"storage_bytes": number,"storage_objects": number,"tracking_since": string,"trash_files": number,"trash_oldest": string
            }[]
                           },
"aging_as_of":
{ Args: { "p_date": string }; Returns: {
              "advance_held": number,"age_days": number,"applied": number,"bucket": string,"company_id": string,"gross": number,"invoice_date": string,"invoice_id": string,"invoice_number": string,"kind": string,"order_id": string,"order_number": number,"remaining": number
            }[]
                           },
"apply_credit":
{ Args: { "p_amount": number,"p_applied_on"?: string,"p_from_order_id"?: string,"p_id": string,"p_note"?: string,"p_to_order_id": string }; Returns: undefined
                           },
"apply_fx_payload":
{ Args: { "p_batch"?: string,"p_payload": Json,"p_source": string }; Returns: Json
                           },
"approve_expense_claim":
{ Args: { "p_category": string,"p_claim": string,"p_paid_how": string,"p_paid_on"?: string }; Returns: string
                           },
"archive_hides":
{ Args: { "p_date": string,"p_legacy": boolean }; Returns: boolean
                           },
"archive_list":
{ Args: { "p_company_id"?: string,"p_entity"?: string,"p_limit"?: number,"p_offset"?: number,"p_search"?: string }; Returns: {
              "amount": number,"company_id": string,"company_name": string,"doc_date": string,"entity": string,"id": string,"is_imported": boolean,"is_unhidden": boolean,"ref": string
            }[]
                           },
"archive_preview":
{ Args: { "p_cutoff"?: string }; Returns: {
              "already_unhidden": number,"entity": string,"of_which_imported": number,"of_which_open": number,"open_amount_pkr": number,"would_hide": number
            }[]
                           },
"archive_rehide":
{ Args: { "p_entity": string,"p_id": string }; Returns: boolean
                           },
"archive_set":
{ Args: { "p_cutoff"?: string,"p_enabled": boolean }; Returns: {
              "cutoff": string,
"enabled": boolean,
"id": number,
"updated_at": string,
"updated_by": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "archive_settings"
        isOneToOne: true
        isSetofReturn: false
      } },
"archive_unhide":
{ Args: { "p_entity": string,"p_id": string }; Returns: boolean
                           },
"archived":
{ Args: { "a": Omit<Database["public"]['Tables']["cash_counts"]['Row'], Database["public"]['Tables']["cash_counts"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["cash_topups"]['Row'], Database["public"]['Tables']["cash_topups"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["clarifications"]['Row'], Database["public"]['Tables']["clarifications"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["expense_claims"]['Row'], Database["public"]['Tables']["expense_claims"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["expenses"]['Row'], Database["public"]['Tables']["expenses"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["invoices"]['Row'], Database["public"]['Tables']["invoices"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["orders"]['Row'], Database["public"]['Tables']["orders"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["payments_in"]['Row'], Database["public"]['Tables']["payments_in"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["purchase_orders"]['Row'], Database["public"]['Tables']["purchase_orders"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["quotations"]['Row'], Database["public"]['Tables']["quotations"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["rfqs"]['Row'], Database["public"]['Tables']["rfqs"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["supplier_inquiries"]['Row'], Database["public"]['Tables']["supplier_inquiries"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "a": Omit<Database["public"]['Tables']["supplier_orders"]['Row'], Database["public"]['Tables']["supplier_orders"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(a => rfqs), public.archived(a => supplier_inquiries), public.archived(a => clarifications), public.archived(a => orders), public.archived(a => supplier_orders), public.archived(a => invoices), public.archived(a => payments_in), public.archived(a => expenses), public.archived(a => quotations), public.archived(a => purchase_orders), public.archived(a => expense_claims), public.archived(a => cash_topups), public.archived(a => cash_counts). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "v": Omit<Database["public"]['Views']["v_inquiry_state"]['Row'], Database["public"]['Views']["v_inquiry_state"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(v => v_rfq_state), public.archived(v => v_inquiry_state), public.archived(v => v_invoice_state), public.archived(v => v_order_state), public.archived(v => v_jobs). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "v": Omit<Database["public"]['Views']["v_invoice_state"]['Row'], Database["public"]['Views']["v_invoice_state"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(v => v_rfq_state), public.archived(v => v_inquiry_state), public.archived(v => v_invoice_state), public.archived(v => v_order_state), public.archived(v => v_jobs). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "v": Omit<Database["public"]['Views']["v_jobs"]['Row'], Database["public"]['Views']["v_jobs"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(v => v_rfq_state), public.archived(v => v_inquiry_state), public.archived(v => v_invoice_state), public.archived(v => v_order_state), public.archived(v => v_jobs). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "v": Omit<Database["public"]['Views']["v_order_state"]['Row'], Database["public"]['Views']["v_order_state"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(v => v_rfq_state), public.archived(v => v_inquiry_state), public.archived(v => v_invoice_state), public.archived(v => v_order_state), public.archived(v => v_jobs). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           } |
{ Args: { "v": Omit<Database["public"]['Views']["v_rfq_state"]['Row'], Database["public"]['Views']["v_rfq_state"]['ComputedFields']> }; Returns: { error: true } & "Could not choose the best candidate function between: public.archived(v => v_rfq_state), public.archived(v => v_inquiry_state), public.archived(v => v_invoice_state), public.archived(v => v_order_state), public.archived(v => v_jobs). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
                           },
"attachment_is_priced":
{ Args: { "p_bucket": string,"p_name": string }; Returns: boolean
                           },
"book_recurring_month":
{ Args: { "p_today"?: string }; Returns: number
                           },
"brand_tokens":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"brand_words":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"can_access_bucket":
{ Args: { "bucket": string }; Returns: boolean
                           },
"cash_in_hand":
{ Args: Record<PropertyKey, never>; Returns: {
              "base_at": string,"base_kind": string,"base_on": string,"base_pkr": number,"cash_out_count": number,"cash_out_pkr": number,"expected_pkr": number,"last_difference_pkr": number,"topup_count": number,"topups_pkr": number
            }[]
                           },
"claim_object_ok":
{ Args: { "p_name": string,"p_write": boolean }; Returns: boolean
                           },
"close_month":
{ Args: { "p_month": string }; Returns: undefined
                           },
"close_months_through":
{ Args: { "p_month": string }; Returns: number
                           },
"company_credit_balance":
{ Args: { "p_company": string }; Returns: number
                           },
"confirm_backup_decrypt_test":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"convert_rfq_to_order":
{ Args: { "p_customer_po_number"?: string,"p_expected_revision"?: number,"p_items"?: Json,"p_needs_commissioning"?: boolean,"p_order_id": string,"p_ordered_on"?: string,"p_payment_terms_days"?: number,"p_rfq_id": string }; Returns: string
                           },
"correct_payment":
{ Args: { "p_amount": number,"p_new_id"?: string,"p_paid_via": string,"p_payment_id": string,"p_reason": string,"p_received_on": string,"p_reference": string }; Returns: string
                           },
"create_credit_note":
{ Args: { "p_gst"?: number,"p_invoice_id": string,"p_issued_on"?: string,"p_net": number,"p_reason": string }; Returns: {
              "credit_note_id": string,"number": string
            }[]
                           },
"create_delivery_challan":
{ Args: { "p_deliver_to"?: string,"p_lines"?: Json,"p_notes"?: string,"p_order_id": string }; Returns: {
              "created_at": string,
"created_by": string | null,
"deliver_to": string | null,
"id": string,
"issued_on": string,
"lines": NonNullable<Json>,
"notes": string | null,
"number": string,
"order_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "delivery_challans"
        isOneToOne: true
        isSetofReturn: false
      } },
"create_repeat_order":
{ Args: { "p_customer_po_number"?: string,"p_from_order_id": string,"p_order_id": string,"p_ordered_on"?: string,"p_repeat_cancelled"?: boolean }; Returns: string
                           },
"current_user_role":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"customer_price_memory":
{ Args: { "p_rfq_id": string }; Returns: {
              "quoted_number": number,"quoted_on": string,"quoted_price": number,"quoted_revision": number,"quoted_tier": number,"rfq_item_id": string,"sold_on": string,"sold_order_number": number,"sold_price": number,"sold_tier": number
            }[]
                           },
"customer_statement":
{ Args: { "p_company": string,"p_order"?: string,"p_to"?: string }; Returns: {
              "credit": number,"debit": number,"kind": string,"line_on": string,"note": string,"order_number": number,"ref": string,"seq": number
            }[]
                           },
"delete_company":
{ Args: { "p_company_id": string }; Returns: undefined
                           },
"delete_invoice":
{ Args: { "p_invoice_id": string }; Returns: {
              "storage_bucket": string,"storage_path": string
            }[]
                           },
"delete_job":
{ Args: { "p_order_id"?: string,"p_rfq_id"?: string }; Returns: {
              "storage_bucket": string,"storage_path": string
            }[]
                           },
"delete_order":
{ Args: { "p_order_id": string }; Returns: {
              "storage_bucket": string,"storage_path": string
            }[]
                           },
"delete_payment":
{ Args: { "p_payment_id": string }; Returns: undefined
                           },
"delete_po_revision":
{ Args: { "p_po_id": string }; Returns: {
              "storage_bucket": string,"storage_path": string
            }[]
                           },
"delete_quotation_revision":
{ Args: { "p_quotation_id": string }; Returns: {
              "storage_bucket": string,"storage_path": string
            }[]
                           },
"delete_rfq":
{ Args: { "p_rfq_id": string }; Returns: {
              "storage_bucket": string,"storage_path": string
            }[]
                           },
"fetch_fx_rates":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"float_rfq":
{ Args: { "p_company_id": string,"p_contact_id"?: string,"p_customer_ref"?: string,"p_due_on"?: string,"p_is_priority"?: boolean,"p_items": Json,"p_mark_sent"?: boolean,"p_rfq_id": string,"p_site_id"?: string,"p_supplier_ids"?: (string)[] }; Returns: Json
                           },
"fx_wanted_currencies":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"held_advances":
{ Args: Record<PropertyKey, never>; Returns: {
              "cancelled_on": string,"company_id": string,"company_name": string,"held": number,"order_id": string,"order_number": number
            }[]
                           },
"import_purge_audit":
{ Args: { "p_ids": (string)[] }; Returns: number
                           },
"import_reset_numbers":
{ Args: { "p_order_min"?: number,"p_po_min"?: number,"p_quotation_min"?: number,"p_rfq_min"?: number }; Returns: undefined
                           },
"ingest_fx_response":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"is_archived":
{ Args: { "p_entity": string,"p_id": string }; Returns: boolean
                           },
"issue_purchase_order":
{ Args: { "p_delivery_terms"?: string,"p_expected_revision"?: number,"p_incoterm"?: string,"p_lines"?: Json,"p_notes"?: string,"p_payment_terms"?: string,"p_po_id": string,"p_ship_to"?: string,"p_supplier_order_id": string }; Returns: string
                           },
"issue_quotation":
{ Args: { "p_contact_id"?: string,"p_delivery_text"?: string,"p_item_ids"?: (string)[],"p_lines"?: Json,"p_notes"?: string,"p_payment_terms"?: string,"p_quotation_id": string,"p_rfq_id": string,"p_valid_until"?: string }; Returns: string
                           },
"item_match_tier":
{ Args: { "c_brand": string,"c_family": string,"c_guessed"?: boolean,"c_norm": string,"c_tokens": (string)[],"t_brand": string,"t_family": string,"t_norm": string,"t_tokens": (string)[] }; Returns: number
                           },
"item_text_norm":
{ Args: { "t": string }; Returns: string
                           },
"job_delete_blockers":
{ Args: { "p_order_id"?: string,"p_rfq_id"?: string }; Returns: {
              "can_clear": boolean,"kind": string,"order_id": string,"order_number": number,"ref_id": string,"ref_label": string,"ref_on": string,"step": number,"why": string
            }[]
                           },
"job_stage":
{ Args: { "p_order_id": string,"p_rfq_id": string }; Returns: {
              "is_history": boolean,"last_activity_on": string,"stage": string,"stage_detail": string
            }[]
                           },
"lead_time_upper_days":
{ Args: { "p_text": string }; Returns: number
                           },
"link_imported_invoice":
{ Args: { "p_invoice_id": string,"p_order_id": string }; Returns: undefined
                           },
"link_imported_invoices":
{ Args: { "p_dry_run"?: boolean }; Returns: {
              "confidence": string,"invoice_id": string,"order_id": string,"reasons": (string)[]
            }[]
                           },
"lookup_labels":
{ Args: { "p_company_ids"?: (string)[],"p_leg_ids"?: (string)[],"p_order_ids"?: (string)[] }; Returns: Json
                           },
"merge_brands":
{ Args: { "p_drop": string,"p_keep": string }; Returns: undefined
                           },
"merge_companies":
{ Args: { "p_drop": string,"p_keep": string }; Returns: undefined
                           },
"merge_expense_categories":
{ Args: { "p_from": string,"p_into": string }; Returns: number
                           },
"model_tokens":
{ Args: { "t": string }; Returns: (string)[]
                           },
"money_exceptions_input":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"month_closed":
{ Args: { "d": string }; Returns: boolean
                           },
"month_end_check_details":
{ Args: { "p_month": string }; Returns: {
              "check_key": string,"detail": Json
            }[]
                           },
"month_end_status":
{ Args: { "p_month": string }; Returns: {
              "check_key": string,"n": number
            }[]
                           },
"month_is_closed":
{ Args: { "d": string }; Returns: boolean
                           },
"month_pnl_adjusted":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"month_pnl_drift":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_target_progress":
{ Args: Record<PropertyKey, never>; Returns: {
              "achieved_net": number,"behind_pace": number,"excluded_count": number,"gap": number,"on_pace_net": number,"quarter": number,"quarter_end": string,"target_net": number,"year": number
            }[]
                           },
"my_target_progress_at":
{ Args: { "p_at": string }; Returns: {
              "achieved_net": number,"behind_pace": number,"excluded_count": number,"gap": number,"on_pace_net": number,"quarter": number,"quarter_end": string,"target_net": number,"year": number
            }[]
                           },
"next_challan_number":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"next_credit_note_number":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"next_invoice_number":
{ Args: Record<PropertyKey, never>; Returns: {
              "last_date": string,"last_number": string,"next_number": string
            }[]
                           },
"open_work_of":
{ Args: { "p_user": string }; Returns: {
              "orders": number,"rfqs": number
            }[]
                           },
"order_credit_rows":
{ Args: { "p_company": string }; Returns: {
              "available": number,"created_at": string,"gross": number,"order_id": string,"outflow": number,"overdrawn": boolean,"settled": number
            }[]
                           },
"order_receivables":
{ Args: { "p_order_id"?: string }; Returns: {
              "balance": number,"company_id": string,"data_trust": string,"due_on": string,"gross_target": number,"is_overdue": boolean,"last_reminded_on": string,"order_id": string,"order_number": number,"overpaid_by": number,"owner_id": string,"payment_state": string,"reminder_count": number,"settled": number
            }[]
                           },
"order_visit_summary":
{ Args: { "p_order_id": string }; Returns: {
              "done_on": string,"planned_on": string,"visit_type": string
            }[]
                           },
"owe_expense_claim":
{ Args: { "p_category": string,"p_claim": string }; Returns: undefined
                           },
"pay_back_expense_claim":
{ Args: { "p_claim": string,"p_paid_how": string,"p_paid_on"?: string }; Returns: string
                           },
"payables_as_of":
{ Args: { "p_date": string }; Returns: {
              "cancelled_with_supplier_on": string,"committed": number,"committed_pkr": number,"currency": string,"flag": string,"fx_rate": number,"order_id": string,"order_number": number,"owed_pkr": number,"paid_pkr": number,"state": string,"supplier_id": string,"supplier_name": string,"supplier_order_id": string
            }[]
                           },
"po_line_prefill":
{ Args: { "p_supplier_order_id": string }; Returns: {
              "description": string,"order_item_id": string,"position": number,"price_source": string,"qty": number,"source_number": number,"source_on": string,"source_revision": number,"unit": string,"unit_price": number
            }[]
                           },
"promote_misc_title":
{ Args: { "p_misc_category": string,"p_name": string,"p_title_key": string }; Returns: number
                           },
"rank_item_quotes":
{ Args: { "p_rfq_id": string }; Returns: {
              "asked": number,"comparable": boolean,"currency": string,"deliveries": number,"fx_age_days": number,"fx_rate_on": string,"fx_rate_pkr": number,"fx_state": string,"in_stock": boolean,"item_qty": number,"last_order_delivered_after_days": number,"last_order_number": number,"last_order_on": string,"late": number,"lead_time": string,"median_days_late": number,"on_time": number,"orders_count": number,"orders_value_pkr": number,"pct_above_best": number,"pkr_unit_price": number,"price": number,"quote_line_id": string,"rank": number,"reliability_band": number,"replied": number,"rfq_item_id": string,"sell_on": string,"sell_order_number": number,"sell_source": string,"sell_unit_net": number,"spread_total": number,"spread_unit": number,"supplier_id": string,"within_band": boolean
            }[]
                           },
"reassign_open_work":
{ Args: { "p_from": string,"p_to": string }; Returns: {
              "orders": number,"rfqs": number
            }[]
                           },
"reassign_owner":
{ Args: { "p_id": string,"p_kind": string,"p_to": string }; Returns: number
                           },
"reassign_owner_check":
{ Args: { "p_to": string }; Returns: undefined
                           },
"receipt_locked":
{ Args: { "p_bucket": string,"p_name": string }; Returns: boolean
                           },
"receivables_list":
{ Args: { "p_company_id"?: string,"p_order_id"?: string,"p_state"?: string,"p_with_value"?: boolean }; Returns: {
              "balance": number,"company_id": string,"company_name": string,"data_trust": string,"due_on": string,"gross_target": number,"invoice_numbers": (string)[],"is_overdue": boolean,"last_reminded_on": string,"order_id": string,"order_number": number,"overpaid_by": number,"owner_id": string,"payment_state": string,"reminder_count": number,"settled": number
            }[]
                           },
"receivables_summary":
{ Args: { "p_today"?: string }; Returns: {
              "gross": number,"not_invoiced": number,"not_invoiced_count": number,"not_yet_due": number,"not_yet_due_count": number,"open_count": number,"outstanding": number,"overdue": number,"overdue_count": number,"reminder_due_count": number,"settled": number,"settled_count": number
            }[]
                           },
"record_courier_charge":
{ Args: { "p_amount_pkr": number,"p_challan_id"?: string,"p_order_id": string }; Returns: string
                           },
"record_history":
{ Args: { "p_before"?: string,"p_id": string,"p_limit"?: number,"p_table": string }; Returns: Json
                           },
"record_history_rows":
{ Args: { "p_before"?: string,"p_id": string,"p_limit"?: number,"p_table": string }; Returns: Json
                           },
"record_payment":
{ Args: { "p_amount": number,"p_confirm_duplicate"?: boolean,"p_id": string,"p_invoice_id"?: string,"p_order_id": string,"p_paid_via"?: string,"p_received_on": string,"p_reference"?: string,"p_wht_amount"?: number,"p_wht_certificate"?: string }; Returns: undefined
                           },
"record_refund":
{ Args: { "p_amount": number,"p_company_id": string,"p_confirm_duplicate"?: boolean,"p_id": string,"p_order_id"?: string,"p_paid_via"?: string,"p_reason"?: string,"p_reference"?: string,"p_refunded_on": string }; Returns: undefined
                           },
"reopen_month":
{ Args: { "p_month": string,"p_note"?: string }; Returns: undefined
                           },
"resolve_value_basis":
{ Args: { "p_basis": string,"p_order_id": string }; Returns: undefined
                           },
"restore_payment":
{ Args: { "p_payment_id": string }; Returns: undefined
                           },
"revoke_user_sessions":
{ Args: { "p_user_id": string }; Returns: undefined
                           },
"schedule_fx_cron":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"search_all":
{ Args: { "lim"?: number,"q": string }; Returns: {
              "company_id": string,"id": string,"kind": string,"label": string,"meta": string,"order_id": string,"role": string,"score": number
            }[]
                           },
"search_closed_rfqs":
{ Args: { "p_limit"?: number,"p_offset"?: number,"p_text": string }; Returns: {
              "rfq_id": string,"total": number
            }[]
                           },
"set_fx_rate":
{ Args: { "p_as_of"?: string,"p_confirm"?: boolean,"p_currency": string,"p_rate_pkr": number }; Returns: string
                           },
"set_legacy_review":
{ Args: { "id": string,"kind": string,"state": string }; Returns: undefined
                           },
"set_rfq_floated":
{ Args: { "p_floated": boolean,"p_rfq_id": string }; Returns: number
                           },
"set_supplier_order_cancelled":
{ Args: { "p_cancelled": boolean,"p_leg": string,"p_on"?: string }; Returns: undefined
                           },
"similar_enough":
{ Args: { "p_a": string,"p_b": string,"p_threshold": number }; Returns: boolean
                           },
"split_order_item":
{ Args: { "p_currency"?: string,"p_item_id": string,"p_qty": number,"p_supplier_id"?: string,"p_supplier_order_id"?: string,"p_supplier_unit_price"?: number }; Returns: string
                           },
"stamp_clarification_ask":
{ Args: { "p_clarification_ids": (string)[] }; Returns: number
                           },
"stamp_fbr_psid":
{ Args: { "p_invoice_ids": (string)[],"p_psid": string }; Returns: number
                           },
"stamp_goods_chase":
{ Args: { "p_leg_id": string }; Returns: number
                           },
"stamp_payment_reminder":
{ Args: { "p_invoice_ids": (string)[] }; Returns: number
                           },
"stamp_supplier_chase":
{ Args: { "p_inquiry_id": string }; Returns: number
                           },
"stamp_tax_deposited":
{ Args: { "p_invoice_ids": (string)[],"p_on"?: string }; Returns: number
                           },
"stamp_tcs_sent":
{ Args: { "p_invoice_ids": (string)[],"p_on"?: string,"p_tcs_number"?: string }; Returns: number
                           },
"strip_words":
{ Args: { "p_drop": (string)[],"p_norm": string }; Returns: string
                           },
"suggest_misc_categories":
{ Args: Record<PropertyKey, never>; Returns: {
              "misc_category_id": string,"spent": number,"title": string,"title_key": string,"uses": number
            }[]
                           },
"supplier_category_price_wins":
{ Args: { "p_family_ids": (string)[] }; Returns: {
              "family_id": string,"of_ranked": number,"supplier_id": string,"wins": number
            }[]
                           },
"supplier_item_evidence":
{ Args: { "p_brand_id": string,"p_description": string,"p_exclude_rfq_id"?: string,"p_family_id": string,"p_limit"?: number,"p_supplier_ids": (string)[] }; Returns: {
              "count_at_tier": number,"delivered_after_days": number,"delivered_on": string,"evidence_rank": number,"expected_on": string,"item_desc": string,"order_id": string,"order_number": number,"placed_on": string,"qty": number,"supplier_id": string,"tier": number
            }[]
                           },
"supplier_item_memory":
{ Args: { "p_brand_id": string,"p_description": string,"p_exclude_rfq_id"?: string,"p_family_id": string,"p_supplier_ids": (string)[] }; Returns: {
              "best_tier": number,"best_tier_label": string,"evidence_count_at_tier": number,"evidence_delivered_after_days": number,"evidence_delivered_on": string,"evidence_expected_on": string,"evidence_item_desc": string,"evidence_order_id": string,"evidence_order_number": number,"evidence_placed_on": string,"evidence_qty": number,"evidence_tier": number,"last_ordered_currency": string,"last_ordered_fx_rate_on": string,"last_ordered_fx_rate_pkr": number,"last_ordered_on": string,"last_ordered_price": number,"last_ordered_price_pkr": number,"last_ordered_qty": number,"last_ordered_source": string,"last_ordered_tier": number,"last_ordered_unit": string,"last_po_currency": string,"last_po_fx_rate_on": string,"last_po_fx_rate_pkr": number,"last_po_on": string,"last_po_price": number,"last_po_price_pkr": number,"last_po_qty": number,"last_po_tier": number,"last_po_unit": string,"last_quote_currency": string,"last_quote_fx_rate_on": string,"last_quote_fx_rate_pkr": number,"last_quote_is_legacy": boolean,"last_quote_lead_time": string,"last_quote_on": string,"last_quote_price": number,"last_quote_price_hidden": boolean,"last_quote_price_pkr": number,"last_quote_qty": number,"last_quote_tier": number,"last_quote_unit": string,"recent_lead_times": (string)[],"supplied_before": boolean,"supplier_id": string
            }[]
                           },
"supplier_median_delivery_days":
{ Args: { "p_supplier_id": string }; Returns: number
                           },
"sync_order_visit_summary":
{ Args: { "p_order_id": string }; Returns: undefined
                           },
"today_inquiry_facts":
{ Args: Record<PropertyKey, never>; Returns: {
              "answered_on": string,"answers_to_relay": number,"chase_count": number,"inquiry_id": string,"last_chased_by": string,"last_chased_on": string,"median_reply_days": number,"replied": number,"response_state": string,"rfq_id": string,"sent_on": string,"supplier_id": string,"supplier_name": string
            }[]
                           },
"today_pkt":
{ Args: { "ts"?: string }; Returns: string
                           },
"tokens_without":
{ Args: { "p_drop": (string)[],"p_tokens": (string)[] }; Returns: (string)[]
                           },
"unlink_imported_invoice":
{ Args: { "p_invoice_id": string }; Returns: undefined
                           },
"void_invoice":
{ Args: { "p_invoice_id": string,"p_reason": string }; Returns: undefined
                           },
"void_payment":
{ Args: { "p_payment_id": string,"p_reason": string }; Returns: undefined
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
