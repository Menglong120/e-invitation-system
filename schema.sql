--
-- PostgreSQL database dump
--

\restrict V5wR5gp35nlJRDSpYlMelml0mecErOdKFFAVuOYB4pdyCnuwORGMp7zg9QZoWqM

-- Dumped from database version 16.15
-- Dumped by pg_dump version 17.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_users (
    id integer DEFAULT 1 NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    name text NOT NULL
);


--
-- Name: faqs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.faqs (
    id text NOT NULL,
    question text NOT NULL,
    answer text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL
);


--
-- Name: guests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.guests (
    id text NOT NULL,
    invitation_id text NOT NULL,
    name text NOT NULL,
    group_name text DEFAULT 'ទូទៅ'::text NOT NULL,
    greeting text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    party_size integer DEFAULT 1 NOT NULL,
    need_shuttle boolean DEFAULT false NOT NULL,
    meal_notes text DEFAULT ''::text NOT NULL,
    song_request text DEFAULT ''::text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: invitations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.invitations (
    id text NOT NULL,
    slug text NOT NULL,
    template_id text NOT NULL,
    envelope_image text,
    design jsonb,
    music jsonb,
    status text DEFAULT 'trial'::text NOT NULL,
    cover_mode text DEFAULT 'frame'::text,
    couple_photo_url text,
    agenda jsonb DEFAULT '[]'::jsonb,
    is_bilingual boolean DEFAULT true NOT NULL,
    secondary_language text DEFAULT 'English'::text NOT NULL,
    groom_name text NOT NULL,
    bride_name text NOT NULL,
    groom_parents text DEFAULT ''::text NOT NULL,
    bride_parents text DEFAULT ''::text NOT NULL,
    wedding_date text NOT NULL,
    ceremony_time text DEFAULT ''::text NOT NULL,
    reception_time text DEFAULT ''::text NOT NULL,
    venue_name text DEFAULT ''::text NOT NULL,
    venue_address text DEFAULT ''::text NOT NULL,
    map_url text DEFAULT ''::text NOT NULL,
    love_story text DEFAULT ''::text NOT NULL,
    greeting_message text DEFAULT ''::text NOT NULL,
    photos jsonb DEFAULT '[]'::jsonb NOT NULL,
    gift_box jsonb DEFAULT '{}'::jsonb NOT NULL,
    rsvp_questions jsonb DEFAULT '{}'::jsonb NOT NULL,
    wishes jsonb DEFAULT '[]'::jsonb NOT NULL,
    views integer DEFAULT 0 NOT NULL,
    owner_email text DEFAULT ''::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: pricing_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pricing_plans (
    id text NOT NULL,
    name text NOT NULL,
    price text NOT NULL,
    local_price text DEFAULT ''::text NOT NULL,
    period text DEFAULT ''::text NOT NULL,
    badge text DEFAULT ''::text NOT NULL,
    highlighted boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    features jsonb DEFAULT '[]'::jsonb NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL
);


--
-- Name: site_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_settings (
    id integer DEFAULT 1 NOT NULL,
    data jsonb NOT NULL
);


--
-- Name: templates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.templates (
    id text NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    tags jsonb DEFAULT '[]'::jsonb NOT NULL,
    is_new boolean DEFAULT false NOT NULL,
    is_popular boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    palette jsonb NOT NULL,
    font_style text DEFAULT 'moul'::text NOT NULL,
    seal_text text DEFAULT '♥'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wedding_guides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wedding_guides (
    id text NOT NULL,
    title text NOT NULL,
    read_time text DEFAULT ''::text NOT NULL,
    category text DEFAULT ''::text NOT NULL,
    summary text DEFAULT ''::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL
);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: faqs faqs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.faqs
    ADD CONSTRAINT faqs_pkey PRIMARY KEY (id);


--
-- Name: guests guests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.guests
    ADD CONSTRAINT guests_pkey PRIMARY KEY (id);


--
-- Name: invitations invitations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_pkey PRIMARY KEY (id);


--
-- Name: invitations invitations_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_slug_key UNIQUE (slug);


--
-- Name: pricing_plans pricing_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pricing_plans
    ADD CONSTRAINT pricing_plans_pkey PRIMARY KEY (id);


--
-- Name: site_settings site_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);


--
-- Name: templates templates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.templates
    ADD CONSTRAINT templates_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wedding_guides wedding_guides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wedding_guides
    ADD CONSTRAINT wedding_guides_pkey PRIMARY KEY (id);


--
-- Name: idx_guests_invitation_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_guests_invitation_id ON public.guests USING btree (invitation_id);


--
-- Name: guests guests_invitation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.guests
    ADD CONSTRAINT guests_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES public.invitations(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict V5wR5gp35nlJRDSpYlMelml0mecErOdKFFAVuOYB4pdyCnuwORGMp7zg9QZoWqM

