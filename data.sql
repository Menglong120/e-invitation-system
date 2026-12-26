--
-- PostgreSQL database dump
--

\restrict dr6LNSe7cSeyxdqilt9HBuRBkCfXBbhCGBxcrwdIOWEmchbbXLyikhK4wgOcvkT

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

--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_users (id, email, password_hash, name) FROM stdin;
1	admin@chungdoi.local	admin123	អ្នកគ្រប់គ្រងប្រព័ន្ធ
\.


--
-- Data for Name: faqs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.faqs (id, question, answer, is_active, sort_order) FROM stdin;
faq-1	តើធៀបការអនឡាញគឺជាអ្វី?	ធៀបការអនឡាញគឺជាទំព័រធៀបការឌីជីថលដ៏ស្រស់ស្អាតដែលជំនួសធៀបការក្រដាស។ លោកអ្នកអាចចែករំលែករឿងរ៉ាវស្នេហា រូបភាព ផែនទី Google Maps សៀវភៅជូនពរ ប្រអប់ចំណងដៃ KHQR និងតាមដានភ្ញៀវចូលរួមបានយ៉ាងងាយស្រួល។	t	0
faq-2	តើត្រូវចំណាយប៉ុន្មាន?	ការបង្កើត និងរចនាធៀបការគឺឥតគិតថ្លៃទាំងស្រុង! បន្ទាប់ពីបង្ហោះ លោកអ្នកទទួលបានការសាកល្បងឥតគិតថ្លៃ ៣ ថ្ងៃ។ បន្ទាប់មក បង់ប្រាក់តែម្តងគត់ដើម្បីរក្សាធៀបការឱ្យដំណើរការជារៀងរហូត។	t	1
faq-3	តើខ្ញុំអាចប្តូរម៉ូដធៀបការបន្ទាប់ពីបំពេញព័ត៌មានរួចបានទេ?	បាន! លោកអ្នកអាចជ្រើសរើសម៉ូដថ្មីបានគ្រប់ពេលដោយឥតគិតថ្លៃ។ ឈ្មោះគូស្វាមីភរិយា ឈ្មោះមាតាបិតា ថ្ងៃខែ ទីតាំង និងរូបភាពទាំងអស់នឹងរក្សាទុកដដែល។	t	2
faq-4	តើអាចអញ្ជើញភ្ញៀវបានប៉ុន្មាននាក់?	គ្មានដែនកំណត់ទេ! លោកអ្នកអាចបង្កើតតំណភ្ជាប់ផ្ទាល់ខ្លួនសម្រាប់ភ្ញៀវម្នាក់ៗ ឬចែករំលែកតាម Telegram, Messenger និង WhatsApp ទៅកាន់ភ្ញៀវទាំងអស់។	t	3
\.


--
-- Data for Name: invitations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.invitations (id, slug, template_id, envelope_image, design, music, status, cover_mode, couple_photo_url, agenda, is_bilingual, secondary_language, groom_name, bride_name, groom_parents, bride_parents, wedding_date, ceremony_time, reception_time, venue_name, venue_address, map_url, love_story, greeting_message, photos, gift_box, rsvp_questions, wishes, views, owner_email, created_at, updated_at) FROM stdin;
inv-my17lzqg-c96ek	and-2	tpl-pixel-purple	/images/vecteezy_cream-envelope-with-red-wax-seal-isolated-on-transparent_68082563.png	{"sections": {"rsvp": true, "story": true, "agenda": true, "gallery": true, "countdown": true, "guestbook": true}, "cardStyle": "rounded", "coverStyle": "pixel-retro", "pageLayout": "classic-khmer", "showPetals": true, "agendaStyle": "cards", "colorPreset": "default", "dividerImage": "/images/divider_2.png", "galleryStyle": "skiper16", "sectionTheme": "auto", "backdropStyle": "botanical", "countdownStyle": "boxes"}	{"url": "", "title": "ភ្លេងការប្រពៃណីខ្មែរ", "enabled": false}	trial	frame	https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80	[{"time": "០៧:០០ ព្រឹក", "title": "ពិធីហែជំនូន (កំណត់)"}, {"time": "០៨:៣០ ព្រឹក", "title": "ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត"}, {"time": "០៩:៣០ ព្រឹក", "title": "ពិធីកាត់សក់បង្កក់សិរី"}, {"time": "១០:៣០ ព្រឹក", "title": "ពិធីសំពះផ្ទឹម ចងដៃ និងបង្វិលពពិល"}, {"time": "០៥:០០ ល្ងាច", "title": "ពិធីពិសាភោជនាហារពេលល្ងាច"}]	t	English	សុខ ដារ៉ា	ចាន់ សុខា	លោក សុខ វិបុល និង លោកស្រី លឹម សុភា	លោក ចាន់ សំណាង និង លោកស្រី ពេជ្រ ម៉ាលី	2026-11-18	០៧:០០ ព្រឹក	០៥:០០ ល្ងាច	មជ្ឈមណ្ឌលសន្និបាត និងពិព័រណ៍កោះពេជ្រ	សង្កាត់ទន្លេបាសាក់ ខណ្ឌចំការមន រាជធានីភ្នំពេញ	https://maps.google.com/?q=Koh+Pich+Phnom+Penh	សេចក្តីស្រឡាញ់គឺជាដំណើរដ៏ស្រស់ស្អាតដែលយើងដើររួមគ្នាជារៀងរហូត។	យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។	["https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80", "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80"]	{"note": "សូមអរគុណទឹកចិត្តដ៏ថ្លៃថ្លារបស់លោកអ្នក។", "enabled": true, "bankName": "ABA Bank (KHQR)", "accountName": "SOK DARA & CHAN SOKHA", "accountNumber": "001 234 567"}	{"askShuttle": true, "askMealNotes": true, "askSongRequest": true}	[]	1	dara.sokha@example.com	2026-12-24 06:57:39.112+00	2026-12-24 06:57:39.112+00
inv-my16xnjw-ahlua	and	tpl-minimalism-brown	/images/vecteezy_cream-envelope-with-red-wax-seal-isolated-on-transparent_68082563.png	{"sections": {"rsvp": true, "story": true, "agenda": true, "gallery": true, "countdown": true, "guestbook": true}, "cardStyle": "rounded", "coverStyle": "taped-polaroid", "pageLayout": "classic-khmer", "showPetals": true, "agendaStyle": "cards", "colorPreset": "default", "dividerImage": "/images/divider_2.png", "galleryStyle": "skiper16", "sectionTheme": "auto", "backdropStyle": "botanical", "countdownStyle": "boxes"}	{"url": "", "title": "ភ្លេងការប្រពៃណីខ្មែរ", "enabled": false}	trial	frame	https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80	[{"time": "០៧:០០ ព្រឹក", "title": "ពិធីហែជំនូន (កំណត់)"}, {"time": "០៨:៣០ ព្រឹក", "title": "ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត"}, {"time": "០៩:៣០ ព្រឹក", "title": "ពិធីកាត់សក់បង្កក់សិរី"}, {"time": "១០:៣០ ព្រឹក", "title": "ពិធីសំពះផ្ទឹម ចងដៃ និងបង្វិលពពិល"}, {"time": "០៥:០០ ល្ងាច", "title": "ពិធីពិសាភោជនាហារពេលល្ងាច"}]	t	English	សុខ ដារ៉ា	ចាន់ សុខា	លោក សុខ វិបុល និង លោកស្រី លឹម សុភា	លោក ចាន់ សំណាង និង លោកស្រី ពេជ្រ ម៉ាលី	2026-11-18	០៧:០០ ព្រឹក	០៥:០០ ល្ងាច	មជ្ឈមណ្ឌលសន្និបាត និងពិព័រណ៍កោះពេជ្រ	សង្កាត់ទន្លេបាសាក់ ខណ្ឌចំការមន រាជធានីភ្នំពេញ	https://maps.google.com/?q=Koh+Pich+Phnom+Penh	សេចក្តីស្រឡាញ់គឺជាដំណើរដ៏ស្រស់ស្អាតដែលយើងដើររួមគ្នាជារៀងរហូត។	យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។	["https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80", "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80"]	{"note": "សូមអរគុណទឹកចិត្តដ៏ថ្លៃថ្លារបស់លោកអ្នក។", "enabled": true, "bankName": "ABA Bank (KHQR)", "accountName": "SOK DARA & CHAN SOKHA", "accountNumber": "001 234 567"}	{"askShuttle": true, "askMealNotes": true, "askSongRequest": true}	[]	1	dara.sokha@example.com	2026-12-24 06:38:43.58+00	2026-12-24 06:38:43.58+00
\.


--
-- Data for Name: guests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.guests (id, invitation_id, name, group_name, greeting, status, party_size, need_shuttle, meal_notes, song_request, updated_at) FROM stdin;
guest-my16xshl-mjlir	inv-my16xnjw-ahlua	dfsd	មិត្តភក្តិ	សូមគោរពអញ្ជើញ dfsd ចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ!	pending	1	f			2026-12-24 06:38:49.977+00
\.


--
-- Data for Name: pricing_plans; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pricing_plans (id, name, price, local_price, period, badge, highlighted, is_active, features, sort_order) FROM stdin;
plan-trial	សាកល្បងឥតគិតថ្លៃ ៣ ថ្ងៃ	$0	០ រៀល	ប្រើប្រាស់ពេញលេញ ៣ ថ្ងៃ	ចាប់ផ្តើមឥតគិតថ្លៃ	f	t	["ជ្រើសរើស និងកែសម្រួលម៉ូដធៀបការទាំងអស់", "ប្តូរម៉ូដធៀបការគ្រប់ពេលដោយមិនបាត់ទិន្នន័យ", "សាកល្បងផ្ញើតំណភ្ជាប់ផ្ទាល់ខ្លួន និង RSVP", "មិនចាំបាច់មានកាតធនាគារដើម្បីចាប់ផ្តើម"]	0
plan-standard	ធៀបការអចិន្ត្រៃយ៍ (ពេញនិយម)	$19.99	៨០,០០០ រៀល	បង់តែម្តង · ប្រើប្រាស់ជារៀងរហូត	ពេញនិយមបំផុត	t	t	["អញ្ជើញភ្ញៀវឥតកំណត់ និងតំណភ្ជាប់ឈ្មោះភ្ញៀវផ្ទាល់ខ្លួន", "ប្រព័ន្ធគ្រប់គ្រងភ្ញៀវ និងតាមដានការឆ្លើយតប (RSVP)", "គាំទ្រ ២ ភាសា (ខ្មែរ + អង់គ្លេស)", "ផែនទី Google Maps, អាល់ប៊ុមរូបភាព, សៀវភៅជូនពរ និង KHQR", "ទាញយកវីដេអូធៀបការ Full HD សម្រាប់ Stories & Reels"]	1
plan-additional	ធៀបការបន្ថែម (បញ្ចុះតម្លៃ ៥០%)	$9.99	៤០,០០០ រៀល	សម្រាប់ខាងប្រុស ឬខាងស្រីដាច់ដោយឡែក	បញ្ចុះតម្លៃ ៥០%	f	t	["តំណភ្ជាប់ដាច់ដោយឡែកសម្រាប់គ្រួសារខាងប្រុស និងខាងស្រី", "បញ្ជីភ្ញៀវ និង RSVP ដាច់ដោយឡែក", "រួមបញ្ចូលម៉ូដធៀបការប្រណីតទាំងអស់", "កែសម្រួលព័ត៌មានបានគ្រប់ពេលជារៀងរហូត"]	2
\.


--
-- Data for Name: site_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.site_settings (id, data) FROM stdin;
1	{"tagline": "ធៀបការអនឡាញទំនើប និងឥតគិតថ្លៃ", "brandName": "សិរីមង្គល", "heroBadge": "បង្កើតដោយឥតគិតថ្លៃ · សាកល្បង ៣ ថ្ងៃ · បង់ប្រាក់តែពេលអ្នកពេញចិត្ត", "heroQuote": "ពេលវេលាដើរលឿន ប៉ុន្តែសេចក្តីស្រឡាញ់តែងតែរកឃើញផ្លូវ", "languages": ["ភាសាខ្មែរ", "English", "Tiếng Việt", "中文", "Français", "日本語", "한국어", "ไทย"], "trialDays": 3, "brandSuffix": ".com", "supportNote": "ក្រុមការងាររបស់យើងត្រៀមជួយអ្នក ២៤/៧។ ទាក់ទងមកយើងគ្រប់ពេលដែលអ្នកត្រូវការជំនួយ។", "contactEmail": "hello@sereymongkol.com", "heroSubtitle": "ធៀបការឌីជីថលបែបទំនើបរួមបញ្ចូលប្រពៃណី៖ ចែករំលែកថ្ងៃសិរីមង្គលរបស់អ្នកបានលឿន ងាយស្រួល និងទៅដល់ភ្ញៀវគ្រប់ទីកន្លែង។", "defaultCurrency": "USD", "maintenanceMode": false, "resellerEnabled": true, "announcementText": "ប្តូរម៉ូដធៀបការបានគ្រប់ពេលដោយមិនបាច់វាយព័ត៌មានឡើងវិញ — សាកល្បងឥតគិតថ្លៃ ៣ ថ្ងៃ!", "bilingualEnabled": true, "supportReplyTime": "ជាធម្មតាក្រោម ១ នាទី", "videoExportEnabled": true, "announcementEnabled": true}
\.


--
-- Data for Name: templates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.templates (id, name, category, description, tags, is_new, is_popular, is_active, palette, font_style, seal_text, sort_order) FROM stdin;
tpl-khmer-royal-gold	ប្រពៃណីខ្មែរ - ក្រហមមាស	ប្រពៃណី	រចនាបថប្រពៃណីខ្មែរដ៏ប្រណីតជាមួយពណ៌ក្រហមចាស់ លម្អដោយក្បាច់មាស និងត្រាបេះដូង។	["ប្រពៃណី", "ក្រហមមាស", "ពេញនិយម"]	t	t	t	{"bg": "#FAF5F0", "text": "#2B1B1D", "muted": "#6E5659", "accent": "#C9A25B", "primary": "#7A1C24", "surface": "#FFFFFF"}	moul	♥	0
tpl-double-happiness	សុភមង្គលទ្វេដង - ក្រហម	ប្រពៃណី	ធៀបការបែបអាស៊ីបុរាណជាមួយពណ៌ក្រហមសំណាងល្អ និងអក្សរមាសដ៏ស្រស់ស្អាត។	["ប្រពៃណី", "ក្រហម", "មាស"]	f	t	t	{"bg": "#FFF6F3", "text": "#3A1414", "muted": "#7A4A4A", "accent": "#D4AF37", "primary": "#A61C1C", "surface": "#FFFFFF"}	moul	囍	1
tpl-silk-ribbon	បូសូត្រ - ក្រហមស្រា	រ៉ូមែនទិក	ផ្ទៃពណ៌ក្រែមទន់ភ្លន់ លាយឡំជាមួយបូសូត្រពណ៌ក្រហមស្រាដ៏ប្រណីត។	["រ៉ូមែនទិក", "ទំនើប", "ក្រហមស្រា"]	t	t	t	{"bg": "#FBF7F4", "text": "#2A181A", "muted": "#6D5457", "accent": "#D5B278", "primary": "#6B1822", "surface": "#FFFFFF"}	moul	✦	2
tpl-glass-garden-pink	សួនផ្កាកុលាប - ផ្កាឈូក	ផ្កាធម្មជាតិ	រចនាបថសួនផ្កាកុលាបពណ៌ផ្កាឈូកស្រាល សម្រាប់គូស្នេហ៍ដែលចូលចិត្តភាពផ្អែមល្ហែម។	["ផ្កាធម្មជាតិ", "ផ្កាឈូក", "សួនច្បារ"]	f	t	t	{"bg": "#FFF7FA", "text": "#362128", "muted": "#7D5C66", "accent": "#E7B6C4", "primary": "#B85D78", "surface": "#FFFFFF"}	moul	❀	3
tpl-jasmine-green	ផ្កាម្លិះ - បៃតងស្រាល	ផ្កាធម្មជាតិ	ពណ៌បៃតងធម្មជាតិ និងផ្កាម្លិះស ស័ក្តិសមសម្រាប់ពិធីមង្គលការក្នុងសួនច្បារ។	["ផ្កាធម្មជាតិ", "បៃតង", "ស្រស់ស្រាយ"]	f	t	t	{"bg": "#F4F8F4", "text": "#1B2E24", "muted": "#536D5F", "accent": "#A9C4B1", "primary": "#2F5D46", "surface": "#FFFFFF"}	moul	✿	4
tpl-pearl-white	គុជខ្យង - ពណ៌សប្រណីត	សាមញ្ញទំនើប	ភាពសាមញ្ញបែបទំនើបជាមួយពណ៌សគុជខ្យង និងអក្សរពណ៌មាសស្រាលដ៏ថ្លៃថ្នូរ។	["សាមញ្ញទំនើប", "ពណ៌ស", "ប្រណីត"]	t	t	t	{"bg": "#F9F8F6", "text": "#23201D", "muted": "#746D66", "accent": "#C6B08E", "primary": "#4B453F", "surface": "#FFFFFF"}	moul	✧	5
tpl-minimalism-navy	សាមញ្ញទំនើប - ខៀវចាស់	សាមញ្ញទំនើប	ពណ៌ខៀវចាស់បែបផ្លូវការ លាយជាមួយពណ៌ប្រាក់ សម្រាប់ពិធីជប់លៀងពេលល្ងាច។	["សាមញ្ញទំនើប", "ខៀវចាស់", "ទាន់សម័យ"]	f	f	t	{"bg": "#F4F6FA", "text": "#142038", "muted": "#546482", "accent": "#9EB2D4", "primary": "#1C315E", "surface": "#FFFFFF"}	moul	❖	6
tpl-marble-gold	ថ្មម៉ាប - លឿងមាស	ប្រណីត	ផ្ទៃថ្មម៉ាបពណ៌មាសស្រាល បង្ហាញពីភាពអស្ចារ្យ និងសុភមង្គល។	["ប្រណីត", "មាស", "ថ្មម៉ាប"]	t	t	t	{"bg": "#FCF9F0", "text": "#332814", "muted": "#7A6B4F", "accent": "#DFC078", "primary": "#9A7222", "surface": "#FFFFFF"}	moul	♛	7
tpl-baroque-burgundy	បារ៉ូករាជវាំង - ក្រហមចាស់	រាជវាំង	រចនាបថរាជវាំងអឺរ៉ុបលាយក្បាច់ខ្មែរ ពណ៌ក្រហមវ៉ែលវ៉េត និងស៊ុមមាសដ៏អស្ចារ្យ។	["រាជវាំង", "ក្រហមចាស់", "បារ៉ូក"]	t	t	t	{"bg": "#FBF4F4", "text": "#291215", "muted": "#6E4C50", "accent": "#C79F52", "primary": "#63131B", "surface": "#FFFFFF"}	moul	♛	8
tpl-dragon-phoenix	នាគហង្សប្រពៃណី - ក្រហម	ប្រពៃណី	និមិត្តសញ្ញានាគ និងហង្សតំណាងឱ្យសុភមង្គល និងភាពចម្រុងចម្រើនរបស់គ្រួសារ។	["ប្រពៃណី", "នាគហង្ស", "ក្រហម"]	f	t	t	{"bg": "#FFF4F0", "text": "#361313", "muted": "#7B4C4C", "accent": "#D9A74A", "primary": "#9E1B1B", "surface": "#FFFFFF"}	moul	囍	9
tpl-minimalism-brown	សាមញ្ញទំនើប - ត្នោតកាហ្វេ	សាមញ្ញទំនើប	ពណ៌ត្នោតកាហ្វេដ៏កក់ក្តៅ និងសាមញ្ញ សម្រាប់គូស្នេហ៍សម័យថ្មី។	["សាមញ្ញទំនើប", "ត្នោត", "កក់ក្តៅ"]	f	f	t	{"bg": "#F8F4EF", "text": "#2B1F18", "muted": "#725C4F", "accent": "#C4A58B", "primary": "#5E4232", "surface": "#FFFFFF"}	moul	♥	10
tpl-lotus-v2-green	ផ្កាឈូកបៃតង V2 (Lotus V2)	ផ្កាធម្មជាតិ	ធៀបការផ្កាឈូកពណ៌ទឹកបៃតងស្រាល រចនាបថដូច ChungDoi Lotus V2 Green ដ៏ស្រស់ស្អាត។	["ផ្កាឈូក", "បៃតង", "Lotus V2"]	t	t	t	{"bg": "#F3F7F2", "text": "#1B2E24", "muted": "#536D5F", "accent": "#C4A86B", "primary": "#2F5D46", "surface": "#FFFFFF"}	moul	❦	11
tpl-double-happiness-green	សុភមង្គលទ្វេដង - បៃតង	ប្រពៃណី	ធៀបការបៃតងព្រៃដ៏ប្រណីតជាមួយក្បាលកោងសុភមង្គល (囍) និងស៊ុមរូបភាពកោង។	["ប្រពៃណី", "បៃតងព្រៃ", "Double Happiness"]	t	t	t	{"bg": "#FAF7F0", "text": "#172920", "muted": "#51665A", "accent": "#D4AF37", "primary": "#193E2B", "surface": "#FFFFFF"}	moul	囍	12
tpl-calla-lily-white	ផ្កាកាឡាលីលី - សបៃតង	ផ្កាធម្មជាតិ	ផ្កាលីលីពណ៌សបរិសុទ្ធលើផ្ទៃក្រដាសសូត្រ សម្រាប់ពិធីមង្គលការដ៏ស្រស់ស្អាត។	["ផ្កាធម្មជាតិ", "ពណ៌ស", "ថ្លៃថ្នូរ"]	t	f	t	{"bg": "#F9FAF8", "text": "#1F2922", "muted": "#617066", "accent": "#C7B697", "primary": "#3E5245", "surface": "#FFFFFF"}	moul	❀	13
tpl-shuangxi-red	លំនាំ囍សុភមង្គល - ក្រហម	ប្រពៃណី	ផ្ទៃក្រហមពោរពេញដោយលំនាំអក្សរ囍 ស៊ុមរូបរង្វង់មាស និងត្រា囍នៅកណ្ដាល។	["ប្រពៃណី", "ក្រហម", "囍"]	t	f	t	{"bg": "#FFF5EE", "text": "#3A1414", "muted": "#7A4A4A", "accent": "#E8C36A", "primary": "#9E1B1B", "surface": "#FFFFFF"}	moul	囍	14
tpl-porcelain-blue	ប៉សឺឡែន - ខៀវស	ផ្កាធម្មជាតិ	ចានប៉សឺឡែនខៀវសបុរាណ ជាមួយស៊ុមរង្វង់ និងលំនាំគែមក្បាច់។	["បុរាណ", "ខៀវ", "ប៉សឺឡែន"]	f	f	t	{"bg": "#F6F8FC", "text": "#14213D", "muted": "#4F5F80", "accent": "#8FA9DB", "primary": "#1F3F8C", "surface": "#FFFFFF"}	moul	❀	15
tpl-qasr-emerald	វាំងកាស - បៃតងមរកត	ប្រណីត	ខ្លោងទ្វាររាងសោរបែបវាំងអារ៉ាប់ លើផ្ទៃលំនាំធរណីមាត្របៃតងមរកត និងមាស។	["ប្រណីត", "បៃតង", "មាស"]	t	f	t	{"bg": "#F7F3EA", "text": "#13231F", "muted": "#4D6660", "accent": "#D9B45A", "primary": "#0F4C45", "surface": "#FFFFFF"}	moul	✦	16
tpl-mandap-marigold	មណ្ឌប - ក្រហមក្រូចទុំ	ប្រពៃណី	ខ្លោងទ្វារក្បាច់ច្រើនជ្រុង លម្អដោយកម្រងផ្កាក្រូចទុំព្យួរពីលើ។	["ប្រពៃណី", "ក្រហម", "ផ្កាក្រូចទុំ"]	t	f	t	{"bg": "#FFF8EC", "text": "#3A1A14", "muted": "#7A5240", "accent": "#F2A43A", "primary": "#8C1D2C", "surface": "#FFFFFF"}	moul	✿	17
tpl-cherry-blossom-pink	ផ្កាសាគូរ៉ា - ផ្កាឈូក	ផ្កាធម្មជាតិ	ទ្វារព្រះចន្ទរង្វង់ ជាមួយមែកផ្កាសាគូរ៉ា និងស្លឹកផ្កាធ្លាក់ទន់ភ្លន់។	["ផ្កាធម្មជាតិ", "ផ្កាឈូក", "រ៉ូមែនទិក"]	t	f	t	{"bg": "#FFF6F8", "text": "#3A1E28", "muted": "#7B5A65", "accent": "#F4B6C8", "primary": "#B04A6B", "surface": "#FFFFFF"}	moul	✿	18
tpl-santorini-blue	សាន់តូរីនី - ខៀវ	ទំនើប	ដំបូលខៀវ ជញ្ជាំងស និងរលកសមុទ្របែបមេឌីទែរ៉ាណេ។	["ទំនើប", "ខៀវ", "សមុទ្រ"]	f	f	t	{"bg": "#F7FBFF", "text": "#14243D", "muted": "#4F6280", "accent": "#BFD9F2", "primary": "#1E5AA8", "surface": "#FFFFFF"}	moul	⚓	19
tpl-papel-picado-orange	ពិធីបុណ្យទង់ក្រដាស - ទឹកក្រូច	សប្បាយ	ទង់ក្រដាសចម្រុះពណ៌ រូបថតពូឡារ៉ូអ៊ីត សម្រាប់ពិធីសប្បាយរីករាយ។	["សប្បាយ", "ចម្រុះពណ៌", "ពិធីបុណ្យ"]	t	f	t	{"bg": "#FFF8EF", "text": "#3A2414", "muted": "#7A5A40", "accent": "#2BA39A", "primary": "#D9531E", "surface": "#FFFFFF"}	moul	♥	20
tpl-royal-brocade-purple	ក្រណាត់ព្រែរាជវាំង - ស្វាយ	ប្រណីត	ផ្ទៃក្រណាត់ព្រែស្វាយ ស៊ុមមាសពីរជាន់ និងក្បាច់ជ្រុងរាជវាំង។	["ប្រណីត", "ស្វាយ", "មាស"]	f	f	t	{"bg": "#FBF6F0", "text": "#2A1630", "muted": "#6B5570", "accent": "#D7B36A", "primary": "#4A2357", "surface": "#FFFFFF"}	moul	♛	21
tpl-impasto-yellow	គំនូរប្រេង - លឿង	សិល្បៈ	ផ្ទៃថ្មម៉ាប និងស្នាមជក់គំនូរ ស៊ុមរូបរាងសរីរាង្គ។	["សិល្បៈ", "លឿង", "ម៉ាប"]	t	f	t	{"bg": "#FBF8F2", "text": "#2E2410", "muted": "#6E6048", "accent": "#E9C46A", "primary": "#7A5B1E", "surface": "#FFFFFF"}	moul	❦	22
tpl-pixel-purple	ហ្គេមភីកសែល - ស្វាយ	សប្បាយ	ធៀបការបែបហ្គេមរេត្រូ 8-bit ជាមួយបេះដូងភីកសែល។	["សប្បាយ", "ស្វាយ", "ហ្គេម"]	t	f	t	{"bg": "#F4F0FF", "text": "#1E1636", "muted": "#5E5480", "accent": "#FF6FA8", "primary": "#3B2A6B", "surface": "#FFFFFF"}	moul	♥	23
tpl-applique-lace-white	ដាន់តែល - ស	ផ្កាធម្មជាតិ	ស៊ុមដាន់តែលរង្វង់ពណ៌ស និងចំណុចលម្អទន់ភ្លន់។	["សាមញ្ញ", "ពណ៌ស", "ដាន់តែល"]	f	f	t	{"bg": "#FBF9F6", "text": "#2A241F", "muted": "#7A6E64", "accent": "#D9CBB8", "primary": "#6B5B4E", "surface": "#FFFFFF"}	moul	❀	24
tpl-boho-floral-brown	បូហូផ្កាស្ងួត - ត្នោត	ផ្កាធម្មជាតិ	ខ្លោងទ្វារឥន្ទធនូពណ៌ដី និងស្មៅប៉ាំប៉ាសស្ងួតសងខាង។	["បូហូ", "ត្នោត", "ផ្កាស្ងួត"]	t	f	t	{"bg": "#FAF4EE", "text": "#2E1F16", "muted": "#7A6050", "accent": "#D9A47A", "primary": "#8A5A3C", "surface": "#FFFFFF"}	moul	❦	25
tpl-crystal-floral-blue	កញ្ចក់គ្រីស្តាល់ - ខៀវចាស់	ប្រណីត	បង្អួចកញ្ចក់ពណ៌បែបវិមានអឺរ៉ុប ក្បាច់រង្វង់ផ្កាកុលាប។	["ប្រណីត", "ខៀវ", "អឺរ៉ុប"]	f	f	t	{"bg": "#F3F5FA", "text": "#141D33", "muted": "#4F5B78", "accent": "#C9A25B", "primary": "#1D2E55", "surface": "#FFFFFF"}	moul	✦	26
tpl-minimalism-v3-darkred	សាមញ្ញ V3 - ក្រហមចាស់	សាមញ្ញ	ប្លង់ទស្សនាវដ្តីសាមញ្ញ រូបពេញទទឹង និងអក្សរធំៗស្អាត។	["សាមញ្ញ", "ក្រហមចាស់", "ទំនើប"]	t	f	t	{"bg": "#FFFFFF", "text": "#1F1416", "muted": "#6E5A5D", "accent": "#B89B72", "primary": "#6E1423", "surface": "#FFFFFF"}	moul	♥	27
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, password_hash, created_at) FROM stdin;
user-demo-1	សុខ ដារ៉ា & ចាន់ សុខា	dara.sokha@example.com	123456	2026-08-01 10:00:00+00
\.


--
-- Data for Name: wedding_guides; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wedding_guides (id, title, read_time, category, summary, is_active, sort_order) FROM stdin;
guide-1	របៀបបង្កើតវីដេអូធៀបការដោយមិនចាំបាច់ចេះកាត់ត	អាន ៣ នាទី	វីដេអូ	បំប្លែងធៀបការអនឡាញរបស់អ្នកទៅជាវីដេអូ Full HD សម្រាប់ផុសលើ Facebook Stories, Reels និង Telegram។	t	0
guide-2	តើគួរផ្ញើធៀបការមុនថ្ងៃមង្គលការប៉ុន្មានសប្តាហ៍?	អាន ៤ នាទី	ផែនការ	កាលវិភាគដ៏ល្អបំផុតសម្រាប់ការផ្ញើធៀបការអនឡាញ និងការតាមដានការឆ្លើយតប (RSVP) ពីភ្ញៀវ។	t	1
guide-3	របៀបប្តូរម៉ូដធៀបការដោយមិនបាច់វាយព័ត៌មានឡើងវិញ	អាន ៣ នាទី	គន្លឹះ	ប្តូរពីម៉ូដប្រពៃណីទៅម៉ូដទំនើបបានភ្លាមៗក្នុងមួយចុច ដោយរក្សាទុកតំណភ្ជាប់ចាស់ដដែល។	t	2
guide-4	ព័ត៌មានសំខាន់ៗដែលគួរមានក្នុងធៀបការសម័យថ្មី	អាន ៥ នាទី	ប្រពៃណី	បញ្ជីត្រួតពិនិត្យពេញលេញ៖ ឈ្មោះមាតាបិតា ម៉ោងកម្មវិធី ផែនទីទីតាំង រូបភាព និងព័ត៌មាន KHQR។	t	3
\.


--
-- PostgreSQL database dump complete
--

\unrestrict dr6LNSe7cSeyxdqilt9HBuRBkCfXBbhCGBxcrwdIOWEmchbbXLyikhK4wgOcvkT

