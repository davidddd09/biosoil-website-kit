import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('id', 'en', 'zh');
  CREATE TYPE "public"."enum_gallery_ukuran" AS ENUM('normal', 'wide', 'tall', 'wide-tall');
  CREATE TYPE "public"."enum_gallery_kolom" AS ENUM('2', '3');
  CREATE TYPE "public"."enum_contact_submissions_peran" AS ENUM('refinery', 'buyer', 'other');
  CREATE TYPE "public"."enum_contact_submissions_locale" AS ENUM('id', 'en', 'zh');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_homepage_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__homepage_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__homepage_v_published_locale" AS ENUM('id', 'en', 'zh');
  CREATE TABLE "gallery" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"foto_id" integer,
  	"ukuran" "enum_gallery_ukuran" DEFAULT 'normal' NOT NULL,
  	"kolom" "enum_gallery_kolom" DEFAULT '2',
  	"fokus" varchar,
  	"urutan" numeric DEFAULT 0,
  	"tampil" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "gallery_locales" (
  	"caption" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "legal_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"pemegang" varchar DEFAULT 'PT Biomass Soil Industry (BIOSOIL)' NOT NULL,
  	"urutan" numeric DEFAULT 0,
  	"tampil" boolean DEFAULT true,
  	"nomor" varchar NOT NULL,
  	"berlaku_sampai" timestamp(3) with time zone,
  	"lampiran_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "legal_documents_locales" (
  	"dokumen" varchar NOT NULL,
  	"penerbit" varchar,
  	"berlaku_teks" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "contact_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"perusahaan" varchar,
  	"email" varchar NOT NULL,
  	"peran" "enum_contact_submissions_peran" NOT NULL,
  	"pesan" varchar NOT NULL,
  	"locale" "enum_contact_submissions_locale",
  	"email_terkirim" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_md_url" varchar,
  	"sizes_md_width" numeric,
  	"sizes_md_height" numeric,
  	"sizes_md_mime_type" varchar,
  	"sizes_md_filesize" numeric,
  	"sizes_md_filename" varchar,
  	"sizes_lg_url" varchar,
  	"sizes_lg_width" numeric,
  	"sizes_lg_height" numeric,
  	"sizes_lg_mime_type" varchar,
  	"sizes_lg_filesize" numeric,
  	"sizes_lg_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "legal_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"gallery_id" integer,
  	"legal_documents_id" integer,
  	"contact_submissions_id" integer,
  	"media_id" integer,
  	"legal_files_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_hero_anotasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_hero_anotasi_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_hero_statistik" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_hero_statistik_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_proses_langkah" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_proses_langkah_locales" (
  	"judul" varchar,
  	"deskripsi" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_proses_titik_kontrol" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_proses_titik_kontrol_locales" (
  	"nama" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_produk_produk1_spesifikasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_produk_produk1_spesifikasi_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_produk_produk2_spesifikasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_produk_produk2_spesifikasi_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_pengangkutan_poin" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_pengangkutan_poin_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_kepatuhan_kelompok_pemegang" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nama" varchar
  );
  
  CREATE TABLE "homepage_kepatuhan_kelompok_pemegang_locales" (
  	"peran" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tentang_foto_utama_id" integer,
  	"tentang_sbe_foto_id" integer,
  	"proses_foto1_id" integer,
  	"proses_foto2_id" integer,
  	"produk_produk1_foto_id" integer,
  	"produk_produk2_foto_id" integer,
  	"pita_dobe_foto_id" integer,
  	"pengangkutan_foto_armada_id" integer,
  	"kepatuhan_angka" varchar,
  	"_status" "enum_homepage_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "homepage_locales" (
  	"hero_eyebrow" varchar,
  	"hero_judul" varchar,
  	"hero_judul_aksen" varchar,
  	"hero_subjudul" varchar,
  	"hero_cta1" varchar,
  	"hero_cta2" varchar,
  	"hero_trust" varchar,
  	"hero_caption_ilustrasi" varchar,
  	"tentang_label" varchar,
  	"tentang_judul" varchar,
  	"tentang_paragraf1" varchar,
  	"tentang_paragraf2" varchar,
  	"tentang_sbe_judul" varchar,
  	"tentang_sbe_isi" varchar,
  	"tentang_regulasi_label" varchar,
  	"tentang_regulasi_teks" varchar,
  	"tentang_sumber" varchar,
  	"proses_label" varchar,
  	"proses_judul" varchar,
  	"proses_intro" varchar,
  	"proses_kontrol_label" varchar,
  	"produk_label" varchar,
  	"produk_judul" varchar,
  	"produk_intro" varchar,
  	"produk_produk1_tag" varchar,
  	"produk_produk1_nama" varchar,
  	"produk_produk1_subjudul" varchar,
  	"produk_produk1_deskripsi" varchar,
  	"produk_produk2_tag" varchar,
  	"produk_produk2_nama" varchar,
  	"produk_produk2_subjudul" varchar,
  	"produk_produk2_deskripsi" varchar,
  	"produk_tautan" varchar,
  	"pita_dobe_label" varchar,
  	"pita_dobe_judul" varchar,
  	"pita_dobe_deskripsi" varchar,
  	"pengangkutan_label" varchar,
  	"pengangkutan_judul" varchar,
  	"pengangkutan_deskripsi" varchar,
  	"pengangkutan_judul_panel" varchar,
  	"kepatuhan_label" varchar,
  	"kepatuhan_judul" varchar,
  	"kepatuhan_intro" varchar,
  	"kepatuhan_keterangan_angka" varchar,
  	"kepatuhan_alur_sbe_judul" varchar,
  	"kepatuhan_alur_sbe_deskripsi" varchar,
  	"kepatuhan_alur_sbe_tag" varchar,
  	"kepatuhan_alur_proses" varchar,
  	"kepatuhan_alur_sbeo_judul" varchar,
  	"kepatuhan_alur_sbeo_deskripsi" varchar,
  	"kepatuhan_alur_sbeo_tag" varchar,
  	"kepatuhan_alur_dobe_judul" varchar,
  	"kepatuhan_alur_dobe_deskripsi" varchar,
  	"kepatuhan_alur_dobe_tag" varchar,
  	"kepatuhan_legal_judul" varchar,
  	"kepatuhan_legal_catatan" varchar,
  	"kepatuhan_kolom_dokumen" varchar,
  	"kepatuhan_kolom_nomor" varchar,
  	"kepatuhan_kolom_penerbit" varchar,
  	"kepatuhan_kolom_berlaku" varchar,
  	"galeri_label" varchar,
  	"galeri_judul" varchar,
  	"kemitraan_label" varchar,
  	"kemitraan_judul" varchar,
  	"kemitraan_kartu1_judul" varchar,
  	"kemitraan_kartu1_deskripsi" varchar,
  	"kemitraan_kartu1_tautan" varchar,
  	"kemitraan_kartu2_judul" varchar,
  	"kemitraan_kartu2_deskripsi" varchar,
  	"kemitraan_kartu2_tautan" varchar,
  	"kontak_label" varchar,
  	"kontak_judul" varchar,
  	"kontak_lead" varchar,
  	"kontak_label_telepon" varchar,
  	"kontak_label_email" varchar,
  	"kontak_label_jam" varchar,
  	"kontak_label_kantor" varchar,
  	"kontak_label_pabrik" varchar,
  	"kontak_maps_cta" varchar,
  	"kontak_whatsapp_cta" varchar,
  	"kontak_formulir_judul" varchar,
  	"kontak_formulir_nama" varchar,
  	"kontak_formulir_perusahaan" varchar,
  	"kontak_formulir_email" varchar,
  	"kontak_formulir_peran" varchar,
  	"kontak_formulir_opsi_refinery" varchar,
  	"kontak_formulir_opsi_pembeli" varchar,
  	"kontak_formulir_opsi_lainnya" varchar,
  	"kontak_formulir_pesan" varchar,
  	"kontak_formulir_kirim" varchar,
  	"kontak_formulir_mengirim" varchar,
  	"kontak_formulir_sukses" varchar,
  	"kontak_formulir_gagal" varchar,
  	"kontak_formulir_error_wajib" varchar,
  	"kontak_formulir_error_email" varchar,
  	"kontak_formulir_error_terlalu_sering" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_hero_anotasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_hero_anotasi_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_hero_statistik" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_hero_statistik_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_proses_langkah" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_proses_langkah_locales" (
  	"judul" varchar,
  	"deskripsi" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_proses_titik_kontrol" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_proses_titik_kontrol_locales" (
  	"nama" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_produk_produk1_spesifikasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_produk_produk1_spesifikasi_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_produk_produk2_spesifikasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_produk_produk2_spesifikasi_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_pengangkutan_poin" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_pengangkutan_poin_locales" (
  	"label" varchar,
  	"nilai" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v_version_kepatuhan_kelompok_pemegang" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_homepage_v_version_kepatuhan_kelompok_pemegang_locales" (
  	"peran" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_homepage_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_tentang_foto_utama_id" integer,
  	"version_tentang_sbe_foto_id" integer,
  	"version_proses_foto1_id" integer,
  	"version_proses_foto2_id" integer,
  	"version_produk_produk1_foto_id" integer,
  	"version_produk_produk2_foto_id" integer,
  	"version_pita_dobe_foto_id" integer,
  	"version_pengangkutan_foto_armada_id" integer,
  	"version_kepatuhan_angka" varchar,
  	"version__status" "enum__homepage_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__homepage_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_homepage_v_locales" (
  	"version_hero_eyebrow" varchar,
  	"version_hero_judul" varchar,
  	"version_hero_judul_aksen" varchar,
  	"version_hero_subjudul" varchar,
  	"version_hero_cta1" varchar,
  	"version_hero_cta2" varchar,
  	"version_hero_trust" varchar,
  	"version_hero_caption_ilustrasi" varchar,
  	"version_tentang_label" varchar,
  	"version_tentang_judul" varchar,
  	"version_tentang_paragraf1" varchar,
  	"version_tentang_paragraf2" varchar,
  	"version_tentang_sbe_judul" varchar,
  	"version_tentang_sbe_isi" varchar,
  	"version_tentang_regulasi_label" varchar,
  	"version_tentang_regulasi_teks" varchar,
  	"version_tentang_sumber" varchar,
  	"version_proses_label" varchar,
  	"version_proses_judul" varchar,
  	"version_proses_intro" varchar,
  	"version_proses_kontrol_label" varchar,
  	"version_produk_label" varchar,
  	"version_produk_judul" varchar,
  	"version_produk_intro" varchar,
  	"version_produk_produk1_tag" varchar,
  	"version_produk_produk1_nama" varchar,
  	"version_produk_produk1_subjudul" varchar,
  	"version_produk_produk1_deskripsi" varchar,
  	"version_produk_produk2_tag" varchar,
  	"version_produk_produk2_nama" varchar,
  	"version_produk_produk2_subjudul" varchar,
  	"version_produk_produk2_deskripsi" varchar,
  	"version_produk_tautan" varchar,
  	"version_pita_dobe_label" varchar,
  	"version_pita_dobe_judul" varchar,
  	"version_pita_dobe_deskripsi" varchar,
  	"version_pengangkutan_label" varchar,
  	"version_pengangkutan_judul" varchar,
  	"version_pengangkutan_deskripsi" varchar,
  	"version_pengangkutan_judul_panel" varchar,
  	"version_kepatuhan_label" varchar,
  	"version_kepatuhan_judul" varchar,
  	"version_kepatuhan_intro" varchar,
  	"version_kepatuhan_keterangan_angka" varchar,
  	"version_kepatuhan_alur_sbe_judul" varchar,
  	"version_kepatuhan_alur_sbe_deskripsi" varchar,
  	"version_kepatuhan_alur_sbe_tag" varchar,
  	"version_kepatuhan_alur_proses" varchar,
  	"version_kepatuhan_alur_sbeo_judul" varchar,
  	"version_kepatuhan_alur_sbeo_deskripsi" varchar,
  	"version_kepatuhan_alur_sbeo_tag" varchar,
  	"version_kepatuhan_alur_dobe_judul" varchar,
  	"version_kepatuhan_alur_dobe_deskripsi" varchar,
  	"version_kepatuhan_alur_dobe_tag" varchar,
  	"version_kepatuhan_legal_judul" varchar,
  	"version_kepatuhan_legal_catatan" varchar,
  	"version_kepatuhan_kolom_dokumen" varchar,
  	"version_kepatuhan_kolom_nomor" varchar,
  	"version_kepatuhan_kolom_penerbit" varchar,
  	"version_kepatuhan_kolom_berlaku" varchar,
  	"version_galeri_label" varchar,
  	"version_galeri_judul" varchar,
  	"version_kemitraan_label" varchar,
  	"version_kemitraan_judul" varchar,
  	"version_kemitraan_kartu1_judul" varchar,
  	"version_kemitraan_kartu1_deskripsi" varchar,
  	"version_kemitraan_kartu1_tautan" varchar,
  	"version_kemitraan_kartu2_judul" varchar,
  	"version_kemitraan_kartu2_deskripsi" varchar,
  	"version_kemitraan_kartu2_tautan" varchar,
  	"version_kontak_label" varchar,
  	"version_kontak_judul" varchar,
  	"version_kontak_lead" varchar,
  	"version_kontak_label_telepon" varchar,
  	"version_kontak_label_email" varchar,
  	"version_kontak_label_jam" varchar,
  	"version_kontak_label_kantor" varchar,
  	"version_kontak_label_pabrik" varchar,
  	"version_kontak_maps_cta" varchar,
  	"version_kontak_whatsapp_cta" varchar,
  	"version_kontak_formulir_judul" varchar,
  	"version_kontak_formulir_nama" varchar,
  	"version_kontak_formulir_perusahaan" varchar,
  	"version_kontak_formulir_email" varchar,
  	"version_kontak_formulir_peran" varchar,
  	"version_kontak_formulir_opsi_refinery" varchar,
  	"version_kontak_formulir_opsi_pembeli" varchar,
  	"version_kontak_formulir_opsi_lainnya" varchar,
  	"version_kontak_formulir_pesan" varchar,
  	"version_kontak_formulir_kirim" varchar,
  	"version_kontak_formulir_mengirim" varchar,
  	"version_kontak_formulir_sukses" varchar,
  	"version_kontak_formulir_gagal" varchar,
  	"version_kontak_formulir_error_wajib" varchar,
  	"version_kontak_formulir_error_email" varchar,
  	"version_kontak_formulir_error_terlalu_sering" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_sertifikasi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_sertifikasi_locales" (
  	"teks" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama_perusahaan" varchar NOT NULL,
  	"nama_merek" varchar NOT NULL,
  	"logo_ringkas_id" integer,
  	"logo_terang_id" integer,
  	"logo_asli_id" integer,
  	"telepon" varchar,
  	"whatsapp" varchar,
  	"email" varchar,
  	"email_notifikasi" varchar,
  	"alamat_kantor" varchar,
  	"alamat_pabrik" varchar,
  	"maps_kantor" varchar,
  	"maps_pabrik" varchar,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_locales" (
  	"jam_operasional" varchar,
  	"navigasi_tentang" varchar,
  	"navigasi_proses" varchar,
  	"navigasi_produk" varchar,
  	"navigasi_legalitas" varchar,
  	"navigasi_galeri" varchar,
  	"navigasi_kontak" varchar,
  	"navigasi_cta_kontak" varchar,
  	"navigasi_label_navigasi" varchar,
  	"navigasi_label_bahasa" varchar,
  	"navigasi_buka_menu" varchar,
  	"navigasi_tutup_menu" varchar,
  	"navigasi_lewati_konten" varchar,
  	"footer_tagline" varchar,
  	"footer_deskripsi" varchar,
  	"footer_judul_navigasi" varchar,
  	"footer_judul_kontak" varchar,
  	"footer_judul_sertifikasi" varchar,
  	"footer_hak_cipta" varchar,
  	"footer_lokasi" varchar,
  	"seo_judul" varchar,
  	"seo_deskripsi" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "gallery" ADD CONSTRAINT "gallery_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gallery_locales" ADD CONSTRAINT "gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_documents" ADD CONSTRAINT "legal_documents_lampiran_id_legal_files_id_fk" FOREIGN KEY ("lampiran_id") REFERENCES "public"."legal_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "legal_documents_locales" ADD CONSTRAINT "legal_documents_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_gallery_fk" FOREIGN KEY ("gallery_id") REFERENCES "public"."gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_documents_fk" FOREIGN KEY ("legal_documents_id") REFERENCES "public"."legal_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_contact_submissions_fk" FOREIGN KEY ("contact_submissions_id") REFERENCES "public"."contact_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_files_fk" FOREIGN KEY ("legal_files_id") REFERENCES "public"."legal_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_anotasi" ADD CONSTRAINT "homepage_hero_anotasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_anotasi_locales" ADD CONSTRAINT "homepage_hero_anotasi_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_hero_anotasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_statistik" ADD CONSTRAINT "homepage_hero_statistik_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_statistik_locales" ADD CONSTRAINT "homepage_hero_statistik_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_hero_statistik"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_proses_langkah" ADD CONSTRAINT "homepage_proses_langkah_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_proses_langkah_locales" ADD CONSTRAINT "homepage_proses_langkah_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_proses_langkah"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_proses_titik_kontrol" ADD CONSTRAINT "homepage_proses_titik_kontrol_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_proses_titik_kontrol_locales" ADD CONSTRAINT "homepage_proses_titik_kontrol_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_proses_titik_kontrol"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_produk_produk1_spesifikasi" ADD CONSTRAINT "homepage_produk_produk1_spesifikasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_produk_produk1_spesifikasi_locales" ADD CONSTRAINT "homepage_produk_produk1_spesifikasi_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_produk_produk1_spesifikasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_produk_produk2_spesifikasi" ADD CONSTRAINT "homepage_produk_produk2_spesifikasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_produk_produk2_spesifikasi_locales" ADD CONSTRAINT "homepage_produk_produk2_spesifikasi_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_produk_produk2_spesifikasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_pengangkutan_poin" ADD CONSTRAINT "homepage_pengangkutan_poin_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_pengangkutan_poin_locales" ADD CONSTRAINT "homepage_pengangkutan_poin_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_pengangkutan_poin"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_kepatuhan_kelompok_pemegang" ADD CONSTRAINT "homepage_kepatuhan_kelompok_pemegang_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_kepatuhan_kelompok_pemegang_locales" ADD CONSTRAINT "homepage_kepatuhan_kelompok_pemegang_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_kepatuhan_kelompok_pemegang"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_tentang_foto_utama_id_media_id_fk" FOREIGN KEY ("tentang_foto_utama_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_tentang_sbe_foto_id_media_id_fk" FOREIGN KEY ("tentang_sbe_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_proses_foto1_id_media_id_fk" FOREIGN KEY ("proses_foto1_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_proses_foto2_id_media_id_fk" FOREIGN KEY ("proses_foto2_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_produk_produk1_foto_id_media_id_fk" FOREIGN KEY ("produk_produk1_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_produk_produk2_foto_id_media_id_fk" FOREIGN KEY ("produk_produk2_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_pita_dobe_foto_id_media_id_fk" FOREIGN KEY ("pita_dobe_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_pengangkutan_foto_armada_id_media_id_fk" FOREIGN KEY ("pengangkutan_foto_armada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_locales" ADD CONSTRAINT "homepage_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_anotasi" ADD CONSTRAINT "_homepage_v_version_hero_anotasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_anotasi_locales" ADD CONSTRAINT "_homepage_v_version_hero_anotasi_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_hero_anotasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_statistik" ADD CONSTRAINT "_homepage_v_version_hero_statistik_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_statistik_locales" ADD CONSTRAINT "_homepage_v_version_hero_statistik_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_hero_statistik"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_proses_langkah" ADD CONSTRAINT "_homepage_v_version_proses_langkah_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_proses_langkah_locales" ADD CONSTRAINT "_homepage_v_version_proses_langkah_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_proses_langkah"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_proses_titik_kontrol" ADD CONSTRAINT "_homepage_v_version_proses_titik_kontrol_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_proses_titik_kontrol_locales" ADD CONSTRAINT "_homepage_v_version_proses_titik_kontrol_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_proses_titik_kontrol"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_produk_produk1_spesifikasi" ADD CONSTRAINT "_homepage_v_version_produk_produk1_spesifikasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_produk_produk1_spesifikasi_locales" ADD CONSTRAINT "_homepage_v_version_produk_produk1_spesifikasi_locales_pa_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_produk_produk1_spesifikasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_produk_produk2_spesifikasi" ADD CONSTRAINT "_homepage_v_version_produk_produk2_spesifikasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_produk_produk2_spesifikasi_locales" ADD CONSTRAINT "_homepage_v_version_produk_produk2_spesifikasi_locales_pa_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_produk_produk2_spesifikasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_pengangkutan_poin" ADD CONSTRAINT "_homepage_v_version_pengangkutan_poin_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_pengangkutan_poin_locales" ADD CONSTRAINT "_homepage_v_version_pengangkutan_poin_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_pengangkutan_poin"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_kepatuhan_kelompok_pemegang" ADD CONSTRAINT "_homepage_v_version_kepatuhan_kelompok_pemegang_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_kepatuhan_kelompok_pemegang_locales" ADD CONSTRAINT "_homepage_v_version_kepatuhan_kelompok_pemegang_locales_p_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v_version_kepatuhan_kelompok_pemegang"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_tentang_foto_utama_id_media_id_fk" FOREIGN KEY ("version_tentang_foto_utama_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_tentang_sbe_foto_id_media_id_fk" FOREIGN KEY ("version_tentang_sbe_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_proses_foto1_id_media_id_fk" FOREIGN KEY ("version_proses_foto1_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_proses_foto2_id_media_id_fk" FOREIGN KEY ("version_proses_foto2_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_produk_produk1_foto_id_media_id_fk" FOREIGN KEY ("version_produk_produk1_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_produk_produk2_foto_id_media_id_fk" FOREIGN KEY ("version_produk_produk2_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_pita_dobe_foto_id_media_id_fk" FOREIGN KEY ("version_pita_dobe_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_pengangkutan_foto_armada_id_media_id_fk" FOREIGN KEY ("version_pengangkutan_foto_armada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v_locales" ADD CONSTRAINT "_homepage_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_sertifikasi" ADD CONSTRAINT "site_settings_footer_sertifikasi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_sertifikasi_locales" ADD CONSTRAINT "site_settings_footer_sertifikasi_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_footer_sertifikasi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_ringkas_id_media_id_fk" FOREIGN KEY ("logo_ringkas_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_terang_id_media_id_fk" FOREIGN KEY ("logo_terang_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_asli_id_media_id_fk" FOREIGN KEY ("logo_asli_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "gallery_foto_idx" ON "gallery" USING btree ("foto_id");
  CREATE INDEX "gallery_updated_at_idx" ON "gallery" USING btree ("updated_at");
  CREATE INDEX "gallery_created_at_idx" ON "gallery" USING btree ("created_at");
  CREATE UNIQUE INDEX "gallery_locales_locale_parent_id_unique" ON "gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "legal_documents_lampiran_idx" ON "legal_documents" USING btree ("lampiran_id");
  CREATE INDEX "legal_documents_updated_at_idx" ON "legal_documents" USING btree ("updated_at");
  CREATE INDEX "legal_documents_created_at_idx" ON "legal_documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "legal_documents_locales_locale_parent_id_unique" ON "legal_documents_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "contact_submissions_updated_at_idx" ON "contact_submissions" USING btree ("updated_at");
  CREATE INDEX "contact_submissions_created_at_idx" ON "contact_submissions" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_md_sizes_md_filename_idx" ON "media" USING btree ("sizes_md_filename");
  CREATE INDEX "media_sizes_lg_sizes_lg_filename_idx" ON "media" USING btree ("sizes_lg_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "legal_files_updated_at_idx" ON "legal_files" USING btree ("updated_at");
  CREATE INDEX "legal_files_created_at_idx" ON "legal_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "legal_files_filename_idx" ON "legal_files" USING btree ("filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_gallery_id_idx" ON "payload_locked_documents_rels" USING btree ("gallery_id");
  CREATE INDEX "payload_locked_documents_rels_legal_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_documents_id");
  CREATE INDEX "payload_locked_documents_rels_contact_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("contact_submissions_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_legal_files_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_files_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "homepage_hero_anotasi_order_idx" ON "homepage_hero_anotasi" USING btree ("_order");
  CREATE INDEX "homepage_hero_anotasi_parent_id_idx" ON "homepage_hero_anotasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_hero_anotasi_locales_locale_parent_id_unique" ON "homepage_hero_anotasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_hero_statistik_order_idx" ON "homepage_hero_statistik" USING btree ("_order");
  CREATE INDEX "homepage_hero_statistik_parent_id_idx" ON "homepage_hero_statistik" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_hero_statistik_locales_locale_parent_id_unique" ON "homepage_hero_statistik_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_proses_langkah_order_idx" ON "homepage_proses_langkah" USING btree ("_order");
  CREATE INDEX "homepage_proses_langkah_parent_id_idx" ON "homepage_proses_langkah" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_proses_langkah_locales_locale_parent_id_unique" ON "homepage_proses_langkah_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_proses_titik_kontrol_order_idx" ON "homepage_proses_titik_kontrol" USING btree ("_order");
  CREATE INDEX "homepage_proses_titik_kontrol_parent_id_idx" ON "homepage_proses_titik_kontrol" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_proses_titik_kontrol_locales_locale_parent_id_uniqu" ON "homepage_proses_titik_kontrol_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_produk_produk1_spesifikasi_order_idx" ON "homepage_produk_produk1_spesifikasi" USING btree ("_order");
  CREATE INDEX "homepage_produk_produk1_spesifikasi_parent_id_idx" ON "homepage_produk_produk1_spesifikasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_produk_produk1_spesifikasi_locales_locale_parent_id" ON "homepage_produk_produk1_spesifikasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_produk_produk2_spesifikasi_order_idx" ON "homepage_produk_produk2_spesifikasi" USING btree ("_order");
  CREATE INDEX "homepage_produk_produk2_spesifikasi_parent_id_idx" ON "homepage_produk_produk2_spesifikasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_produk_produk2_spesifikasi_locales_locale_parent_id" ON "homepage_produk_produk2_spesifikasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_pengangkutan_poin_order_idx" ON "homepage_pengangkutan_poin" USING btree ("_order");
  CREATE INDEX "homepage_pengangkutan_poin_parent_id_idx" ON "homepage_pengangkutan_poin" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_pengangkutan_poin_locales_locale_parent_id_unique" ON "homepage_pengangkutan_poin_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_kepatuhan_kelompok_pemegang_order_idx" ON "homepage_kepatuhan_kelompok_pemegang" USING btree ("_order");
  CREATE INDEX "homepage_kepatuhan_kelompok_pemegang_parent_id_idx" ON "homepage_kepatuhan_kelompok_pemegang" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_kepatuhan_kelompok_pemegang_locales_locale_parent_i" ON "homepage_kepatuhan_kelompok_pemegang_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_tentang_tentang_foto_utama_idx" ON "homepage" USING btree ("tentang_foto_utama_id");
  CREATE INDEX "homepage_tentang_tentang_sbe_foto_idx" ON "homepage" USING btree ("tentang_sbe_foto_id");
  CREATE INDEX "homepage_proses_proses_foto1_idx" ON "homepage" USING btree ("proses_foto1_id");
  CREATE INDEX "homepage_proses_proses_foto2_idx" ON "homepage" USING btree ("proses_foto2_id");
  CREATE INDEX "homepage_produk_produk1_produk_produk1_foto_idx" ON "homepage" USING btree ("produk_produk1_foto_id");
  CREATE INDEX "homepage_produk_produk2_produk_produk2_foto_idx" ON "homepage" USING btree ("produk_produk2_foto_id");
  CREATE INDEX "homepage_pita_dobe_pita_dobe_foto_idx" ON "homepage" USING btree ("pita_dobe_foto_id");
  CREATE INDEX "homepage_pengangkutan_pengangkutan_foto_armada_idx" ON "homepage" USING btree ("pengangkutan_foto_armada_id");
  CREATE INDEX "homepage__status_idx" ON "homepage" USING btree ("_status");
  CREATE UNIQUE INDEX "homepage_locales_locale_parent_id_unique" ON "homepage_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_hero_anotasi_order_idx" ON "_homepage_v_version_hero_anotasi" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_hero_anotasi_parent_id_idx" ON "_homepage_v_version_hero_anotasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_hero_anotasi_locales_locale_parent_id_un" ON "_homepage_v_version_hero_anotasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_hero_statistik_order_idx" ON "_homepage_v_version_hero_statistik" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_hero_statistik_parent_id_idx" ON "_homepage_v_version_hero_statistik" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_hero_statistik_locales_locale_parent_id_" ON "_homepage_v_version_hero_statistik_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_proses_langkah_order_idx" ON "_homepage_v_version_proses_langkah" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_proses_langkah_parent_id_idx" ON "_homepage_v_version_proses_langkah" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_proses_langkah_locales_locale_parent_id_" ON "_homepage_v_version_proses_langkah_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_proses_titik_kontrol_order_idx" ON "_homepage_v_version_proses_titik_kontrol" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_proses_titik_kontrol_parent_id_idx" ON "_homepage_v_version_proses_titik_kontrol" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_proses_titik_kontrol_locales_locale_pare" ON "_homepage_v_version_proses_titik_kontrol_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_produk_produk1_spesifikasi_order_idx" ON "_homepage_v_version_produk_produk1_spesifikasi" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_produk_produk1_spesifikasi_parent_id_idx" ON "_homepage_v_version_produk_produk1_spesifikasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_produk_produk1_spesifikasi_locales_local" ON "_homepage_v_version_produk_produk1_spesifikasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_produk_produk2_spesifikasi_order_idx" ON "_homepage_v_version_produk_produk2_spesifikasi" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_produk_produk2_spesifikasi_parent_id_idx" ON "_homepage_v_version_produk_produk2_spesifikasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_produk_produk2_spesifikasi_locales_local" ON "_homepage_v_version_produk_produk2_spesifikasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_pengangkutan_poin_order_idx" ON "_homepage_v_version_pengangkutan_poin" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_pengangkutan_poin_parent_id_idx" ON "_homepage_v_version_pengangkutan_poin" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_pengangkutan_poin_locales_locale_parent_" ON "_homepage_v_version_pengangkutan_poin_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_kepatuhan_kelompok_pemegang_order_idx" ON "_homepage_v_version_kepatuhan_kelompok_pemegang" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_kepatuhan_kelompok_pemegang_parent_id_idx" ON "_homepage_v_version_kepatuhan_kelompok_pemegang" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_homepage_v_version_kepatuhan_kelompok_pemegang_locales_loca" ON "_homepage_v_version_kepatuhan_kelompok_pemegang_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_homepage_v_version_tentang_version_tentang_foto_utama_idx" ON "_homepage_v" USING btree ("version_tentang_foto_utama_id");
  CREATE INDEX "_homepage_v_version_tentang_version_tentang_sbe_foto_idx" ON "_homepage_v" USING btree ("version_tentang_sbe_foto_id");
  CREATE INDEX "_homepage_v_version_proses_version_proses_foto1_idx" ON "_homepage_v" USING btree ("version_proses_foto1_id");
  CREATE INDEX "_homepage_v_version_proses_version_proses_foto2_idx" ON "_homepage_v" USING btree ("version_proses_foto2_id");
  CREATE INDEX "_homepage_v_version_produk_produk1_version_produk_produk_idx" ON "_homepage_v" USING btree ("version_produk_produk1_foto_id");
  CREATE INDEX "_homepage_v_version_produk_produk2_version_produk_produk_idx" ON "_homepage_v" USING btree ("version_produk_produk2_foto_id");
  CREATE INDEX "_homepage_v_version_pita_dobe_version_pita_dobe_foto_idx" ON "_homepage_v" USING btree ("version_pita_dobe_foto_id");
  CREATE INDEX "_homepage_v_version_pengangkutan_version_pengangkutan_fo_idx" ON "_homepage_v" USING btree ("version_pengangkutan_foto_armada_id");
  CREATE INDEX "_homepage_v_version_version__status_idx" ON "_homepage_v" USING btree ("version__status");
  CREATE INDEX "_homepage_v_created_at_idx" ON "_homepage_v" USING btree ("created_at");
  CREATE INDEX "_homepage_v_updated_at_idx" ON "_homepage_v" USING btree ("updated_at");
  CREATE INDEX "_homepage_v_snapshot_idx" ON "_homepage_v" USING btree ("snapshot");
  CREATE INDEX "_homepage_v_published_locale_idx" ON "_homepage_v" USING btree ("published_locale");
  CREATE INDEX "_homepage_v_latest_idx" ON "_homepage_v" USING btree ("latest");
  CREATE INDEX "_homepage_v_autosave_idx" ON "_homepage_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_homepage_v_locales_locale_parent_id_unique" ON "_homepage_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_footer_sertifikasi_order_idx" ON "site_settings_footer_sertifikasi" USING btree ("_order");
  CREATE INDEX "site_settings_footer_sertifikasi_parent_id_idx" ON "site_settings_footer_sertifikasi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_footer_sertifikasi_locales_locale_parent_id_un" ON "site_settings_footer_sertifikasi_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_logo_ringkas_idx" ON "site_settings" USING btree ("logo_ringkas_id");
  CREATE INDEX "site_settings_logo_terang_idx" ON "site_settings" USING btree ("logo_terang_id");
  CREATE INDEX "site_settings_logo_asli_idx" ON "site_settings" USING btree ("logo_asli_id");
  CREATE INDEX "site_settings_seo_seo_og_image_idx" ON "site_settings" USING btree ("seo_og_image_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "gallery" CASCADE;
  DROP TABLE "gallery_locales" CASCADE;
  DROP TABLE "legal_documents" CASCADE;
  DROP TABLE "legal_documents_locales" CASCADE;
  DROP TABLE "contact_submissions" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "legal_files" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "homepage_hero_anotasi" CASCADE;
  DROP TABLE "homepage_hero_anotasi_locales" CASCADE;
  DROP TABLE "homepage_hero_statistik" CASCADE;
  DROP TABLE "homepage_hero_statistik_locales" CASCADE;
  DROP TABLE "homepage_proses_langkah" CASCADE;
  DROP TABLE "homepage_proses_langkah_locales" CASCADE;
  DROP TABLE "homepage_proses_titik_kontrol" CASCADE;
  DROP TABLE "homepage_proses_titik_kontrol_locales" CASCADE;
  DROP TABLE "homepage_produk_produk1_spesifikasi" CASCADE;
  DROP TABLE "homepage_produk_produk1_spesifikasi_locales" CASCADE;
  DROP TABLE "homepage_produk_produk2_spesifikasi" CASCADE;
  DROP TABLE "homepage_produk_produk2_spesifikasi_locales" CASCADE;
  DROP TABLE "homepage_pengangkutan_poin" CASCADE;
  DROP TABLE "homepage_pengangkutan_poin_locales" CASCADE;
  DROP TABLE "homepage_kepatuhan_kelompok_pemegang" CASCADE;
  DROP TABLE "homepage_kepatuhan_kelompok_pemegang_locales" CASCADE;
  DROP TABLE "homepage" CASCADE;
  DROP TABLE "homepage_locales" CASCADE;
  DROP TABLE "_homepage_v_version_hero_anotasi" CASCADE;
  DROP TABLE "_homepage_v_version_hero_anotasi_locales" CASCADE;
  DROP TABLE "_homepage_v_version_hero_statistik" CASCADE;
  DROP TABLE "_homepage_v_version_hero_statistik_locales" CASCADE;
  DROP TABLE "_homepage_v_version_proses_langkah" CASCADE;
  DROP TABLE "_homepage_v_version_proses_langkah_locales" CASCADE;
  DROP TABLE "_homepage_v_version_proses_titik_kontrol" CASCADE;
  DROP TABLE "_homepage_v_version_proses_titik_kontrol_locales" CASCADE;
  DROP TABLE "_homepage_v_version_produk_produk1_spesifikasi" CASCADE;
  DROP TABLE "_homepage_v_version_produk_produk1_spesifikasi_locales" CASCADE;
  DROP TABLE "_homepage_v_version_produk_produk2_spesifikasi" CASCADE;
  DROP TABLE "_homepage_v_version_produk_produk2_spesifikasi_locales" CASCADE;
  DROP TABLE "_homepage_v_version_pengangkutan_poin" CASCADE;
  DROP TABLE "_homepage_v_version_pengangkutan_poin_locales" CASCADE;
  DROP TABLE "_homepage_v_version_kepatuhan_kelompok_pemegang" CASCADE;
  DROP TABLE "_homepage_v_version_kepatuhan_kelompok_pemegang_locales" CASCADE;
  DROP TABLE "_homepage_v" CASCADE;
  DROP TABLE "_homepage_v_locales" CASCADE;
  DROP TABLE "site_settings_footer_sertifikasi" CASCADE;
  DROP TABLE "site_settings_footer_sertifikasi_locales" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_gallery_ukuran";
  DROP TYPE "public"."enum_gallery_kolom";
  DROP TYPE "public"."enum_contact_submissions_peran";
  DROP TYPE "public"."enum_contact_submissions_locale";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_homepage_status";
  DROP TYPE "public"."enum__homepage_v_version_status";
  DROP TYPE "public"."enum__homepage_v_published_locale";`)
}
