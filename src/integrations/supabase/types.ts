export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academy_certificates: {
        Row: {
          code: string
          company: string | null
          display_name: string
          id: string
          issued_at: string
          programme_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          company?: string | null
          display_name: string
          id?: string
          issued_at?: string
          programme_id: string
          user_id: string
        }
        Update: {
          code?: string
          company?: string | null
          display_name?: string
          id?: string
          issued_at?: string
          programme_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_certificates_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "academy_programmes"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lesson_opens: {
        Row: {
          lesson_id: string
          opened_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          lesson_id: string
          opened_at?: string
          user_id: string
        }
        Update: {
          lesson_id?: string
          opened_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lesson_opens_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lesson_progress: {
        Row: {
          completed_at: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lesson_revisions: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          lesson_id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          snapshot: NonNullable<Json>
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "academy_lesson_revisions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lessons: {
        Row: {
          body_el: string
          body_en: string
          calculator: string | null
          created_at: string
          id: string
          level: string
          minutes: number
          objectives_el: string[]
          objectives_en: string[]
          preview_el: string
          preview_en: string
          programme_id: string
          publish_at: string | null
          resource_url: string | null
          slug: string
          sort_order: number
          stat_codes: string[]
          status: string
          summary_el: string
          summary_en: string
          title_el: string
          title_en: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body_el?: string
          body_en?: string
          calculator?: string | null
          created_at?: string
          id?: string
          level?: string
          minutes?: number
          objectives_el?: string[]
          objectives_en?: string[]
          preview_el?: string
          preview_en?: string
          programme_id: string
          publish_at?: string | null
          resource_url?: string | null
          slug: string
          sort_order?: number
          stat_codes?: string[]
          status?: string
          summary_el?: string
          summary_en?: string
          title_el?: string
          title_en: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body_el?: string
          body_en?: string
          calculator?: string | null
          created_at?: string
          id?: string
          level?: string
          minutes?: number
          objectives_el?: string[]
          objectives_en?: string[]
          preview_el?: string
          preview_en?: string
          programme_id?: string
          publish_at?: string | null
          resource_url?: string | null
          slug?: string
          sort_order?: number
          stat_codes?: string[]
          status?: string
          summary_el?: string
          summary_en?: string
          title_el?: string
          title_en?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_lessons_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "academy_programmes"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_programmes: {
        Row: {
          audience_el: string
          audience_en: string
          code: string
          created_at: string
          id: string
          level: string
          notice_el: string | null
          notice_en: string | null
          objectives_el: string[]
          objectives_en: string[]
          publish_at: string | null
          slug: string
          sort_order: number
          status: string
          summary_el: string
          summary_en: string
          title_el: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_el?: string
          audience_en?: string
          code?: string
          created_at?: string
          id?: string
          level?: string
          notice_el?: string | null
          notice_en?: string | null
          objectives_el?: string[]
          objectives_en?: string[]
          publish_at?: string | null
          slug: string
          sort_order?: number
          status?: string
          summary_el?: string
          summary_en?: string
          title_el?: string
          title_en: string
          updated_at?: string
        }
        Update: {
          audience_el?: string
          audience_en?: string
          code?: string
          created_at?: string
          id?: string
          level?: string
          notice_el?: string | null
          notice_en?: string | null
          objectives_el?: string[]
          objectives_en?: string[]
          publish_at?: string | null
          slug?: string
          sort_order?: number
          status?: string
          summary_el?: string
          summary_en?: string
          title_el?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_quiz_passes: {
        Row: {
          passed_at: string
          programme_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          passed_at?: string
          programme_id: string
          user_id: string
        }
        Update: {
          passed_at?: string
          programme_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_quiz_passes_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "academy_programmes"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_quiz_questions: {
        Row: {
          correct_index: number
          id: string
          lesson_id: string | null
          options_el: NonNullable<Json>
          options_en: NonNullable<Json>
          programme_id: string
          question_el: string
          question_en: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          correct_index: number
          id?: string
          lesson_id?: string | null
          options_el: NonNullable<Json>
          options_en: NonNullable<Json>
          programme_id: string
          question_el: string
          question_en: string
          sort_order: number
        }
        Update: {
          correct_index?: number
          id?: string
          lesson_id?: string | null
          options_el?: NonNullable<Json>
          options_en?: NonNullable<Json>
          programme_id?: string
          question_el?: string
          question_en?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "academy_quiz_questions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_quiz_questions_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "academy_programmes"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_sources: {
        Row: {
          auto_publish: boolean
          check_interval_hours: number
          company_name: string | null
          created_at: string
          directory_company_id: string | null
          id: string
          kind: string
          last_error: string | null
          last_error_at: string | null
          last_found_items: number
          last_new_items: number
          last_run_at: string | null
          last_success_at: string | null
          method: string
          name: string
          notes: string | null
          oam_company_id: number | null
          search_query: string | null
          section: string
          slug: string
          status: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          auto_publish?: boolean
          check_interval_hours?: number
          company_name?: string | null
          created_at?: string
          directory_company_id?: string | null
          id?: string
          kind?: string
          last_error?: string | null
          last_error_at?: string | null
          last_found_items?: number
          last_new_items?: number
          last_run_at?: string | null
          last_success_at?: string | null
          method?: string
          name: string
          notes?: string | null
          oam_company_id?: number | null
          search_query?: string | null
          section?: string
          slug: string
          status?: string
          updated_at?: string
          url: string
        }
        Update: {
          auto_publish?: boolean
          check_interval_hours?: number
          company_name?: string | null
          created_at?: string
          directory_company_id?: string | null
          id?: string
          kind?: string
          last_error?: string | null
          last_error_at?: string | null
          last_found_items?: number
          last_new_items?: number
          last_run_at?: string | null
          last_success_at?: string | null
          method?: string
          name?: string
          notes?: string | null
          oam_company_id?: number | null
          search_query?: string | null
          section?: string
          slug?: string
          status?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      article_companies: {
        Row: {
          article_id: string
          company_id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          company_id: string
        }
        Update: {
          article_id?: string
          company_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_companies_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "directory_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_companies_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      article_funding_links: {
        Row: {
          article_id: string
          call_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          call_id: string
          created_at?: string
        }
        Update: {
          article_id?: string
          call_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_funding_links_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_funding_links_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "funding_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      article_industries: {
        Row: {
          article_id: string
          industry_id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          industry_id: string
        }
        Update: {
          article_id?: string
          industry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_industries_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "directory_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_industries_industry_id_fkey"
            columns: ["industry_id"]
            isOneToOne: false
            referencedRelation: "industries"
            referencedColumns: ["id"]
          },
        ]
      }
      article_people: {
        Row: {
          article_id: string
          person_id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          person_id: string
        }
        Update: {
          article_id?: string
          person_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_people_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "directory_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_people_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      article_views: {
        Row: {
          article_id: string
          created_at: string
          id: string
          viewer_hash: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          id?: string
          viewer_hash?: string | null
        }
        Update: {
          article_id?: string
          created_at?: string
          id?: string
          viewer_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "article_views_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      banner_placement_stats: {
        Row: {
          banner_id: string
          clicks: number
          impressions: number
        }
        ComputedFields: never
        Insert: {
          banner_id: string
          clicks?: number
          impressions?: number
        }
        Update: {
          banner_id?: string
          clicks?: number
          impressions?: number
        }
        Relationships: [
          {
            foreignKeyName: "banner_placement_stats_banner_id_fkey"
            columns: ["banner_id"]
            isOneToOne: true
            referencedRelation: "banner_placements"
            referencedColumns: ["id"]
          },
        ]
      }
      banner_placements: {
        Row: {
          click_url: string
          clicks: number
          created_at: string
          ends_at: string | null
          id: string
          image_url: string | null
          impressions: number
          is_active: boolean
          name: string
          slot_id: string
          starts_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          click_url?: string
          clicks?: number
          created_at?: string
          ends_at?: string | null
          id?: string
          image_url?: string | null
          impressions?: number
          is_active?: boolean
          name: string
          slot_id?: string
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          click_url?: string
          clicks?: number
          created_at?: string
          ends_at?: string | null
          id?: string
          image_url?: string | null
          impressions?: number
          is_active?: boolean
          name?: string
          slot_id?: string
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      banner_track_events: {
        Row: {
          banner_id: string
          hour_bucket: string
          kind: string
          viewer_hash: string
        }
        ComputedFields: never
        Insert: {
          banner_id: string
          hour_bucket: string
          kind: string
          viewer_hash: string
        }
        Update: {
          banner_id?: string
          hour_bucket?: string
          kind?: string
          viewer_hash?: string
        }
        Relationships: []
      }
      barometer_questions: {
        Row: {
          answers: NonNullable<Json>
          base: number | null
          created_at: string
          id: string
          is_public_chart: boolean
          question_el: string
          question_en: string
          sort_order: number
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          base?: number | null
          created_at?: string
          id?: string
          is_public_chart?: boolean
          question_el?: string
          question_en?: string
          sort_order?: number
          survey_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          base?: number | null
          created_at?: string
          id?: string
          is_public_chart?: boolean
          question_el?: string
          question_en?: string
          sort_order?: number
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "barometer_questions_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "barometer_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      barometer_surveys: {
        Row: {
          created_at: string
          fieldwork_end: string | null
          fieldwork_start: string | null
          headline_el: string | null
          headline_en: string | null
          id: string
          limitations_el: string | null
          limitations_en: string | null
          method_el: string | null
          method_en: string | null
          methodology_el: string | null
          methodology_en: string | null
          published_at: string | null
          recruitment_source: string | null
          report_el: string | null
          report_en: string | null
          report_path: string | null
          research_credit: string
          responses: number | null
          results_verified: boolean
          slug: string
          status: string
          summary_el: string | null
          summary_en: string | null
          title_el: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fieldwork_end?: string | null
          fieldwork_start?: string | null
          headline_el?: string | null
          headline_en?: string | null
          id?: string
          limitations_el?: string | null
          limitations_en?: string | null
          method_el?: string | null
          method_en?: string | null
          methodology_el?: string | null
          methodology_en?: string | null
          published_at?: string | null
          recruitment_source?: string | null
          report_el?: string | null
          report_en?: string | null
          report_path?: string | null
          research_credit?: string
          responses?: number | null
          results_verified?: boolean
          slug: string
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          title_el?: string
          title_en?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fieldwork_end?: string | null
          fieldwork_start?: string | null
          headline_el?: string | null
          headline_en?: string | null
          id?: string
          limitations_el?: string | null
          limitations_en?: string | null
          method_el?: string | null
          method_en?: string | null
          methodology_el?: string | null
          methodology_en?: string | null
          published_at?: string | null
          recruitment_source?: string | null
          report_el?: string | null
          report_en?: string | null
          report_path?: string | null
          research_credit?: string
          responses?: number | null
          results_verified?: boolean
          slug?: string
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          title_el?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: []
      }
      blog_draft_runs: {
        Row: {
          article_id: string | null
          created_at: string
          error: string | null
          status: string
          topic: string
          week: string
        }
        ComputedFields: never
        Insert: {
          article_id?: string | null
          created_at?: string
          error?: string | null
          status?: string
          topic: string
          week: string
        }
        Update: {
          article_id?: string | null
          created_at?: string
          error?: string | null
          status?: string
          topic?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_draft_runs_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_draft_state: {
        Row: {
          id: boolean
          lease_token: string | null
          lease_until: string | null
          pause_reason: string | null
          paused: boolean
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          lease_token?: string | null
          lease_until?: string | null
          pause_reason?: string | null
          paused?: boolean
        }
        Update: {
          id?: boolean
          lease_token?: string | null
          lease_until?: string | null
          pause_reason?: string | null
          paused?: boolean
        }
        Relationships: []
      }
      clipping_job_state: {
        Row: {
          id: boolean
          message: string | null
          paused: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          message?: string | null
          paused?: boolean
          updated_at?: string
        }
        Update: {
          id?: boolean
          message?: string | null
          paused?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      clipping_lists: {
        Row: {
          active: boolean
          created_at: string
          excluded_keywords: string[]
          id: string
          keywords: string[]
          market: string
          name: string
          reading_language: string
          source_language: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          excluded_keywords?: string[]
          id?: string
          keywords: string[]
          market?: string
          name: string
          reading_language?: string
          source_language?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          excluded_keywords?: string[]
          id?: string
          keywords?: string[]
          market?: string
          name?: string
          reading_language?: string
          source_language?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_lists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      clipping_reports: {
        Row: {
          created_at: string
          id: string
          list_id: string
          report: NonNullable<Json>
          report_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          list_id: string
          report: NonNullable<Json>
          report_date: string
        }
        Update: {
          created_at?: string
          id?: string
          list_id?: string
          report?: NonNullable<Json>
          report_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "clipping_reports_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "clipping_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      cna_articles: {
        Row: {
          affected_parties: string | null
          body_el: string | null
          body_markdown: string | null
          canonical_url: string | null
          clipping_headline_text: string | null
          clipping_search_text: string | null
          content_hash: string | null
          created_at: string
          cross_border_note: string | null
          edition: string[]
          entities_extracted_at: string | null
          event_type: string | null
          featured_until: string | null
          gr_section: string | null
          greece_related: boolean
          id: string
          image_url: string | null
          key_date: string | null
          key_date_label: string | null
          organisation_slug: string | null
          original_language: string | null
          published_at: string | null
          quality_flag: string | null
          reading_minutes: number | null
          seo_title: string | null
          source_id: string | null
          source_url: string | null
          status: Database["public"]["Enums"]["article_status"]
          summary: string | null
          summary_el: string | null
          tags: string[] | null
          title: string
          title_el: string | null
          updated_at: string
          vertical: Database["public"]["Enums"]["article_vertical"]
          video_url: string | null
          what_happened: string | null
          what_happened_el: string | null
          what_to_do: string | null
          what_to_do_el: string | null
          why_it_matters: string | null
          why_it_matters_el: string | null
        }
        ComputedFields: never
        Insert: {
          affected_parties?: string | null
          body_el?: string | null
          body_markdown?: string | null
          canonical_url?: string | null
          clipping_headline_text?: never
          clipping_search_text?: never
          content_hash?: string | null
          created_at?: string
          cross_border_note?: string | null
          edition?: string[]
          entities_extracted_at?: string | null
          event_type?: string | null
          featured_until?: string | null
          gr_section?: string | null
          greece_related?: boolean
          id?: string
          image_url?: string | null
          key_date?: string | null
          key_date_label?: string | null
          organisation_slug?: string | null
          original_language?: string | null
          published_at?: string | null
          quality_flag?: string | null
          reading_minutes?: never
          seo_title?: string | null
          source_id?: string | null
          source_url?: string | null
          status?: Database["public"]["Enums"]["article_status"]
          summary?: string | null
          summary_el?: string | null
          tags?: string[] | null
          title: string
          title_el?: string | null
          updated_at?: string
          vertical?: Database["public"]["Enums"]["article_vertical"]
          video_url?: string | null
          what_happened?: string | null
          what_happened_el?: string | null
          what_to_do?: string | null
          what_to_do_el?: string | null
          why_it_matters?: string | null
          why_it_matters_el?: string | null
        }
        Update: {
          affected_parties?: string | null
          body_el?: string | null
          body_markdown?: string | null
          canonical_url?: string | null
          clipping_headline_text?: never
          clipping_search_text?: never
          content_hash?: string | null
          created_at?: string
          cross_border_note?: string | null
          edition?: string[]
          entities_extracted_at?: string | null
          event_type?: string | null
          featured_until?: string | null
          gr_section?: string | null
          greece_related?: boolean
          id?: string
          image_url?: string | null
          key_date?: string | null
          key_date_label?: string | null
          organisation_slug?: string | null
          original_language?: string | null
          published_at?: string | null
          quality_flag?: string | null
          reading_minutes?: never
          seo_title?: string | null
          source_id?: string | null
          source_url?: string | null
          status?: Database["public"]["Enums"]["article_status"]
          summary?: string | null
          summary_el?: string | null
          tags?: string[] | null
          title?: string
          title_el?: string | null
          updated_at?: string
          vertical?: Database["public"]["Enums"]["article_vertical"]
          video_url?: string | null
          what_happened?: string | null
          what_happened_el?: string | null
          what_to_do?: string | null
          what_to_do_el?: string | null
          why_it_matters?: string | null
          why_it_matters_el?: string | null
        }
        Relationships: []
      }
      commercial_enquiries: {
        Row: {
          admin_notes: string | null
          assigned_to: string | null
          client_hash: string | null
          company: string
          country: string
          created_at: string
          email: string
          external_ref: string | null
          full_name: string
          id: string
          industry: string
          interest: string
          language: string
          marketing_consent: boolean
          message: string | null
          origin_path: string | null
          partner: string
          phone: string | null
          placement: string | null
          privacy_ack: boolean
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_to?: string | null
          client_hash?: string | null
          company: string
          country: string
          created_at?: string
          email: string
          external_ref?: string | null
          full_name: string
          id?: string
          industry: string
          interest: string
          language?: string
          marketing_consent?: boolean
          message?: string | null
          origin_path?: string | null
          partner?: string
          phone?: string | null
          placement?: string | null
          privacy_ack?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          assigned_to?: string | null
          client_hash?: string | null
          company?: string
          country?: string
          created_at?: string
          email?: string
          external_ref?: string | null
          full_name?: string
          id?: string
          industry?: string
          interest?: string
          language?: string
          marketing_consent?: boolean
          message?: string | null
          origin_path?: string | null
          partner?: string
          phone?: string | null
          placement?: string | null
          privacy_ack?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          created_at: string
          description: string | null
          directory_company_id: string | null
          id: string
          industry_id: string | null
          location_id: string | null
          logo: string | null
          name: string
          size: string | null
          slug: string
          tags: string[] | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          directory_company_id?: string | null
          id?: string
          industry_id?: string | null
          location_id?: string | null
          logo?: string | null
          name: string
          size?: string | null
          slug: string
          tags?: string[] | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          directory_company_id?: string | null
          id?: string
          industry_id?: string | null
          location_id?: string | null
          logo?: string | null
          name?: string
          size?: string | null
          slug?: string
          tags?: string[] | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_directory_company_id_fkey"
            columns: ["directory_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_industry_id_fkey"
            columns: ["industry_id"]
            isOneToOne: false
            referencedRelation: "industries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_aliases: {
        Row: {
          alias: string
          alias_key: string | null
          alias_type: string
          created_at: string
          directory_company_id: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          alias_key?: never
          alias_type?: string
          created_at?: string
          directory_company_id: string
          id?: string
          source?: string
        }
        Update: {
          alias?: string
          alias_key?: never
          alias_type?: string
          created_at?: string
          directory_company_id?: string
          id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_aliases_directory_company_id_fkey"
            columns: ["directory_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_announcement_sources: {
        Row: {
          announcement_id: string
          created_at: string
          external_id: string | null
          id: string
          language: string | null
          published_at: string | null
          role: string
          source_name: string | null
          title: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          external_id?: string | null
          id?: string
          language?: string | null
          published_at?: string | null
          role?: string
          source_name?: string | null
          title?: string | null
          url: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          external_id?: string | null
          id?: string
          language?: string | null
          published_at?: string | null
          role?: string
          source_name?: string | null
          title?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_announcement_sources_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "company_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      company_announcement_timeline: {
        Row: {
          announcement_id: string
          created_at: string
          entry_date: string | null
          id: string
          source_url: string | null
          stage: string | null
          summary: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          entry_date?: string | null
          id?: string
          source_url?: string | null
          stage?: string | null
          summary?: string | null
          title: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          entry_date?: string | null
          id?: string
          source_url?: string | null
          stage?: string | null
          summary?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_announcement_timeline_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "company_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      company_announcements: {
        Row: {
          amount: number | null
          announcement_type: string
          buyer: string | null
          canonical_url: string | null
          company_match_status: string
          company_name: string
          created_at: string
          currency: string | null
          cyprus_location: string | null
          cyprus_tags: string[]
          deal_stage: string | null
          directory_company_id: string | null
          discovery_url: string | null
          edition: string[]
          event_date: string | null
          external_ids: string[]
          id: string
          ingested_at: string
          investors: string[]
          merged_into: string | null
          original_title: string | null
          primary_source_url: string | null
          primary_verified: boolean
          publish_when_ready: boolean
          published_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          routing_note: string | null
          section: string
          sector: string | null
          slug: string | null
          source_id: string | null
          source_language: string | null
          source_published_at: string | null
          status: string
          suggested_company_id: string | null
          summary: string | null
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          announcement_type: string
          buyer?: string | null
          canonical_url?: string | null
          company_match_status?: string
          company_name: string
          created_at?: string
          currency?: string | null
          cyprus_location?: string | null
          cyprus_tags?: string[]
          deal_stage?: string | null
          directory_company_id?: string | null
          discovery_url?: string | null
          edition?: string[]
          event_date?: string | null
          external_ids?: string[]
          id?: string
          ingested_at?: string
          investors?: string[]
          merged_into?: string | null
          original_title?: string | null
          primary_source_url?: string | null
          primary_verified?: boolean
          publish_when_ready?: boolean
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          routing_note?: string | null
          section: string
          sector?: string | null
          slug?: string | null
          source_id?: string | null
          source_language?: string | null
          source_published_at?: string | null
          status?: string
          suggested_company_id?: string | null
          summary?: string | null
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          amount?: number | null
          announcement_type?: string
          buyer?: string | null
          canonical_url?: string | null
          company_match_status?: string
          company_name?: string
          created_at?: string
          currency?: string | null
          cyprus_location?: string | null
          cyprus_tags?: string[]
          deal_stage?: string | null
          directory_company_id?: string | null
          discovery_url?: string | null
          edition?: string[]
          event_date?: string | null
          external_ids?: string[]
          id?: string
          ingested_at?: string
          investors?: string[]
          merged_into?: string | null
          original_title?: string | null
          primary_source_url?: string | null
          primary_verified?: boolean
          publish_when_ready?: boolean
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          routing_note?: string | null
          section?: string
          sector?: string | null
          slug?: string | null
          source_id?: string | null
          source_language?: string | null
          source_published_at?: string | null
          status?: string
          suggested_company_id?: string | null
          summary?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_announcements_merged_into_fkey"
            columns: ["merged_into"]
            isOneToOne: false
            referencedRelation: "company_announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_announcements_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "announcement_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      company_events: {
        Row: {
          company_id: string | null
          created_at: string
          directory_company_id: string | null
          event_date: string | null
          event_type: string
          id: string
          is_sensitive: boolean
          person_id: string | null
          source_article_id: string | null
          source_url: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          directory_company_id?: string | null
          event_date?: string | null
          event_type: string
          id?: string
          is_sensitive?: boolean
          person_id?: string | null
          source_article_id?: string | null
          source_url?: string | null
          status?: string
          title: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          directory_company_id?: string | null
          event_date?: string | null
          event_type?: string
          id?: string
          is_sensitive?: boolean
          person_id?: string | null
          source_article_id?: string | null
          source_url?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_events_directory_company_id_fkey"
            columns: ["directory_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_events_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_events_source_article_id_fkey"
            columns: ["source_article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_watchlist: {
        Row: {
          company_id: string
          company_name: string
          company_slug: string | null
          company_type: string
          created_at: string
          id: string
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          company_name: string
          company_slug?: string | null
          company_type?: string
          created_at?: string
          id?: string
          notes?: string | null
          user_id: string
        }
        Update: {
          company_id?: string
          company_name?: string
          company_slug?: string | null
          company_type?: string
          created_at?: string
          id?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      compliance_item_history: {
        Row: {
          change_kind: string
          changed_at: string
          changed_by: string | null
          details: Json | null
          field: string | null
          id: string
          item_id: string
          new_value: string | null
          old_value: string | null
        }
        ComputedFields: never
        Insert: {
          change_kind: string
          changed_at?: string
          changed_by?: string | null
          details?: Json | null
          field?: string | null
          id?: string
          item_id: string
          new_value?: string | null
          old_value?: string | null
        }
        Update: {
          change_kind?: string
          changed_at?: string
          changed_by?: string | null
          details?: Json | null
          field?: string | null
          id?: string
          item_id?: string
          new_value?: string | null
          old_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compliance_item_history_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "compliance_items"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_item_refs: {
        Row: {
          authority: string
          created_at: string
          id: string
          item_id: string
          language: string
          official_id: string | null
          published_at: string | null
          role: string
          source_id: string | null
          title: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          authority: string
          created_at?: string
          id?: string
          item_id: string
          language?: string
          official_id?: string | null
          published_at?: string | null
          role?: string
          source_id?: string | null
          title?: string | null
          url: string
        }
        Update: {
          authority?: string
          created_at?: string
          id?: string
          item_id?: string
          language?: string
          official_id?: string | null
          published_at?: string | null
          role?: string
          source_id?: string | null
          title?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "compliance_item_refs_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "compliance_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_item_refs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "compliance_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_items: {
        Row: {
          action_el: string | null
          action_en: string | null
          ai_suggestions: Json | null
          application_date: string | null
          audience: string | null
          authority: string
          auto_published: boolean
          canonical_url: string
          change_note: string | null
          change_pending: boolean
          content_hash: string | null
          countries: string[]
          created_at: string
          deadline_date: string | null
          deadline_note: string | null
          deadline_type: string | null
          document_type: string
          effective_date: string | null
          id: string
          is_test: boolean
          jurisdiction: string
          last_seen_at: string | null
          legal_act_ref: string | null
          measure_type: string | null
          merged_into: string | null
          official_id: string | null
          official_title: string
          publication_date: string | null
          published_at: string | null
          regime: string | null
          related_acts: string[]
          reviewed_at: string | null
          reviewed_by: string | null
          routing_note: string | null
          sections: string[]
          sectors: string[]
          slug: string | null
          source_id: string | null
          source_language: string
          status: string
          summary_el: string | null
          summary_en: string | null
          title_el: string | null
          title_en: string | null
          topics: string[]
          updated_at: string
          what_changed_el: string | null
          what_changed_en: string | null
        }
        ComputedFields: never
        Insert: {
          action_el?: string | null
          action_en?: string | null
          ai_suggestions?: Json | null
          application_date?: string | null
          audience?: string | null
          authority: string
          auto_published?: boolean
          canonical_url: string
          change_note?: string | null
          change_pending?: boolean
          content_hash?: string | null
          countries?: string[]
          created_at?: string
          deadline_date?: string | null
          deadline_note?: string | null
          deadline_type?: string | null
          document_type?: string
          effective_date?: string | null
          id?: string
          is_test?: boolean
          jurisdiction?: string
          last_seen_at?: string | null
          legal_act_ref?: string | null
          measure_type?: string | null
          merged_into?: string | null
          official_id?: string | null
          official_title: string
          publication_date?: string | null
          published_at?: string | null
          regime?: string | null
          related_acts?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          routing_note?: string | null
          sections?: string[]
          sectors?: string[]
          slug?: string | null
          source_id?: string | null
          source_language?: string
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          title_el?: string | null
          title_en?: string | null
          topics?: string[]
          updated_at?: string
          what_changed_el?: string | null
          what_changed_en?: string | null
        }
        Update: {
          action_el?: string | null
          action_en?: string | null
          ai_suggestions?: Json | null
          application_date?: string | null
          audience?: string | null
          authority?: string
          auto_published?: boolean
          canonical_url?: string
          change_note?: string | null
          change_pending?: boolean
          content_hash?: string | null
          countries?: string[]
          created_at?: string
          deadline_date?: string | null
          deadline_note?: string | null
          deadline_type?: string | null
          document_type?: string
          effective_date?: string | null
          id?: string
          is_test?: boolean
          jurisdiction?: string
          last_seen_at?: string | null
          legal_act_ref?: string | null
          measure_type?: string | null
          merged_into?: string | null
          official_id?: string | null
          official_title?: string
          publication_date?: string | null
          published_at?: string | null
          regime?: string | null
          related_acts?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          routing_note?: string | null
          sections?: string[]
          sectors?: string[]
          slug?: string | null
          source_id?: string | null
          source_language?: string
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          title_el?: string | null
          title_en?: string | null
          topics?: string[]
          updated_at?: string
          what_changed_el?: string | null
          what_changed_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compliance_items_merged_into_fkey"
            columns: ["merged_into"]
            isOneToOne: false
            referencedRelation: "compliance_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "compliance_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_sources: {
        Row: {
          authority: string
          auto_publish: boolean
          check_interval_hours: number
          collection_method: string
          created_at: string
          endpoint_urls: string[]
          homepage_url: string
          id: string
          jurisdiction: string
          last_attempt_at: string | null
          last_changed_items: number | null
          last_error: string | null
          last_error_at: string | null
          last_items_found: number | null
          last_new_items: number | null
          last_success_at: string | null
          manual_reason: string | null
          name: string
          news_source_slug: string | null
          notes: string | null
          sections: string[]
          slug: string
          status: string
          updated_at: string
          validated_at: string | null
        }
        ComputedFields: never
        Insert: {
          authority: string
          auto_publish?: boolean
          check_interval_hours?: number
          collection_method?: string
          created_at?: string
          endpoint_urls?: string[]
          homepage_url: string
          id?: string
          jurisdiction?: string
          last_attempt_at?: string | null
          last_changed_items?: number | null
          last_error?: string | null
          last_error_at?: string | null
          last_items_found?: number | null
          last_new_items?: number | null
          last_success_at?: string | null
          manual_reason?: string | null
          name: string
          news_source_slug?: string | null
          notes?: string | null
          sections?: string[]
          slug: string
          status?: string
          updated_at?: string
          validated_at?: string | null
        }
        Update: {
          authority?: string
          auto_publish?: boolean
          check_interval_hours?: number
          collection_method?: string
          created_at?: string
          endpoint_urls?: string[]
          homepage_url?: string
          id?: string
          jurisdiction?: string
          last_attempt_at?: string | null
          last_changed_items?: number | null
          last_error?: string | null
          last_error_at?: string | null
          last_items_found?: number | null
          last_new_items?: number | null
          last_success_at?: string | null
          manual_reason?: string | null
          name?: string
          news_source_slug?: string | null
          notes?: string | null
          sections?: string[]
          slug?: string
          status?: string
          updated_at?: string
          validated_at?: string | null
        }
        Relationships: []
      }
      content_sources: {
        Row: {
          access_status: string
          active: boolean
          auto_publish: boolean
          category: string
          country: string
          created_at: string
          id: string
          ingestion_status: string
          last_error: string | null
          last_error_at: string | null
          last_scraped_at: string | null
          markets: string[]
          name: string
          priority: string | null
          publisher: string | null
          records_duplicate: number
          records_imported: number
          records_rejected: number
          routing_profile: string | null
          scrape_interval_hours: number
          scrape_path: string
          slug: string
          source_notes: string | null
          source_type: string | null
          target_section: string | null
          target_vertical: string
          trust_level: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          access_status?: string
          active?: boolean
          auto_publish?: boolean
          category?: string
          country?: string
          created_at?: string
          id?: string
          ingestion_status?: string
          last_error?: string | null
          last_error_at?: string | null
          last_scraped_at?: string | null
          markets?: string[]
          name: string
          priority?: string | null
          publisher?: string | null
          records_duplicate?: number
          records_imported?: number
          records_rejected?: number
          routing_profile?: string | null
          scrape_interval_hours?: number
          scrape_path?: string
          slug: string
          source_notes?: string | null
          source_type?: string | null
          target_section?: string | null
          target_vertical?: string
          trust_level?: string
          updated_at?: string
          url: string
        }
        Update: {
          access_status?: string
          active?: boolean
          auto_publish?: boolean
          category?: string
          country?: string
          created_at?: string
          id?: string
          ingestion_status?: string
          last_error?: string | null
          last_error_at?: string | null
          last_scraped_at?: string | null
          markets?: string[]
          name?: string
          priority?: string | null
          publisher?: string | null
          records_duplicate?: number
          records_imported?: number
          records_rejected?: number
          routing_profile?: string | null
          scrape_interval_hours?: number
          scrape_path?: string
          slug?: string
          source_notes?: string | null
          source_type?: string | null
          target_section?: string | null
          target_vertical?: string
          trust_level?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      correction_requests: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          message: string
          person_id: string | null
          requester_email: string
          requester_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          message: string
          person_id?: string | null
          requester_email: string
          requester_name: string
          status?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          message?: string
          person_id?: string | null
          requester_email?: string
          requester_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "correction_requests_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      country_risk_alerts: {
        Row: {
          briefing_opt_in: boolean
          country_iso3: string
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          briefing_opt_in?: boolean
          country_iso3: string
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          briefing_opt_in?: boolean
          country_iso3?: string
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      country_risk_pillars: {
        Row: {
          basel_edition: string | null
          basel_rank: number | null
          basel_score: number | null
          basel_source_url: string | null
          basel_total: number | null
          country_iso3: string
          eu_as_of: string | null
          eu_high_risk: boolean | null
          eu_source_url: string | null
          sanctions_as_of: string | null
          sanctions_level: string | null
          sanctions_programmes: string[]
          sanctions_source_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          basel_edition?: string | null
          basel_rank?: number | null
          basel_score?: number | null
          basel_source_url?: string | null
          basel_total?: number | null
          country_iso3: string
          eu_as_of?: string | null
          eu_high_risk?: boolean | null
          eu_source_url?: string | null
          sanctions_as_of?: string | null
          sanctions_level?: string | null
          sanctions_programmes?: string[]
          sanctions_source_url?: string | null
          updated_at?: string
        }
        Update: {
          basel_edition?: string | null
          basel_rank?: number | null
          basel_score?: number | null
          basel_source_url?: string | null
          basel_total?: number | null
          country_iso3?: string
          eu_as_of?: string | null
          eu_high_risk?: boolean | null
          eu_source_url?: string | null
          sanctions_as_of?: string | null
          sanctions_level?: string | null
          sanctions_programmes?: string[]
          sanctions_source_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      country_risk_scores: {
        Row: {
          country_code: string
          country_name: string
          created_at: string
          fatf_status: string | null
          id: string
          is_active: boolean
          key_concerns: string[] | null
          last_updated: string | null
          region: string | null
          risk_level: string
          risk_score: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          country_name: string
          created_at?: string
          fatf_status?: string | null
          id?: string
          is_active?: boolean
          key_concerns?: string[] | null
          last_updated?: string | null
          region?: string | null
          risk_level?: string
          risk_score?: number
          updated_at?: string
        }
        Update: {
          country_code?: string
          country_name?: string
          created_at?: string
          fatf_status?: string | null
          id?: string
          is_active?: boolean
          key_concerns?: string[] | null
          last_updated?: string | null
          region?: string | null
          risk_level?: string
          risk_score?: number
          updated_at?: string
        }
        Relationships: []
      }
      cpi_benchmarks: {
        Row: {
          edition_year: number
          id: string
          scope: string
          source_url: string | null
          status: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          edition_year: number
          id?: string
          scope: string
          source_url?: string | null
          status?: string
          value?: number | null
        }
        Update: {
          edition_year?: number
          id?: string
          scope?: string
          source_url?: string | null
          status?: string
          value?: number | null
        }
        Relationships: []
      }
      cpi_editions: {
        Row: {
          below_50: number | null
          countries_covered: number | null
          created_at: string
          edition_year: number
          eu_avg: number | null
          global_avg: number | null
          release_date: string | null
          source_url: string
          status: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          below_50?: number | null
          countries_covered?: number | null
          created_at?: string
          edition_year: number
          eu_avg?: number | null
          global_avg?: number | null
          release_date?: string | null
          source_url?: string
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          below_50?: number | null
          countries_covered?: number | null
          created_at?: string
          edition_year?: number
          eu_avg?: number | null
          global_avg?: number | null
          release_date?: string | null
          source_url?: string
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      cpi_results: {
        Row: {
          country_iso3: string
          country_name: string
          country_name_el: string | null
          created_at: string
          edition_year: number
          id: string
          rank: number | null
          rank_tied: boolean
          region: string | null
          score: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          country_iso3: string
          country_name: string
          country_name_el?: string | null
          created_at?: string
          edition_year: number
          id?: string
          rank?: number | null
          rank_tied?: boolean
          region?: string | null
          score?: number | null
          status?: string
        }
        Update: {
          country_iso3?: string
          country_name?: string
          country_name_el?: string | null
          created_at?: string
          edition_year?: number
          id?: string
          rank?: number | null
          rank_tied?: boolean
          region?: string | null
          score?: number | null
          status?: string
        }
        Relationships: []
      }
      cta_events: {
        Row: {
          created_at: string
          event: string
          id: string
          interest: string | null
          path: string | null
          placement: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          interest?: string | null
          path?: string | null
          placement: string
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          interest?: string | null
          path?: string | null
          placement?: string
        }
        Relationships: []
      }
      cysec_status_history: {
        Row: {
          changed_at: string
          id: string
          new_status: string | null
          old_status: string | null
          regulated_entity_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id?: string
          new_status?: string | null
          old_status?: string | null
          regulated_entity_id: string
        }
        Update: {
          changed_at?: string
          id?: string
          new_status?: string | null
          old_status?: string | null
          regulated_entity_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cysec_status_history_regulated_entity_id_fkey"
            columns: ["regulated_entity_id"]
            isOneToOne: false
            referencedRelation: "regulated_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      cystat_business_register: {
        Row: {
          company_name: string
          directory_company_id: string | null
          imported_at: string
          match_type: string | null
          nace2_code: string | null
          nace2_description: string | null
          nace21_code: string | null
          nace21_description: string | null
          register_date: string
          registration_no: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          directory_company_id?: string | null
          imported_at?: string
          match_type?: string | null
          nace2_code?: string | null
          nace2_description?: string | null
          nace21_code?: string | null
          nace21_description?: string | null
          register_date: string
          registration_no: string
        }
        Update: {
          company_name?: string
          directory_company_id?: string | null
          imported_at?: string
          match_type?: string | null
          nace2_code?: string | null
          nace2_description?: string | null
          nace21_code?: string | null
          nace21_description?: string | null
          register_date?: string
          registration_no?: string
        }
        Relationships: []
      }
      dashboard_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value_json: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value_json?: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value_json?: NonNullable<Json>
        }
        Relationships: []
      }
      data_connector_audit: {
        Row: {
          change: NonNullable<Json>
          changed_by: string | null
          connector_id: string | null
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          change: NonNullable<Json>
          changed_by?: string | null
          connector_id?: string | null
          created_at?: string
          id?: string
        }
        Update: {
          change?: NonNullable<Json>
          changed_by?: string | null
          connector_id?: string | null
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_connector_audit_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "data_connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      data_connectors: {
        Row: {
          access_scope: string
          auth_type: string
          created_at: string
          description: string | null
          docs_url: string | null
          enabled: boolean
          id: string
          licence_confirmed: boolean
          licence_reference: string | null
          name: string
          provider: string
          schedule: string | null
          slug: string
          updated_at: string
          usage_limit: string | null
        }
        ComputedFields: never
        Insert: {
          access_scope?: string
          auth_type?: string
          created_at?: string
          description?: string | null
          docs_url?: string | null
          enabled?: boolean
          id?: string
          licence_confirmed?: boolean
          licence_reference?: string | null
          name: string
          provider: string
          schedule?: string | null
          slug: string
          updated_at?: string
          usage_limit?: string | null
        }
        Update: {
          access_scope?: string
          auth_type?: string
          created_at?: string
          description?: string | null
          docs_url?: string | null
          enabled?: boolean
          id?: string
          licence_confirmed?: boolean
          licence_reference?: string | null
          name?: string
          provider?: string
          schedule?: string | null
          slug?: string
          updated_at?: string
          usage_limit?: string | null
        }
        Relationships: []
      }
      data_import_batches: {
        Row: {
          batch_id: string
          error_log: string | null
          finished_at: string | null
          id: string
          import_type: string
          records_inserted: number
          records_received: number
          records_updated: number
          source_name: string
          source_url: string | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          error_log?: string | null
          finished_at?: string | null
          id?: string
          import_type?: string
          records_inserted?: number
          records_received?: number
          records_updated?: number
          source_name: string
          source_url?: string | null
          started_at?: string
          status?: string
        }
        Update: {
          batch_id?: string
          error_log?: string | null
          finished_at?: string | null
          id?: string
          import_type?: string
          records_inserted?: number
          records_received?: number
          records_updated?: number
          source_name?: string
          source_url?: string | null
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      directory_articles: {
        Row: {
          article_type: Database["public"]["Enums"]["directory_article_type"]
          content: string | null
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_type?: Database["public"]["Enums"]["directory_article_type"]
          content?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          article_type?: Database["public"]["Enums"]["directory_article_type"]
          content?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      directory_companies: {
        Row: {
          activity_description: string | null
          address: string | null
          bar_member: boolean | null
          cbc_license_number: string | null
          cbc_license_type: string | null
          cbc_status: string | null
          cbc_supervised: boolean | null
          cifa_member: boolean | null
          city: string | null
          city_slug: string | null
          company_name: string
          created_at: string
          cysec_license_number: string | null
          cysec_license_type: string | null
          cysec_licensed: boolean | null
          cysec_status: string | null
          cystat_register_date: string | null
          icpac_registered: boolean | null
          id: string
          map_lat: number | null
          map_lng: number | null
          nace_code: string | null
          nace21_code: string | null
          nace21_description: string | null
          name_key: string | null
          organisation_status: string | null
          organisation_sub_type: string | null
          organisation_type: string | null
          registration_date: string | null
          registration_no: string | null
          regulatory_flags_updated_at: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          activity_description?: string | null
          address?: string | null
          bar_member?: boolean | null
          cbc_license_number?: string | null
          cbc_license_type?: string | null
          cbc_status?: string | null
          cbc_supervised?: boolean | null
          cifa_member?: boolean | null
          city?: string | null
          city_slug?: string | null
          company_name: string
          created_at?: string
          cysec_license_number?: string | null
          cysec_license_type?: string | null
          cysec_licensed?: boolean | null
          cysec_status?: string | null
          cystat_register_date?: string | null
          icpac_registered?: boolean | null
          id?: string
          map_lat?: number | null
          map_lng?: number | null
          nace_code?: string | null
          nace21_code?: string | null
          nace21_description?: string | null
          name_key?: never
          organisation_status?: string | null
          organisation_sub_type?: string | null
          organisation_type?: string | null
          registration_date?: string | null
          registration_no?: string | null
          regulatory_flags_updated_at?: string | null
          slug: string
        }
        Update: {
          activity_description?: string | null
          address?: string | null
          bar_member?: boolean | null
          cbc_license_number?: string | null
          cbc_license_type?: string | null
          cbc_status?: string | null
          cbc_supervised?: boolean | null
          cifa_member?: boolean | null
          city?: string | null
          city_slug?: string | null
          company_name?: string
          created_at?: string
          cysec_license_number?: string | null
          cysec_license_type?: string | null
          cysec_licensed?: boolean | null
          cysec_status?: string | null
          cystat_register_date?: string | null
          icpac_registered?: boolean | null
          id?: string
          map_lat?: number | null
          map_lng?: number | null
          nace_code?: string | null
          nace21_code?: string | null
          nace21_description?: string | null
          name_key?: never
          organisation_status?: string | null
          organisation_sub_type?: string | null
          organisation_type?: string | null
          registration_date?: string | null
          registration_no?: string | null
          regulatory_flags_updated_at?: string | null
          slug?: string
        }
        Relationships: []
      }
      econ_import_batches: {
        Row: {
          changed_rows: number
          id: string
          imported_at: string
          imported_by: string | null
          new_rows: number
          rejected_rows: number
          status: string
          total_rows: number
          unchanged_rows: number
          validation_report: Json | null
        }
        ComputedFields: never
        Insert: {
          changed_rows?: number
          id?: string
          imported_at?: string
          imported_by?: string | null
          new_rows?: number
          rejected_rows?: number
          status?: string
          total_rows?: number
          unchanged_rows?: number
          validation_report?: Json | null
        }
        Update: {
          changed_rows?: number
          id?: string
          imported_at?: string
          imported_by?: string | null
          new_rows?: number
          rejected_rows?: number
          status?: string
          total_rows?: number
          unchanged_rows?: number
          validation_report?: Json | null
        }
        Relationships: []
      }
      econ_indicators: {
        Row: {
          created_at: string
          frequency: string
          id: string
          import_batch_id: string | null
          period_date: string
          period_label: string
          series_code: string
          status: string
          updated_at: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          frequency: string
          id?: string
          import_batch_id?: string | null
          period_date: string
          period_label: string
          series_code: string
          status?: string
          updated_at?: string
          value?: number | null
        }
        Update: {
          created_at?: string
          frequency?: string
          id?: string
          import_batch_id?: string | null
          period_date?: string
          period_label?: string
          series_code?: string
          status?: string
          updated_at?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "econ_indicators_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "econ_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      econ_revisions: {
        Row: {
          approved_by: string | null
          changed_at: string
          decided_at: string | null
          id: string
          period_date: string
          previous_value: number | null
          replacement_value: number | null
          series_code: string
          source_batch_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          changed_at?: string
          decided_at?: string | null
          id?: string
          period_date: string
          previous_value?: number | null
          replacement_value?: number | null
          series_code: string
          source_batch_id?: string | null
          status?: string
        }
        Update: {
          approved_by?: string | null
          changed_at?: string
          decided_at?: string | null
          id?: string
          period_date?: string
          previous_value?: number | null
          replacement_value?: number | null
          series_code?: string
          source_batch_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "econ_revisions_source_batch_id_fkey"
            columns: ["source_batch_id"]
            isOneToOne: false
            referencedRelation: "econ_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_notes: {
        Row: {
          automated: boolean
          body: string
          created_at: string
          edition: string
          id: string
          model: string | null
          note_date: string
          status: string
          story_ids: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          automated?: boolean
          body: string
          created_at?: string
          edition: string
          id?: string
          model?: string | null
          note_date: string
          status?: string
          story_ids?: string[]
          title: string
        }
        Update: {
          automated?: boolean
          body?: string
          created_at?: string
          edition?: string
          id?: string
          model?: string | null
          note_date?: string
          status?: string
          story_ids?: string[]
          title?: string
        }
        Relationships: []
      }
      facebook_autopost_settings: {
        Row: {
          daily_limit: number
          enabled: boolean
          id: boolean
          last_error: string | null
          last_run_at: string | null
          page_id: string | null
          page_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          daily_limit?: number
          enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_run_at?: string | null
          page_id?: string | null
          page_name?: string | null
          updated_at?: string
        }
        Update: {
          daily_limit?: number
          enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_run_at?: string | null
          page_id?: string | null
          page_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      facebook_posts: {
        Row: {
          article_id: string
          created_at: string
          error: string | null
          fb_post_id: string | null
          id: string
          image_url: string | null
          page_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          error?: string | null
          fb_post_id?: string | null
          id?: string
          image_url?: string | null
          page_id: string
          status: string
        }
        Update: {
          article_id?: string
          created_at?: string
          error?: string | null
          fb_post_id?: string | null
          id?: string
          image_url?: string | null
          page_id?: string
          status?: string
        }
        Relationships: []
      }
      fatf_listings: {
        Row: {
          category: string
          country_code: string | null
          country_name: string
          created_at: string
          id: string
          release_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          country_code?: string | null
          country_name: string
          created_at?: string
          id?: string
          release_id: string
        }
        Update: {
          category?: string
          country_code?: string | null
          country_name?: string
          created_at?: string
          id?: string
          release_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fatf_listings_release_id_fkey"
            columns: ["release_id"]
            isOneToOne: false
            referencedRelation: "fatf_releases"
            referencedColumns: ["id"]
          },
        ]
      }
      fatf_releases: {
        Row: {
          call_for_action_url: string | null
          content_hash: string | null
          created_at: string
          fetched_at: string | null
          id: string
          increased_monitoring_url: string | null
          label: string
          notes: string | null
          release_date: string
          stated_removals: string[]
          status: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          call_for_action_url?: string | null
          content_hash?: string | null
          created_at?: string
          fetched_at?: string | null
          id?: string
          increased_monitoring_url?: string | null
          label: string
          notes?: string | null
          release_date: string
          stated_removals?: string[]
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          call_for_action_url?: string | null
          content_hash?: string | null
          created_at?: string
          fetched_at?: string | null
          id?: string
          increased_monitoring_url?: string | null
          label?: string
          notes?: string | null
          release_date?: string
          stated_removals?: string[]
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      featured_companies: {
        Row: {
          city: string | null
          company_name: string
          created_at: string
          directory_company_id: string | null
          featured_city_rank: number | null
          featured_reason: string | null
          id: string
          is_featured: boolean
          linkedin: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          company_name: string
          created_at?: string
          directory_company_id?: string | null
          featured_city_rank?: number | null
          featured_reason?: string | null
          id?: string
          is_featured?: boolean
          linkedin?: string | null
          website?: string | null
        }
        Update: {
          city?: string | null
          company_name?: string
          created_at?: string
          directory_company_id?: string | null
          featured_city_rank?: number | null
          featured_reason?: string | null
          id?: string
          is_featured?: boolean
          linkedin?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "featured_companies_directory_company_id_fkey"
            columns: ["directory_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_lit_findings: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          breakdown_dimension: string | null
          breakdown_group: string | null
          comparison_label: string | null
          comparison_value: number | null
          created_at: string
          id: string
          indicator: string
          notes: string | null
          page_ref: string | null
          published_year: number | null
          publisher: string
          sort_order: number
          source_url: string
          status: string
          survey: string
          survey_year: number
          unit: string
          updated_at: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          breakdown_dimension?: string | null
          breakdown_group?: string | null
          comparison_label?: string | null
          comparison_value?: number | null
          created_at?: string
          id?: string
          indicator: string
          notes?: string | null
          page_ref?: string | null
          published_year?: number | null
          publisher: string
          sort_order?: number
          source_url: string
          status?: string
          survey: string
          survey_year: number
          unit: string
          updated_at?: string
          value?: number | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          breakdown_dimension?: string | null
          breakdown_group?: string | null
          comparison_label?: string | null
          comparison_value?: number | null
          created_at?: string
          id?: string
          indicator?: string
          notes?: string | null
          page_ref?: string | null
          published_year?: number | null
          publisher?: string
          sort_order?: number
          source_url?: string
          status?: string
          survey?: string
          survey_year?: number
          unit?: string
          updated_at?: string
          value?: number | null
        }
        Relationships: []
      }
      funding_call_changes: {
        Row: {
          call_id: string
          change_kind: string
          created_at: string
          field: string | null
          id: string
          new_value: string | null
          old_value: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_url: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
          change_kind?: string
          created_at?: string
          field?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_url?: string | null
          status?: string
        }
        Update: {
          call_id?: string
          change_kind?: string
          created_at?: string
          field?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_url?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "funding_call_changes_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "funding_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      funding_call_sources: {
        Row: {
          call_id: string
          first_seen_at: string
          id: string
          kind: string
          language: string
          last_seen_at: string
          source_id: string | null
          title: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
          first_seen_at?: string
          id?: string
          kind?: string
          language?: string
          last_seen_at?: string
          source_id?: string | null
          title?: string | null
          url: string
        }
        Update: {
          call_id?: string
          first_seen_at?: string
          id?: string
          kind?: string
          language?: string
          last_seen_at?: string
          source_id?: string | null
          title?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "funding_call_sources_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "funding_calls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funding_call_sources_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "funding_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      funding_calls: {
        Row: {
          applicant_types: string[]
          application_url: string | null
          call_reference: string | null
          call_state: string
          cofunding_rate: string | null
          consortium_requirements: string | null
          created_at: string
          deadline_date: string | null
          deadline_note: string | null
          deadline_time: string | null
          dedupe_key: string
          documents: NonNullable<Json>
          edition: string[]
          editor_locked_fields: string[]
          eligibility_summary: string | null
          eligible_costs: string | null
          geography: string
          id: string
          ineligible_reason: string | null
          instrument_type: string
          is_preview: boolean
          issuer: string
          last_verified_at: string | null
          max_award_eur: number | null
          official_url: string
          opening_date: string | null
          origin: string
          programme: string | null
          programme_id: string | null
          raw: Json | null
          round: string | null
          sectors: string[]
          slug: string | null
          source_id: string | null
          status: string
          summary_el: string | null
          summary_en: string | null
          title_el: string | null
          title_en: string
          total_budget_eur: number | null
          updated_at: string
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          applicant_types?: string[]
          application_url?: string | null
          call_reference?: string | null
          call_state?: string
          cofunding_rate?: string | null
          consortium_requirements?: string | null
          created_at?: string
          deadline_date?: string | null
          deadline_note?: string | null
          deadline_time?: string | null
          dedupe_key: string
          documents?: NonNullable<Json>
          edition?: string[]
          editor_locked_fields?: string[]
          eligibility_summary?: string | null
          eligible_costs?: string | null
          geography?: string
          id?: string
          ineligible_reason?: string | null
          instrument_type?: string
          is_preview?: boolean
          issuer: string
          last_verified_at?: string | null
          max_award_eur?: number | null
          official_url: string
          opening_date?: string | null
          origin?: string
          programme?: string | null
          programme_id?: string | null
          raw?: Json | null
          round?: string | null
          sectors?: string[]
          slug?: string | null
          source_id?: string | null
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          title_el?: string | null
          title_en: string
          total_budget_eur?: number | null
          updated_at?: string
          verified_by?: string | null
        }
        Update: {
          applicant_types?: string[]
          application_url?: string | null
          call_reference?: string | null
          call_state?: string
          cofunding_rate?: string | null
          consortium_requirements?: string | null
          created_at?: string
          deadline_date?: string | null
          deadline_note?: string | null
          deadline_time?: string | null
          dedupe_key?: string
          documents?: NonNullable<Json>
          edition?: string[]
          editor_locked_fields?: string[]
          eligibility_summary?: string | null
          eligible_costs?: string | null
          geography?: string
          id?: string
          ineligible_reason?: string | null
          instrument_type?: string
          is_preview?: boolean
          issuer?: string
          last_verified_at?: string | null
          max_award_eur?: number | null
          official_url?: string
          opening_date?: string | null
          origin?: string
          programme?: string | null
          programme_id?: string | null
          raw?: Json | null
          round?: string | null
          sectors?: string[]
          slug?: string | null
          source_id?: string | null
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          title_el?: string | null
          title_en?: string
          total_budget_eur?: number | null
          updated_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funding_calls_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "funding_programmes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funding_calls_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "funding_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      funding_programmes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          issuer: string | null
          name_el: string | null
          name_en: string
          slug: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          issuer?: string | null
          name_el?: string | null
          name_en: string
          slug: string
          url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          issuer?: string | null
          name_el?: string | null
          name_en?: string
          slug?: string
          url?: string | null
        }
        Relationships: []
      }
      funding_sources: {
        Row: {
          check_interval_hours: number
          created_at: string
          default_sectors: string[]
          enabled: boolean
          id: string
          issuer: string
          items_found: number
          last_attempt_at: string | null
          last_error: string | null
          last_success_at: string | null
          method: string
          name: string
          notes: string | null
          reused_from: string | null
          slug: string
          status: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          check_interval_hours?: number
          created_at?: string
          default_sectors?: string[]
          enabled?: boolean
          id?: string
          issuer: string
          items_found?: number
          last_attempt_at?: string | null
          last_error?: string | null
          last_success_at?: string | null
          method?: string
          name: string
          notes?: string | null
          reused_from?: string | null
          slug: string
          status?: string
          updated_at?: string
          url: string
        }
        Update: {
          check_interval_hours?: number
          created_at?: string
          default_sectors?: string[]
          enabled?: boolean
          id?: string
          issuer?: string
          items_found?: number
          last_attempt_at?: string | null
          last_error?: string | null
          last_success_at?: string | null
          method?: string
          name?: string
          notes?: string | null
          reused_from?: string | null
          slug?: string
          status?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      gr_cpv_labels: {
        Row: {
          code: string
          label_el: string
          label_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          label_el: string
          label_en?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          label_el?: string
          label_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      gr_procurement_notices: {
        Row: {
          amends_reference: string | null
          authority_code: string | null
          authority_name: string | null
          authority_name_en: string | null
          authority_search: string | null
          authority_search_en: string | null
          cancelled: boolean
          contract_type: string | null
          cpv_codes: string[]
          cpv_labels: string[]
          currency: string | null
          deadline_at: string | null
          diavgeia_url: string | null
          first_seen_at: string
          focus: string[]
          id: string
          kind: string
          last_seen_at: string
          notice_type: string | null
          nuts_code: string | null
          nuts_label: string | null
          official_url: string
          procedure_type: string | null
          published_at: string | null
          reference_number: string
          search_text: string | null
          search_text_en: string | null
          signed_date: string | null
          source_updated_at: string | null
          superseded_by: string | null
          title: string
          title_en: string | null
          translated_at: string | null
          updated_at: string
          value_with_vat: number | null
          value_without_vat: number | null
          winners: string[]
        }
        ComputedFields: never
        Insert: {
          amends_reference?: string | null
          authority_code?: string | null
          authority_name?: string | null
          authority_name_en?: string | null
          authority_search?: never
          authority_search_en?: never
          cancelled?: boolean
          contract_type?: string | null
          cpv_codes?: string[]
          cpv_labels?: string[]
          currency?: string | null
          deadline_at?: string | null
          diavgeia_url?: string | null
          first_seen_at?: string
          focus?: string[]
          id?: string
          kind: string
          last_seen_at?: string
          notice_type?: string | null
          nuts_code?: string | null
          nuts_label?: string | null
          official_url: string
          procedure_type?: string | null
          published_at?: string | null
          reference_number: string
          search_text?: never
          search_text_en?: never
          signed_date?: string | null
          source_updated_at?: string | null
          superseded_by?: string | null
          title: string
          title_en?: string | null
          translated_at?: string | null
          updated_at?: string
          value_with_vat?: number | null
          value_without_vat?: number | null
          winners?: string[]
        }
        Update: {
          amends_reference?: string | null
          authority_code?: string | null
          authority_name?: string | null
          authority_name_en?: string | null
          authority_search?: never
          authority_search_en?: never
          cancelled?: boolean
          contract_type?: string | null
          cpv_codes?: string[]
          cpv_labels?: string[]
          currency?: string | null
          deadline_at?: string | null
          diavgeia_url?: string | null
          first_seen_at?: string
          focus?: string[]
          id?: string
          kind?: string
          last_seen_at?: string
          notice_type?: string | null
          nuts_code?: string | null
          nuts_label?: string | null
          official_url?: string
          procedure_type?: string | null
          published_at?: string | null
          reference_number?: string
          search_text?: never
          search_text_en?: never
          signed_date?: string | null
          source_updated_at?: string | null
          superseded_by?: string | null
          title?: string
          title_en?: string | null
          translated_at?: string | null
          updated_at?: string
          value_with_vat?: number | null
          value_without_vat?: number | null
          winners?: string[]
        }
        Relationships: []
      }
      gr_procurement_saved_searches: {
        Row: {
          created_at: string
          daily_digest: boolean
          filters: NonNullable<Json>
          id: string
          last_notified_at: string | null
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_digest?: boolean
          filters?: NonNullable<Json>
          id?: string
          last_notified_at?: string | null
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_digest?: boolean
          filters?: NonNullable<Json>
          id?: string
          last_notified_at?: string | null
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      hs_sector_mapping: {
        Row: {
          display_order: number
          hs_code_prefix: string
          id: string
          is_active: boolean
          sector_group: string
          sector_name: string
        }
        ComputedFields: never
        Insert: {
          display_order?: number
          hs_code_prefix: string
          id?: string
          is_active?: boolean
          sector_group: string
          sector_name: string
        }
        Update: {
          display_order?: number
          hs_code_prefix?: string
          id?: string
          is_active?: boolean
          sector_group?: string
          sector_name?: string
        }
        Relationships: []
      }
      indexnow_submissions: {
        Row: {
          status_code: number | null
          submitted_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          status_code?: number | null
          submitted_at?: string
          url: string
        }
        Update: {
          status_code?: number | null
          submitted_at?: string
          url?: string
        }
        Relationships: []
      }
      industries: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      integrity_check_runs: {
        Row: {
          error: string | null
          finished_at: string | null
          id: string
          results: NonNullable<Json>
          started_at: string
          status: string
          trigger: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          finished_at?: string | null
          id?: string
          results?: NonNullable<Json>
          started_at?: string
          status?: string
          trigger?: string
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          id?: string
          results?: NonNullable<Json>
          started_at?: string
          status?: string
          trigger?: string
        }
        Relationships: []
      }
      integrity_source_health: {
        Row: {
          consecutive_failures: number
          last_attempt_at: string | null
          last_error: string | null
          last_found: number | null
          last_http_code: number | null
          last_status: string
          last_success_at: string | null
          manual_only: boolean
          slug: string
          updated_at: string
          url_override: string | null
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          last_attempt_at?: string | null
          last_error?: string | null
          last_found?: number | null
          last_http_code?: number | null
          last_status?: string
          last_success_at?: string | null
          manual_only?: boolean
          slug: string
          updated_at?: string
          url_override?: string | null
        }
        Update: {
          consecutive_failures?: number
          last_attempt_at?: string | null
          last_error?: string | null
          last_found?: number | null
          last_http_code?: number | null
          last_status?: string
          last_success_at?: string | null
          manual_only?: boolean
          slug?: string
          updated_at?: string
          url_override?: string | null
        }
        Relationships: []
      }
      integrity_source_updates: {
        Row: {
          article_ids: string[]
          audience: string[]
          canonical_url: string
          checked_at: string
          claim_status: string
          content_hash: string
          created_at: string
          id: string
          published_at: string | null
          publisher: string
          status: string
          summary: string | null
          title: string
          title_el: string | null
        }
        ComputedFields: never
        Insert: {
          article_ids?: string[]
          audience?: string[]
          canonical_url: string
          checked_at?: string
          claim_status?: string
          content_hash: string
          created_at?: string
          id?: string
          published_at?: string | null
          publisher: string
          status?: string
          summary?: string | null
          title: string
          title_el?: string | null
        }
        Update: {
          article_ids?: string[]
          audience?: string[]
          canonical_url?: string
          checked_at?: string
          claim_status?: string
          content_hash?: string
          created_at?: string
          id?: string
          published_at?: string | null
          publisher?: string
          status?: string
          summary?: string | null
          title?: string
          title_el?: string | null
        }
        Relationships: []
      }
      integrity_survey_findings: {
        Row: {
          geo: string
          id: string
          metric: string
          source_label: string
          source_url: string
          status: string
          survey: string
          survey_year: number
          value_pct: number | null
        }
        ComputedFields: never
        Insert: {
          geo: string
          id?: string
          metric: string
          source_label: string
          source_url: string
          status?: string
          survey: string
          survey_year: number
          value_pct?: number | null
        }
        Update: {
          geo?: string
          id?: string
          metric?: string
          source_label?: string
          source_url?: string
          status?: string
          survey?: string
          survey_year?: number
          value_pct?: number | null
        }
        Relationships: []
      }
      internal_secrets: {
        Row: {
          created_at: string
          name: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          value: string
        }
        Update: {
          created_at?: string
          name?: string
          value?: string
        }
        Relationships: []
      }
      job_article_blocks: {
        Row: {
          article_id: string
          created_at: string
          edition: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          edition: string
        }
        Update: {
          article_id?: string
          created_at?: string
          edition?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_article_blocks_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: true
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_article_blocks_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "job_editions"
            referencedColumns: ["edition"]
          },
        ]
      }
      job_categories: {
        Row: {
          active: boolean
          label_el: string
          label_en: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          label_el: string
          label_en: string
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          label_el?: string
          label_en?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      job_contacts: {
        Row: {
          email: string
          job_id: string
        }
        ComputedFields: never
        Insert: {
          email: string
          job_id: string
        }
        Update: {
          email?: string
          job_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_contacts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: true
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      job_credits: {
        Row: {
          created_at: string
          created_by: string | null
          edition: string
          employer_id: string
          expires_at: string | null
          featured: boolean
          id: string
          order_id: string | null
          purchased: number
          quantity: number
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          edition: string
          employer_id: string
          expires_at?: string | null
          featured?: boolean
          id?: string
          order_id?: string | null
          purchased: number
          quantity: number
          source: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          edition?: string
          employer_id?: string
          expires_at?: string | null
          featured?: boolean
          id?: string
          order_id?: string | null
          purchased?: number
          quantity?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_credits_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "job_editions"
            referencedColumns: ["edition"]
          },
          {
            foreignKeyName: "job_credits_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "job_employers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_credits_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "mp_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      job_editions: {
        Row: {
          edition: string
          latest_block_enabled: boolean
          public_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          edition: string
          latest_block_enabled?: boolean
          public_enabled?: boolean
          updated_at?: string
        }
        Update: {
          edition?: string
          latest_block_enabled?: boolean
          public_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      job_employer_users: {
        Row: {
          created_at: string
          email: string
          employer_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          employer_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          employer_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_employer_users_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "job_employers"
            referencedColumns: ["id"]
          },
        ]
      }
      job_employers: {
        Row: {
          created_at: string
          created_by: string | null
          directory_company_id: string | null
          id: string
          invited: boolean
          is_test: boolean
          name: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          directory_company_id?: string | null
          id?: string
          invited?: boolean
          is_test?: boolean
          name: string
          website?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          directory_company_id?: string | null
          id?: string
          invited?: boolean
          is_test?: boolean
          name?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_employers_directory_company_id_fkey"
            columns: ["directory_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_events: {
        Row: {
          day: string
          job_id: string
          kind: string
          viewer: string
        }
        ComputedFields: never
        Insert: {
          day?: string
          job_id: string
          kind: string
          viewer: string
        }
        Update: {
          day?: string
          job_id?: string
          kind?: string
          viewer?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_events_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      job_locations: {
        Row: {
          active: boolean
          edition: string
          label_el: string
          label_en: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          edition: string
          label_el: string
          label_en: string
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          edition?: string
          label_el?: string
          label_en?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_locations_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "job_editions"
            referencedColumns: ["edition"]
          },
        ]
      }
      job_notices: {
        Row: {
          created_at: string
          error: string | null
          id: string
          job_id: string
          kind: string
          note: string | null
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          job_id: string
          kind: string
          note?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          job_id?: string
          kind?: string
          note?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_notices_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      job_postings: {
        Row: {
          apply_url: string | null
          benefits: string | null
          benefits_tr: string | null
          category: string | null
          closed_at: string | null
          company_checked: boolean
          created_at: string
          created_by: string | null
          credit_id: string | null
          deadline: string | null
          description: string
          description_tr: string | null
          edition: string
          editor_note: string | null
          employer_id: string
          employment_type: string | null
          experience_level: string | null
          expires_at: string | null
          featured: boolean
          id: string
          is_test: boolean
          language: string
          link_checked: boolean
          location: string | null
          location_other: string | null
          logo_path: string | null
          pending_revision: Json | null
          published_at: string | null
          remote_eligibility: string | null
          requirements: string
          requirements_tr: string | null
          responsibilities: string
          responsibilities_tr: string | null
          revision_status: string | null
          salary_currency: string | null
          salary_max: number | null
          salary_min: number | null
          salary_period: string | null
          slug: string
          staff_entered: boolean
          status: string
          submitted_at: string | null
          summary: string | null
          summary_tr: string | null
          title: string
          title_tr: string | null
          updated_at: string
          work_arrangement: string | null
          job_card: Json | null
          job_state: string | null
        }
        ComputedFields: "job_card" | "job_state"
        Insert: {
          apply_url?: string | null
          benefits?: string | null
          benefits_tr?: string | null
          category?: string | null
          closed_at?: string | null
          company_checked?: boolean
          created_at?: string
          created_by?: string | null
          credit_id?: string | null
          deadline?: string | null
          description?: string
          description_tr?: string | null
          edition: string
          editor_note?: string | null
          employer_id: string
          employment_type?: string | null
          experience_level?: string | null
          expires_at?: string | null
          featured?: boolean
          id?: string
          is_test?: boolean
          language?: string
          link_checked?: boolean
          location?: string | null
          location_other?: string | null
          logo_path?: string | null
          pending_revision?: Json | null
          published_at?: string | null
          remote_eligibility?: string | null
          requirements?: string
          requirements_tr?: string | null
          responsibilities?: string
          responsibilities_tr?: string | null
          revision_status?: string | null
          salary_currency?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_period?: string | null
          slug?: string
          staff_entered?: boolean
          status?: string
          submitted_at?: string | null
          summary?: string | null
          summary_tr?: string | null
          title?: string
          title_tr?: string | null
          updated_at?: string
          work_arrangement?: string | null
        }
        Update: {
          apply_url?: string | null
          benefits?: string | null
          benefits_tr?: string | null
          category?: string | null
          closed_at?: string | null
          company_checked?: boolean
          created_at?: string
          created_by?: string | null
          credit_id?: string | null
          deadline?: string | null
          description?: string
          description_tr?: string | null
          edition?: string
          editor_note?: string | null
          employer_id?: string
          employment_type?: string | null
          experience_level?: string | null
          expires_at?: string | null
          featured?: boolean
          id?: string
          is_test?: boolean
          language?: string
          link_checked?: boolean
          location?: string | null
          location_other?: string | null
          logo_path?: string | null
          pending_revision?: Json | null
          published_at?: string | null
          remote_eligibility?: string | null
          requirements?: string
          requirements_tr?: string | null
          responsibilities?: string
          responsibilities_tr?: string | null
          revision_status?: string | null
          salary_currency?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_period?: string | null
          slug?: string
          staff_entered?: boolean
          status?: string
          submitted_at?: string | null
          summary?: string | null
          summary_tr?: string | null
          title?: string
          title_tr?: string | null
          updated_at?: string
          work_arrangement?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_postings_category_fkey"
            columns: ["category"]
            isOneToOne: false
            referencedRelation: "job_categories"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "job_postings_credit_id_fkey"
            columns: ["credit_id"]
            isOneToOne: false
            referencedRelation: "job_credits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_postings_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "job_editions"
            referencedColumns: ["edition"]
          },
          {
            foreignKeyName: "job_postings_edition_location_fkey"
            columns: ["edition", "location"]
            isOneToOne: false
            referencedRelation: "job_locations"
            referencedColumns: ["edition", "slug"]
          },
          {
            foreignKeyName: "job_postings_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "job_employers"
            referencedColumns: ["id"]
          },
        ]
      }
      job_products: {
        Row: {
          active: boolean
          edition: string
          kind: string
          price_cents: number | null
          quantity: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          edition: string
          kind: string
          price_cents?: number | null
          quantity: number
        }
        Update: {
          active?: boolean
          edition?: string
          kind?: string
          price_cents?: number | null
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_products_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "job_editions"
            referencedColumns: ["edition"]
          },
        ]
      }
      job_status_history: {
        Row: {
          action: string
          actor_id: string | null
          actor_role: string
          created_at: string
          from_status: string | null
          id: string
          job_id: string
          reason: string | null
          to_status: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_role: string
          created_at?: string
          from_status?: string | null
          id?: string
          job_id: string
          reason?: string | null
          to_status: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_role?: string
          created_at?: string
          from_status?: string | null
          id?: string
          job_id?: string
          reason?: string | null
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_status_history_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      kyb_reports: {
        Row: {
          amount_eur: number | null
          buyer_company: string | null
          buyer_email: string
          buyer_name: string | null
          company_id: string | null
          company_name: string
          company_reg_number: string | null
          created_at: string | null
          generated_at: string | null
          id: string
          paid_at: string | null
          report_data: Json | null
          report_url: string | null
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_eur?: number | null
          buyer_company?: string | null
          buyer_email: string
          buyer_name?: string | null
          company_id?: string | null
          company_name: string
          company_reg_number?: string | null
          created_at?: string | null
          generated_at?: string | null
          id?: string
          paid_at?: string | null
          report_data?: Json | null
          report_url?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_eur?: number | null
          buyer_company?: string | null
          buyer_email?: string
          buyer_name?: string | null
          company_id?: string | null
          company_name?: string
          company_reg_number?: string | null
          created_at?: string | null
          generated_at?: string | null
          id?: string
          paid_at?: string | null
          report_data?: Json | null
          report_url?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kyb_reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      linkedin_autopost_settings: {
        Row: {
          daily_limit: number
          enabled: boolean
          executive_briefs_enabled: boolean
          id: boolean
          last_error: string | null
          last_run_at: string | null
          organization_name: string | null
          organization_urn: string | null
          updated_at: string
          weekly_carousels_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          daily_limit?: number
          enabled?: boolean
          executive_briefs_enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_run_at?: string | null
          organization_name?: string | null
          organization_urn?: string | null
          updated_at?: string
          weekly_carousels_enabled?: boolean
        }
        Update: {
          daily_limit?: number
          enabled?: boolean
          executive_briefs_enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_run_at?: string | null
          organization_name?: string | null
          organization_urn?: string | null
          updated_at?: string
          weekly_carousels_enabled?: boolean
        }
        Relationships: []
      }
      linkedin_executive_briefs: {
        Row: {
          carousel_fingerprint: string | null
          carousel_snapshot: Json | null
          created_at: string
          document_urn: string | null
          error: string | null
          id: string
          kind: string
          local_date: string
          message: string
          organization_urn: string
          post_id: string | null
          source_ids: string[]
          status: string
        }
        ComputedFields: never
        Insert: {
          carousel_fingerprint?: string | null
          carousel_snapshot?: Json | null
          created_at?: string
          document_urn?: string | null
          error?: string | null
          id?: string
          kind: string
          local_date: string
          message: string
          organization_urn: string
          post_id?: string | null
          source_ids: string[]
          status?: string
        }
        Update: {
          carousel_fingerprint?: string | null
          carousel_snapshot?: Json | null
          created_at?: string
          document_urn?: string | null
          error?: string | null
          id?: string
          kind?: string
          local_date?: string
          message?: string
          organization_urn?: string
          post_id?: string | null
          source_ids?: string[]
          status?: string
        }
        Relationships: []
      }
      linkedin_posts: {
        Row: {
          article_id: string
          created_at: string
          error: string | null
          id: string
          image_url: string | null
          li_post_id: string | null
          organization_urn: string
          status: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          error?: string | null
          id?: string
          image_url?: string | null
          li_post_id?: string | null
          organization_urn: string
          status?: string
        }
        Update: {
          article_id?: string
          created_at?: string
          error?: string | null
          id?: string
          image_url?: string | null
          li_post_id?: string | null
          organization_urn?: string
          status?: string
        }
        Relationships: []
      }
      locations: {
        Row: {
          country: string
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      market_quotes: {
        Row: {
          active: boolean
          category: string
          change_pct: number
          currency: string
          display_order: number
          last_error: string | null
          last_error_at: string | null
          name: string
          source: string | null
          symbol: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          change_pct?: number
          currency?: string
          display_order?: number
          last_error?: string | null
          last_error_at?: string | null
          name: string
          source?: string | null
          symbol: string
          updated_at?: string
          value: number
        }
        Update: {
          active?: boolean
          category?: string
          change_pct?: number
          currency?: string
          display_order?: number
          last_error?: string | null
          last_error_at?: string | null
          name?: string
          source?: string | null
          symbol?: string
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      mastercard_resources: {
        Row: {
          applications: string[]
          attribution: string | null
          category: string
          created_at: string
          geography: string | null
          id: string
          industries: string[]
          kind: string
          licence_note: string | null
          published_on: string | null
          publisher: string
          sort_order: number
          source_url: string
          status: string
          summary: string | null
          summary_el: string | null
          title: string
          title_el: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applications?: string[]
          attribution?: string | null
          category?: string
          created_at?: string
          geography?: string | null
          id?: string
          industries?: string[]
          kind?: string
          licence_note?: string | null
          published_on?: string | null
          publisher?: string
          sort_order?: number
          source_url: string
          status?: string
          summary?: string | null
          summary_el?: string | null
          title: string
          title_el?: string | null
          updated_at?: string
        }
        Update: {
          applications?: string[]
          attribution?: string | null
          category?: string
          created_at?: string
          geography?: string | null
          id?: string
          industries?: string[]
          kind?: string
          licence_note?: string | null
          published_on?: string | null
          publisher?: string
          sort_order?: number
          source_url?: string
          status?: string
          summary?: string | null
          summary_el?: string | null
          title?: string
          title_el?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      match_review_queue: {
        Row: {
          candidate_id: string | null
          candidate_label: string | null
          candidate_type: string | null
          confidence: number | null
          created_at: string
          extracted_name: string
          id: string
          kind: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          source_table: string
          status: string
        }
        ComputedFields: never
        Insert: {
          candidate_id?: string | null
          candidate_label?: string | null
          candidate_type?: string | null
          confidence?: number | null
          created_at?: string
          extracted_name: string
          id?: string
          kind: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          source_table: string
          status?: string
        }
        Update: {
          candidate_id?: string | null
          candidate_label?: string | null
          candidate_type?: string | null
          confidence?: number | null
          created_at?: string
          extracted_name?: string
          id?: string
          kind?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          source_table?: string
          status?: string
        }
        Relationships: []
      }
      mp_article_packages: {
        Row: {
          active: boolean
          credits: number
          name: string
          price_cents: number
          price_id: string
          sort_order: number
          valid_days: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          credits: number
          name: string
          price_cents: number
          price_id: string
          sort_order?: number
          valid_days: number
        }
        Update: {
          active?: boolean
          credits?: number
          name?: string
          price_cents?: number
          price_id?: string
          sort_order?: number
          valid_days?: number
        }
        Relationships: []
      }
      mp_articles: {
        Row: {
          body: string
          category: string | null
          cna_article_id: string | null
          company_key: string | null
          company_name: string | null
          cover_caption: string | null
          cover_credit: string | null
          cover_url: string | null
          created_at: string
          edition: string
          editor_notes: string | null
          environment: string
          extra_images: NonNullable<Json>
          headline: string
          id: string
          language: string
          links: NonNullable<Json>
          lot_id: string | null
          press_contact: string | null
          publish_at: string | null
          sponsored_content_id: string | null
          status: string
          submission_type: string
          submitted_at: string | null
          submitter_domain: string | null
          summary: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string | null
          cna_article_id?: string | null
          company_key?: string | null
          company_name?: string | null
          cover_caption?: string | null
          cover_credit?: string | null
          cover_url?: string | null
          created_at?: string
          edition?: string
          editor_notes?: string | null
          environment?: string
          extra_images?: NonNullable<Json>
          headline?: string
          id?: string
          language?: string
          links?: NonNullable<Json>
          lot_id?: string | null
          press_contact?: string | null
          publish_at?: string | null
          sponsored_content_id?: string | null
          status?: string
          submission_type?: string
          submitted_at?: string | null
          submitter_domain?: string | null
          summary?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          category?: string | null
          cna_article_id?: string | null
          company_key?: string | null
          company_name?: string | null
          cover_caption?: string | null
          cover_credit?: string | null
          cover_url?: string | null
          created_at?: string
          edition?: string
          editor_notes?: string | null
          environment?: string
          extra_images?: NonNullable<Json>
          headline?: string
          id?: string
          language?: string
          links?: NonNullable<Json>
          lot_id?: string | null
          press_contact?: string | null
          publish_at?: string | null
          sponsored_content_id?: string | null
          status?: string
          submission_type?: string
          submitted_at?: string | null
          submitter_domain?: string | null
          summary?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_articles_cna_article_id_fkey"
            columns: ["cna_article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mp_articles_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "mp_credit_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mp_articles_sponsored_content_id_fkey"
            columns: ["sponsored_content_id"]
            isOneToOne: false
            referencedRelation: "sponsored_content"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_banner_bookings: {
        Row: {
          banner_placement_id: string | null
          created_at: string
          edition: string
          hold_expires_at: string | null
          id: string
          month: string
          order_id: string
          placement_id: string
          slot_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banner_placement_id?: string | null
          created_at?: string
          edition: string
          hold_expires_at?: string | null
          id?: string
          month: string
          order_id: string
          placement_id: string
          slot_id: string
          status?: string
          user_id: string
        }
        Update: {
          banner_placement_id?: string | null
          created_at?: string
          edition?: string
          hold_expires_at?: string | null
          id?: string
          month?: string
          order_id?: string
          placement_id?: string
          slot_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_banner_bookings_banner_placement_id_fkey"
            columns: ["banner_placement_id"]
            isOneToOne: false
            referencedRelation: "banner_placements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mp_banner_bookings_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "mp_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mp_banner_bookings_placement_id_fkey"
            columns: ["placement_id"]
            isOneToOne: false
            referencedRelation: "mp_banner_placements"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_banner_placements: {
        Row: {
          active: boolean
          capacity: number
          description: string | null
          desktop_size: string
          id: string
          max_kb: number
          mobile_size: string
          name: string
          price_all_cents: number
          price_id_all: string
          price_id_one: string
          price_one_cents: number
          rotation: string
          slots: NonNullable<Json>
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          capacity?: number
          description?: string | null
          desktop_size: string
          id: string
          max_kb?: number
          mobile_size: string
          name: string
          price_all_cents: number
          price_id_all: string
          price_id_one: string
          price_one_cents: number
          rotation?: string
          slots: NonNullable<Json>
          sort_order?: number
        }
        Update: {
          active?: boolean
          capacity?: number
          description?: string | null
          desktop_size?: string
          id?: string
          max_kb?: number
          mobile_size?: string
          name?: string
          price_all_cents?: number
          price_id_all?: string
          price_id_one?: string
          price_one_cents?: number
          rotation?: string
          slots?: NonNullable<Json>
          sort_order?: number
        }
        Relationships: []
      }
      mp_creatives: {
        Row: {
          alt_text: string
          created_at: string
          desktop_url: string
          destination_url: string
          editor_notes: string | null
          id: string
          mobile_url: string
          order_id: string
          reviewed_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alt_text: string
          created_at?: string
          desktop_url: string
          destination_url: string
          editor_notes?: string | null
          id?: string
          mobile_url: string
          order_id: string
          reviewed_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          alt_text?: string
          created_at?: string
          desktop_url?: string
          destination_url?: string
          editor_notes?: string | null
          id?: string
          mobile_url?: string
          order_id?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_creatives_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "mp_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_credit_lots: {
        Row: {
          created_at: string
          credits: number
          environment: string
          expires_at: string
          id: string
          order_id: string
          purchased_credits: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits: number
          environment: string
          expires_at: string
          id?: string
          order_id: string
          purchased_credits?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          credits?: number
          environment?: string
          expires_at?: string
          id?: string
          order_id?: string
          purchased_credits?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_credit_lots_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "mp_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_orders: {
        Row: {
          amount_cents: number
          checkout_group_id: string | null
          created_at: string
          description: string
          environment: string
          id: string
          job_edition: string | null
          job_employer_id: string | null
          job_kind: string | null
          job_quantity: number | null
          kind: string
          paid_at: string | null
          price_id: string
          status: string
          stripe_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          checkout_group_id?: string | null
          created_at?: string
          description: string
          environment?: string
          id?: string
          job_edition?: string | null
          job_employer_id?: string | null
          job_kind?: string | null
          job_quantity?: number | null
          kind: string
          paid_at?: string | null
          price_id: string
          status?: string
          stripe_session_id?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          checkout_group_id?: string | null
          created_at?: string
          description?: string
          environment?: string
          id?: string
          job_edition?: string | null
          job_employer_id?: string | null
          job_kind?: string | null
          job_quantity?: number | null
          kind?: string
          paid_at?: string | null
          price_id?: string
          status?: string
          stripe_session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_orders_job_employer_id_fkey"
            columns: ["job_employer_id"]
            isOneToOne: false
            referencedRelation: "job_employers"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_settings: {
        Row: {
          categories: string[]
          creative_deadline_business_days: number
          hold_minutes: number
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categories?: string[]
          creative_deadline_business_days?: number
          hold_minutes?: number
          id?: boolean
          updated_at?: string
        }
        Update: {
          categories?: string[]
          creative_deadline_business_days?: number
          hold_minutes?: number
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      news_clippings: {
        Row: {
          article_id: string
          assessed_at: string | null
          assessment_error: string | null
          assessment_status: string
          corrected_at: string | null
          created_at: string
          id: string
          list_id: string
          matched_keywords: string[]
          override_reason: string | null
          override_tone: string | null
          prominence: string
          reason_el: string | null
          reason_en: string | null
          tone: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          assessed_at?: string | null
          assessment_error?: string | null
          assessment_status?: string
          corrected_at?: string | null
          created_at?: string
          id?: string
          list_id: string
          matched_keywords: string[]
          override_reason?: string | null
          override_tone?: string | null
          prominence: string
          reason_el?: string | null
          reason_en?: string | null
          tone?: string | null
        }
        Update: {
          article_id?: string
          assessed_at?: string | null
          assessment_error?: string | null
          assessment_status?: string
          corrected_at?: string | null
          created_at?: string
          id?: string
          list_id?: string
          matched_keywords?: string[]
          override_reason?: string | null
          override_tone?: string | null
          prominence?: string
          reason_el?: string | null
          reason_en?: string | null
          tone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "news_clippings_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_clippings_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "clipping_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      news_entity_links: {
        Row: {
          article_id: string
          confidence: number | null
          created_at: string
          entity_id: string
          entity_label: string | null
          entity_type: string
          id: string
          match_method: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          confidence?: number | null
          created_at?: string
          entity_id: string
          entity_label?: string | null
          entity_type: string
          id?: string
          match_method?: string | null
          status?: string
        }
        Update: {
          article_id?: string
          confidence?: number | null
          created_at?: string
          entity_id?: string
          entity_label?: string | null
          entity_type?: string
          id?: string
          match_method?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_entity_links_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "cna_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          company: string | null
          confirmed_at: string | null
          created_at: string
          email: string
          frequency: string
          id: string
          is_active: boolean
          job_title: string | null
          name: string | null
          updated_at: string
          verticals: string[]
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          confirmed_at?: string | null
          created_at?: string
          email: string
          frequency?: string
          id?: string
          is_active?: boolean
          job_title?: string | null
          name?: string | null
          updated_at?: string
          verticals?: string[]
        }
        Update: {
          company?: string | null
          confirmed_at?: string | null
          created_at?: string
          email?: string
          frequency?: string
          id?: string
          is_active?: boolean
          job_title?: string | null
          name?: string | null
          updated_at?: string
          verticals?: string[]
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          href: string | null
          id: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          href?: string | null
          id?: string
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          href?: string | null
          id?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      open_data_sources: {
        Row: {
          alert_reason: string | null
          alert_state: string
          alerted_at: string | null
          check_frequency: string
          created_at: string
          dashboard_path: string | null
          discovered_resources: NonNullable<Json>
          enabled: boolean
          format: string | null
          id: string
          last_checked_at: string | null
          last_error: string | null
          last_success_at: string | null
          latest_period: string | null
          licence: string | null
          max_period_lag_months: number | null
          max_staleness_days: number | null
          module: string
          portal_url: string | null
          publisher: string
          records_imported: number | null
          slug: string
          status: string
          title_el: string | null
          title_en: string
          updated_at: string
          upstream_url: string | null
        }
        ComputedFields: never
        Insert: {
          alert_reason?: string | null
          alert_state?: string
          alerted_at?: string | null
          check_frequency?: string
          created_at?: string
          dashboard_path?: string | null
          discovered_resources?: NonNullable<Json>
          enabled?: boolean
          format?: string | null
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_success_at?: string | null
          latest_period?: string | null
          licence?: string | null
          max_period_lag_months?: number | null
          max_staleness_days?: number | null
          module?: string
          portal_url?: string | null
          publisher: string
          records_imported?: number | null
          slug: string
          status?: string
          title_el?: string | null
          title_en: string
          updated_at?: string
          upstream_url?: string | null
        }
        Update: {
          alert_reason?: string | null
          alert_state?: string
          alerted_at?: string | null
          check_frequency?: string
          created_at?: string
          dashboard_path?: string | null
          discovered_resources?: NonNullable<Json>
          enabled?: boolean
          format?: string | null
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_success_at?: string | null
          latest_period?: string | null
          licence?: string | null
          max_period_lag_months?: number | null
          max_staleness_days?: number | null
          module?: string
          portal_url?: string | null
          publisher?: string
          records_imported?: number | null
          slug?: string
          status?: string
          title_el?: string | null
          title_en?: string
          updated_at?: string
          upstream_url?: string | null
        }
        Relationships: []
      }
      opportunity_notices: {
        Row: {
          buyer: string | null
          country: string | null
          cpv_codes: string[]
          created_at: string
          currency: string | null
          deadline_at: string | null
          id: string
          notice_type: string | null
          official_url: string
          origin: string
          published_at: string | null
          reference: string
          source: string
          status: string
          title: string
          title_el: string | null
          title_en: string | null
          updated_at: string
          value_eur: number | null
        }
        ComputedFields: never
        Insert: {
          buyer?: string | null
          country?: string | null
          cpv_codes?: string[]
          created_at?: string
          currency?: string | null
          deadline_at?: string | null
          id?: string
          notice_type?: string | null
          official_url: string
          origin?: string
          published_at?: string | null
          reference: string
          source: string
          status?: string
          title: string
          title_el?: string | null
          title_en?: string | null
          updated_at?: string
          value_eur?: number | null
        }
        Update: {
          buyer?: string | null
          country?: string | null
          cpv_codes?: string[]
          created_at?: string
          currency?: string | null
          deadline_at?: string | null
          id?: string
          notice_type?: string | null
          official_url?: string
          origin?: string
          published_at?: string | null
          reference?: string
          source?: string
          status?: string
          title?: string
          title_el?: string | null
          title_en?: string | null
          updated_at?: string
          value_eur?: number | null
        }
        Relationships: []
      }
      organisations: {
        Row: {
          country: string
          created_at: string
          description_el: string | null
          description_en: string | null
          directory_company_id: string | null
          id: string
          is_public: boolean
          kind: string
          name_el: string | null
          name_en: string
          official_links: NonNullable<Json>
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          description_el?: string | null
          description_en?: string | null
          directory_company_id?: string | null
          id?: string
          is_public?: boolean
          kind?: string
          name_el?: string | null
          name_en: string
          official_links?: NonNullable<Json>
          slug: string
          updated_at?: string
        }
        Update: {
          country?: string
          created_at?: string
          description_el?: string | null
          description_en?: string | null
          directory_company_id?: string | null
          id?: string
          is_public?: boolean
          kind?: string
          name_el?: string | null
          name_en?: string
          official_links?: NonNullable<Json>
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      people: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          is_whoiswho: boolean
          name: string
          name_el: string | null
          photo: string | null
          slug: string
          title: string | null
          updated_at: string
          verified_at: string | null
          whoiswho_quote: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          is_whoiswho?: boolean
          name: string
          name_el?: string | null
          photo?: string | null
          slug: string
          title?: string | null
          updated_at?: string
          verified_at?: string | null
          whoiswho_quote?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          is_whoiswho?: boolean
          name?: string
          name_el?: string | null
          photo?: string | null
          slug?: string
          title?: string | null
          updated_at?: string
          verified_at?: string | null
          whoiswho_quote?: string | null
        }
        Relationships: []
      }
      private_demo_content: {
        Row: {
          content: NonNullable<Json>
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          slug: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company: string | null
          country: string | null
          created_at: string
          display_name: string | null
          id: string
          job_title: string | null
          tier: Database["public"]["Enums"]["user_tier"]
          updated_at: string
          user_id: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          job_title?: string | null
          tier?: Database["public"]["Enums"]["user_tier"]
          updated_at?: string
          user_id: string
          vat_number?: string | null
        }
        Update: {
          avatar_url?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          job_title?: string | null
          tier?: Database["public"]["Enums"]["user_tier"]
          updated_at?: string
          user_id?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      raw_trade_imports: {
        Row: {
          batch_id: string | null
          country_code: string | null
          country_name: string | null
          hs_code: string | null
          hs_description: string | null
          id: string
          import_value_eur: number
          imported_at: string
          month: number
          period_label: string | null
          quantity: number | null
          source_dataset_code: string | null
          source_dataset_name: string | null
          source_url: string | null
          unit: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          country_code?: string | null
          country_name?: string | null
          hs_code?: string | null
          hs_description?: string | null
          id?: string
          import_value_eur?: number
          imported_at?: string
          month: number
          period_label?: string | null
          quantity?: number | null
          source_dataset_code?: string | null
          source_dataset_name?: string | null
          source_url?: string | null
          unit?: string | null
          year: number
        }
        Update: {
          batch_id?: string | null
          country_code?: string | null
          country_name?: string | null
          hs_code?: string | null
          hs_description?: string | null
          id?: string
          import_value_eur?: number
          imported_at?: string
          month?: number
          period_label?: string | null
          quantity?: number | null
          source_dataset_code?: string | null
          source_dataset_name?: string | null
          source_url?: string | null
          unit?: string | null
          year?: number
        }
        Relationships: []
      }
      re_districts: {
        Row: {
          aliases: string[]
          code: string
          name_el: string
          name_en: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          code: string
          name_el: string
          name_en: string
          slug: string
        }
        Update: {
          aliases?: string[]
          code?: string
          name_el?: string
          name_en?: string
          slug?: string
        }
        Relationships: []
      }
      re_import_batches: {
        Row: {
          changed_rows: number
          file_checksum: string | null
          filename: string | null
          id: string
          imported_at: string
          imported_by: string | null
          new_rows: number
          rejected_rows: number
          source_id: string | null
          status: string
          total_rows: number
          unchanged_rows: number
          valid_rows: number
          validation_report: Json | null
        }
        ComputedFields: never
        Insert: {
          changed_rows?: number
          file_checksum?: string | null
          filename?: string | null
          id?: string
          imported_at?: string
          imported_by?: string | null
          new_rows?: number
          rejected_rows?: number
          source_id?: string | null
          status?: string
          total_rows?: number
          unchanged_rows?: number
          valid_rows?: number
          validation_report?: Json | null
        }
        Update: {
          changed_rows?: number
          file_checksum?: string | null
          filename?: string | null
          id?: string
          imported_at?: string
          imported_by?: string | null
          new_rows?: number
          rejected_rows?: number
          source_id?: string | null
          status?: string
          total_rows?: number
          unchanged_rows?: number
          valid_rows?: number
          validation_report?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "re_import_batches_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "re_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      re_revisions: {
        Row: {
          approved_by: string | null
          changed_at: string
          changed_by: string | null
          dataset_type: string
          decided_at: string | null
          district_code: string
          id: string
          period_date: string
          previous_values: Json | null
          reason: string | null
          replacement_values: NonNullable<Json>
          source_batch_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          changed_at?: string
          changed_by?: string | null
          dataset_type: string
          decided_at?: string | null
          district_code: string
          id?: string
          period_date: string
          previous_values?: Json | null
          reason?: string | null
          replacement_values: NonNullable<Json>
          source_batch_id?: string | null
          status?: string
        }
        Update: {
          approved_by?: string | null
          changed_at?: string
          changed_by?: string | null
          dataset_type?: string
          decided_at?: string | null
          district_code?: string
          id?: string
          period_date?: string
          previous_values?: Json | null
          reason?: string | null
          replacement_values?: NonNullable<Json>
          source_batch_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "re_revisions_source_batch_id_fkey"
            columns: ["source_batch_id"]
            isOneToOne: false
            referencedRelation: "re_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      re_sale_contracts: {
        Row: {
          contract_count: number | null
          created_at: string
          district_code: string
          id: string
          import_batch_id: string | null
          month: number
          period_date: string
          source_id: string | null
          status: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          contract_count?: number | null
          created_at?: string
          district_code: string
          id?: string
          import_batch_id?: string | null
          month: number
          period_date: string
          source_id?: string | null
          status?: string
          updated_at?: string
          year: number
        }
        Update: {
          contract_count?: number | null
          created_at?: string
          district_code?: string
          id?: string
          import_batch_id?: string | null
          month?: number
          period_date?: string
          source_id?: string | null
          status?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "re_sale_contracts_district_code_fkey"
            columns: ["district_code"]
            isOneToOne: false
            referencedRelation: "re_districts"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "re_sale_contracts_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "re_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "re_sale_contracts_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "re_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      re_sources: {
        Row: {
          created_at: string
          dataset_type: string
          id: string
          last_checked_at: string | null
          last_error: string | null
          last_successful_import_at: string | null
          latest_reporting_period: string | null
          licence: string | null
          next_check_at: string | null
          official_dataset_url: string
          publisher: string
          resource_urls: NonNullable<Json>
          source_name_el: string
          source_name_en: string
          status: string
          update_frequency: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dataset_type: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_successful_import_at?: string | null
          latest_reporting_period?: string | null
          licence?: string | null
          next_check_at?: string | null
          official_dataset_url: string
          publisher: string
          resource_urls?: NonNullable<Json>
          source_name_el: string
          source_name_en: string
          status?: string
          update_frequency?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dataset_type?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_successful_import_at?: string | null
          latest_reporting_period?: string | null
          licence?: string | null
          next_check_at?: string | null
          official_dataset_url?: string
          publisher?: string
          resource_urls?: NonNullable<Json>
          source_name_el?: string
          source_name_en?: string
          status?: string
          update_frequency?: string
          updated_at?: string
        }
        Relationships: []
      }
      re_transfers: {
        Row: {
          accepted_value_eur: number | null
          created_at: string
          declared_value_eur: number | null
          district_code: string
          id: string
          import_batch_id: string | null
          month: number
          parcel_count: number | null
          period_date: string
          source_id: string | null
          status: string
          transfer_cases: number | null
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          accepted_value_eur?: number | null
          created_at?: string
          declared_value_eur?: number | null
          district_code: string
          id?: string
          import_batch_id?: string | null
          month: number
          parcel_count?: number | null
          period_date: string
          source_id?: string | null
          status?: string
          transfer_cases?: number | null
          updated_at?: string
          year: number
        }
        Update: {
          accepted_value_eur?: number | null
          created_at?: string
          declared_value_eur?: number | null
          district_code?: string
          id?: string
          import_batch_id?: string | null
          month?: number
          parcel_count?: number | null
          period_date?: string
          source_id?: string | null
          status?: string
          transfer_cases?: number | null
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "re_transfers_district_code_fkey"
            columns: ["district_code"]
            isOneToOne: false
            referencedRelation: "re_districts"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "re_transfers_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "re_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "re_transfers_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "re_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      registrar_addresses: {
        Row: {
          address_seq_no: string
          city: string | null
          seen_run: string
        }
        ComputedFields: never
        Insert: {
          address_seq_no: string
          city?: string | null
          seen_run: string
        }
        Update: {
          address_seq_no?: string
          city?: string | null
          seen_run?: string
        }
        Relationships: []
      }
      registrar_companies: {
        Row: {
          address_seq_no: string | null
          company_name: string
          reg_num: number
          registration_date: string | null
          registration_no: string
          seen_run: string
          status: string
          status_date: string | null
          status_source: string
          sub_type: string | null
        }
        ComputedFields: never
        Insert: {
          address_seq_no?: string | null
          company_name: string
          reg_num: number
          registration_date?: string | null
          registration_no: string
          seen_run: string
          status: string
          status_date?: string | null
          status_source: string
          sub_type?: string | null
        }
        Update: {
          address_seq_no?: string | null
          company_name?: string
          reg_num?: number
          registration_date?: string | null
          registration_no?: string
          seen_run?: string
          status?: string
          status_date?: string | null
          status_source?: string
          sub_type?: string | null
        }
        Relationships: []
      }
      registrar_import_runs: {
        Row: {
          added: number
          addresses_modified: string | null
          addresses_size: number | null
          apply_cursor: number
          byte_offset: number
          cities_filled: number
          companies_modified: string | null
          companies_size: number | null
          error: string | null
          finished_at: string | null
          id: string
          phase: string
          skipped_rows: number
          staged_addresses: number
          staged_companies: number
          started_at: string
          status: string
          status_changed: number
          unknown_statuses: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          added?: number
          addresses_modified?: string | null
          addresses_size?: number | null
          apply_cursor?: number
          byte_offset?: number
          cities_filled?: number
          companies_modified?: string | null
          companies_size?: number | null
          error?: string | null
          finished_at?: string | null
          id?: string
          phase?: string
          skipped_rows?: number
          staged_addresses?: number
          staged_companies?: number
          started_at?: string
          status?: string
          status_changed?: number
          unknown_statuses?: number
          updated_at?: string
        }
        Update: {
          added?: number
          addresses_modified?: string | null
          addresses_size?: number | null
          apply_cursor?: number
          byte_offset?: number
          cities_filled?: number
          companies_modified?: string | null
          companies_size?: number | null
          error?: string | null
          finished_at?: string | null
          id?: string
          phase?: string
          skipped_rows?: number
          staged_addresses?: number
          staged_companies?: number
          started_at?: string
          status?: string
          status_changed?: number
          unknown_statuses?: number
          updated_at?: string
        }
        Relationships: []
      }
      regulated_entities: {
        Row: {
          address: string | null
          contact_email: string | null
          created_at: string | null
          entity_name: string
          id: string
          last_seen_at: string | null
          lei: string | null
          license_date: string | null
          license_number: string | null
          license_type: string | null
          match_confidence: number | null
          match_method: string | null
          matched_company_id: string | null
          raw_data: Json | null
          registration_no: string | null
          source: string
          source_list: string | null
          source_url: string | null
          status: string | null
          updated_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_email?: string | null
          created_at?: string | null
          entity_name: string
          id?: string
          last_seen_at?: string | null
          lei?: string | null
          license_date?: string | null
          license_number?: string | null
          license_type?: string | null
          match_confidence?: number | null
          match_method?: string | null
          matched_company_id?: string | null
          raw_data?: Json | null
          registration_no?: string | null
          source: string
          source_list?: string | null
          source_url?: string | null
          status?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          contact_email?: string | null
          created_at?: string | null
          entity_name?: string
          id?: string
          last_seen_at?: string | null
          lei?: string | null
          license_date?: string | null
          license_number?: string | null
          license_type?: string | null
          match_confidence?: number | null
          match_method?: string | null
          matched_company_id?: string | null
          raw_data?: Json | null
          registration_no?: string | null
          source?: string
          source_list?: string | null
          source_url?: string | null
          status?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "regulated_entities_matched_company_id_fkey"
            columns: ["matched_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      regulations: {
        Row: {
          active: boolean
          applies_to: string[]
          created_at: string
          description: string
          effective_date: string
          hub_section: string
          icon: string
          id: string
          impact: string
          key_body: string
          name: string
          sort_order: number
          status: string
          status_color: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          applies_to?: string[]
          created_at?: string
          description: string
          effective_date: string
          hub_section?: string
          icon?: string
          id?: string
          impact: string
          key_body: string
          name: string
          sort_order?: number
          status?: string
          status_color?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          applies_to?: string[]
          created_at?: string
          description?: string
          effective_date?: string
          hub_section?: string
          icon?: string
          id?: string
          impact?: string
          key_body?: string
          name?: string
          sort_order?: number
          status?: string
          status_color?: string
          updated_at?: string
        }
        Relationships: []
      }
      regulatory_calendar: {
        Row: {
          active: boolean
          category: string
          created_at: string
          date_label: string
          event: string
          generated_at: string
          id: string
          sort_date: string | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          created_at?: string
          date_label: string
          event: string
          generated_at?: string
          id?: string
          sort_date?: string | null
          source_url?: string | null
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          date_label?: string
          event?: string
          generated_at?: string
          id?: string
          sort_date?: string | null
          source_url?: string | null
        }
        Relationships: []
      }
      regulatory_records: {
        Row: {
          created_at: string
          decision_date: string | null
          details: string | null
          directory_company_id: string | null
          entity_name: string
          id: string
          license_number: string | null
          record_type: string
          regulator: string
          source_url: string | null
          status: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision_date?: string | null
          details?: string | null
          directory_company_id?: string | null
          entity_name: string
          id?: string
          license_number?: string | null
          record_type: string
          regulator?: string
          source_url?: string | null
          status?: string
          title?: string | null
        }
        Update: {
          created_at?: string
          decision_date?: string | null
          details?: string | null
          directory_company_id?: string | null
          entity_name?: string
          id?: string
          license_number?: string | null
          record_type?: string
          regulator?: string
          source_url?: string | null
          status?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_records_directory_company_id_fkey"
            columns: ["directory_company_id"]
            isOneToOne: false
            referencedRelation: "directory_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      relationships: {
        Row: {
          company_id: string
          created_at: string
          ended_at: string | null
          id: string
          is_current: boolean
          person_id: string
          role: string
          role_type: string | null
          source_url: string | null
          started_at: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          ended_at?: string | null
          id?: string
          is_current?: boolean
          person_id: string
          role: string
          role_type?: string | null
          source_url?: string | null
          started_at?: string | null
          verified_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          ended_at?: string | null
          id?: string
          is_current?: boolean
          person_id?: string
          role?: string
          role_type?: string | null
          source_url?: string | null
          started_at?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "relationships_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relationships_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          api_reference: string | null
          company_id: string
          created_at: string
          id: string
          price: number
          report_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_reference?: string | null
          company_id: string
          created_at?: string
          id?: string
          price?: number
          report_type?: string
          updated_at?: string
        }
        Update: {
          api_reference?: string | null
          company_id?: string
          created_at?: string
          id?: string
          price?: number
          report_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          category: string
          content: string | null
          cover_image: string | null
          created_at: string
          description: string | null
          download_url: string | null
          featured: boolean
          id: string
          is_published: boolean
          resource_type: string
          reviewed_at: string | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string | null
          download_url?: string | null
          featured?: boolean
          id?: string
          is_published?: boolean
          resource_type?: string
          reviewed_at?: string | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string | null
          download_url?: string | null
          featured?: boolean
          id?: string
          is_published?: boolean
          resource_type?: string
          reviewed_at?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_items: {
        Row: {
          created_at: string
          id: string
          item_data: Json | null
          item_id: string
          item_title: string | null
          item_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_data?: Json | null
          item_id: string
          item_title?: string | null
          item_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_data?: Json | null
          item_id?: string
          item_title?: string | null
          item_type?: string
          user_id?: string
        }
        Relationships: []
      }
      section_sponsors: {
        Row: {
          active: boolean
          created_at: string
          id: string
          label: string
          logo_url: string | null
          section_key: string
          sort_order: number
          sponsor_name: string
          sponsor_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string
          logo_url?: string | null
          section_key: string
          sort_order?: number
          sponsor_name: string
          sponsor_url: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string
          logo_url?: string | null
          section_key?: string
          sort_order?: number
          sponsor_name?: string
          sponsor_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_compliance_posts: {
        Row: {
          created_at: string
          error: string | null
          id: string
          image_url: string | null
          item_id: string
          message: string | null
          platform: string
          post_id: string | null
          slot: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          image_url?: string | null
          item_id: string
          message?: string | null
          platform: string
          post_id?: string | null
          slot: string
          status?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          image_url?: string | null
          item_id?: string
          message?: string | null
          platform?: string
          post_id?: string | null
          slot?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_compliance_posts_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "compliance_items"
            referencedColumns: ["id"]
          },
        ]
      }
      social_data_posts: {
        Row: {
          created_at: string
          error: string | null
          fingerprint: string
          id: string
          message: string | null
          platform: string
          post_id: string | null
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          fingerprint: string
          id?: string
          message?: string | null
          platform: string
          post_id?: string | null
          status?: string
          topic: string
        }
        Update: {
          created_at?: string
          error?: string | null
          fingerprint?: string
          id?: string
          message?: string | null
          platform?: string
          post_id?: string | null
          status?: string
          topic?: string
        }
        Relationships: []
      }
      sponsored_content: {
        Row: {
          active: boolean
          category: string
          content: string | null
          created_at: string
          href: string
          id: string
          image_url: string | null
          publish_at: string | null
          sort_order: number
          sponsor_name: string
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          content?: string | null
          created_at?: string
          href?: string
          id?: string
          image_url?: string | null
          publish_at?: string | null
          sort_order?: number
          sponsor_name: string
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          content?: string | null
          created_at?: string
          href?: string
          id?: string
          image_url?: string | null
          publish_at?: string | null
          sort_order?: number
          sponsor_name?: string
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      stat_datasets: {
        Row: {
          category: string
          code: string
          created_at: string
          dataset_code: string
          decimals: number
          description: string | null
          enabled: boolean
          filters: NonNullable<Json>
          frequency: string
          geos: string[]
          higher_is_better: boolean | null
          id: string
          last_checked_at: string | null
          last_error: string | null
          last_success_at: string | null
          latest_period: string | null
          refresh_hours: number
          since_period: string
          sort_order: number
          source: string
          source_label: string | null
          source_updated_at: string | null
          status: string
          title_el: string | null
          title_en: string
          unit_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          dataset_code: string
          decimals?: number
          description?: string | null
          enabled?: boolean
          filters?: NonNullable<Json>
          frequency: string
          geos?: string[]
          higher_is_better?: boolean | null
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_success_at?: string | null
          latest_period?: string | null
          refresh_hours?: number
          since_period: string
          sort_order?: number
          source?: string
          source_label?: string | null
          source_updated_at?: string | null
          status?: string
          title_el?: string | null
          title_en: string
          unit_label: string
          updated_at?: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          dataset_code?: string
          decimals?: number
          description?: string | null
          enabled?: boolean
          filters?: NonNullable<Json>
          frequency?: string
          geos?: string[]
          higher_is_better?: boolean | null
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_success_at?: string | null
          latest_period?: string | null
          refresh_hours?: number
          since_period?: string
          sort_order?: number
          source?: string
          source_label?: string | null
          source_updated_at?: string | null
          status?: string
          title_el?: string | null
          title_en?: string
          unit_label?: string
          updated_at?: string
        }
        Relationships: []
      }
      stat_import_jobs: {
        Row: {
          changed_rows: number
          datasets_checked: number
          datasets_skipped: number
          finished_at: string | null
          id: string
          new_rows: number
          rejected_rows: number
          report: NonNullable<Json>
          started_at: string
          status: string
          trigger: string
          triggered_by: string | null
          unchanged_rows: number
        }
        ComputedFields: never
        Insert: {
          changed_rows?: number
          datasets_checked?: number
          datasets_skipped?: number
          finished_at?: string | null
          id?: string
          new_rows?: number
          rejected_rows?: number
          report?: NonNullable<Json>
          started_at?: string
          status?: string
          trigger?: string
          triggered_by?: string | null
          unchanged_rows?: number
        }
        Update: {
          changed_rows?: number
          datasets_checked?: number
          datasets_skipped?: number
          finished_at?: string | null
          id?: string
          new_rows?: number
          rejected_rows?: number
          report?: NonNullable<Json>
          started_at?: string
          status?: string
          trigger?: string
          triggered_by?: string | null
          unchanged_rows?: number
        }
        Relationships: []
      }
      stat_observations: {
        Row: {
          created_at: string
          dataset_id: string
          geo: string
          id: string
          import_job_id: string | null
          period: string
          period_date: string
          retrieved_at: string
          source_updated_at: string | null
          status: string
          status_flag: string | null
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dataset_id: string
          geo: string
          id?: string
          import_job_id?: string | null
          period: string
          period_date: string
          retrieved_at?: string
          source_updated_at?: string | null
          status?: string
          status_flag?: string | null
          updated_at?: string
          value: number
        }
        Update: {
          created_at?: string
          dataset_id?: string
          geo?: string
          id?: string
          import_job_id?: string | null
          period?: string
          period_date?: string
          retrieved_at?: string
          source_updated_at?: string | null
          status?: string
          status_flag?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "stat_observations_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "stat_datasets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stat_observations_import_job_id_fkey"
            columns: ["import_job_id"]
            isOneToOne: false
            referencedRelation: "stat_import_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      stat_revisions: {
        Row: {
          created_at: string
          dataset_id: string
          decided_at: string | null
          decided_by: string | null
          geo: string
          id: string
          import_job_id: string | null
          period: string
          previous_flag: string | null
          previous_value: number | null
          replacement_flag: string | null
          replacement_value: number
          source_updated_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dataset_id: string
          decided_at?: string | null
          decided_by?: string | null
          geo: string
          id?: string
          import_job_id?: string | null
          period: string
          previous_flag?: string | null
          previous_value?: number | null
          replacement_flag?: string | null
          replacement_value: number
          source_updated_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          dataset_id?: string
          decided_at?: string | null
          decided_by?: string | null
          geo?: string
          id?: string
          import_job_id?: string | null
          period?: string
          previous_flag?: string | null
          previous_value?: number | null
          replacement_flag?: string | null
          replacement_value?: number
          source_updated_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "stat_revisions_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "stat_datasets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stat_revisions_import_job_id_fkey"
            columns: ["import_job_id"]
            isOneToOne: false
            referencedRelation: "stat_import_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_follows: {
        Row: {
          created_at: string
          id: string
          topic_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          topic_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          topic_key?: string
          user_id?: string
        }
        Relationships: []
      }
      tour_destinations: {
        Row: {
          aliases: string[]
          created_at: string
          districts: string[]
          id: string
          image_credit: string | null
          image_rights: string | null
          image_url: string | null
          intro_el: string | null
          intro_en: string | null
          kind: string
          name_el: string | null
          name_en: string
          parent_id: string | null
          slug: string
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          created_at?: string
          districts?: string[]
          id?: string
          image_credit?: string | null
          image_rights?: string | null
          image_url?: string | null
          intro_el?: string | null
          intro_en?: string | null
          kind?: string
          name_el?: string | null
          name_en: string
          parent_id?: string | null
          slug: string
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Update: {
          aliases?: string[]
          created_at?: string
          districts?: string[]
          id?: string
          image_credit?: string | null
          image_rights?: string | null
          image_url?: string | null
          intro_el?: string | null
          intro_en?: string | null
          kind?: string
          name_el?: string | null
          name_en?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_destinations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "tour_destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_event_editions: {
        Row: {
          created_at: string
          editor_notes: string | null
          end_date: string | null
          id: string
          label: string
          label_el: string | null
          last_verified_at: string | null
          listing_id: string
          opening_hours: string | null
          opening_hours_el: string | null
          programme: string | null
          programme_el: string | null
          source_url: string | null
          start_date: string | null
          status: string
          updated_at: string
          visitor_info: string | null
          visitor_info_el: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          editor_notes?: string | null
          end_date?: string | null
          id?: string
          label: string
          label_el?: string | null
          last_verified_at?: string | null
          listing_id: string
          opening_hours?: string | null
          opening_hours_el?: string | null
          programme?: string | null
          programme_el?: string | null
          source_url?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
          visitor_info?: string | null
          visitor_info_el?: string | null
        }
        Update: {
          created_at?: string
          editor_notes?: string | null
          end_date?: string | null
          id?: string
          label?: string
          label_el?: string | null
          last_verified_at?: string | null
          listing_id?: string
          opening_hours?: string | null
          opening_hours_el?: string | null
          programme?: string | null
          programme_el?: string | null
          source_url?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
          visitor_info?: string | null
          visitor_info_el?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tour_event_editions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_listing_destinations: {
        Row: {
          destination_id: string
          listing_id: string
        }
        ComputedFields: never
        Insert: {
          destination_id: string
          listing_id: string
        }
        Update: {
          destination_id?: string
          listing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_listing_destinations_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "tour_destinations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_listing_destinations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_listing_links: {
        Row: {
          created_at: string
          from_listing_id: string
          relation: string
          sort_order: number
          to_listing_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_listing_id: string
          relation?: string
          sort_order?: number
          to_listing_id: string
        }
        Update: {
          created_at?: string
          from_listing_id?: string
          relation?: string
          sort_order?: number
          to_listing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_listing_links_from_listing_id_fkey"
            columns: ["from_listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_listing_links_to_listing_id_fkey"
            columns: ["to_listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_listings: {
        Row: {
          accessibility: string | null
          accessibility_el: string | null
          address: string | null
          address_el: string | null
          admission: string | null
          admission_el: string | null
          aliases: string[]
          av_equipment: string | null
          av_equipment_el: string | null
          booking_url: string | null
          brochure_url: string | null
          business_phone: string | null
          category: string
          catering: string | null
          catering_el: string | null
          coords_verified: boolean
          cover_url: string | null
          created_at: string
          directory_company_id: string | null
          district: string | null
          editor_notes: string | null
          facilities: string | null
          facilities_el: string | null
          id: string
          last_verified_at: string | null
          lat: number | null
          lng: number | null
          locality: string | null
          locality_el: string | null
          logo_url: string | null
          name_el: string | null
          name_en: string
          official_url: string | null
          opening_hours: string | null
          opening_hours_el: string | null
          operating_status: string | null
          parking: string | null
          parking_el: string | null
          plan_code: string
          plan_expires_at: string | null
          quote_enabled: boolean
          slug: string
          source_id: string | null
          source_url: string | null
          status: string
          summary_el: string | null
          summary_en: string | null
          updated_at: string
          venue_type: string | null
          verified_fields: string[]
        }
        ComputedFields: never
        Insert: {
          accessibility?: string | null
          accessibility_el?: string | null
          address?: string | null
          address_el?: string | null
          admission?: string | null
          admission_el?: string | null
          aliases?: string[]
          av_equipment?: string | null
          av_equipment_el?: string | null
          booking_url?: string | null
          brochure_url?: string | null
          business_phone?: string | null
          category: string
          catering?: string | null
          catering_el?: string | null
          coords_verified?: boolean
          cover_url?: string | null
          created_at?: string
          directory_company_id?: string | null
          district?: string | null
          editor_notes?: string | null
          facilities?: string | null
          facilities_el?: string | null
          id?: string
          last_verified_at?: string | null
          lat?: number | null
          lng?: number | null
          locality?: string | null
          locality_el?: string | null
          logo_url?: string | null
          name_el?: string | null
          name_en: string
          official_url?: string | null
          opening_hours?: string | null
          opening_hours_el?: string | null
          operating_status?: string | null
          parking?: string | null
          parking_el?: string | null
          plan_code?: string
          plan_expires_at?: string | null
          quote_enabled?: boolean
          slug: string
          source_id?: string | null
          source_url?: string | null
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          updated_at?: string
          venue_type?: string | null
          verified_fields?: string[]
        }
        Update: {
          accessibility?: string | null
          accessibility_el?: string | null
          address?: string | null
          address_el?: string | null
          admission?: string | null
          admission_el?: string | null
          aliases?: string[]
          av_equipment?: string | null
          av_equipment_el?: string | null
          booking_url?: string | null
          brochure_url?: string | null
          business_phone?: string | null
          category?: string
          catering?: string | null
          catering_el?: string | null
          coords_verified?: boolean
          cover_url?: string | null
          created_at?: string
          directory_company_id?: string | null
          district?: string | null
          editor_notes?: string | null
          facilities?: string | null
          facilities_el?: string | null
          id?: string
          last_verified_at?: string | null
          lat?: number | null
          lng?: number | null
          locality?: string | null
          locality_el?: string | null
          logo_url?: string | null
          name_el?: string | null
          name_en?: string
          official_url?: string | null
          opening_hours?: string | null
          opening_hours_el?: string | null
          operating_status?: string | null
          parking?: string | null
          parking_el?: string | null
          plan_code?: string
          plan_expires_at?: string | null
          quote_enabled?: boolean
          slug?: string
          source_id?: string | null
          source_url?: string | null
          status?: string
          summary_el?: string | null
          summary_en?: string | null
          updated_at?: string
          venue_type?: string | null
          verified_fields?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "tour_listings_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "tour_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_photos: {
        Row: {
          created_at: string
          credit: string
          id: string
          listing_id: string
          rights: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit: string
          id?: string
          listing_id: string
          rights: string
          sort_order?: number
          url: string
        }
        Update: {
          created_at?: string
          credit?: string
          id?: string
          listing_id?: string
          rights?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_sources: {
        Row: {
          created_at: string
          id: string
          last_checked_at: string | null
          name: string
          notes: string | null
          scope: string | null
          status: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_checked_at?: string | null
          name: string
          notes?: string | null
          scope?: string | null
          status?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          last_checked_at?: string | null
          name?: string
          notes?: string | null
          scope?: string | null
          status?: string
          url?: string
        }
        Relationships: []
      }
      tour_venue_contacts: {
        Row: {
          email: string
          listing_id: string
          notes: string | null
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          listing_id: string
          notes?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          email?: string
          listing_id?: string
          notes?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tour_venue_contacts_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_venue_rooms: {
        Row: {
          area_sqm: number | null
          banquet: number | null
          boardroom: number | null
          classroom: number | null
          cocktail: number | null
          created_at: string
          id: string
          listing_id: string
          name: string
          name_el: string | null
          sort_order: number
          theatre: number | null
          u_shape: number | null
        }
        ComputedFields: never
        Insert: {
          area_sqm?: number | null
          banquet?: number | null
          boardroom?: number | null
          classroom?: number | null
          cocktail?: number | null
          created_at?: string
          id?: string
          listing_id: string
          name: string
          name_el?: string | null
          sort_order?: number
          theatre?: number | null
          u_shape?: number | null
        }
        Update: {
          area_sqm?: number | null
          banquet?: number | null
          boardroom?: number | null
          classroom?: number | null
          cocktail?: number | null
          created_at?: string
          id?: string
          listing_id?: string
          name?: string
          name_el?: string | null
          sort_order?: number
          theatre?: number | null
          u_shape?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tour_venue_rooms_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tourism_arrivals_monthly: {
        Row: {
          arrivals: number | null
          country_code: string
          country_label: string
          created_at: string
          id: string
          import_batch_id: string | null
          kind: string
          month: number
          period_date: string
          region: string | null
          status: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          arrivals?: number | null
          country_code: string
          country_label: string
          created_at?: string
          id?: string
          import_batch_id?: string | null
          kind?: string
          month: number
          period_date: string
          region?: string | null
          status?: string
          updated_at?: string
          year: number
        }
        Update: {
          arrivals?: number | null
          country_code?: string
          country_label?: string
          created_at?: string
          id?: string
          import_batch_id?: string | null
          kind?: string
          month?: number
          period_date?: string
          region?: string | null
          status?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "tourism_arrivals_monthly_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "tourism_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      tourism_import_batches: {
        Row: {
          changed_rows: number
          id: string
          imported_at: string
          imported_by: string | null
          new_rows: number
          rejected_rows: number
          source_slug: string
          status: string
          total_rows: number
          unchanged_rows: number
          validation_report: Json | null
        }
        ComputedFields: never
        Insert: {
          changed_rows?: number
          id?: string
          imported_at?: string
          imported_by?: string | null
          new_rows?: number
          rejected_rows?: number
          source_slug: string
          status?: string
          total_rows?: number
          unchanged_rows?: number
          validation_report?: Json | null
        }
        Update: {
          changed_rows?: number
          id?: string
          imported_at?: string
          imported_by?: string | null
          new_rows?: number
          rejected_rows?: number
          source_slug?: string
          status?: string
          total_rows?: number
          unchanged_rows?: number
          validation_report?: Json | null
        }
        Relationships: []
      }
      tourism_revisions: {
        Row: {
          approved_by: string | null
          changed_at: string
          country_code: string
          decided_at: string | null
          id: string
          period_date: string
          previous_value: number | null
          replacement_value: number | null
          source_batch_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          changed_at?: string
          country_code: string
          decided_at?: string | null
          id?: string
          period_date: string
          previous_value?: number | null
          replacement_value?: number | null
          source_batch_id?: string | null
          status?: string
        }
        Update: {
          approved_by?: string | null
          changed_at?: string
          country_code?: string
          decided_at?: string | null
          id?: string
          period_date?: string
          previous_value?: number | null
          replacement_value?: number | null
          source_batch_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "tourism_revisions_source_batch_id_fkey"
            columns: ["source_batch_id"]
            isOneToOne: false
            referencedRelation: "tourism_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_ai_insights: {
        Row: {
          created_at: string
          date_month: string
          id: string
          insight_type: string
          is_published: boolean
          summary_text: string
          supporting_metrics_json: Json | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_month: string
          id?: string
          insight_type: string
          is_published?: boolean
          summary_text: string
          supporting_metrics_json?: Json | null
          title: string
        }
        Update: {
          created_at?: string
          date_month?: string
          id?: string
          insight_type?: string
          is_published?: boolean
          summary_text?: string
          supporting_metrics_json?: Json | null
          title?: string
        }
        Relationships: []
      }
      trade_countries: {
        Row: {
          country_code: string
          country_name: string
          eu_member: boolean
          id: string
          priority_country: boolean
          region_name: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          country_name: string
          eu_member?: boolean
          id?: string
          priority_country?: boolean
          region_name?: string | null
          slug: string
        }
        Update: {
          country_code?: string
          country_name?: string
          eu_member?: boolean
          id?: string
          priority_country?: boolean
          region_name?: string | null
          slug?: string
        }
        Relationships: []
      }
      trade_country_monthly: {
        Row: {
          country_id: string | null
          country_share_pct: number | null
          created_at: string
          date_month: string
          id: string
          month: number
          rank_position: number | null
          total_imports_eur: number
          year: number
        }
        ComputedFields: never
        Insert: {
          country_id?: string | null
          country_share_pct?: number | null
          created_at?: string
          date_month: string
          id?: string
          month: number
          rank_position?: number | null
          total_imports_eur?: number
          year: number
        }
        Update: {
          country_id?: string | null
          country_share_pct?: number | null
          created_at?: string
          date_month?: string
          id?: string
          month?: number
          rank_position?: number | null
          total_imports_eur?: number
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "trade_country_monthly_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "trade_countries"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_imports_clean: {
        Row: {
          country_id: string | null
          created_at: string
          date_month: string
          hs_code: string | null
          hs_description: string | null
          id: string
          import_value_eur: number
          month: number
          period_label: string | null
          quantity: number | null
          raw_id: string | null
          sector_group: string | null
          sector_name: string | null
          unit: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          country_id?: string | null
          created_at?: string
          date_month: string
          hs_code?: string | null
          hs_description?: string | null
          id?: string
          import_value_eur?: number
          month: number
          period_label?: string | null
          quantity?: number | null
          raw_id?: string | null
          sector_group?: string | null
          sector_name?: string | null
          unit?: string | null
          year: number
        }
        Update: {
          country_id?: string | null
          created_at?: string
          date_month?: string
          hs_code?: string | null
          hs_description?: string | null
          id?: string
          import_value_eur?: number
          month?: number
          period_label?: string | null
          quantity?: number | null
          raw_id?: string | null
          sector_group?: string | null
          sector_name?: string | null
          unit?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "trade_imports_clean_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "trade_countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trade_imports_clean_raw_id_fkey"
            columns: ["raw_id"]
            isOneToOne: false
            referencedRelation: "raw_trade_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_kpi_snapshots: {
        Row: {
          created_at: string
          date_month: string
          eu_share_pct: number | null
          id: string
          import_concentration_pct: number | null
          mom_growth_pct: number | null
          non_eu_share_pct: number | null
          top_3_sectors_share_pct: number | null
          top_5_countries_share_pct: number | null
          top_import_country_id: string | null
          top_import_country_value_eur: number | null
          top_import_sector: string | null
          top_import_sector_value_eur: number | null
          total_imports_eur: number
          yoy_growth_pct: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_month: string
          eu_share_pct?: number | null
          id?: string
          import_concentration_pct?: number | null
          mom_growth_pct?: number | null
          non_eu_share_pct?: number | null
          top_3_sectors_share_pct?: number | null
          top_5_countries_share_pct?: number | null
          top_import_country_id?: string | null
          top_import_country_value_eur?: number | null
          top_import_sector?: string | null
          top_import_sector_value_eur?: number | null
          total_imports_eur?: number
          yoy_growth_pct?: number | null
        }
        Update: {
          created_at?: string
          date_month?: string
          eu_share_pct?: number | null
          id?: string
          import_concentration_pct?: number | null
          mom_growth_pct?: number | null
          non_eu_share_pct?: number | null
          top_3_sectors_share_pct?: number | null
          top_5_countries_share_pct?: number | null
          top_import_country_id?: string | null
          top_import_country_value_eur?: number | null
          top_import_sector?: string | null
          top_import_sector_value_eur?: number | null
          total_imports_eur?: number
          yoy_growth_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trade_kpi_snapshots_top_import_country_id_fkey"
            columns: ["top_import_country_id"]
            isOneToOne: false
            referencedRelation: "trade_countries"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_monthly_totals: {
        Row: {
          created_at: string
          date_month: string
          id: string
          mom_growth_pct: number | null
          month: number
          total_imports_eur: number
          year: number
          yoy_growth_pct: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_month: string
          id?: string
          mom_growth_pct?: number | null
          month: number
          total_imports_eur?: number
          year: number
          yoy_growth_pct?: number | null
        }
        Update: {
          created_at?: string
          date_month?: string
          id?: string
          mom_growth_pct?: number | null
          month?: number
          total_imports_eur?: number
          year?: number
          yoy_growth_pct?: number | null
        }
        Relationships: []
      }
      trade_sector_monthly: {
        Row: {
          created_at: string
          date_month: string
          id: string
          mom_growth_pct: number | null
          month: number
          rank_position: number | null
          sector_group: string | null
          sector_name: string
          sector_share_pct: number | null
          total_imports_eur: number
          year: number
          yoy_growth_pct: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_month: string
          id?: string
          mom_growth_pct?: number | null
          month: number
          rank_position?: number | null
          sector_group?: string | null
          sector_name: string
          sector_share_pct?: number | null
          total_imports_eur?: number
          year: number
          yoy_growth_pct?: number | null
        }
        Update: {
          created_at?: string
          date_month?: string
          id?: string
          mom_growth_pct?: number | null
          month?: number
          rank_position?: number | null
          sector_group?: string | null
          sector_name?: string
          sector_share_pct?: number | null
          total_imports_eur?: number
          year?: number
          yoy_growth_pct?: number | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          alert_types: string[]
          created_at: string
          digest_frequency: string
          id: string
          updated_at: string
          user_id: string
          verticals: string[]
        }
        ComputedFields: never
        Insert: {
          alert_types?: string[]
          created_at?: string
          digest_frequency?: string
          id?: string
          updated_at?: string
          user_id: string
          verticals?: string[]
        }
        Update: {
          alert_types?: string[]
          created_at?: string
          digest_frequency?: string
          id?: string
          updated_at?: string
          user_id?: string
          verticals?: string[]
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      venue_change_requests: {
        Row: {
          changes: NonNullable<Json>
          created_at: string
          id: string
          listing_id: string
          note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          listing_id: string
          note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          listing_id?: string
          note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_change_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_claims: {
        Row: {
          admin_notes: string | null
          attachments: string[]
          business_email: string
          created_at: string
          details: string | null
          id: string
          listing_id: string
          organisation: string | null
          rep_name: string
          rep_role: string | null
          request_type: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
          verification_method: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          attachments?: string[]
          business_email: string
          created_at?: string
          details?: string | null
          id?: string
          listing_id: string
          organisation?: string | null
          rep_name: string
          rep_role?: string | null
          request_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
          verification_method?: string | null
        }
        Update: {
          admin_notes?: string | null
          attachments?: string[]
          business_email?: string
          created_at?: string
          details?: string | null
          id?: string
          listing_id?: string
          organisation?: string | null
          rep_name?: string
          rep_role?: string | null
          request_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          verification_method?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venue_claims_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_import_batches: {
        Row: {
          created_by: string | null
          id: string
          imported_at: string
          notes: string | null
          source_date: string | null
          source_name: string
          source_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          id?: string
          imported_at?: string
          notes?: string | null
          source_date?: string | null
          source_name: string
          source_path?: string | null
        }
        Update: {
          created_by?: string | null
          id?: string
          imported_at?: string
          notes?: string | null
          source_date?: string | null
          source_name?: string
          source_path?: string | null
        }
        Relationships: []
      }
      venue_import_rows: {
        Row: {
          address: string | null
          batch_id: string
          created_at: string
          created_listing_id: string | null
          decided_at: string | null
          decision: string
          district: string | null
          id: string
          locality: string | null
          match_note: string | null
          match_status: string
          matched_listing_id: string | null
          name: string
          needs_verification: string[]
          phone: string | null
          raw: Json | null
          rooms: NonNullable<Json>
          source_page: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          batch_id: string
          created_at?: string
          created_listing_id?: string | null
          decided_at?: string | null
          decision?: string
          district?: string | null
          id?: string
          locality?: string | null
          match_note?: string | null
          match_status?: string
          matched_listing_id?: string | null
          name: string
          needs_verification?: string[]
          phone?: string | null
          raw?: Json | null
          rooms?: NonNullable<Json>
          source_page?: number | null
          website?: string | null
        }
        Update: {
          address?: string | null
          batch_id?: string
          created_at?: string
          created_listing_id?: string | null
          decided_at?: string | null
          decision?: string
          district?: string | null
          id?: string
          locality?: string | null
          match_note?: string | null
          match_status?: string
          matched_listing_id?: string | null
          name?: string
          needs_verification?: string[]
          phone?: string | null
          raw?: Json | null
          rooms?: NonNullable<Json>
          source_page?: number | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venue_import_rows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "venue_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_import_rows_created_listing_id_fkey"
            columns: ["created_listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_import_rows_matched_listing_id_fkey"
            columns: ["matched_listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_media: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          kind: string
          listing_id: string
          permission_confirmed: boolean
          public_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sort_order: number
          status: string
          storage_path: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          kind?: string
          listing_id: string
          permission_confirmed?: boolean
          public_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sort_order?: number
          status?: string
          storage_path: string
          user_id?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          kind?: string
          listing_id?: string
          permission_confirmed?: boolean
          public_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sort_order?: number
          status?: string
          storage_path?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venue_media_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_plans: {
        Row: {
          active: boolean
          allows_brochure: boolean
          allows_cover: boolean
          benefits_el: string[]
          benefits_en: string[]
          billing_interval: string | null
          code: string
          featured: boolean
          name_el: string | null
          name_en: string
          photo_limit: number
          price_eur: number | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          allows_brochure?: boolean
          allows_cover?: boolean
          benefits_el?: string[]
          benefits_en?: string[]
          billing_interval?: string | null
          code: string
          featured?: boolean
          name_el?: string | null
          name_en: string
          photo_limit?: number
          price_eur?: number | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          allows_brochure?: boolean
          allows_cover?: boolean
          benefits_el?: string[]
          benefits_en?: string[]
          billing_interval?: string | null
          code?: string
          featured?: boolean
          name_el?: string | null
          name_en?: string
          photo_limit?: number
          price_eur?: number | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      venue_quote_deliveries: {
        Row: {
          attempts: number
          last_error: string | null
          recipient_email: string
          request_id: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          last_error?: string | null
          recipient_email: string
          request_id: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          last_error?: string | null
          recipient_email?: string
          request_id?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_quote_deliveries_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "venue_quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_quote_requests: {
        Row: {
          av_requirements: string | null
          catering: string | null
          client_hash: string | null
          created_at: string
          delegate_count: number
          details: string | null
          email: string
          event_type: string
          full_name: string
          id: string
          language: string
          listing_id: string
          organisation: string
          preferred_dates: string
          request_key: string
          room_layout: string
          venue_name: string
        }
        ComputedFields: never
        Insert: {
          av_requirements?: string | null
          catering?: string | null
          client_hash?: string | null
          created_at?: string
          delegate_count: number
          details?: string | null
          email: string
          event_type: string
          full_name: string
          id?: string
          language?: string
          listing_id: string
          organisation: string
          preferred_dates: string
          request_key: string
          room_layout: string
          venue_name: string
        }
        Update: {
          av_requirements?: string | null
          catering?: string | null
          client_hash?: string | null
          created_at?: string
          delegate_count?: number
          details?: string | null
          email?: string
          event_type?: string
          full_name?: string
          id?: string
          language?: string
          listing_id?: string
          organisation?: string
          preferred_dates?: string
          request_key?: string
          room_layout?: string
          venue_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_quote_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_representatives: {
        Row: {
          claim_id: string | null
          id: string
          listing_id: string
          user_id: string
          verified_at: string
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          claim_id?: string | null
          id?: string
          listing_id: string
          user_id: string
          verified_at?: string
          verified_by?: string | null
        }
        Update: {
          claim_id?: string | null
          id?: string
          listing_id?: string
          user_id?: string
          verified_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venue_representatives_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "venue_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_representatives_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_request_history: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          detail: Json | null
          entity: string
          entity_id: string
          id: string
          listing_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          detail?: Json | null
          entity: string
          entity_id: string
          id?: string
          listing_id?: string | null
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          detail?: Json | null
          entity?: string
          entity_id?: string
          id?: string
          listing_id?: string | null
        }
        Relationships: []
      }
      venue_upgrade_requests: {
        Row: {
          admin_notes: string | null
          created_at: string
          id: string
          listing_id: string
          message: string | null
          payment_method: string | null
          payment_reference: string | null
          payment_status: string
          plan_code: string
          quoted_price_eur: number | null
          status: string
          term_end: string | null
          term_start: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          listing_id: string
          message?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          plan_code: string
          quoted_price_eur?: number | null
          status?: string
          term_end?: string | null
          term_start?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          listing_id?: string
          message?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          payment_status?: string
          plan_code?: string
          quoted_price_eur?: number | null
          status?: string
          term_end?: string | null
          term_start?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_upgrade_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "tour_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_upgrade_requests_plan_code_fkey"
            columns: ["plan_code"]
            isOneToOne: false
            referencedRelation: "venue_plans"
            referencedColumns: ["code"]
          },
        ]
      }
      x_autopost_settings: {
        Row: {
          daily_limit: number
          enabled: boolean
          id: boolean
          last_error: string | null
          last_run_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          daily_limit?: number
          enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_run_at?: string | null
          updated_at?: string
        }
        Update: {
          daily_limit?: number
          enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_run_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      x_posts: {
        Row: {
          article_id: string
          created_at: string
          error: string | null
          id: string
          status: string
          tweet_id: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          error?: string | null
          id?: string
          status?: string
          tweet_id?: string | null
        }
        Update: {
          article_id?: string
          created_at?: string
          error?: string | null
          id?: string
          status?: string
          tweet_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_company_register: {
        Args: { _after: number; _limit: number; _run: string }
        Returns: Json
      }
      claim_blog_draft: {
        Args: { p_topic: string; p_week: string }
        Returns: string
      }
      clipping_claim: {
        Args: { p_limit?: number }
        Returns: {
          article_id: string
          assessed_at: string | null
          assessment_error: string | null
          assessment_status: string
          corrected_at: string | null
          created_at: string
          id: string
          list_id: string
          matched_keywords: string[]
          override_reason: string | null
          override_tone: string | null
          prominence: string
          reason_el: string | null
          reason_en: string | null
          tone: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "news_clippings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      clipping_daily_reports: { Args: { p_day: string }; Returns: number }
      clipping_match_list: { Args: { p_list: string }; Returns: undefined }
      clipping_normalize: { Args: { t: string }; Returns: string }
      clipping_phrase: { Args: { k: string; t: string }; Returns: boolean }
      clipping_report: {
        Args: { p_from: string; p_list: string; p_to: string }
        Returns: Json
      }
      clipping_sync: {
        Args: { p_article?: string; p_list?: string }
        Returns: undefined
      }
      finish_blog_draft: {
        Args: {
          p_body: string
          p_summary: string
          p_title: string
          p_token: string
          p_topic: string
          p_week: string
        }
        Returns: string
      }
      generate_company_slug: {
        Args: { city: string; company_name: string }
        Returns: string
      }
      get_barometer_public: {
        Args: Record<PropertyKey, never>
        Returns: {
          chart: Json
          fieldwork_end: string
          fieldwork_start: string
          headline_el: string
          headline_en: string
          limitations_el: string
          limitations_en: string
          method_el: string
          method_en: string
          methodology_el: string
          methodology_en: string
          published_at: string
          recruitment_source: string
          research_credit: string
          responses: number
          slug: string
          summary_el: string
          summary_en: string
          title_el: string
          title_en: string
        }[]
      }
      get_certificate: {
        Args: { _code: string }
        Returns: {
          code: string
          company: string
          display_name: string
          issued_at: string
          lessons: number
          minutes: number
          programme_slug: string
          title_el: string
          title_en: string
        }[]
      }
      get_company_private: {
        Args: { _id: string }
        Returns: {
          address: string
          registration_date: string
        }[]
      }
      get_country_risk_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_country_risk_preview: {
        Args: Record<PropertyKey, never>
        Returns: {
          country_code: string
          country_name: string
          fatf_status: string
          id: string
          key_concerns: string[]
          region: string
          risk_level: string
          risk_score: number
        }[]
      }
      get_funding_preview: {
        Args: Record<PropertyKey, never>
        Returns: {
          application_url: string
          deadline_date: string
          deadline_time: string
          eligibility_summary: string
          instrument_type: string
          issuer: string
          official_url: string
          sectors: string[]
          slug: string
          title_el: string
          title_en: string
        }[]
      }
      get_lesson_body: {
        Args: { _lesson_id: string }
        Returns: {
          body_el: string
          body_en: string
        }[]
      }
      get_most_read_articles: {
        Args: { _limit?: number }
        Returns: {
          article_id: string
          image_url: string
          title: string
          vertical: string
          view_count: number
        }[]
      }
      get_oldest_companies: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          name: string
          registration_date: string
          slug: string
        }[]
      }
      get_programme_quiz: {
        Args: { _programme_id: string }
        Returns: {
          lesson_slug: string
          options_el: Json
          options_en: Json
          question_el: string
          question_en: string
          sort_order: number
        }[]
      }
      get_public_open_data_sources: {
        Args: Record<PropertyKey, never>
        Returns: {
          check_frequency: string
          dashboard_path: string
          format: string
          id: string
          latest_period: string
          licence: string
          module: string
          portal_url: string
          publisher: string
          title_el: string
          title_en: string
          upstream_url: string
        }[]
      }
      get_public_re_sources: {
        Args: Record<PropertyKey, never>
        Returns: {
          dataset_type: string
          last_successful_import_at: string
          latest_reporting_period: string
          official_dataset_url: string
        }[]
      }
      get_public_stat_datasets: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          code: string
          dataset_code: string
          decimals: number
          description: string
          frequency: string
          geos: string[]
          higher_is_better: boolean
          id: string
          last_success_at: string
          latest_period: string
          sort_order: number
          source: string
          source_label: string
          source_updated_at: string
          title_el: string
          title_en: string
          unit_label: string
        }[]
      }
      get_rankings: { Args: Record<PropertyKey, never>; Returns: Json }
      has_company_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_premium_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_company_email: { Args: { _email: string }; Returns: boolean }
      is_venue_rep: { Args: { _listing: string }; Returns: boolean }
      issue_academy_certificate: {
        Args: { _programme_id: string }
        Returns: string
      }
      job_application_valid: { Args: { _url: string }; Returns: boolean }
      job_card: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["job_postings"]["Row"],
            Database["public"]["Tables"]["job_postings"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      job_check: {
        Args: { _company: boolean; _id: string; _link: boolean }
        Returns: undefined
      }
      job_claim_notices: { Args: { _limit?: number }; Returns: Json }
      job_clean: { Args: { _d: Json }; Returns: Json }
      job_close: { Args: { _id: string; _reason?: string }; Returns: string }
      job_create_employer: { Args: { _name: string }; Returns: string }
      job_daily: { Args: Record<PropertyKey, never>; Returns: number }
      job_delete_draft: { Args: { _id: string }; Returns: undefined }
      job_duplicate: {
        Args: { _edition: string; _id: string }
        Returns: string
      }
      job_expiry: {
        Args: { _deadline: string; _published: string }
        Returns: string
      }
      job_grant_pilot: {
        Args: { _edition: string; _employer: string }
        Returns: string
      }
      job_is_admin: { Args: { _uid: string }; Returns: boolean }
      job_log: {
        Args: {
          _action: string
          _from: string
          _id: string
          _reason: string
          _role: string
          _to: string
        }
        Returns: undefined
      }
      job_metrics: {
        Args: Record<PropertyKey, never>
        Returns: {
          apply_clicks: number
          job_id: string
          views: number
        }[]
      }
      job_my_access: { Args: Record<PropertyKey, never>; Returns: Json }
      job_my_employers: { Args: Record<PropertyKey, never>; Returns: string[] }
      job_notify: {
        Args: { _id: string; _kind: string; _note?: string }
        Returns: undefined
      }
      job_open_credit: {
        Args: { _edition: string; _employer: string; _featured: boolean }
        Returns: string
      }
      job_problems: {
        Args: { _d: Json; _edition: string; _employer: string }
        Returns: string[]
      }
      job_public: { Args: { _edition: string; _slug: string }; Returns: Json }
      job_publish_now: {
        Args: { _company: boolean; _id: string; _link: boolean }
        Returns: string
      }
      job_review: {
        Args: { _action: string; _id: string; _note?: string }
        Returns: string
      }
      job_role: { Args: { _employer: string }; Returns: string }
      job_save: {
        Args: {
          _contact: string
          _data: Json
          _edition: string
          _employer: string
          _id: string
        }
        Returns: string
      }
      job_search: {
        Args: {
          _arrangement?: string
          _category?: string
          _company?: string
          _edition: string
          _level?: string
          _limit?: number
          _location?: string
          _offset?: number
          _q?: string
          _type?: string
        }
        Returns: Json
      }
      job_slug: { Args: { _id: string; _title: string }; Returns: string }
      job_state: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["job_postings"]["Row"],
            Database["public"]["Tables"]["job_postings"]["ComputedFields"]
          >
        }
        Returns: string
      }
      job_submit: {
        Args: { _featured?: boolean; _id: string }
        Returns: string
      }
      job_sync_credit_reversal: {
        Args: {
          p_charged: number
          p_disputed: boolean
          p_orders: string[]
          p_refunded: number
        }
        Returns: number
      }
      job_totals: {
        Args: { _test?: boolean }
        Returns: {
          active_jobs: number
          apply_clicks: number
          edition: string
          employers: number
          paid_postings: number
          repeat_paid_employers: number
          views: number
        }[]
      }
      job_track: {
        Args: {
          _edition: string
          _kind: string
          _slug: string
          _uid: string
          _viewer: string
        }
        Returns: string
      }
      job_visible: {
        Args: { _edition: string; _is_test: boolean; _uid: string }
        Returns: boolean
      }
      job_withdraw: { Args: { _id: string }; Returns: string }
      job_write: { Args: { _d: Json; _id: string }; Returns: undefined }
      merge_compliance_items: {
        Args: { _dup: string; _keep: string }
        Returns: undefined
      }
      merge_directory_duplicate: {
        Args: { _dup: string; _keep: string }
        Returns: undefined
      }
      merge_directory_placeholder: {
        Args: { _dup: string; _keep: string }
        Returns: undefined
      }
      mp_banner_availability: {
        Args: { p_from: string; p_to: string }
        Returns: {
          edition: string
          month: string
          placement_id: string
          slot_id: string
          taken: number
        }[]
      }
      mp_creative_deadline: { Args: { p_month: string }; Returns: string }
      mp_expire_order: { Args: { p_order: string }; Returns: undefined }
      mp_first_bookable_month: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      mp_fulfill_order: { Args: { p_order: string }; Returns: string }
      mp_hold_banner: {
        Args: {
          p_editions: string[]
          p_month: string
          p_order: string
          p_placement: string
          p_slots: Json
          p_user: string
        }
        Returns: undefined
      }
      mp_review_article: {
        Args: {
          p_action: string
          p_id: string
          p_notes?: string
          p_publish_at?: string
        }
        Returns: string
      }
      mp_review_creative: {
        Args: { p_action: string; p_id: string; p_notes?: string }
        Returns: string
      }
      mp_submit_article: { Args: { p_id: string }; Returns: string }
      mp_sync_credit_reversal: {
        Args: {
          p_charged: number
          p_disputed: boolean
          p_orders: string[]
          p_refunded: number
        }
        Returns: number
      }
      mp_word_count: { Args: { t: string }; Returns: number }
      normalize_company_name: { Args: { _name: string }; Returns: string }
      press_release_domain: { Args: { _email: string }; Returns: string }
      publish_cpi_edition: { Args: { _year: number }; Returns: undefined }
      review_funding_change: {
        Args: { _accept: boolean; _id: string; _reviewer: string }
        Returns: string
      }
      submit_academy_quiz: {
        Args: { _answers: number[]; _programme_id: string }
        Returns: number[]
      }
      track_banner: { Args: { _id: string; _kind: string }; Returns: undefined }
      track_banner_visitor: {
        Args: { _id: string; _kind: string; _viewer: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      article_status: "draft" | "published" | "archived"
      article_vertical:
        | "compliance"
        | "fintech"
        | "sme"
        | "general"
        | "regtech"
        | "tourism"
        | "energy"
      directory_article_type: "news" | "interview" | "insight" | "whoiswho"
      user_tier: "free" | "premium"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      article_status: ["draft", "published", "archived"],
      article_vertical: [
        "compliance",
        "fintech",
        "sme",
        "general",
        "regtech",
        "tourism",
        "energy",
      ],
      directory_article_type: ["news", "interview", "insight", "whoiswho"],
      user_tier: ["free", "premium"],
    },
  },
} as const
