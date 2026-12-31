(() => {
  'use strict';

  const DATA = window.STG_DATA || { EGYPT_GOVS: [], COUNTRIES: [], QUOTES: [], LANG_META: [], EXTRA_LANGS: {}, ACHIEVEMENTS: [], TASBEEH_DEFAULTS: [], WIZARD_HABITS: [], DAILY_ADVICE: {} };
  const AUTH = window.STG_AUTH;
  const CLOUD = window.STG_CLOUD;
  const PRO = window.STG_PRO;
  const PLANNER = window.STG_PLANNER;
  const TOOLKIT = window.STG_TOOLKIT;
  const ENH = window.STG_ENH;
  const ESS = window.STG_ESS;
  const SKY = window.STG_SKY;
  const ACADEMY = window.STG_ACADEMY;
  const EMOJI = window.STG_EMOJI;
  const TURBO = window.STG_TURBO;
  const NEXT = window.STG_NEXT;
  const FINPRO = window.STG_FINPRO;
  const FAITH = window.STG_FAITH;
  const APEX = window.STG_APEX;
  const STUDIO = window.STG_STUDIO;
  const SCHOLAR = window.STG_SCHOLAR;
  const P610 = window.STG_P610;
  const P1115 = window.STG_P1115;
  const P1620 = window.STG_P1620;
  const V2 = window.STG_V2;
  const SEC = window.STG_SEC;
  const PROD = window.STG_PROD;
  const GROWTH = window.STG_GROWTH;
  let editingItemCtx = null;
  const DEFAULT_PLAYLIST_ID = 'PLJEObnngeJJg';
  const QURAN_TOTAL_PAGES = 604;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 106;
  const PRAYER_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const TREE_EMOJIS = ['🌲', '🌳', '🌴', '🌿', '🌸', '🍃', '🌵'];

  // ---------- I18N (Arabic, English + 4 extra languages via EXTRA_LANGS) ----------
  const BASE_I18N = {
    ar: {
      doc_title: 'Step to Grow — قَدَم', brand_sub: 'قَدَم • Qadam',
      nav_overview: 'نظرة عامة', nav_prayer: 'الصلاة والورد', nav_tasks: 'المهام',
      nav_schedule: 'جدول اليوم', nav_habits: 'العادات', nav_wellness: 'الصحة وعجلة الحياة', nav_pomodoro: 'المذاكرة والموسيقى',
      grp_today: 'اليوم', grp_focus: 'التركيز والصحة', grp_growth: 'المال والنمو',
      wallpaper_title: '🖼️ خلفية الشاشة (Set a Wallpaper + تناسق تلقائي)', upload_wallpaper: '📤 رفع صورة من جهازك',
      clear_wallpaper: 'إزالة الخلفية', wp_blur: 'ضبابية الخلفية', wp_dim: 'درجة التعتيم', wp_harmony: '🎨 تناسق ألوان الواجهة تلقائياً مع الخلفية',
      tell_day_title: '🎙️ احكي لي يومك (جملة واحدة = تُسجَّل تلقائياً)', ph_tell_day: 'مثلاً: صرفت 80 غداء / شربت 2 مية / تمرنت 30 دقيقة / 14:30 اجتماع',
      send_it: 'سجّل', day_rings_title: '⭕ حلقات يومك',
      move_title: '🏃 الرياضة والحركة الأسبوعية', move_today_lbl: 'دقايق اليوم', steps_today_lbl: 'خطوات اليوم', move_streak_lbl: 'سلسلة أيام',
      sleep_title: '🌙 النوم والاستعداد للنوم', sleep_chk_bed: 'في السرير قبل ميعاد النوم', sleep_chk_phone: 'الموبايل بعيد 30 دقيقة قبل النوم', sleep_last7: 'آخر 7 ليالي',
      supps_title: '💊 المكملات والفيتامينات', life_wheel_title: '🎯 عجلة الحياة (توازنك من 10)',
      nav_expenses: 'المصاريف والتوفير', nav_growth: 'الإنجازات والتحديات', nav_journal: 'المفكرة والعدّادات', nav_history: 'السجل اليومي', nav_toolkit: 'الأدوات المتقدمة (20)', nav_prohub: 'السوبر هب (Pro)', nav_academy: 'الأكاديمية والمسارات',
      footer_tag: 'قَدَم — خطوتك اليومية للنمو', ft_about: 'عن قَدَم', ft_privacy: 'الخصوصية', ft_security: 'الأمان', ft_status: 'حالة المزامنة', ft_docs: 'الدليل', ft_academy: 'الأكاديمية', ft_prohub: 'السوبر هب', ft_data: 'إدارة بياناتي', ft_updates: '🆕 المستجدات',
      mob_home: 'الرئيسية', mob_prayer: 'الصلاة', mob_tasks: 'المهام', mob_study: 'مذاكرة', mob_exp: 'مصاريف', mob_growth: 'إنجاز', mob_history: 'السجل',
      auth_login: 'تسجيل دخول', auth_signup: 'حساب جديد', auth_username: 'اسم المستخدم أو البريد', auth_password: 'كلمة المرور (6 أحرف+)',
      auth_logout: 'خروج', auth_local_note: '© Step to Grow • قَدَم',
      wiz_title: '✨ خصّص Step to Grow على مقاسك', wiz_prev: 'السابق', wiz_next: 'التالي', wiz_finish: 'ابدأ رحلتي 🚀',
      btn_close_day: '🌙 قفل اليوم', add_habit_quick: '+ أضف العادة',
      brain_dump_title: '💡 صندوق الأفكار العابرة (Brain Dump)', ph_dump: 'ارمي أي فكرة بسرعة قبل ما تنساها...',
      tasbeeh_dhikr_total: 'إجمالي هذا الذكر:', ph_custom_dhikr: 'أضف ذكراً مخصصاً...',
      history_day_title: '📆 السجل اليومي (يوم بيوم)', history_recent_days: 'آخر الأيام المسجلة',
      modules_title: 'الأقسام الظاهرة في القائمة', rerun_wizard: '✨ إعادة معالج التخصيص (10 أسئلة)',
      closeout_title: '🌙 ملخص وقفل اليوم',
      saved_local: 'محفوظ محلياً', btn_themes: '🎨 الثيمات', btn_quick_expense: '+ مصروف سريع',
      demo_load: '', demo_reload: '',
      daily_quote: '✨ نصيحة واقتباس اليوم', next_prayer: 'الصلاة القادمة', btn_track_prayers: 'تتبع الصلوات ←',
      water_title: '💧 شرب المية اليوم', cups: 'كوبايات',
      kpi_tasks: 'مهام اليوم', kpi_worship_habits: 'الصلوات والعادات', kpi_today_exp: 'مصروف اليوم', kpi_savings_left: 'المتبقي للتحويش',
      kpi_today_total: 'إجمالي اليوم', kpi_month_total: 'إجمالي الشهر', kpi_top_cat: 'أكتر فئة صرف', kpi_nospend: 'أيام بدون مصاريف',
      ov_top_tasks: 'أهم مهام اليوم', view_all: 'عرض الكل ←', ov_quick_focus: 'مذاكرة وتركيز سريع',
      open_player_timer: 'المشغّل والمؤقت ←', ov_quick_prayers: 'صلوات اليوم السريعة', wird_adhkar: 'الورد والأذكار ←',
      ov_habits: 'عادات اليوم', manage_habits: 'إدارة ←', ov_top_spending: 'أكتر حاجة بتصرف عليها',
      details: 'التفاصيل ←', ov_savings_jars: 'حصّالات التوفير', manage_savings: 'إدارة التحويش ←',
      ph_new_task: 'اكتب مهمة جديدة...', prio_high: 'عالية', prio_medium: 'متوسطة', prio_low: 'منخفضة',
      prio_high_full: 'أولوية عالية', prio_medium_full: 'أولوية متوسطة', prio_low_full: 'أولوية منخفضة',
      add: 'إضافة', add_plus: '+ إضافة', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق', confirm: 'تأكيد', clear: 'مسح', reset: 'تصفير', disable: 'إيقاف',
      today_timings: 'مواقيت اليوم', refresh_timings: '🔄 تحديث', city_settings: '⚙️ الدولة والمدينة',
      lbl_country_pick: 'الدولة (كل الدول)', lbl_gov: 'المحافظة (مصر)', lbl_city: 'المدينة (يدوي)', lbl_country: 'اسم الدولة',
      lbl_method: 'طريقة الحساب', method_5: 'الهيئة المصرية للمساحة', method_4: 'أم القرى (مكة)',
      method_3: 'رابطة العالم الإسلامي', method_8: 'الخليج / دبي', method_2: 'ISNA', method_1: 'كراتشي', method_13: 'ديانت (تركيا)',
      lbl_alert_min: 'تنبيه (د)', lbl_offset_min: 'فارق (د)', save_fetch: 'حفظ وجلب المواقيت',
      prayer_week_title: 'تتبع الصلوات (آخر 7 أيام)', week_commit: 'التزام الأسبوع:',
      quran_title: '📖 الورد اليومي للقرآن', pages_today: 'صفحة اليوم', juz_btn: 'جزء (20 ص)',
      khatmah_total: 'إجمالي الختمة:', daily_target: 'هدفي اليومي:', new_khatmah: 'ختمة جديدة', khatmah_pct: 'من الختمة',
      tasbeeh_title: '📿 السبحة الإلكترونية', open_target: 'مفتوح', target_lbl: 'الهدف:', tasbeeh_total_lbl: 'الإجمالي المحفوظ:',
      adhkar_title: 'أذكار الصباح والمساء', adhkar_morning: 'أذكار الصباح', adhkar_evening: 'أذكار المساء', reset_adhkar: 'تصفير الأذكار لليوم',
      ph_task_full: 'إيه المهمة اللي عايز تنجزها؟', ph_tag: 'تصنيف', add_task: '+ إضافة مهمة',
      filter_all: 'الكل', filter_today: 'اليوم', filter_active: 'قيد التنفيذ', filter_done: 'مكتملة', filter_high: 'عالية فقط', clear_done: 'مسح المكتملة',
      schedule_title: '📅 تقسيم ساعات اليوم (Time Blocking)', schedule_sub: 'اكتب خطتك في كل ساعة (مذاكرة، شغل، صلاة، راحة) وتتحفظ تلقائياً.', clear_day: 'مسح اليوم',
      ph_habit: 'اسم العادة اليومية', add_habit: '+ إضافة عادة', habits_empty: 'مفيش عادات مضافة لسه!',
      mode_focus: 'تركيز', mode_short: 'راحة قصيرة', mode_long: 'راحة طويلة', lbl_subject: 'المادة:', lbl_linked_task: 'المهمة:',
      no_linked_task: '— بدون ربط بمهمة —', btn_start: 'ابدأ', btn_pause: 'إيقاف مؤقت', btn_stop_short: 'إيقاف',
      reset_btn: 'إعادة', skip_btn: 'تخطي',
      yt_auto_lbl: 'تشغيل الموسيقى تلقائياً مع المذاكرة وإيقافها في الراحة',
      strict_forest_lbl: 'وضع شجرة التركيز الصارم (تذبل الشجرة لو استسلمت بدري)',
      pomo_sound_lbl: 'صوت تنبيه عند انتهاء الجلسة',
      music_hub_title: '🎧 مشغّل الموسيقى (Spotify / YouTube / الكل)', yt_open: 'فتح خارجياً ↗',
      yt_file_title: 'لتشغيل يوتيوب بدون الخطأ 153',
      yt_file_desc: 'افتح التطبيق عبر Start-Yawmi.bat أو من رابط GitHub Pages (HTTPS) عشان يشتغل المشغّل جوه الصفحة!',
      yt_open_now: 'فتح القائمة الآن ↗', ph_music_url: 'الصق رابط بلاي ليست Spotify / YouTube / SoundCloud...', load_save: 'تشغيل وحفظ',
      ambient_title: '🌧 أصوات تركيز بدون نت', amb_off: 'إيقاف', amb_rain: '🌧 مطر', amb_brown: '🌊 ضوضاء دافئة', amb_wind: '🍃 هواء', volume: 'مستوى الصوت',
      forest_title: '🌳 حديقة التركيز الخاصة بك (Focus Forest)',
      study_week_title: 'إحصائيات المذاكرة الأسبوعية', sessions_today: 'جلسات اليوم', minutes_today: 'دقايق اليوم', sessions_total: 'الإجمالي',
      subjects_title: 'مواد المذاكرة', ph_subject: 'أضف مادة...', timer_durations: 'إعدادات مدد المؤقت', dur_focus: 'تركيز (د)', dur_short: 'راحة قصيرة', dur_long: 'راحة طويلة',
      export_csv: 'تصدير CSV (Excel)', add_exp_title: 'تسجيل مصروف في ثواني', amount: 'المبلغ', category: 'الفئة', note: 'ملاحظة', note_opt: 'ملاحظة', ph_exp_note: 'غداء، مواصلات', date: 'التاريخ', action: 'إجراء',
      log_expense: '+ تسجيل المصروف', save_edit: 'حفظ التعديل', cancel_edit: 'إلغاء التعديل',
      budget_plan_title: 'خطة الميزانية والتوفير الشهري', savings_mechanism: 'آلية التحويش', monthly_income: 'الدخل الشهري', savings_target_lbl: 'هدف التحويش', fixed: 'مبلغ', quick_rule: 'قاعدة:', save_plan: 'حفظ خطة الشهر',
      six_month_title: 'مقارنة آخر 6 شهور', legend_exp: 'المصاريف', legend_save: 'التوفير', donut_title: 'توزيع المصاريف حسب الفئة',
      goals_title: 'حصّالات التوفير', new_goal: '+ هدف جديد', goal_name: 'اسم الهدف', goal_target: 'المبلغ المطلوب', goal_saved: 'محوّش حالياً', icon: 'أيقونة',
      bills_title: '🧾 الفواتير والاشتراكات (كاشف التسريب)', new_bill: '+ فاتورة', bill_name: 'الاسم', bill_day: 'اليوم',
      debts_title: '🤝 الديون والسلف (ليك وعليك)', new_debt: '+ سلفة', person_name: 'اسم الشخص', debt_type: 'النوع', owed_to_me: 'فلوس ليا', i_owe: 'فلوس عليّا',
      history_title: 'سجل مصاريف الشهر', ph_search: 'ابحث...', expenses_empty: 'مفيش مصاريف مسجلة في الشهر ده.',
      download_png: '📸 تحميل بطاقة إنجازك (PNG)', print_pdf: '🖨 تقرير PDF / طباعة',
      heatmap_title: '🟩 خريطة الحرارة السنوية للالتزام (Heatmap)', badges_title: '🏆 أوسمة الاجتهاد والمثابرة',
      challenges_title: '🤝 تحديات بينك وبين صحابك (رابط مشاركة)', new_challenge: '+ تحدي جديد',
      ch_name: 'اسم التحدي', ch_type: 'نوع القياس', ch_goal: 'الهدف الرقمي', create_challenge: 'إنشاء التحدي وتوليد الرابط',
      ch_prayers: 'صلوات مسجلة', ch_study: 'دقائق مذاكرة', ch_quran: 'صفحات قرآن', ch_tasks: 'مهام منجزة', ch_habits: 'إنجازات عادات',
      journal_title: '📝 مفكرة وتقييم اليوم', mood_lbl: 'مزاجك / طاقتك',
      mood_fire: '🔥 حماس', mood_happy: '😄 مبسوط', mood_good: '🙂 تمام', mood_ok: '😐 عادي', mood_tired: '😓 مضغوط',
      win_lbl: 'أهم حاجة أنجزتها', tomorrow_lbl: 'خطة بكرة', save_journal: 'حفظ تقييم اليوم',
      countdowns_title: '⏳ العدّادات التنازلية', cd_title_lbl: 'الحدث', add_cd: '+ عدّاد', journal_archive_title: 'أرشيف المفكرة',
      settings_title: 'الإعدادات والبلد والثيمات والخلفيات', lbl_username: 'اسمك (لبطاقة الإنجاز)', lbl_lang: 'اللغة / Language', lbl_currency: 'العملة',
      choose_bg: 'خلفية متحركة (Particles)', bg_fireflies: '✨ جزيئات متطايرة', bg_stars: '🌌 نجوم ليلية', bg_constellation: '🕸 شبكة ذكية',
      bg_bubbles: '🫧 فقاعات ناعمة', bg_rain: '🌧 مطر هادي', bg_none: 'ثابت',
      choose_theme: 'اختر الثيم', lbl_budget_alert: 'تنبيه الميزانية (%)', lbl_water_target: 'هدف المية (كوبايات)', save_settings: 'حفظ الإعدادات',
      pin_settings_title: 'قفل الخصوصية (PIN)', pin_on: 'القفل مفعّل ✅', pin_off: 'القفل غير مفعّل.', ph_pin: '4 أرقام', enable_pin: 'تفعيل',
      backup_title: 'النسخ الاحتياطي (محلي)', export_json: 'تصدير JSON', import_json: 'استرجاع JSON', reset_all: 'مسح كل البيانات',
      quick_exp_title: 'إضافة مصروف سريع', cmd_title: '⚡ أوامر سريعة (Ctrl+K)', ph_cmd: 'ابحث عن صفحة أو إجراء...',
      pin_title: 'Step to Grow مقفول', pin_sub: 'أدخل الرقم السري المكوّن من 4 أرقام', pin_wrong: 'الرقم السري غير صحيح',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      days: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      today_word: 'اليوم', am: 'ص', pm: 'م',
      prayers: { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' },
      cats: { food: 'أكل وشرب', transport: 'مواصلات', bills: 'فواتير', shopping: 'تسوق', health: 'صحة', fun: 'ترفيه', edu: 'تعليم', other: 'أخرى' },
      themes: { light: 'فاتح كلاسيكي', dark: 'داكن هادئ', midnight: 'منتصف الليل', emerald: 'زمردي هادي', warm: 'دافئ / ورقي', ocean: 'أزرق محيطي', amoled: 'أسود AMOLED' },
      all_cats: 'كل الفئات', total_word: 'الإجمالي', done_word: 'تمت ✓', next_word: 'القادمة', log_word: 'سجّلها',
      paid_word: 'مدفوعة ✓', pay_bill_btn: 'سجّلها كمصروف', deposit_btn: '+ إيداع', withdraw_btn: '- سحب', transfer_btn: 'تحويل للتحويش',
      completed_pct: '% منجز', of: 'من', left_word: 'متبقي:', hrs: 'ساعة', min_s: 'د', day_s: 'يوم',
      income_word: 'الدخل', savings_word: 'التحويش', spendable_word: 'متاح للصرف', custom_city: 'مدينة أخرى (يدوي)',
    },
    en: {
      doc_title: 'Step to Grow — Qadam', brand_sub: 'Qadam • قَدَم',
      nav_overview: 'Overview', nav_prayer: 'Prayer & Adhkar', nav_tasks: 'Tasks',
      nav_schedule: 'Day Schedule', nav_habits: 'Habits', nav_wellness: 'Wellness & Life', nav_pomodoro: 'Study & Music',
      grp_today: 'Today', grp_focus: 'Focus & Health', grp_growth: 'Money & Growth',
      wallpaper_title: '🖼️ Set a Wallpaper (Auto Color Harmony)', upload_wallpaper: '📤 Upload Image',
      clear_wallpaper: 'Clear Wallpaper', wp_blur: 'Blur', wp_dim: 'Overlay Dim', wp_harmony: '🎨 Auto-harmonize UI colors with wallpaper',
      tell_day_title: '🎙️ Tell me your day (one sentence routes itself)', ph_tell_day: 'e.g. spent 80 lunch / drank 2 water / walked 30 min / 14:30 meeting',
      send_it: 'Log it', day_rings_title: '⭕ Day Rings',
      move_title: '🏃 Sport & Move (Weekly)', move_today_lbl: 'Min today', steps_today_lbl: 'Steps today', move_streak_lbl: 'Streak',
      sleep_title: '🌙 Sleep & Wind-down', sleep_chk_bed: 'In bed by bedtime', sleep_chk_phone: 'Phone away 30m before bed', sleep_last7: 'Last 7 nights',
      supps_title: '💊 Supplements & Vitamins', life_wheel_title: '🎯 Life Wheel (1–10)',
      nav_expenses: 'Budget & Savings', nav_growth: 'Growth & Badges', nav_journal: 'Journal & Timers', nav_history: 'Daily Archive', nav_toolkit: 'Pro Toolkit (20)', nav_prohub: 'Skyrocket Hub (Pro)', nav_academy: 'Academy & Roadmaps',
      footer_tag: 'Qadam — Your daily step to grow', ft_about: 'About Qadam', ft_privacy: 'Privacy', ft_security: 'Security', ft_status: 'Sync Status', ft_docs: 'Guide', ft_academy: 'Academy', ft_prohub: 'Pro Hub', ft_data: 'My Data', ft_updates: '🆕 Updates',
      mob_home: 'Home', mob_prayer: 'Prayer', mob_tasks: 'Tasks', mob_study: 'Study', mob_exp: 'Budget', mob_growth: 'Growth', mob_history: 'Archive',
      auth_login: 'Log In', auth_signup: 'Sign Up', auth_username: 'Username or Email', auth_password: 'Password (6+ chars)',
      auth_logout: 'Log out', auth_local_note: '© Step to Grow • Qadam',
      wiz_title: '✨ Personalize Step to Grow', wiz_prev: 'Back', wiz_next: 'Next', wiz_finish: 'Start My Journey 🚀',
      btn_close_day: '🌙 Close Day', add_habit_quick: '+ Add Habit',
      brain_dump_title: '💡 Quick Brain Dump', ph_dump: 'Drop a quick thought before you forget...',
      tasbeeh_dhikr_total: 'This dhikr total:', ph_custom_dhikr: 'Add custom dhikr...',
      history_day_title: '📆 Day-by-Day Activity Archive', history_recent_days: 'Recent Logged Days',
      modules_title: 'Visible Sidebar Modules', rerun_wizard: '✨ Re-run 10-Question Wizard',
      closeout_title: '🌙 End-of-Day Closeout',
      saved_local: 'Saved locally', btn_themes: '🎨 Themes', btn_quick_expense: '+ Quick Expense',
      demo_load: 'Demo Data', demo_reload: 'Demo Data',
      daily_quote: '✨ Daily Quote & Tip', next_prayer: 'Next Prayer', btn_track_prayers: 'Track Prayers →',
      water_title: '💧 Water Intake Today', cups: 'cups',
      kpi_tasks: 'Today Tasks', kpi_worship_habits: 'Prayers & Habits', kpi_today_exp: 'Spent Today', kpi_savings_left: 'Projected Savings',
      kpi_today_total: 'Today Total', kpi_month_total: 'Month Total', kpi_top_cat: 'Top Category', kpi_nospend: 'No-Spend Days',
      ov_top_tasks: 'Priority Tasks', view_all: 'View all →', ov_quick_focus: 'Quick Focus',
      open_player_timer: 'Open Player →', ov_quick_prayers: 'Today’s Prayers', wird_adhkar: 'Adhkar →',
      ov_habits: 'Daily Habits', manage_habits: 'Manage →', ov_top_spending: 'Top Spending',
      details: 'Details →', ov_savings_jars: 'Savings Jars', manage_savings: 'Manage →',
      ph_new_task: 'Add a new task...', prio_high: 'High', prio_medium: 'Medium', prio_low: 'Low',
      prio_high_full: 'High Priority', prio_medium_full: 'Medium Priority', prio_low_full: 'Low Priority',
      add: 'Add', add_plus: '+ Add', save: 'Save', cancel: 'Cancel', close: 'Close', confirm: 'Confirm', clear: 'Clear', reset: 'Reset', disable: 'Disable',
      today_timings: 'Today’s Timings', refresh_timings: '🔄 Refresh', city_settings: '⚙️ Country & City',
      lbl_country_pick: 'Country (World)', lbl_gov: 'Governorate (Egypt)', lbl_city: 'City (custom)', lbl_country: 'Country Name',
      lbl_method: 'Method', method_5: 'Egyptian Survey Authority', method_4: 'Umm Al-Qura',
      method_3: 'Muslim World League', method_8: 'Gulf Region', method_2: 'ISNA', method_1: 'Karachi', method_13: 'Diyanet (Turkey)',
      lbl_alert_min: 'Alert (m)', lbl_offset_min: 'Offset (m)', save_fetch: 'Save & Fetch',
      prayer_week_title: 'Prayer Tracker (Last 7 Days)', week_commit: 'Weekly rate:',
      quran_title: '📖 Daily Quran Reading', pages_today: 'pages today', juz_btn: '1 Juz (20p)',
      khatmah_total: 'Current Khatmah:', daily_target: 'Daily target:', new_khatmah: 'New Khatmah', khatmah_pct: 'of Khatmah',
      tasbeeh_title: '📿 Digital Tasbeeh', open_target: 'Open', target_lbl: 'Target:', tasbeeh_total_lbl: 'Total saved:',
      adhkar_title: 'Morning & Evening Adhkar', adhkar_morning: 'Morning', adhkar_evening: 'Evening', reset_adhkar: 'Reset today’s Adhkar',
      ph_task_full: 'What do you want to get done?', ph_tag: 'Tag', add_task: '+ Add Task',
      filter_all: 'All', filter_today: 'Today', filter_active: 'Active', filter_done: 'Done', filter_high: 'High Only', clear_done: 'Clear Done',
      schedule_title: '📅 Daily Time Blocking Schedule', schedule_sub: 'Plan each hour (study, work, prayer, rest). Saves automatically.', clear_day: 'Clear Day',
      ph_habit: 'Habit name', add_habit: '+ Add Habit', habits_empty: 'No habits yet!',
      mode_focus: 'Focus', mode_short: 'Short Break', mode_long: 'Long Break', lbl_subject: 'Subject:', lbl_linked_task: 'Task:',
      no_linked_task: '— No linked task —', btn_start: 'Start', btn_pause: 'Pause', btn_stop_short: 'Pause',
      reset_btn: 'Reset', skip_btn: 'Skip',
      yt_auto_lbl: 'Auto-play music on Focus & pause on break',
      strict_forest_lbl: 'Strict Focus Forest mode (sprout wilts if you quit early)',
      pomo_sound_lbl: 'Chime sound on session end',
      music_hub_title: '🎧 Music Hub (Spotify / YouTube / All)', yt_open: 'Open External ↗',
      yt_file_title: 'Play YouTube without Error 153',
      yt_file_desc: 'Launch via Start-Yawmi.bat or GitHub Pages (HTTPS) to play embedded YouTube smoothly!',
      yt_open_now: 'Open Playlist Now ↗', ph_music_url: 'Paste Spotify / YouTube / SoundCloud playlist URL...', load_save: 'Load & Save',
      ambient_title: '🌧 Offline Focus Sounds', amb_off: 'Off', amb_rain: '🌧 Rain', amb_brown: '🌊 Warm Noise', amb_wind: '🍃 Wind', volume: 'Volume',
      forest_title: '🌳 Your Focus Forest Garden',
      study_week_title: 'Weekly Study Stats', sessions_today: 'Today', minutes_today: 'Minutes', sessions_total: 'Total',
      subjects_title: 'Study Subjects', ph_subject: 'Add subject...', timer_durations: 'Timer Durations', dur_focus: 'Focus (m)', dur_short: 'Short', dur_long: 'Long',
      export_csv: 'Export CSV (Excel)', add_exp_title: 'Quick Add Expense', amount: 'Amount', category: 'Category', note: 'Note', note_opt: 'Note', ph_exp_note: 'Lunch, commute', date: 'Date', action: 'Action',
      log_expense: '+ Add Expense', save_edit: 'Save Changes', cancel_edit: 'Cancel Edit',
      budget_plan_title: 'Monthly Budget & Savings Plan', savings_mechanism: 'Savings Rule', monthly_income: 'Monthly Income', savings_target_lbl: 'Savings Target', fixed: 'Fixed', quick_rule: 'Rule:', save_plan: 'Save Plan',
      six_month_title: 'Last 6 Months Comparison', legend_exp: 'Expenses', legend_save: 'Savings', donut_title: 'Spending by Category',
      goals_title: 'Savings Jars', new_goal: '+ New Goal', goal_name: 'Goal Name', goal_target: 'Target', goal_saved: 'Saved', icon: 'Icon',
      bills_title: '🧾 Recurring Bills (Leak Detector)', new_bill: '+ Bill', bill_name: 'Name', bill_day: 'Day',
      debts_title: '🤝 Debts & IOUs', new_debt: '+ Entry', person_name: 'Person', debt_type: 'Type', owed_to_me: 'Owed to me', i_owe: 'I owe',
      history_title: 'Monthly Expense History', ph_search: 'Search...', expenses_empty: 'No expenses logged this month.',
      download_png: '📸 Download Wrapped Card (PNG)', print_pdf: '🖨 PDF / Print Report',
      heatmap_title: '🟩 Annual Consistency Heatmap', badges_title: '🏆 Persistence Badges',
      challenges_title: '🤝 Friend Challenges (Share Link)', new_challenge: '+ New Challenge',
      ch_name: 'Challenge Name', ch_type: 'Metric', ch_goal: 'Target', create_challenge: 'Create & Generate Link',
      ch_prayers: 'Prayers Logged', ch_study: 'Study Minutes', ch_quran: 'Quran Pages', ch_tasks: 'Tasks Done', ch_habits: 'Habit Check-ins',
      journal_title: '📝 Daily Journal', mood_lbl: 'Mood / Energy',
      mood_fire: '🔥 Motivated', mood_happy: '😄 Happy', mood_good: '🙂 Good', mood_ok: '😐 Okay', mood_tired: '😓 Stressed',
      win_lbl: 'Biggest win today', tomorrow_lbl: 'Plan for tomorrow', save_journal: 'Save Entry',
      countdowns_title: '⏳ Countdowns', cd_title_lbl: 'Event', add_cd: '+ Add', journal_archive_title: 'Journal Archive',
      settings_title: 'Settings, Country, Themes & Backgrounds', lbl_username: 'Your Name (for award card)', lbl_lang: 'Language / اللغة', lbl_currency: 'Currency',
      choose_bg: 'Animated Background (Particles)', bg_fireflies: '✨ Fireflies', bg_stars: '🌌 Stars', bg_constellation: '🕸 Constellation',
      bg_bubbles: '🫧 Soft Bubbles', bg_rain: '🌧 Calm Rain', bg_none: 'Off',
      choose_theme: 'Choose Theme', lbl_budget_alert: 'Budget Alert (%)', lbl_water_target: 'Water Goal (cups)', save_settings: 'Save Settings',
      pin_settings_title: 'Privacy Lock (PIN)', pin_on: 'PIN enabled ✅', pin_off: 'PIN disabled.', ph_pin: '4 digits', enable_pin: 'Enable',
      backup_title: 'Backup (Local)', export_json: 'Export JSON', import_json: 'Restore JSON', reset_all: 'Clear All Data',
      quick_exp_title: 'Quick Expense', cmd_title: '⚡ Quick Commands (Ctrl+K)', ph_cmd: 'Search page or action...',
      pin_title: 'Step to Grow Locked', pin_sub: 'Enter your 4-digit PIN', pin_wrong: 'Incorrect PIN',
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      today_word: 'Today', am: 'AM', pm: 'PM',
      prayers: { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' },
      cats: { food: 'Food', transport: 'Transport', bills: 'Bills', shopping: 'Shopping', health: 'Health', fun: 'Fun', edu: 'Education', other: 'Other' },
      themes: { light: 'Classic Light', dark: 'Calm Dark', midnight: 'Midnight', emerald: 'Calm Emerald', warm: 'Warm Paper', ocean: 'Ocean Blue', amoled: 'AMOLED Black' },
      all_cats: 'All Categories', total_word: 'Total', done_word: 'Done ✓', next_word: 'Next', log_word: 'Mark',
      paid_word: 'Paid ✓', pay_bill_btn: 'Log Expense', deposit_btn: '+ Deposit', withdraw_btn: '- Withdraw', transfer_btn: 'Transfer Surplus',
      completed_pct: '% done', of: 'of', left_word: 'Left:', hrs: 'h', min_s: 'm', day_s: 'days',
      income_word: 'Income', savings_word: 'Savings', spendable_word: 'Spendable', custom_city: 'Other city (custom)',
    },
  };

  function L() { return state.settings.lang || 'ar'; }
  function isAr() { return L() === 'ar'; }
  function t(key) {
    const lang = L();
    if (lang === 'ar') return BASE_I18N.ar[key] ?? key;
    if (lang === 'en') return BASE_I18N.en[key] ?? key;
    return (DATA.EXTRA_LANGS[lang] && DATA.EXTRA_LANGS[lang][key]) || BASE_I18N.en[key] || BASE_I18N.ar[key] || key;
  }

  const THEMES = [
    { id: 'dark', colors: ['#0b0f19', '#35c9a5', '#a78bfa'] },
    { id: 'light', colors: ['#f4f6fb', '#0d9488', '#7c3aed'] },
    { id: 'midnight', colors: ['#080c18', '#a78bfa', '#35c9a5'] },
    { id: 'amoled', colors: ['#000000', '#35c9a5', '#f5c451'] },
    { id: 'emerald', colors: ['#f0f9f5', '#059669', '#0d9488'] },
    { id: 'warm', colors: ['#f7f1e6', '#b45309', '#0f766e'] },
    { id: 'ocean', colors: ['#0c192c', '#38bdf8', '#2dd4bf'] },
  ];

  const ADHKAR_DATA = {
    morning: [
      { id: 'm1', text: 'آية الكرسي: ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...﴾', target: 1 },
      { id: 'm2', text: 'سورة الإخلاص (قُلْ هُوَ اللَّهُ أَحَدٌ)', target: 3 },
      { id: 'm3', text: 'المعوذتان (الفلق والناس)', target: 3 },
      { id: 'm4', text: 'أصبحنا وأصبح الملك لله، والحمد لله...', target: 1 },
      { id: 'm5', text: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', target: 3 },
      { id: 'm6', text: 'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً', target: 3 },
      { id: 'm7', text: 'سبحان الله وبحمده', target: 100 },
    ],
    evening: [
      { id: 'e1', text: 'آية الكرسي: ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...﴾', target: 1 },
      { id: 'e2', text: 'سورة الإخلاص (قُلْ هُوَ اللَّهُ أَحَدٌ)', target: 3 },
      { id: 'e3', text: 'المعوذتان (الفلق والناس)', target: 3 },
      { id: 'e4', text: 'أمسينا وأمسى الملك لله، والحمد لله...', target: 1 },
      { id: 'e5', text: 'أعوذ بكلمات الله التامات من شر ما خلق', target: 3 },
      { id: 'e6', text: 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', target: 7 },
      { id: 'e7', text: 'أستغفر الله وأتوب إليه', target: 100 },
    ],
  };

  const CATEGORIES = [
    { id: 'food', emoji: '🍔', color: '#f59e0b' }, { id: 'transport', emoji: '🚕', color: '#3b82f6' },
    { id: 'bills', emoji: '🧾', color: '#8b5cf6' }, { id: 'shopping', emoji: '🛍️', color: '#ec4899' },
    { id: 'health', emoji: '💊', color: '#10b981' }, { id: 'fun', emoji: '🎮', color: '#06b6d4' },
    { id: 'edu', emoji: '📚', color: '#6366f1' }, { id: 'other', emoji: '📦', color: '#64748b' },
  ];
  const PRIORITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };
  const PRIORITY_CLS = { critical: 'prio-critical', high: 'prio-high', medium: 'prio-medium', low: 'prio-low' };

  function prayerLabel(k) { return t('prayers')[k] || k; }
  function allCategories() { return [...CATEGORIES, ...((state && state.settings && state.settings.customCategories) || [])]; }
  function catLabel(id) {
    const custom = ((state && state.settings && state.settings.customCategories) || []).find((x) => x.id === id);
    if (custom) return custom.label;
    return t('cats')[id] || id;
  }
  function getCategory(id) { const c = allCategories().find((x) => x.id === id) || CATEGORIES[7]; return { ...c, label: catLabel(c.id) }; }
  function viewTitle(v) {
    const map = { overview: 'nav_overview', prayer: 'nav_prayer', tasks: 'nav_tasks', schedule: 'nav_schedule', habits: 'nav_habits', wellness: 'nav_wellness', pomodoro: 'nav_pomodoro', expenses: 'nav_expenses', growth: 'nav_growth', journal: 'nav_journal', history: 'nav_history', toolkit: 'nav_toolkit', prohub: 'nav_prohub', academy: 'nav_academy' };
    return t(map[v] || 'nav_overview');
  }

  // ---------- Date / Util Helpers ----------
  function toLocalISO(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function toMonthKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }
  function parseISODate(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
  function addDays(iso, delta) { const d = parseISODate(iso); d.setDate(d.getDate() + delta); return toLocalISO(d); }
  function diffDaysFromToday(iso) { return Math.round((parseISODate(iso) - parseISODate(toLocalISO())) / 86400000); }
  function daysInMonth(mk) { const [y, m] = mk.split('-').map(Number); return new Date(y, m, 0).getDate(); }
  function shiftMonth(mk, delta) { const [y, m] = mk.split('-').map(Number); return toMonthKey(new Date(y, m - 1 + delta, 1)); }
  function formatMonthLabel(mk) { const [y, m] = mk.split('-').map(Number); return `${t('months')[m - 1]} ${y}`; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function simpleHash(pin) { const s = `stg::${pin}::2026`; let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'h_' + (h >>> 0).toString(16); }

  // ---------- Default State ----------
  function defaultState() {
    return {
      alexandriaDefaultApplied: true,
      wizardCompleted: false,
      settings: {
        userName: '',
        lang: 'ar',
        theme: 'dark',
        bgMode: 'fireflies',
        sidebarCollapsed: false,
        wallpaper: { type: 'none', value: '', blur: 6, dim: 0.45, harmony: true, accent: '', accentAlt: '', isDark: true },
        countryCode: 'EG',
        currency: 'ج.م',
        alertThreshold: 80,
        waterTarget: 8,
        glassMl: 250,
        moveGoalMin: 150,
        wordOfYear: 'Grow',
        sleepPlan: { bedtime: '22:00', wakeup: '07:00' },
        celebrations: true,
        liquidGlass: true,
        glassBlur: 20,
        minimalMode: false,
        lbPublic: true,
        chimeTone: 'soft',
        autoLockMin: 0,
        lastBackupAt: 0,
        customTheme: { enabled: false, bg: '#0b1120', primary: '#6366f1', teal: '#2dd4bf' },
        customCategories: [],
        pinHash: null,
        modules: { prayer: true, tasks: true, schedule: true, habits: true, wellness: true, pomodoro: true, expenses: true, growth: true, journal: true, history: true },
        pomo: { focus: 25, short: 5, long: 15, sound: true, strictForest: true },
        music: {
          platform: 'youtube',
          autoPlay: true,
          url: `https://youtube.com/playlist?list=${DEFAULT_PLAYLIST_ID}`,
          saved: [{ name: 'Study Playlist (Default)', platform: 'youtube', url: `https://youtube.com/playlist?list=${DEFAULT_PLAYLIST_ID}` }],
        },
        prayer: { city: 'Alexandria', country: 'Egypt', method: 5, alertMin: 10, offsetMin: 0 },
      },
      prayerCache: { date: null, cityKey: '', timings: null, hijri: '' },
      prayerLogs: {}, quran: { targetDaily: 20, totalPages: 0, byDate: {} },
      tasbeeh: {
        activeId: 't_subhan',
        phrases: (DATA.TASBEEH_DEFAULTS || []).map((x) => ({ ...x })),
        byDate: {}, // { 'YYYY-MM-DD': { t_subhan: 12, ... } }
        totals: {}, // { t_subhan: 45, ... }
      },
      adhkarLogs: {}, waterLogs: {},
      tasks: [], habits: [], brainDump: [], closedDays: {},
      schedule: {}, // { 'YYYY-MM-DD': { '6': 'text', ... } }
      subjects: [{ id: 's_gen', name: 'مذاكرة عامة' }],
      studyLogs: [], forest: [], // [{ date, emoji, minutes, withered }]
      expenses: [], recurringBills: [], debts: [],
      monthlyPlan: { income: 0, savingsMode: 'percent', savingsValue: 20 },
      savingsGoals: [], countdowns: [], journal: {}, challenges: [],
      stickyNotes: [], visionBoard: [],
      moveLogs: {}, sleepLogs: {}, supplements: [],
      lifeWheel: { faith: 7, health: 6, study: 7, work: 6, money: 6, balance: 6 },
      streakFreeze: { usedDates: [] }, lastKnownLevel: 1,
      pomoStats: { totalSessions: 0, byDate: {} },
      ess: { incomes: [], qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 }, quranBookmark: { surah: 'الفاتحة', ayah: 1, juz: 1 }, customAdhkar: [], fontScale: 1 },
    };
  }

  function activeStorageKey() {
    if (currentCloudUser) return `stg_cloud_${currentCloudUser.id}`;
    return AUTH ? AUTH.getActiveStorageKey() : 'yawmi_dashboard_v2';
  }
  function loadState() {
    const key = activeStorageKey();
    let parsed = null;
    if (SEC && SEC.safeReadJSON) {
      const read = SEC.safeReadJSON(key);
      if (read.corrupt) {
        setTimeout(() => showToast(isAr()
          ? '⚠️ تم رصد بيانات محلية تالفة — تم حفظ نسخة منها في الأمان قبل الاستعادة'
          : '⚠️ Corrupt local data detected — quarantined safely before recovery'), 500);
        return defaultState();
      }
      if (!read.ok || read.missing || !read.data) return defaultState();
      parsed = read.data;
    } else {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return defaultState();
        parsed = JSON.parse(raw);
      } catch { return defaultState(); }
    }
    try {
      const base = defaultState();
      const merged = {
        ...base, ...parsed,
        settings: {
          ...base.settings, ...(parsed.settings || {}),
          modules: { ...base.settings.modules, ...((parsed.settings && parsed.settings.modules) || {}) },
          pomo: { ...base.settings.pomo, ...((parsed.settings && parsed.settings.pomo) || {}) },
          music: { ...base.settings.music, ...((parsed.settings && parsed.settings.music) || {}) },
          prayer: { ...base.settings.prayer, ...((parsed.settings && parsed.settings.prayer) || {}) },
        },
        prayerCache: { ...base.prayerCache, ...(parsed.prayerCache || {}) },
        quran: { ...base.quran, ...(parsed.quran || {}), byDate: { ...((parsed.quran && parsed.quran.byDate) || {}) } },
        tasbeeh: {
          ...base.tasbeeh,
          ...(parsed.tasbeeh || {}),
          phrases: (parsed.tasbeeh && Array.isArray(parsed.tasbeeh.phrases) && parsed.tasbeeh.phrases.length)
            ? parsed.tasbeeh.phrases
            : base.tasbeeh.phrases,
          byDate: { ...((parsed.tasbeeh && parsed.tasbeeh.byDate) || {}) },
          totals: { ...((parsed.tasbeeh && parsed.tasbeeh.totals) || {}) },
        },
        monthlyPlan: { ...base.monthlyPlan, ...(parsed.monthlyPlan || {}) },
        pomoStats: { ...base.pomoStats, ...(parsed.pomoStats || {}), byDate: { ...((parsed.pomoStats && parsed.pomoStats.byDate) || {}) } },
        brainDump: Array.isArray(parsed.brainDump) ? parsed.brainDump : [],
        closedDays: { ...(parsed.closedDays || {}) },
        streakFreeze: { usedDates: (parsed.streakFreeze && Array.isArray(parsed.streakFreeze.usedDates)) ? parsed.streakFreeze.usedDates : [] },
        lastKnownLevel: Number(parsed.lastKnownLevel) || 1,
        moveLogs: { ...(parsed.moveLogs || {}) },
        sleepLogs: { ...(parsed.sleepLogs || {}) },
        supplements: Array.isArray(parsed.supplements) ? parsed.supplements : [],
        stickyNotes: Array.isArray(parsed.stickyNotes) ? parsed.stickyNotes : [],
        visionBoard: Array.isArray(parsed.visionBoard) ? parsed.visionBoard : [],
        lifeWheel: { ...base.lifeWheel, ...(parsed.lifeWheel || {}) },
        ess: {
          ...base.ess,
          ...(parsed.ess || {}),
          incomes: (parsed.ess && Array.isArray(parsed.ess.incomes)) ? parsed.ess.incomes : [],
          qada: { ...base.ess.qada, ...((parsed.ess && parsed.ess.qada) || {}) },
          quranBookmark: { ...base.ess.quranBookmark, ...((parsed.ess && parsed.ess.quranBookmark) || {}) },
          customAdhkar: (parsed.ess && Array.isArray(parsed.ess.customAdhkar)) ? parsed.ess.customAdhkar : [],
          fontScale: (parsed.ess && typeof parsed.ess.fontScale === 'number') ? parsed.ess.fontScale : 1,
        },
      };
      // Migrate legacy single tasbeeh counter cleanly
      if (parsed.tasbeeh && typeof parsed.tasbeeh.total === 'number' && !parsed.tasbeeh.totals) {
        merged.tasbeeh.totals.t_subhan = parsed.tasbeeh.total;
      }
      if (parsed.settings && parsed.settings.yt && parsed.settings.yt.playlistId && !parsed.settings.music) {
        merged.settings.music.url = `https://youtube.com/playlist?list=${parsed.settings.yt.playlistId}`;
        merged.settings.music.autoPlay = parsed.settings.yt.autoPlay !== false;
      }
      if (!parsed.alexandriaDefaultApplied) {
        if ((merged.settings.prayer.city || '').toLowerCase() === 'cairo') {
          merged.settings.prayer.city = 'Alexandria';
          merged.prayerCache = { date: null, cityKey: '', timings: null, hijri: '' };
        }
        merged.alexandriaDefaultApplied = true;
      }
      return (SEC && SEC.migrateState) ? SEC.migrateState(merged) : merged;
    } catch { return defaultState(); }
  }

  let currentCloudUser = null;
  let currentView = 'overview';
  let taskFilter = 'all';
  let adhkarTab = 'morning';
  let selectedMonth = toMonthKey();
  let editingExpenseId = null;
  let lastAlertedPrayerKey = null;
  let pinBuffer = '';
  let currentJournalMood = '🙂';
  let historySelectedDate = toLocalISO();
  let authTab = 'login';
  let lastSuggestedHabit = null;
  let taskViewMode = 'list'; // 'list' | 'kanban'
  let musicFloating = false;
  let musicHomeParent = null;
  let musicHomeNext = null;
  let quoteIndex = new Date().getDate() % Math.max(1, DATA.QUOTES.length);

  let state = loadState();

  const pomo = { mode: 'focus', running: false, remainingSec: state.settings.pomo.focus * 60, endAt: null, timerId: null };

  function updateSyncPill(status, text) {
    const lbl = document.getElementById('sync-status-label');
    const dot = document.getElementById('sync-status-dot');
    if (!lbl || !dot) return;
    if (status === 'synced') { lbl.textContent = isAr() ? '☁️ متزامن تلقائياً' : '☁️ Auto-synced'; dot.style.background = 'var(--emerald)'; }
    else if (status === 'syncing') { lbl.textContent = isAr() ? '⏳ جاري المزامنة...' : '⏳ Syncing...'; dot.style.background = 'var(--amber)'; }
    else if (status === 'error') {
      lbl.textContent = isAr() ? '⚠️ خطأ مزامنة' : '⚠️ Sync error';
      dot.style.background = 'var(--rose)';
      const pill = document.getElementById('btn-sync-now');
      if (pill && text) pill.title = text;
    }
    else { lbl.textContent = text || t('saved_local'); dot.style.background = 'var(--teal)'; }
  }
  if (CLOUD) CLOUD.onStatus(updateSyncPill);

  function saveState() {
    if (SEC && SEC.SCHEMA_VERSION) state._schemaVersion = SEC.SCHEMA_VERSION;
    state._updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(activeStorageKey(), JSON.stringify(state));
    } catch {
      showToast(isAr() ? '⚠️ مساحة التخزين ممتلئة — احذف الخلفية الكبيرة أو صدّر نسخة احتياطية JSON' : '⚠️ Storage full — clear large wallpaper or export JSON backup');
    }
    if (CLOUD && currentCloudUser) CLOUD.schedulePush(currentCloudUser.id, () => state);
  }
  function money(v) { const n = Number(v) || 0; return `${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 })} ${state.settings.currency}`; }
  function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden'); clearTimeout(showToast._t); showToast._t = setTimeout(() => el.classList.add('hidden'), 2800); }

  // ---------- Animated Canvas Background Engine ----------
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
  let bgParticles = [], bgRaf = null;

  function themeAccentRGB() {
    const map = { light: '79,70,229', dark: '99,102,241', emerald: '5,150,105', warm: '180,83,9', ocean: '56,189,248', amoled: '167,139,250' };
    return map[state.settings.theme] || '99,102,241';
  }
  function themeAltRGB() {
    const map = { light: '13,148,136', dark: '45,212,191', emerald: '13,148,136', warm: '15,118,110', ocean: '45,212,191', amoled: '45,212,191' };
    return map[state.settings.theme] || '45,212,191';
  }
  function initBgParticles() {
    if (!bgCanvas || !bgCtx) return;
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    const mode = state.settings.bgMode || 'fireflies';
    if (mode === 'none') { bgParticles = []; bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height); return; }
    const count = mode === 'rain' ? 75 : mode === 'stars' ? 90 : mode === 'constellation' ? 46 : mode === 'bubbles' ? 24 : 36;
    bgParticles = Array.from({ length: count }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      r: mode === 'bubbles' ? 8 + Math.random() * 20 : mode === 'stars' ? 1 + Math.random() * 2 : 2 + Math.random() * 3.5,
      vx: mode === 'rain' ? -0.6 : (Math.random() - 0.5) * (mode === 'stars' ? 0.12 : 0.45),
      vy: mode === 'rain' ? 3.8 + Math.random() * 3 : mode === 'bubbles' ? -(0.3 + Math.random() * 0.55) : (Math.random() - 0.5) * (mode === 'stars' ? 0.1 : 0.45),
      a: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));
  }
  function tickBg() {
    if (!bgCtx || !bgCanvas) return;
    const mode = state.settings.bgMode || 'fireflies';
    const w = bgCanvas.width, h = bgCanvas.height;
    bgCtx.clearRect(0, 0, w, h);
    if (mode !== 'none' && !document.hidden) {
      const rgb1 = themeAccentRGB(), rgb2 = themeAltRGB();
      for (let i = 0; i < bgParticles.length; i++) {
        const p = bgParticles[i];
        p.x += p.vx; p.y += p.vy; p.phase += 0.025;
        if (p.x < -30) p.x = w + 30; if (p.x > w + 30) p.x = -30;
        if (p.y < -30) p.y = h + 30; if (p.y > h + 30) p.y = -30;
        const alpha = mode === 'stars' || mode === 'fireflies' ? p.a * (0.55 + 0.45 * Math.sin(p.phase)) : p.a;
        const col = i % 2 === 0 ? rgb1 : rgb2;
        if (mode === 'rain') {
          bgCtx.strokeStyle = `rgba(${col},${alpha * 0.5})`;
          bgCtx.lineWidth = 1.2;
          bgCtx.beginPath(); bgCtx.moveTo(p.x, p.y); bgCtx.lineTo(p.x - 4, p.y + 15); bgCtx.stroke();
        } else if (mode === 'bubbles') {
          bgCtx.strokeStyle = `rgba(${col},${alpha * 0.45})`;
          bgCtx.fillStyle = `rgba(${col},${alpha * 0.08})`;
          bgCtx.lineWidth = 1.4;
          bgCtx.beginPath(); bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); bgCtx.fill(); bgCtx.stroke();
        } else {
          bgCtx.fillStyle = `rgba(${col},${alpha})`;
          bgCtx.beginPath(); bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); bgCtx.fill();
          if (mode === 'fireflies') {
            bgCtx.fillStyle = `rgba(${col},${alpha * 0.2})`;
            bgCtx.beginPath(); bgCtx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); bgCtx.fill();
          }
        }
        if (mode === 'constellation') {
          for (let j = i + 1; j < bgParticles.length; j++) {
            const q = bgParticles[j], dx = p.x - q.x, dy = p.y - q.y, dist = Math.hypot(dx, dy);
            if (dist < 130) {
              bgCtx.strokeStyle = `rgba(${rgb1},${(1 - dist / 130) * 0.18})`;
              bgCtx.lineWidth = 1;
              bgCtx.beginPath(); bgCtx.moveTo(p.x, p.y); bgCtx.lineTo(q.x, q.y); bgCtx.stroke();
            }
          }
        }
      }
    }
    bgRaf = requestAnimationFrame(tickBg);
  }
  function setBgMode(mode) {
    state.settings.bgMode = mode;
    document.querySelectorAll('#bg-mode-pills [data-bg-mode]').forEach((b) => b.classList.toggle('active', b.dataset.bgMode === mode));
    initBgParticles();
  }

  // ---------- Unified Music Hub (YouTube / Spotify / SoundCloud / Apple Music) ----------
  function parseMusicEmbed(urlRaw, platform) {
    const raw = (urlRaw || '').trim();
    const isFile = window.location.protocol === 'file:';
    if (platform === 'spotify' || /open\.spotify\.com/i.test(raw)) {
      const m = raw.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|episode|show)\/([a-zA-Z0-9]+)/i);
      const embedUrl = m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : 'https://open.spotify.com/embed/playlist/37i9dQZF1DX8Uebhn9wzrS?utm_source=generator';
      const openUrl = m ? raw : 'https://open.spotify.com';
      return { platform: 'spotify', embedUrl, openUrl, wrapClass: 'spotify-tall', isFileBlocked: false };
    }
    if (platform === 'soundcloud' || /soundcloud\.com/i.test(raw)) {
      const src = /^https?:\/\//i.test(raw) ? raw : 'https://soundcloud.com/lofi_girl';
      return {
        platform: 'soundcloud',
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(src)}&color=%234f46e5&auto_play=false&show_teaser=false`,
        openUrl: src, wrapClass: 'tall-audio', isFileBlocked: false,
      };
    }
    if (platform === 'apple' || /music\.apple\.com/i.test(raw)) {
      const embedUrl = raw.includes('music.apple.com') ? raw.replace('music.apple.com', 'embed.music.apple.com') : 'https://embed.music.apple.com/us/playlist/pure-focus/pl.u-DdAN8N5CakV7Y';
      return { platform: 'apple', embedUrl, openUrl: raw || 'https://music.apple.com', wrapClass: 'spotify-tall', isFileBlocked: false };
    }
    // YouTube default
    const listMatch = raw.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    const vidMatch = raw.match(/(?:youtu\.be\/|watch\?v=|embed\/)([a-zA-Z0-9_-]{11})/);
    const pid = listMatch ? listMatch[1] : (!vidMatch && /^[a-zA-Z0-9_-]{10,}$/.test(raw) ? raw : DEFAULT_PLAYLIST_ID);
    const openUrl = listMatch || !vidMatch ? `https://www.youtube.com/playlist?list=${pid}` : `https://www.youtube.com/watch?v=${vidMatch[1]}`;
    const origin = !isFile ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
    const embedUrl = vidMatch && !listMatch
      ? `https://www.youtube.com/embed/${vidMatch[1]}?enablejsapi=1&rel=0${origin}`
      : `https://www.youtube.com/embed/videoseries?list=${pid}&enablejsapi=1&rel=0${origin}`;
    return { platform: 'youtube', embedUrl, openUrl, wrapClass: '', isFileBlocked: isFile };
  }

  function renderMusicHub(autoStart = false) {
    const m = state.settings.music;
    const info = parseMusicEmbed(m.url, m.platform);
    const iframe = document.getElementById('music-iframe');
    const notice = document.getElementById('yt-file-notice');
    const wrap = document.getElementById('music-embed-wrap');
    const note = document.getElementById('music-helper-note');
    wrap.className = `music-embed-wrap ${info.wrapClass}`;
    document.getElementById('music-open-link').href = info.openUrl;
    document.getElementById('yt-notice-open').href = info.openUrl;
    document.getElementById('music-url-input').value = m.url || '';
    document.querySelectorAll('#music-platform-tabs [data-music-plat]').forEach((b) => b.classList.toggle('active', b.dataset.musicPlat === info.platform));

    if (info.isFileBlocked) {
      iframe.classList.add('hidden'); iframe.removeAttribute('src'); notice.classList.remove('hidden');
      note.textContent = isAr() ? 'شغّل Start-Yawmi.bat أو ارفع على GitHub Pages عشان يوتيوب يشتغل بدون الخطأ 153.' : 'Launch Start-Yawmi.bat or host on GitHub Pages to avoid Error 153.';
    } else {
      notice.classList.add('hidden'); iframe.classList.remove('hidden');
      const target = info.platform === 'youtube' && autoStart ? info.embedUrl + '&autoplay=1' : info.embedUrl;
      if (iframe.getAttribute('src') !== target) iframe.setAttribute('src', target);
      note.textContent = info.platform === 'spotify'
        ? (isAr() ? 'مشغّل Spotify مدمج! الصق رابط أي Playlist من حسابك في Spotify.' : 'Spotify embed active! Paste any playlist link from your Spotify account.')
        : (isAr() ? 'المشغّل مدمج وجاهز للتشغيل أثناء المذاكرة ✅' : 'Embedded player ready for your focus session ✅');
    }

    document.getElementById('saved-playlists-chips').innerHTML = (m.saved || []).map((pl, idx) => `
      <button class="chip-btn" data-load-playlist="${idx}">${pl.platform === 'spotify' ? '🟢' : pl.platform === 'soundcloud' ? '🟠' : pl.platform === 'apple' ? '🍎' : '▶️'} ${esc(pl.name)}</button>
    `).join('');
  }
  function ytCommand(cmd) {
    if (state.settings.music.platform !== 'youtube' || window.location.protocol === 'file:') return;
    const iframe = document.getElementById('music-iframe');
    if (iframe && iframe.contentWindow) try { iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: cmd, args: [] }), '*'); } catch {}
  }

  // ---------- Audio: Chime (selectable tone via ENH) & Offline Ambient ----------
  function playChime() {
    if (ENH) { ENH.playTone(state.settings.chimeTone || 'soft'); return; }
  }
  const ambient = { ctx: null, src: null, gain: null, mode: 'off', lfo: null };
  function stopAmbient() { if (ambient.src) { try { ambient.src.stop(); } catch {} ambient.src = null; } if (ambient.lfo) { try { ambient.lfo.stop(); } catch {} ambient.lfo = null; } ambient.mode = 'off'; updateAmbientUI(); }
  function startAmbient(mode) {
    stopAmbient(); if (mode === 'off') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!ambient.ctx) ambient.ctx = new AC();
      const ctx = ambient.ctx; if (ctx.state === 'suspended') ctx.resume();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) { const w = Math.random() * 2 - 1; if (mode === 'brown') { data[i] = (last + 0.02 * w) / 1.02; last = data[i]; data[i] *= 3.2; } else data[i] = w * 0.5; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const flt = ctx.createBiquadFilter(), g = ctx.createGain();
      g.gain.value = (Number(document.getElementById('ambient-volume').value) || 0.35) * 0.6;
      if (mode === 'rain') { flt.type = 'bandpass'; flt.frequency.value = 1100; flt.Q.value = 0.6; }
      else if (mode === 'wind') { flt.type = 'lowpass'; flt.frequency.value = 420; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 260; lfo.connect(lg); lg.connect(flt.frequency); lfo.start(); ambient.lfo = lfo; }
      else { flt.type = 'lowpass'; flt.frequency.value = 600; }
      src.connect(flt); flt.connect(g); g.connect(ctx.destination); src.start();
      ambient.src = src; ambient.gain = g; ambient.mode = mode; updateAmbientUI();
    } catch {}
  }
  function updateAmbientUI() {
    const names = { off: t('amb_off'), rain: t('amb_rain'), brown: t('amb_brown'), wind: t('amb_wind') };
    document.getElementById('ambient-status').textContent = names[ambient.mode] || t('amb_off');
    document.querySelectorAll('#ambient-buttons [data-ambient]').forEach((b) => b.classList.toggle('active', b.dataset.ambient === ambient.mode));
  }

  // ---------- Countries, Governorates & Languages ----------
  function populateLanguages() {
    const sel = document.getElementById('set-lang');
    sel.innerHTML = DATA.LANG_META.map((l) => `<option value="${l.code}">${l.label} (${l.dir.toUpperCase()})</option>`).join('');
    sel.value = L();
  }
  function populateCountries() {
    const opts = DATA.COUNTRIES.map((c) => `<option value="${c.code}">${isAr() ? c.ar : c.en} — ${c.curCode}</option>`).join('');
    ['pr-country-select', 'set-country-select'].forEach((id) => {
      const el = document.getElementById(id); if (!el) return;
      el.innerHTML = opts; el.value = state.settings.countryCode || 'EG';
    });
  }
  function populateGovernorateSelects() {
    const opts = DATA.EGYPT_GOVS.map((g) => `<option value="${esc(g.city)}">${isAr() ? g.ar : g.en}</option>`).join('')
      + `<option value="__custom__">${t('custom_city')}</option>`;
    const matched = DATA.EGYPT_GOVS.find((g) => g.city.toLowerCase() === (state.settings.prayer.city || '').toLowerCase());
    const val = matched && (state.settings.prayer.country || '').toLowerCase() === 'egypt' ? matched.city : '__custom__';
    ['pr-gov-quick', 'pr-gov-select'].forEach((id) => { const el = document.getElementById(id); if (el) { el.innerHTML = opts; el.value = val; } });
  }
  function applyCountrySelection(code, autoFetch = true) {
    const c = DATA.COUNTRIES.find((x) => x.code === code); if (!c) return;
    state.settings.countryCode = c.code;
    state.settings.currency = c.currency;
    state.settings.prayer.country = c.en;
    state.settings.prayer.city = c.city;
    state.settings.prayer.method = c.method;
    state.prayerCache = { date: null, cityKey: '', timings: null, hijri: '' };
    saveState(); populateCountries(); populateGovernorateSelects();
    if (autoFetch) fetchPrayerTimes(true);
    showToast(`${isAr() ? c.ar : c.en} • ${c.currency}`);
  }
  function cityDisplayName() {
    const c = state.settings.prayer.city || 'Alexandria';
    const g = DATA.EGYPT_GOVS.find((x) => x.city.toLowerCase() === c.toLowerCase());
    if (g && (state.settings.prayer.country || '').toLowerCase() === 'egypt') return isAr() ? `${g.ar}، مصر` : `${g.en}, Egypt`;
    return `${c}, ${state.settings.prayer.country}`;
  }
  function applyLanguage() {
    const meta = DATA.LANG_META.find((l) => l.code === L()) || DATA.LANG_META[0];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    document.title = t('doc_title');
    document.getElementById('btn-lang-toggle').textContent = isAr() ? 'EN' : 'عربي';
    document.getElementById('btn-copy-summary').textContent = isAr() ? '📋 ملخص' : '📋 Summary';
    document.getElementById('btn-open-help').textContent = isAr() ? '❓ مساعدة' : '❓ Help';
    document.querySelectorAll('[data-i18n]').forEach((el) => { const k = el.dataset.i18n; el.textContent = t(k); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
    document.getElementById('btn-prev-month').textContent = meta.dir === 'rtl' ? '→' : '←';
    document.getElementById('btn-next-month').textContent = meta.dir === 'rtl' ? '←' : '→';
    document.getElementById('exp-submit-btn').textContent = editingExpenseId ? t('save_edit') : t('log_expense');
    populateLanguages(); populateCountries(); populateGovernorateSelects(); populateCategorySelects();
  }
  function getDynamicGreeting() {
    const h = new Date().getHours(), name = state.settings.userName ? (isAr() ? ` يا ${state.settings.userName}` : `, ${state.settings.userName}`) : '';
    if (h >= 5 && h < 12) return isAr() ? `🌅 صباح الخير${name}، خطوة جديدة نحو هدفك` : `🌅 Good morning${name} — step forward today`;
    if (h >= 12 && h < 17) return isAr() ? `☀️ نهارك سعيد${name}، كمّل مثابرتك` : `☀️ Good afternoon${name} — keep going`;
    if (h >= 17 && h < 21) return isAr() ? `🌇 مساء الخير${name}، راجع إنجازك اليوم` : `🌇 Good evening${name} — review your wins`;
    return isAr() ? `🌙 ليلة هادية${name}، لا تنسَ أذكارك` : `🌙 Peaceful night${name} — rest & recharge`;
  }

  // ---------- Prayer Times ----------
  function prayerCityKey() { const p = state.settings.prayer; return `${p.city}|${p.country}|${p.method}`.toLowerCase(); }
  function applyOffset(hhmm, off) { if (!hhmm) return null; const [h, m] = String(hhmm).split(' ')[0].split(':').map(Number); if (Number.isNaN(h)) return null; const tot = ((h * 60 + m + (Number(off) || 0)) % 1440 + 1440) % 1440; return `${String(Math.floor(tot / 60)).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`; }
  function formatTime12(hhmm) { if (!hhmm) return '—'; const [h, m] = hhmm.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? t('pm') : t('am')}`; }
  function getAdjustedTimings() { if (!state.prayerCache.timings) return null; const out = {}; PRAYER_KEYS.forEach((k) => { out[k] = applyOffset(state.prayerCache.timings[k], state.settings.prayer.offsetMin); }); return out; }
  async function fetchPrayerTimes(force = false) {
    const today = toLocalISO(), key = prayerCityKey();
    if (!force && state.prayerCache.date === today && state.prayerCache.cityKey === key && state.prayerCache.timings) return;
    const p = state.settings.prayer;
    try {
      const res = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(p.city)}&country=${encodeURIComponent(p.country)}&method=${encodeURIComponent(p.method)}`);
      const data = await res.json(); const tim = data && data.data && data.data.timings; if (!tim) return;
      const hij = data.data.date && data.data.date.hijri;
      state.prayerCache = { date: today, cityKey: key, timings: { Fajr: tim.Fajr.split(' ')[0], Sunrise: tim.Sunrise ? tim.Sunrise.split(' ')[0] : '', Dhuhr: tim.Dhuhr.split(' ')[0], Asr: tim.Asr.split(' ')[0], Maghrib: tim.Maghrib.split(' ')[0], Isha: tim.Isha.split(' ')[0] }, hijri: hij ? `${hij.day} ${hij.month.ar || hij.month.en} ${hij.year}` : '' };
      saveState(); if (force) showToast('🕌 ✓');
    } catch {}
    renderPrayerCountdownTick(); if (currentView === 'prayer' || currentView === 'overview') renderAll();
  }
  function getNextPrayerInfo() {
    const timings = getAdjustedTimings(); if (!timings) return null;
    const now = new Date(), nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    for (const k of PRAYER_KEYS) { const hhmm = timings[k]; if (!hhmm) continue; const [h, m] = hhmm.split(':').map(Number); if (h * 3600 + m * 60 > nowSec) return { key: k, label: prayerLabel(k), time: hhmm, diffSec: h * 3600 + m * 60 - nowSec, isTomorrow: false }; }
    const [h, m] = timings.Fajr.split(':').map(Number);
    return { key: 'Fajr', label: `${prayerLabel('Fajr')}`, time: timings.Fajr, diffSec: 86400 - nowSec + h * 3600 + m * 60, isTomorrow: true };
  }
  function formatHMS(s) { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function renderPrayerCountdownTick() {
    const info = getNextPrayerInfo(), ae = document.getElementById('global-prayer-alert');
    document.getElementById('ov-prayer-city').textContent = cityDisplayName();
    if (!info) {
      document.getElementById('ov-next-prayer-name').textContent = '—'; document.getElementById('ov-next-prayer-time').textContent = '—';
      document.getElementById('ov-prayer-countdown').textContent = '--:--:--'; document.getElementById('prayer-hero-title').textContent = `${t('next_prayer')}: —`;
      document.getElementById('prayer-countdown-lg').textContent = '--:--:--'; ae.classList.add('hidden'); return;
    }
    const clk = formatHMS(info.diffSec), ts = formatTime12(info.time);
    document.getElementById('ov-next-prayer-name').textContent = info.label;
    document.getElementById('ov-next-prayer-time').textContent = ts;
    document.getElementById('ov-prayer-countdown').textContent = clk;
    document.getElementById('prayer-hero-title').textContent = `${t('next_prayer')}: ${info.label} (${ts})`;
    document.getElementById('prayer-countdown-lg').textContent = clk;
    const am = Number(state.settings.prayer.alertMin) || 0;
    if (am > 0 && info.diffSec <= am * 60 && info.diffSec > 0) {
      ae.innerHTML = `<span>🕌 ${Math.ceil(info.diffSec / 60)} ${t('min_s')} → <strong>${esc(info.label)}</strong> (${ts})</span>`;
      ae.classList.remove('hidden');
      const ak = `${toLocalISO()}_${info.key}`; if (lastAlertedPrayerKey !== ak) { lastAlertedPrayerKey = ak; playChime(); if (TOOLKIT) TOOLKIT.sendNotification('Step to Grow 🕌', `${info.label} — ${ts}`); }
    } else ae.classList.add('hidden');
  }

  // ---------- Growth Metrics, XP, Levels & Achievements ----------
  function computeMetrics() {
    let totalPrayers = 0, fullPrayerDays = 0;
    const dayScores = {};
    const addScore = (dt, pts) => { if (dt) dayScores[dt] = (dayScores[dt] || 0) + pts; };
    Object.entries(state.prayerLogs || {}).forEach(([dt, obj]) => {
      const c = PRAYER_KEYS.filter((k) => obj && obj[k]).length;
      totalPrayers += c; if (c === 5) fullPrayerDays++; if (c) addScore(dt, c);
    });
    let habitChecks = 0;
    state.habits.forEach((h) => Object.keys(h.logs || {}).forEach((dt) => { if (h.logs[dt]) { habitChecks++; addScore(dt, 1); } }));
    const doneTasks = state.tasks.filter((x) => x.done).length;
    state.tasks.filter((x) => x.done && x.due).forEach((x) => addScore(x.due, 1));
    const trees = (state.forest || []).filter((tr) => !tr.withered).length;
    const studyMinutes = (state.studyLogs || []).reduce((s, l) => { addScore(l.date, 2); return s + (Number(l.minutes) || 0); }, 0);
    const quranPages = Number(state.quran.totalPages) || 0;
    Object.entries(state.quran.byDate || {}).forEach(([dt, p]) => { if (p > 0) addScore(dt, 2); });
    const journalCount = Object.keys(state.journal || {}).length;
    Object.keys(state.journal || {}).forEach((dt) => addScore(dt, 1));
    const tasbeehTotal = Object.values(state.tasbeeh.totals || {}).reduce((s, v) => s + (Number(v) || 0), 0);
    const hasBudgetPlan = (Number(state.monthlyPlan.income) || 0) > 0 || state.savingsGoals.length > 0;
    const challengesCount = (state.challenges || []).length;
    const activeDays = Object.keys(dayScores).length;
    const xp = totalPrayers * 15 + habitChecks * 10 + doneTasks * 12 + trees * 25 + Math.floor(quranPages * 3) + journalCount * 20 + Math.floor(tasbeehTotal / 10) * 5;
    const level = Math.floor(xp / 250) + 1;
    const xpInLevel = xp % 250;
    const rankIcon = level >= 10 ? '👑' : level >= 6 ? '🏆' : level >= 3 ? '🌟' : '🌱';
    const rankTitle = isAr()
      ? (level >= 10 ? 'أسطورة Step to Grow' : level >= 6 ? 'قائد مثابر' : level >= 3 ? 'بطل متقدّم' : 'خطوة البداية')
      : (level >= 10 ? 'Step to Grow Legend' : level >= 6 ? 'Persistent Leader' : level >= 3 ? 'Rising Achiever' : 'First Stepper');
    const gm = GROWTH ? GROWTH.getGrowthMetrics(state) : { bestHabitStreak: 0, curBestStreak: 0, activeGoals: 0, completedGoals: 0, overdueGoals: 0, completedMilestones: 0, totalMilestones: 0, avgGoalProgress: 0 };
    return { totalPrayers, fullPrayerDays, habitChecks, doneTasks, trees, studyMinutes, quranPages, journalCount, tasbeehTotal, hasBudgetPlan, challengesCount, activeDays, xp, level, xpInLevel, rankIcon, rankTitle, dayScores, ...gm };
  }

  function renderGrowthView() {
    const m = computeMetrics();
    const nm = state.settings.userName || (isAr() ? 'بطلنا' : 'Champion');
    document.getElementById('rec-rank-icon').textContent = m.rankIcon;
    document.getElementById('rec-level-badge').textContent = `Level ${m.level} • ${m.xp} XP`;
    document.getElementById('rec-title').textContent = isAr() ? `${m.rankTitle} — ${nm}!` : `${m.rankTitle} — ${nm}!`;
    document.getElementById('rec-message').textContent = isAr()
      ? `سجّلت ${m.totalPrayers} صلاة، ${m.trees} شجرة تركيز، ${(m.studyMinutes / 60).toFixed(1)} ساعة مذاكرة، و${m.doneTasks} مهمة منجزة. فاضلك ${250 - m.xpInLevel} XP للمستوى القادم!`
      : `Logged ${m.totalPrayers} prayers, ${m.trees} focus trees, ${(m.studyMinutes / 60).toFixed(1)}h study, and ${m.doneTasks} tasks done. ${250 - m.xpInLevel} XP to next level!`;
    document.getElementById('rec-xp-bar').style.width = `${Math.round((m.xpInLevel / 250) * 100)}%`;

    // Annual Heatmap (last 28 weeks on mobile-friendly layout = 196 days)
    const today = toLocalISO(), totalDays = 210;
    const cells = [];
    for (let i = totalDays - 1; i >= 0; i--) {
      const iso = addDays(today, -i), sc = m.dayScores[iso] || 0;
      const lvl = sc === 0 ? '' : sc <= 2 ? 'hm-1' : sc <= 5 ? 'hm-2' : sc <= 8 ? 'hm-3' : 'hm-4';
      cells.push(`<div class="hm-cell ${lvl}" title="${iso}: ${sc} pts"></div>`);
    }
    document.getElementById('heatmap-active-days').textContent = isAr() ? `${m.activeDays} يوم نشط` : `${m.activeDays} active days`;
    document.getElementById('heatmap-wrap').innerHTML = `<div class="heatmap-grid">${cells.join('')}</div>`;

    // Badges (with duplicate-safe one-time awards & progress toward locked achievements)
    if (GROWTH && GROWTH.checkAndAwardNewBadges(state, m, DATA.ACHIEVEMENTS, (amt) => { if (SKY) SKY.awardGold(state, amt, 'badge'); }, showToast, isAr()) > 0) saveState();
    let unlocked = 0;
    document.getElementById('badges-grid').innerHTML = DATA.ACHIEVEMENTS.map((b) => {
      const ok = b.check(m); if (ok) unlocked++;
      const hasProg = !ok && typeof b.cur === 'function' && Number(b.tgt) > 0;
      const pct = hasProg ? Math.min(99, Math.round((b.cur(m) / b.tgt) * 100)) : (ok ? 100 : 0);
      const progHTML = hasProg ? `<div class="progress-bar" style="margin-top:6px"><div class="progress-fill fill-emerald" style="width:${pct}%"></div></div><small dir="ltr">${b.cur(m)}/${b.tgt}</small>` : '';
      return `<div class="badge-card ${ok ? 'unlocked' : ''}"><div class="b-icon">${b.icon}</div><strong>${isAr() ? b.ar : b.en}</strong><small>${isAr() ? b.descAr : b.descEn}</small>${progHTML}</div>`;
    }).join('');
    document.getElementById('badges-unlocked-count').textContent = `${unlocked} / ${DATA.ACHIEVEMENTS.length}`;
    if (GROWTH) GROWTH.renderGrowthHub({ state, ar: isAr() });

    // Streak Freeze card
    const streak = PRO ? PRO.computeProtectedStreak(m.dayScores, state.streakFreeze.usedDates) : m.activeDays;
    const availFreeze = Math.max(0, 1 + Math.floor(m.xp / 500) - (state.streakFreeze.usedDates || []).length);
    document.getElementById('growth-freeze-count').textContent = isAr() ? `${availFreeze} درع متاح • سلسلة ${streak} يوم` : `${availFreeze} shields • ${streak}d streak`;
    document.getElementById('btn-use-freeze').disabled = availFreeze <= 0;

    // Analytics Pro Charts
    if (PRO) {
      const td = toLocalISO();
      const pts = Array.from({ length: 30 }, (_, i) => {
        const iso = addDays(td, i - 29);
        return { date: iso, score: computeDailyScore(iso).total };
      });
      document.getElementById('analytics-30d-chart').innerHTML = PRO.render30DayChartSVG(pts);
      document.getElementById('mood-productivity-chart').innerHTML = PRO.renderMoodChartHTML(state.journal, computeDailyScore, isAr());
    }

    // Live Leaderboard (Supabase)
    renderLeaderboard();

    // Vision Board 2027
    const vbEl = document.getElementById('vision-board-grid');
    if (vbEl) {
      vbEl.innerHTML = (state.visionBoard || []).map((v) => `
        <div class="vision-card">
          <div class="vision-head"><span class="vision-emoji">${esc(v.emoji || '🎯')}</span><button type="button" class="row-del" data-del-vision="${esc(v.id)}">🗑</button></div>
          <strong>${esc(v.title)}</strong>
          ${v.date ? `<small class="muted-text">📅 ${esc(v.date)}</small>` : ''}
          <label class="lw-slider-row"><span class="lw-slider-head"><span>${isAr() ? 'التقدّم' : 'Progress'}</span><strong>${v.progress || 0}%</strong></span><input type="range" min="0" max="100" step="5" value="${v.progress || 0}" data-vision-prog="${esc(v.id)}" /></label>
        </div>
      `).join('') || `<div class="empty-state" style="grid-column:1/-1;padding:12px">${isAr() ? 'أضف أهم أهدافك الكبيرة لسنة 2027.' : 'Add your big 2027 goals here.'}</div>`;
    }

    // Friend Challenges
    const chEl = document.getElementById('challenges-list');
    if (!state.challenges.length) {
      chEl.innerHTML = `<div class="empty-state">${isAr() ? 'اعمل أول تحدي وابعت رابطه لصحابك على واتساب!' : 'Create your first challenge and share the link with friends!'}</div>`;
    } else {
      chEl.innerHTML = state.challenges.map((ch) => {
        const curVal = ch.type === 'prayers' ? m.totalPrayers : ch.type === 'study' ? m.studyMinutes : ch.type === 'quran' ? m.quranPages : ch.type === 'tasks' ? m.doneTasks : m.habitChecks;
        const pct = Math.min(100, Math.round((curVal / Math.max(1, ch.goal)) * 100));
        return `<div class="goal-card">
          <div class="goal-head"><span class="goal-title">🤝 ${esc(ch.title)}</span><button class="row-del" data-del-ch="${esc(ch.id)}">🗑</button></div>
          <div class="progress-bar"><div class="progress-fill fill-indigo" style="width:${pct}%"></div></div>
          <div class="goal-nums"><span><strong>${curVal}</strong> / ${ch.goal} (${pct}%)</span><button class="btn btn-soft btn-sm" data-share-ch="${esc(ch.id)}">🔗 ${isAr() ? 'نسخ رابط التحدي' : 'Copy Invite Link'}</button></div>
        </div>`;
      }).join('');
    }
    if (P1620) P1620.renderRPGPanel({ state, ar: isAr() });
  }

  function downloadWrappedPNG() {
    const m = computeMetrics();
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1080;
    const ctx = cv.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#0b1120'); grad.addColorStop(0.5, '#312e81'); grad.addColorStop(1, '#0d9488');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1080);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(70, 70, 940, 940, 48); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = 'bold 54px "Segoe UI", sans-serif'; ctx.fillText('Step to Grow • قَدَم', 540, 190);
    ctx.font = '36px "Segoe UI", sans-serif'; ctx.fillStyle = '#a5f3fc';
    ctx.fillText(state.settings.userName || 'Champion', 540, 260);
    ctx.font = 'bold 110px "Segoe UI", sans-serif'; ctx.fillText(`${m.rankIcon} L${m.level}`, 540, 410);
    ctx.font = 'bold 34px "Segoe UI", sans-serif'; ctx.fillStyle = '#fde68a'; ctx.fillText(`${m.xp} XP • ${m.rankTitle}`, 540, 475);
    const items = [
      [`🕌 ${m.totalPrayers}`, 'Prayers'],
      [`🌳 ${m.trees}`, 'Focus Trees'],
      [`⏱ ${(m.studyMinutes / 60).toFixed(1)}h`, 'Study Hours'],
      [`✓ ${m.doneTasks}`, 'Tasks Done'],
      [`📖 ${m.quranPages}`, 'Quran Pages'],
      [`🔥 ${m.activeDays}d`, 'Active Days'],
    ];
    items.forEach((it, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2), x = 310 + col * 460, y = 610 + row * 120;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath(); ctx.roundRect(x - 190, y - 55, 380, 96, 22); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 40px "Segoe UI", sans-serif'; ctx.fillText(it[0], x, y - 2);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '22px "Segoe UI", sans-serif'; ctx.fillText(it[1], x, y + 28);
    });
    const url = cv.toDataURL('image/png');
    const a = document.createElement('a'); a.href = url; a.download = `step-to-grow-${toLocalISO()}.png`; a.click();
    showToast('📸 PNG Saved!');
  }

  function importChallengeFromHash() {
    if (!location.hash.startsWith('#challenge=')) return;
    const encoded = location.hash.replace('#challenge=', '');
    if (encoded.length > 2048) { history.replaceState(null, '', location.pathname + location.search); return; }
    try {
      const raw = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(raw);
      const ch = (SEC && SEC.validateSharedChallenge) ? SEC.validateSharedChallenge(parsed) : parsed;
      if (ch && ch.title && ch.goal && ch.type && !state.challenges.some((x) => x.title === ch.title && x.goal === ch.goal)) {
        state.challenges.unshift({ id: uid(), title: ch.title, type: ch.type, goal: Number(ch.goal) });
        saveState(); showToast(`🤝 ${ch.title}`); switchView('growth');
      }
      history.replaceState(null, '', location.pathname + location.search);
    } catch {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  // ---------- Budget & Savings ----------
  function getPlanNumbers() {
    const income = Math.max(0, Number(state.monthlyPlan.income) || 0), val = Math.max(0, Number(state.monthlyPlan.savingsValue) || 0);
    const mode = state.monthlyPlan.savingsMode === 'fixed' ? 'fixed' : 'percent';
    let save = mode === 'percent' ? (income * Math.min(val, 100)) / 100 : val;
    if (income > 0 && save > income) save = income;
    return { income, mode, val, savingsTarget: save, spendBudget: Math.max(0, income - save) };
  }
  function ensureFirstUseDate() {
    if (!state.firstUseDate) { state.firstUseDate = toLocalISO(); saveState(); }
  }
  function getMonthExpenses(mk) { return state.expenses.filter((e) => (e.date || '').startsWith(mk)); }
  function getBudgetStats(mk = selectedMonth) {
    const today = toLocalISO(), thisMK = toMonthKey(), monthExpenses = getMonthExpenses(mk);
    const monthTotal = monthExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const todayTotal = state.expenses.filter((e) => e.date === today).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const plan = getPlanNumbers(), remainingBudget = plan.spendBudget - monthTotal, projectedSavings = plan.income - monthTotal;
    const usagePct = plan.spendBudget > 0 ? (monthTotal / plan.spendBudget) * 100 : 0;
    const td = daysInMonth(mk); let rem = td, el = td;
    if (mk === thisMK) { el = new Date().getDate(); rem = Math.max(1, td - el + 1); } else if (mk > thisMK) el = 0;
    const dailySafe = plan.spendBudget > 0 ? Math.max(0, remainingBudget / rem) : 0;
    const catMap = {}; monthExpenses.forEach((e) => { catMap[e.category] = (catMap[e.category] || 0) + (Number(e.amount) || 0); });
    const categoriesSorted = Object.entries(catMap).map(([id, total]) => ({ ...getCategory(id), total, pct: monthTotal > 0 ? (total / monthTotal) * 100 : 0 })).sort((a, b) => b.total - a.total);
    const spendDays = new Set(monthExpenses.map((e) => e.date)); let noSpendDays = 0;
    const since = [state.firstUseDate || today, ...state.expenses.map((e) => e.date).filter(Boolean)].sort()[0];
    for (let d = 1; d <= el; d++) { const iso = `${mk}-${String(d).padStart(2, '0')}`; if (iso >= since && !spendDays.has(iso)) noSpendDays++; }
    return { monthExpenses, monthTotal, todayTotal, plan, remainingBudget, projectedSavings, usagePct, dailySafe, categoriesSorted, topCategory: categoriesSorted[0] || null, noSpendDays };
  }
  function computeHabitStreak(h) { const lg = h.logs || {}, td = toLocalISO(); let s = 0, c = lg[td] ? td : addDays(td, -1); while (lg[c]) { s++; c = addDays(c, -1); } return s; }

  // ---------- Daily Score (/100), Smart Advice & Weekly Comparison ----------
  function computeDailyScore(iso = toLocalISO()) {
    const mods = state.settings.modules || {};
    const parts = [];
    const pLog = state.prayerLogs[iso] || {};
    const prayersDone = PRAYER_KEYS.filter((k) => pLog[k]).length;
    if (mods.prayer !== false) parts.push({ key: 'prayer', score: prayersDone / 5, weight: 25 });
    const dayTasks = state.tasks.filter((tk) => tk.due === iso);
    const tasksDone = dayTasks.filter((tk) => tk.done).length;
    if (mods.tasks !== false) parts.push({ key: 'tasks', score: dayTasks.length ? tasksDone / dayTasks.length : 0.5, weight: 20 });
    const habitsTotal = state.habits.length;
    const habitsDone = state.habits.filter((h) => h.logs && h.logs[iso]).length;
    if (mods.habits !== false) parts.push({ key: 'habits', score: habitsTotal ? habitsDone / habitsTotal : 0.5, weight: 20 });
    const studyMin = (state.studyLogs || []).filter((l) => l.date === iso).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    if (mods.pomodoro !== false) parts.push({ key: 'study', score: Math.min(1, studyMin / 50), weight: 15 });
    const waterDone = state.waterLogs[iso] || 0;
    const waterTarget = Math.max(1, Number(state.settings.waterTarget) || 8);
    parts.push({ key: 'water', score: Math.min(1, waterDone / waterTarget), weight: 10 });
    const hasJournal = Boolean(state.journal[iso] && (state.journal[iso].win || state.journal[iso].tomorrow));
    if (mods.journal !== false) parts.push({ key: 'journal', score: hasJournal ? 1 : 0, weight: 10 });
    const wSum = parts.reduce((s, p) => s + p.weight, 0) || 1;
    const total = Math.round(parts.reduce((s, p) => s + p.score * p.weight, 0) / wSum * 100);
    const sortedWeak = [...parts].sort((a, b) => a.score - b.score);
    const dayExp = state.expenses.filter((e) => e.date === iso).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const st = getBudgetStats(iso.slice(0, 7));
    let adviceKey = 'greatDay';
    if (total < 85) {
      if (st.plan.spendBudget > 0 && dayExp > st.dailySafe * 1.4 && dayExp > 0) adviceKey = 'spendingHigh';
      else if (sortedWeak[0]) {
        const map = { prayer: 'prayerLow', study: 'studyLow', water: 'waterLow', tasks: 'tasksLow', habits: 'habitsLow' };
        adviceKey = map[sortedWeak[0].key] || 'greatDay';
      }
    }
    const adv = (DATA.DAILY_ADVICE && DATA.DAILY_ADVICE[adviceKey]) || { ar: '', en: '', habitAr: '', habitEn: '' };
    return {
      total, prayersDone, tasksDone, tasksTotal: dayTasks.length,
      habitsDone, habitsTotal, studyMin, waterDone, waterTarget, hasJournal, dayExp,
      advice: isAr() ? adv.ar : adv.en,
      suggestedHabit: isAr() ? adv.habitAr : adv.habitEn,
      suggestedHabitTitle: (isAr() ? adv.habitAr : adv.habitEn).replace(/^[^:]+:\s*/, '').trim(),
    };
  }
  function getWeeklyInsightText() {
    const td = toLocalISO(); let cur = 0, prev = 0;
    for (let i = 0; i < 7; i++) { cur += computeDailyScore(addDays(td, -i)).total; prev += computeDailyScore(addDays(td, -7 - i)).total; }
    cur = Math.round(cur / 7); prev = Math.round(prev / 7);
    if (prev === 0 && cur === 0) return '';
    const diff = cur - prev;
    if (diff > 0) return isAr() ? `📈 أسبوعك الحالي أفضل بـ +${diff}% عن الأسبوع الماضي (${cur} مقابل ${prev})` : `📈 This week is +${diff}% better than last week (${cur} vs ${prev})`;
    if (diff < 0) return isAr() ? `💡 أسبوعك أقل بـ ${Math.abs(diff)}% عن الأسبوع الماضي — خطوة صغيرة النهارده تعوضها!` : `💡 ${Math.abs(diff)}% below last week — one small step today catches up!`;
    return isAr() ? `⚖️ أسبوعك ثابت عند معدل ${cur}/100` : `⚖️ Steady weekly score: ${cur}/100`;
  }

  // ---------- Per-Dhikr Tasbeeh Helpers ----------
  function getActiveDhikrObj() {
    const list = state.tasbeeh.phrases || [];
    return list.find((p) => p.id === state.tasbeeh.activeId) || list[0] || { id: 't_subhan', text: 'سبحان الله', target: 33 };
  }
  function getDhikrTodayCount(id, iso = toLocalISO()) {
    return (state.tasbeeh.byDate[iso] && state.tasbeeh.byDate[iso][id]) || 0;
  }
  function renderTasbeehUI() {
    const td = toLocalISO(), list = state.tasbeeh.phrases || [], active = getActiveDhikrObj();
    state.tasbeeh.activeId = active.id;
    const sel = document.getElementById('tasbeeh-phrase');
    sel.innerHTML = list.map((p) => `<option value="${esc(p.id)}">${esc(p.text)}</option>`).join('');
    sel.value = active.id;
    document.getElementById('tasbeeh-dhikr-pills').innerHTML = list.map((p) => {
      const c = getDhikrTodayCount(p.id, td), short = p.text.split(' ').slice(0, 2).join(' ');
      return `<button type="button" class="dhikr-mini-pill ${p.id === active.id ? 'active' : ''}" data-pick-dhikr="${esc(p.id)}">${esc(short)} ${c}${p.target > 0 ? '/' + p.target : ''}</button>`;
    }).join('');
    const todayCount = getDhikrTodayCount(active.id, td);
    const thisLifetime = (state.tasbeeh.totals && state.tasbeeh.totals[active.id]) || 0;
    const allLifetime = Object.values(state.tasbeeh.totals || {}).reduce((s, v) => s + (Number(v) || 0), 0);
    document.getElementById('tasbeeh-count').textContent = todayCount;
    document.getElementById('tasbeeh-target-label').textContent = active.target > 0 ? `${t('target_lbl')} ${active.target}` : t('open_target');
    document.getElementById('tasbeeh-dhikr-lifetime').textContent = thisLifetime;
    document.getElementById('tasbeeh-total').textContent = allLifetime;
  }

  // ---------- Modular Sidebar Visibility ----------
  function applyModuleVisibility() {
    const mods = state.settings.modules || {};
    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      const v = btn.dataset.view; if (v === 'overview' || v === 'history') return;
      btn.classList.toggle('hidden', mods[v] === false);
    });
  }
  function renderModuleToggles() {
    const keys = [['prayer', 'nav_prayer'], ['tasks', 'nav_tasks'], ['schedule', 'nav_schedule'], ['habits', 'nav_habits'], ['wellness', 'nav_wellness'], ['pomodoro', 'nav_pomodoro'], ['expenses', 'nav_expenses'], ['growth', 'nav_growth'], ['journal', 'nav_journal']];
    const mods = state.settings.modules || {};
    document.getElementById('modules-toggle-grid').innerHTML = keys.map(([k, lbl]) => `<label class="mod-toggle"><input type="checkbox" data-mod-toggle="${k}" ${mods[k] !== false ? 'checked' : ''} /><span>${t(lbl)}</span></label>`).join('');
  }

  // ---------- Day-by-Day Activity Archive View ----------
  function renderHistoryView() {
    const dt = historySelectedDate || toLocalISO();
    document.getElementById('history-date-picker').value = dt;
    const sc = computeDailyScore(dt);
    const closedTag = state.closedDays && state.closedDays[dt] ? ` • ${isAr() ? 'مقفول ✓' : 'Closed ✓'}` : '';
    document.getElementById('history-score-card').innerHTML = `
      <div class="hist-score-banner">
        <div class="hist-score-circle">${sc.total}</div>
        <div style="flex:1;min-width:200px"><strong>${dt}${closedTag}</strong><div class="subtitle" style="margin:3px 0">${esc(sc.advice)}</div><small style="color:var(--teal);font-weight:700">${esc(sc.suggestedHabit)}</small></div>
      </div>`;
    const daySet = new Set(), today = toLocalISO();
    for (let i = 0; i < 14; i++) daySet.add(addDays(today, -i));
    [state.prayerLogs, state.waterLogs, state.quran.byDate, state.journal, state.tasbeeh.byDate].forEach((obj) => Object.keys(obj || {}).forEach((k) => daySet.add(k)));
    state.expenses.forEach((e) => e.date && daySet.add(e.date));
    const daysSorted = [...daySet].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort((a, b) => b.localeCompare(a)).slice(0, 21);
    document.getElementById('history-days-list').innerHTML = daysSorted.map((iso) => {
      const ds = computeDailyScore(iso);
      return `<button type="button" class="hist-day-row ${iso === dt ? 'active' : ''}" data-pick-hist-day="${iso}"><span><strong>${iso === today ? `${t('today_word')} (${iso})` : iso}</strong></span><span class="tag-emerald">${ds.total}/100</span></button>`;
    }).join('');
    document.getElementById('history-detail-title').textContent = isAr() ? `تفاصيل يوم ${dt}` : `Snapshot: ${dt}`;
    const pLog = state.prayerLogs[dt] || {}, pList = PRAYER_KEYS.filter((k) => pLog[k]).map((k) => prayerLabel(k)).join('، ') || '—';
    const dayTasks = state.tasks.filter((x) => x.due === dt);
    const habitsDone = state.habits.filter((h) => h.logs && h.logs[dt]).map((h) => `${h.emoji || '⭐'} ${h.name}`).join('، ') || '—';
    const qPages = (state.quran.byDate && state.quran.byDate[dt]) || 0;
    const tObj = (state.tasbeeh.byDate && state.tasbeeh.byDate[dt]) || {};
    const tLines = Object.entries(tObj).filter(([, v]) => v > 0).map(([id, v]) => { const p = (state.tasbeeh.phrases || []).find((x) => x.id === id); return `${p ? p.text : id}: ${v}`; }).join(' • ') || '—';
    const dayExps = state.expenses.filter((e) => e.date === dt), dayExpTotal = dayExps.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const dayStudy = (state.studyLogs || []).filter((l) => l.date === dt).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const j = state.journal[dt];
    document.getElementById('history-day-details').innerHTML = `
      <div class="hist-detail-block"><h4>🕌 ${t('nav_prayer')} (${sc.prayersDone}/5)</h4><div>${esc(pList)}</div></div>
      <div class="hist-detail-block"><h4>📖 ${t('quran_title')} & 📿 ${t('tasbeeh_title')}</h4><div>${qPages} ${t('pages_today')} • ${esc(tLines)}</div></div>
      <div class="hist-detail-block"><h4>✓ ${t('nav_tasks')} (${sc.tasksDone}/${sc.tasksTotal})</h4><div>${dayTasks.map((tk) => `${tk.done ? '✅' : '⬜'} ${esc(tk.title)}`).join('<br>') || '—'}</div></div>
      <div class="hist-detail-block"><h4>✦ ${t('nav_habits')} (${sc.habitsDone}/${sc.habitsTotal})</h4><div>${esc(habitsDone)}</div></div>
      <div class="hist-detail-block"><h4>💧 ${t('water_title')} & ⏱ ${t('nav_pomodoro')}</h4><div>${sc.waterDone}/${sc.waterTarget} ${t('cups')} • ${dayStudy} ${t('min_s')}</div></div>
      <div class="hist-detail-block"><h4>🏃 ${t('nav_wellness')}</h4><div>${((state.moveLogs && state.moveLogs[dt]) ? state.moveLogs[dt].minutes : 0)} ${t('min_s')} • ${((state.moveLogs && state.moveLogs[dt]) ? (state.moveLogs[dt].steps || 0) : 0)} steps • 💊 ${(state.supplements || []).filter((s) => s.takenByDate && s.takenByDate[dt]).length}/${(state.supplements || []).length}</div></div>
      <div class="hist-detail-block"><h4>💰 ${t('nav_expenses')} (${money(dayExpTotal)})</h4><div>${dayExps.map((e) => `${esc(getCategory(e.category).emoji)} ${money(e.amount)} ${e.note ? `— ${esc(e.note)}` : ''}`).join('<br>') || '—'}</div></div>
      <div class="hist-detail-block"><h4>📝 ${t('journal_title')}</h4><div>${j ? `${esc(j.mood || '')} ${esc(j.win || '')} ${j.tomorrow ? `<br>→ ${esc(j.tomorrow)}` : ''}` : '—'}</div></div>`;
  }

  // ---------- End-of-Day Closeout Modal ----------
  function openCloseoutModal() {
    const td = toLocalISO(), sc = computeDailyScore(td);
    const unfinished = state.tasks.filter((tk) => !tk.done && (!tk.due || tk.due <= td));
    document.getElementById('closeout-body').innerHTML = `
      <div class="hist-score-banner" style="margin-top:0">
        <div class="hist-score-circle">${sc.total}</div>
        <div style="flex:1"><strong>${isAr() ? `تقييم يومك: ${sc.total} / 100` : `Today’s Score: ${sc.total} / 100`}</strong><p class="subtitle" style="margin-top:4px">${esc(sc.advice)}</p><p style="font-size:0.84rem;color:var(--teal);font-weight:700;margin-top:4px">${esc(sc.suggestedHabit)}</p></div>
      </div>
      <div class="hist-detail-block"><div>🕌 ${sc.prayersDone}/5 • ✓ ${sc.tasksDone}/${sc.tasksTotal} • ✦ ${sc.habitsDone}/${sc.habitsTotal} • 💧 ${sc.waterDone}/${sc.waterTarget} • ⏱ ${sc.studyMin}${t('min_s')} • 💰 ${money(sc.dayExp)}</div></div>
      ${unfinished.length ? `<button type="button" class="btn btn-soft btn-block" id="btn-rollover-tasks">${isAr() ? `نقل ${unfinished.length} مهمة غير منجزة إلى الغد` : `Move ${unfinished.length} unfinished tasks to tomorrow`}</button>` : ''}
      <button type="button" class="btn btn-primary btn-block" id="btn-confirm-close-day">${isAr() ? '✅ اعتماد وقفل اليوم في السجل' : '✅ Confirm & Archive Today'}</button>`;
    const rb = document.getElementById('btn-rollover-tasks');
    if (rb) rb.onclick = () => { const tmr = addDays(td, 1); unfinished.forEach((tk) => { tk.due = tmr; }); saveState(); renderAll(); showToast('✓'); rb.disabled = true; };
    document.getElementById('btn-confirm-close-day').onclick = () => { state.closedDays[td] = { score: sc.total, closedAt: Date.now() }; saveState(); closeModal('closeout-modal'); renderAll(); showToast(isAr() ? '🌙 تم حفظ يومك في السجل اليومي' : '🌙 Day archived!'); };
    openModal('closeout-modal');
  }

  // ---------- 10-Question Personalization Wizard ----------
  const wizState = { step: 1, answers: {} };
  function openWizard() {
    wizState.step = 1;
    wizState.answers = {
      name: state.settings.userName || (currentCloudUser ? currentCloudUser.displayName : (AUTH && AUTH.getCurrentUser() ? AUTH.getCurrentUser().displayName : '')),
      goal: 'balance', role: 'both', usePrayer: state.settings.modules.prayer !== false,
      countryCode: state.settings.countryCode || 'EG', govCity: state.settings.prayer.city || 'Alexandria',
      useExpenses: state.settings.modules.expenses !== false, income: state.monthlyPlan.income || 0, savingsPct: state.monthlyPlan.savingsValue || 20,
      pomoPreset: `${state.settings.pomo.focus}/${state.settings.pomo.short}`, habits: [0, 1, 2],
      waterTarget: state.settings.waterTarget || 8, quranTarget: state.quran.targetDaily || 20,
      lang: L(), theme: state.settings.theme || 'dark', bgMode: state.settings.bgMode || 'fireflies',
    };
    renderWizardStep(); openModal('wizard-overlay');
  }
  function renderWizardStep() {
    const s = wizState.step, a = wizState.answers, ar = a.lang === 'ar';
    document.getElementById('wiz-step-counter').textContent = `${s} / 10`;
    document.getElementById('wiz-progress-bar').style.width = `${s * 10}%`;
    document.getElementById('wiz-btn-prev').disabled = s === 1;
    document.getElementById('wiz-btn-next').textContent = s === 10 ? t('wiz_finish') : t('wiz_next');
    const body = document.getElementById('wiz-body');
    if (s === 1) body.innerHTML = `<div class="wiz-question">${ar ? '1. تحب نناديك بإيه؟' : '1. What should we call you?'}</div><p class="wiz-hint">${ar ? 'هيظهر في التحية وبطاقة إنجازك.' : 'Shown in greeting & award card.'}</p><input type="text" id="wz-name" value="${esc(a.name)}" placeholder="${ar ? 'اسمك' : 'Your name'}" />`;
    else if (s === 2) { const opts = [['study', '📚', ar ? 'مذاكرة وتفوّق' : 'Study'], ['work', '💼', ar ? 'إنتاجية الشغل' : 'Work'], ['worship', '🕌', ar ? 'التزام ديني' : 'Worship'], ['money', '💰', ar ? 'توفير وميزانية' : 'Savings'], ['balance', '⚖️', ar ? 'توازن شامل' : 'Full Balance']]; body.innerHTML = `<div class="wiz-question">${ar ? '2. إيه هدفك الأساسي حالياً؟' : '2. Main goal right now?'}</div><div class="wiz-grid">${opts.map(([v, ic, lb]) => `<button type="button" class="wiz-choice ${a.goal === v ? 'selected' : ''}" data-wz-goal="${v}"><span>${ic}</span><span>${lb}</span></button>`).join('')}</div>`; }
    else if (s === 3) { const opts = [['student', '🎓', ar ? 'طالب' : 'Student'], ['employee', '🏢', ar ? 'موظف' : 'Employee'], ['freelancer', '💻', ar ? 'فريلانسر' : 'Freelancer'], ['both', '🔥', ar ? 'طالب وبشتغل' : 'Both']]; body.innerHTML = `<div class="wiz-question">${ar ? '3. طبيعة يومك إيه؟' : '3. Daily routine?'}</div><div class="wiz-grid">${opts.map(([v, ic, lb]) => `<button type="button" class="wiz-choice ${a.role === v ? 'selected' : ''}" data-wz-role="${v}"><span>${ic}</span><span>${lb}</span></button>`).join('')}</div>`; }
    else if (s === 4) body.innerHTML = `<div class="wiz-question">${ar ? '4. عايز تفعّل قسم الصلاة والقرآن والأذكار؟' : '4. Enable Prayer, Quran & Adhkar?'}</div><div class="wiz-grid"><button type="button" class="wiz-choice ${a.usePrayer ? 'selected' : ''}" data-wz-prayer="1">🕌 ${ar ? 'أيوة، مهم ليّا' : 'Yes'}</button><button type="button" class="wiz-choice ${!a.usePrayer ? 'selected' : ''}" data-wz-prayer="0">🚫 ${ar ? 'لا، أخفيه' : 'Hide it'}</button></div>`;
    else if (s === 5) { const cOpts = DATA.COUNTRIES.map((c) => `<option value="${c.code}" ${c.code === a.countryCode ? 'selected' : ''}>${ar ? c.ar : c.en} (${c.curCode})</option>`).join(''), gOpts = DATA.EGYPT_GOVS.map((g) => `<option value="${esc(g.city)}" ${g.city === a.govCity ? 'selected' : ''}>${ar ? g.ar : g.en}</option>`).join(''); body.innerHTML = `<div class="wiz-question">${ar ? '5. بلدك ومحافظتك؟' : '5. Country & city?'}</div><label class="field" style="margin-bottom:10px"><span>${ar ? 'الدولة' : 'Country'}</span><select id="wz-country">${cOpts}</select></label><label class="field" id="wz-gov-wrap" style="${a.countryCode === 'EG' ? '' : 'display:none'}"><span>${ar ? 'المحافظة' : 'Governorate'}</span><select id="wz-gov">${gOpts}</select></label>`; document.getElementById('wz-country').onchange = (e) => { a.countryCode = e.target.value; document.getElementById('wz-gov-wrap').style.display = a.countryCode === 'EG' ? '' : 'none'; }; document.getElementById('wz-gov').onchange = (e) => { a.govCity = e.target.value; }; }
    else if (s === 6) body.innerHTML = `<div class="wiz-question">${ar ? '6. خطتك المالية الشهرية؟' : '6. Monthly budget?'}</div><label class="toggle-row" style="margin-bottom:10px"><input type="checkbox" id="wz-use-exp" ${a.useExpenses ? 'checked' : ''} /><span>${ar ? 'تفعيل قسم المصاريف والتوفير' : 'Enable Expenses & Savings'}</span></label><div class="form-row-2"><label class="field"><span>${ar ? 'الدخل الشهري' : 'Income'}</span><input type="number" id="wz-income" min="0" value="${a.income || ''}" /></label><label class="field"><span>${ar ? 'هدف التحويش (%)' : 'Savings (%)'}</span><input type="number" id="wz-save-pct" min="0" max="80" value="${a.savingsPct}" /></label></div>`;
    else if (s === 7) { const opts = [['25/5', '⏱', '25 / 5 min'], ['50/10', '🔥', '50 / 10 min'], ['15/3', '⚡', '15 / 3 min'], ['45/15', '🎯', '45 / 15 min']]; body.innerHTML = `<div class="wiz-question">${ar ? '7. مدة التركيز المفضلة؟' : '7. Focus duration?'}</div><div class="wiz-grid">${opts.map(([v, ic, lb]) => `<button type="button" class="wiz-choice ${a.pomoPreset === v ? 'selected' : ''}" data-wz-pomo="${v}"><span>${ic}</span><span>${lb}</span></button>`).join('')}</div>`; }
    else if (s === 8) body.innerHTML = `<div class="wiz-question">${ar ? '8. اختار العادات اللي تحب تبدأ بيها:' : '8. Pick starter habits:'}</div><div class="wiz-grid">${DATA.WIZARD_HABITS.map((h, i) => `<button type="button" class="wiz-choice ${a.habits.includes(i) ? 'selected' : ''}" data-wz-habit="${i}"><span>${h.emoji}</span><span>${ar ? h.ar : h.en}</span></button>`).join('')}</div>`;
    else if (s === 9) body.innerHTML = `<div class="wiz-question">${ar ? '9. أهدافك اليومية في المية والقرآن؟' : '9. Daily water & Quran goals?'}</div><div class="form-row-2"><label class="field"><span>${ar ? 'كوبايات المية' : 'Water cups'}</span><input type="number" id="wz-water" min="1" max="20" value="${a.waterTarget}" /></label><label class="field"><span>${ar ? 'صفحات القرآن' : 'Quran pages'}</span><input type="number" id="wz-quran" min="1" max="100" value="${a.quranTarget}" /></label></div>`;
    else if (s === 10) { body.innerHTML = `<div class="wiz-question">${ar ? '10. اختار اللغة والثيم والخلفية' : '10. Language, theme & background'}</div><div class="form-row-2" style="margin-bottom:10px"><label class="field"><span>Language</span><select id="wz-lang">${DATA.LANG_META.map((l) => `<option value="${l.code}" ${l.code === a.lang ? 'selected' : ''}>${l.label}</option>`).join('')}</select></label><label class="field"><span>${ar ? 'الخلفية' : 'Background'}</span><select id="wz-bg"><option value="fireflies" ${a.bgMode === 'fireflies' ? 'selected' : ''}>✨ Fireflies</option><option value="stars" ${a.bgMode === 'stars' ? 'selected' : ''}>🌌 Stars</option><option value="constellation" ${a.bgMode === 'constellation' ? 'selected' : ''}>🕸 Constellation</option><option value="bubbles" ${a.bgMode === 'bubbles' ? 'selected' : ''}>🫧 Bubbles</option><option value="rain" ${a.bgMode === 'rain' ? 'selected' : ''}>🌧 Rain</option><option value="none" ${a.bgMode === 'none' ? 'selected' : ''}>Off</option></select></label></div><div class="theme-picker-grid">${THEMES.map((th) => `<button type="button" class="theme-option ${a.theme === th.id ? 'active' : ''}" data-wz-theme="${th.id}"><div class="theme-swatch">${th.colors.map((c) => `<span style="background:${c}"></span>`).join('')}</div><span>${t('themes')[th.id]}</span></button>`).join('')}</div>`; document.getElementById('wz-lang').onchange = (e) => { a.lang = e.target.value; }; document.getElementById('wz-bg').onchange = (e) => { a.bgMode = e.target.value; }; }
  }
  function captureWizardInputs() {
    const s = wizState.step, a = wizState.answers;
    if (s === 1 && document.getElementById('wz-name')) a.name = document.getElementById('wz-name').value.trim();
    if (s === 5 && document.getElementById('wz-country')) { a.countryCode = document.getElementById('wz-country').value; if (a.countryCode === 'EG' && document.getElementById('wz-gov')) a.govCity = document.getElementById('wz-gov').value; }
    if (s === 6 && document.getElementById('wz-use-exp')) { a.useExpenses = document.getElementById('wz-use-exp').checked; a.income = Number(document.getElementById('wz-income').value) || 0; a.savingsPct = Number(document.getElementById('wz-save-pct').value) || 20; }
    if (s === 9 && document.getElementById('wz-water')) { a.waterTarget = Math.min(20, Math.max(1, Number(document.getElementById('wz-water').value) || 8)); a.quranTarget = Math.min(100, Math.max(1, Number(document.getElementById('wz-quran').value) || 20)); }
    if (s === 10 && document.getElementById('wz-lang')) { a.lang = document.getElementById('wz-lang').value; a.bgMode = document.getElementById('wz-bg').value; }
  }
  function finishWizard() {
    captureWizardInputs(); const a = wizState.answers;
    state.settings.userName = a.name || state.settings.userName;
    state.settings.lang = a.lang || 'ar'; state.settings.theme = a.theme || 'dark'; state.settings.bgMode = a.bgMode || 'fireflies';
    state.settings.waterTarget = a.waterTarget || 8; state.quran.targetDaily = a.quranTarget || 20;
    state.settings.modules.prayer = Boolean(a.usePrayer); state.settings.modules.expenses = Boolean(a.useExpenses);
    const [f, sh] = (a.pomoPreset || '25/5').split('/').map(Number); state.settings.pomo.focus = f || 25; state.settings.pomo.short = sh || 5; pomo.remainingSec = state.settings.pomo.focus * 60;
    applyCountrySelection(a.countryCode || 'EG', false); if (a.countryCode === 'EG' && a.govCity) state.settings.prayer.city = a.govCity;
    if (a.income > 0) { state.monthlyPlan.income = a.income; state.monthlyPlan.savingsMode = 'percent'; state.monthlyPlan.savingsValue = a.savingsPct; }
    (a.habits || []).forEach((idx) => { const h = DATA.WIZARD_HABITS[idx]; if (!h) return; const nm = isAr() ? h.ar : h.en; if (!state.habits.some((x) => x.name === nm)) state.habits.push({ id: uid(), emoji: h.emoji, name: nm, logs: {} }); });
    state.wizardCompleted = true; saveState(); setBgMode(state.settings.bgMode); closeModal('wizard-overlay'); fetchPrayerTimes(true); renderAll();
    showToast(isAr() ? '✨ تم تخصيص حسابك بنجاح!' : '✨ Workspace personalized!');
  }

  // ---------- Brain Dump ----------
  function renderBrainDump() {
    document.getElementById('dump-list').innerHTML = (state.brainDump || []).map((item) => `<div class="task-row"><div class="task-body"><div class="task-title">💡 ${esc(item.text)}</div></div><button type="button" class="btn btn-soft btn-sm" data-dump-to-task="${esc(item.id)}">→ ✓</button><button type="button" class="row-del" data-del-dump="${esc(item.id)}">🗑</button></div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`;
  }

  // ---------- Celebration, Freeze, Floating Dock, Zen, Leaderboard & Kanban ----------
  function triggerCelebration(icon, title, desc = '') {
    if (state.settings.celebrations === false) return;
    if (PRO) PRO.launchConfetti();
    playChime();
    document.getElementById('cel-icon').textContent = icon;
    document.getElementById('cel-title').textContent = title;
    document.getElementById('cel-desc').textContent = desc;
    openModal('celebration-modal');
  }

  function checkLevelUp() {
    const m = computeMetrics();
    if (m.level > (state.lastKnownLevel || 1)) {
      state.lastKnownLevel = m.level;
      saveState();
      triggerCelebration('🏆', isAr() ? `مبروك! وصلت للمستوى ${m.level}!` : `Level Up! You reached Level ${m.level}!`, m.rankTitle);
    } else if (!state.lastKnownLevel) {
      state.lastKnownLevel = m.level;
    }
  }

  async function renderLeaderboard(forcePublish = false) {
    const el = document.getElementById('leaderboard-list');
    if (!el) return;
    if (!CLOUD || !currentCloudUser) {
      el.innerHTML = `<div class="empty-state" style="padding:12px">${isAr() ? 'سجّل دخول بحسابك السحابي لعرض الترتيب وسط صحابك.' : 'Log in with your cloud account to view the live leaderboard.'}</div>`;
      return;
    }
    const m = computeMetrics();
    const streak = PRO ? PRO.computeProtectedStreak(m.dayScores, state.streakFreeze.usedDates) : m.activeDays;
    if (state.settings.lbPublic === false) {
      el.innerHTML = `<div class="empty-state" style="padding:12px">${isAr() ? 'اسمك مخفي من الليدربورد (يمكنك تفعيله من الإعدادات).' : 'Hidden from Leaderboard (enable in Settings).'}</div>`;
      return;
    }
    if (forcePublish || !renderLeaderboard._pubAt || Date.now() - renderLeaderboard._pubAt > 30000) {
      renderLeaderboard._pubAt = Date.now();
      await CLOUD.publishLeaderboard(currentCloudUser.id, {
        displayName: state.settings.userName || currentCloudUser.displayName || currentCloudUser.username,
        level: m.level, xp: m.xp, streak, trees: m.trees, prayers: m.totalPrayers,
      });
    }
    const res = await CLOUD.fetchLeaderboard(20);
    if (!res.ok) {
      el.innerHTML = `<div class="empty-state" style="padding:12px">${isAr() ? 'أنشئ جدول leaderboard في Supabase SQL Editor لتفعيل الترتيب الحي مع صحابك.' : 'Run the leaderboard SQL in Supabase to enable live rankings.'}</div>`;
      return;
    }
    if (!res.rows.length) { el.innerHTML = `<div class="empty-state">—</div>`; return; }
    el.innerHTML = res.rows.map((r, i) => {
      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
      const isMe = r.user_id === currentCloudUser.id;
      return `<div class="lb-row ${isMe ? 'me' : ''}">
        <span class="lb-rank">${medal}</span>
        <div style="flex:1"><strong>${esc(r.display_name)}${isMe ? (isAr() ? ' (أنت)' : ' (You)') : ''}</strong><div class="subtitle" style="font-size:0.76rem">L${r.level} • 🔥 ${r.streak || 0} • 🌳 ${r.trees || 0} • 🕌 ${r.prayers || 0}</div></div>
        <strong style="color:var(--primary)">${r.xp} XP</strong>
      </div>`;
    }).join('');
  }

  function setFloatingMusic(enable) {
    const dock = document.getElementById('floating-dock');
    const wrap = document.getElementById('music-embed-wrap');
    const slot = document.getElementById('fd-player-slot');
    if (!dock || !wrap || !slot) return;
    if (enable && !musicFloating) {
      musicHomeParent = wrap.parentElement;
      musicHomeNext = wrap.nextSibling;
      slot.appendChild(wrap);
      dock.classList.remove('hidden');
      musicFloating = true;
    } else if (!enable && musicFloating) {
      if (musicHomeParent) musicHomeParent.insertBefore(wrap, musicHomeNext);
      dock.classList.add('hidden');
      dock.classList.remove('expanded');
      musicFloating = false;
    }
  }

  function renderKanbanBoard() {
    const listEl = document.getElementById('tasks-list');
    const kbEl = document.getElementById('kanban-board');
    if (taskViewMode === 'kanban') {
      listEl.classList.add('hidden');
      kbEl.classList.remove('hidden');
    } else {
      listEl.classList.remove('hidden');
      kbEl.classList.add('hidden');
      return;
    }
    const cols = { todo: [], doing: [], done: [] };
    state.tasks.forEach((tk) => {
      const st = tk.done ? 'done' : (tk.status === 'doing' ? 'doing' : 'todo');
      cols[st].push(tk);
    });
    ['todo', 'doing', 'done'].forEach((c) => {
      document.getElementById(`kb-count-${c}`).textContent = cols[c].length;
      document.getElementById(`kb-col-${c}`).innerHTML = cols[c].map((tk) => `
        <div class="kb-card" draggable="true" data-kb-drag="${esc(tk.id)}">
          <div style="font-weight:700;font-size:0.88rem">${esc(tk.title)}</div>
          <div class="task-meta"><span class="priority-badge ${PRIORITY_CLS[tk.priority] || 'prio-medium'}">${t(tk.priority === 'high' ? 'prio_high' : tk.priority === 'low' ? 'prio_low' : 'prio_medium')}</span>${tk.due ? `<span>${esc(tk.due)}</span>` : ''}</div>
          <div class="kb-actions">
            ${c !== 'todo' ? `<button type="button" class="chip-btn" data-kb-move="${esc(tk.id)}" data-to="todo">⬜</button>` : ''}
            ${c !== 'doing' ? `<button type="button" class="chip-btn" data-kb-move="${esc(tk.id)}" data-to="doing">⚡</button>` : ''}
            ${c !== 'done' ? `<button type="button" class="chip-btn" data-kb-move="${esc(tk.id)}" data-to="done">✅</button>` : ''}
            <button type="button" class="row-del" data-del-task="${esc(tk.id)}">🗑</button>
          </div>
        </div>
      `).join('');
    });
  }

  function renderCoachAndStreak() {
    const m = computeMetrics();
    const streak = PRO ? PRO.computeProtectedStreak(m.dayScores, state.streakFreeze.usedDates) : m.activeDays;
    const availFreeze = Math.max(0, 1 + Math.floor(m.xp / 500) - (state.streakFreeze.usedDates || []).length);
    document.getElementById('ov-streak-badge').textContent = `🔥 ${streak}`;
    document.getElementById('ov-freeze-badge').textContent = `❄️ ${availFreeze}`;
    if (PRO) {
      const steps = PRO.buildCoachSteps(state, getBudgetStats(toMonthKey()), t('prayers'), isAr());
      document.getElementById('ov-coach-list').innerHTML = steps.map((s) => `<li>${esc(s)}</li>`).join('');
    }
    if (ENH) {
      document.getElementById('peak-hour-line').textContent = ENH.computePeakHour(state.studyLogs, isAr());
      ENH.renderTwoWeekComparison(state, money, isAr());
    }
    // Pinned Sticky Notes strip on Overview
    const pinWrap = document.getElementById('ov-pinned-notes');
    const pinned = (state.stickyNotes || []).filter((n) => n.pinned);
    if (pinWrap) {
      if (!pinned.length) pinWrap.classList.add('hidden');
      else {
        pinWrap.classList.remove('hidden');
        pinWrap.innerHTML = pinned.map((n) => `<div class="sticky-note sticky-${esc(n.color || 'amber')}" style="min-height:auto;padding:8px 12px"><span>📌 ${esc(n.text)}</span></div>`).join('');
      }
    }
    // Backup Guard Reminder (>7 days since last JSON export)
    const brEl = document.getElementById('backup-reminder-banner');
    if (brEl) {
      const daysSince = state.settings.lastBackupAt ? (Date.now() - state.settings.lastBackupAt) / 86400000 : 999;
      if (daysSince >= 7 && (state.tasks.length + state.expenses.length) >= 5 && currentView === 'overview') {
        brEl.innerHTML = `<span>💾 ${isAr() ? 'مرّ أكثر من 7 أيام بدون نسخة احتياطية JSON.' : '7+ days since your last JSON backup.'}</span><button type="button" class="link-btn" id="btn-quick-backup">${isAr() ? 'حفظ نسخة الآن' : 'Backup now'}</button>`;
        brEl.classList.remove('hidden');
        const qb = document.getElementById('btn-quick-backup');
        if (qb) qb.onclick = () => { state.settings.lastBackupAt = Date.now(); saveState(); dl(JSON.stringify(state, null, 2), `step-to-grow-backup-${toLocalISO()}.json`, 'application/json'); brEl.classList.add('hidden'); showToast('💾 ✓'); };
      } else brEl.classList.add('hidden');
    }
  }

  // ---------- Wallpaper & Auto Color Harmony ----------
  const WP_PRESETS = [
    { id: 'aurora', label: 'Aurora', bg: 'radial-gradient(circle at 18% 20%, #6366f1 0%, transparent 45%), radial-gradient(circle at 82% 75%, #06b6d4 0%, transparent 48%), linear-gradient(135deg, #0b1120, #1e1b4b)', primary: '#818cf8', teal: '#2dd4bf', isDark: true },
    { id: 'emerald', label: 'Emerald', bg: 'radial-gradient(circle at 20% 80%, #10b981 0%, transparent 50%), radial-gradient(circle at 85% 20%, #0d9488 0%, transparent 45%), linear-gradient(135deg, #042f2e, #064e3b)', primary: '#34d399', teal: '#2dd4bf', isDark: true },
    { id: 'sunset', label: 'Sunset', bg: 'radial-gradient(circle at 75% 20%, #f59e0b 0%, transparent 48%), radial-gradient(circle at 20% 80%, #e11d48 0%, transparent 50%), linear-gradient(135deg, #1f1024, #3b0f2a)', primary: '#fb7185', teal: '#fbbf24', isDark: true },
    { id: 'ocean', label: 'Ocean', bg: 'radial-gradient(circle at 30% 25%, #38bdf8 0%, transparent 50%), radial-gradient(circle at 80% 80%, #1d4ed8 0%, transparent 50%), linear-gradient(135deg, #081226, #0c2440)', primary: '#38bdf8', teal: '#2dd4bf', isDark: true },
    { id: 'desert', label: 'Desert', bg: 'radial-gradient(circle at 75% 30%, #f59e0b 0%, transparent 52%), linear-gradient(155deg, #271b10, #452c14, #1a120b)', primary: '#fbbf24', teal: '#34d399', isDark: true },
    { id: 'minimal', label: 'Soft Light', bg: 'radial-gradient(circle at 15% 20%, #c7d2fe 0%, transparent 48%), radial-gradient(circle at 85% 80%, #99f6e4 0%, transparent 48%), linear-gradient(135deg, #f8fafc, #e2e8f0)', primary: '#4f46e5', teal: '#0d9488', isDark: false },
  ];

  function extractColorsFromImage(img) {
    const cv = document.createElement('canvas');
    cv.width = 24; cv.height = 24;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, 24, 24);
    const data = ctx.getImageData(0, 0, 24, 24).data;
    let rSum = 0, gSum = 0, bSum = 0, count = 0;
    let bestR = 99, bestG = 102, bestB = 241, bestSat = -1;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      rSum += r; gSum += g; bSum += b; count++;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const sat = mx === 0 ? 0 : (mx - mn) / mx;
      const lum = (r * 0.299 + g * 0.587 + b * 0.114);
      if (lum > 45 && lum < 225 && sat > bestSat) { bestSat = sat; bestR = r; bestG = g; bestB = b; }
    }
    const avgLum = count ? (rSum * 0.299 + gSum * 0.587 + bSum * 0.114) / count : 80;
    const hex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    const isDark = avgLum < 150;
    const primary = `#${hex(bestR)}${hex(bestG)}${hex(bestB)}`;
    const accentAlt = `#${hex((bestB + 40) % 255)}${hex(Math.min(255, bestG + 55))}${hex(Math.min(255, bestR + 40))}`;
    return { primary, accentAlt, isDark };
  }

  function applyWallpaper() {
    const wp = state.settings.wallpaper || { type: 'none', value: '', blur: 6, dim: 0.45, harmony: true };
    const layer = document.getElementById('wallpaper-layer');
    const scrim = document.getElementById('wallpaper-scrim');
    const root = document.documentElement;
    if (!layer || !scrim) return;

    if (!wp.type || wp.type === 'none' || !wp.value) {
      layer.classList.add('hidden');
      scrim.classList.add('hidden');
      document.body.classList.remove('has-wallpaper');
      root.style.removeProperty('--primary');
      root.style.removeProperty('--teal');
      root.style.removeProperty('--primary-soft');
      return;
    }

    layer.classList.remove('hidden');
    scrim.classList.remove('hidden');
    document.body.classList.add('has-wallpaper');
    const wpBlur = wp.blur !== undefined ? Number(wp.blur) : 2;
    layer.style.filter = wpBlur > 0 ? `blur(${wpBlur}px)` : 'none';
    let primary = wp.accent, teal = wp.accentAlt, isDark = wp.isDark !== false;

    if (wp.type === 'preset') {
      const p = WP_PRESETS.find((x) => x.id === wp.value) || WP_PRESETS[0];
      layer.style.backgroundImage = p.bg;
      primary = p.primary; teal = p.teal; isDark = p.isDark;
    } else if (wp.type === 'image') {
      if (!SEC || SEC.isSafeWallpaperCssValue(wp.value)) {
        layer.style.backgroundImage = `url("${wp.value}")`;
      }
    } else if (wp.type === 'idb' && APEX) {
      APEX.loadWallpaperIDB(wp.value).then((dataUrl) => {
        if (dataUrl && (!SEC || SEC.isSafeWallpaperCssValue(dataUrl))) {
          layer.style.backgroundImage = `url("${dataUrl}")`;
        }
      });
    }

    const dim = Number(wp.dim ?? 0.45);
    scrim.style.background = isDark ? `rgba(8, 12, 24, ${dim})` : `rgba(248, 250, 252, ${Math.max(0.15, dim * 0.7)})`;

    if (wp.harmony !== false && primary) {
      root.style.setProperty('--primary', primary);
      root.style.setProperty('--primary-soft', `${primary}29`);
      if (teal) root.style.setProperty('--teal', teal);
      if (isDark && state.settings.theme === 'light') root.setAttribute('data-theme', 'dark');
      else if (!isDark && (state.settings.theme === 'dark' || state.settings.theme === 'amoled' || state.settings.theme === 'ocean')) root.setAttribute('data-theme', 'light');
    } else {
      root.style.removeProperty('--primary');
      root.style.removeProperty('--teal');
      root.style.removeProperty('--primary-soft');
    }
  }

  function renderWallpaperPresets() {
    const el = document.getElementById('wallpaper-presets'); if (!el) return;
    const wp = state.settings.wallpaper || { type: 'none', value: '' };
    el.innerHTML = WP_PRESETS.map((p) => `
      <button type="button" class="wp-preset ${wp.type === 'preset' && wp.value === p.id ? 'active' : ''}"
        style="background:${p.bg}" data-wp-preset="${p.id}">${p.label}</button>
    `).join('');
    document.getElementById('set-wp-blur').value = wp.blur ?? 6;
    document.getElementById('set-wp-dim').value = wp.dim ?? 0.45;
    document.getElementById('set-wp-harmony').checked = wp.harmony !== false;
  }

  function applySidebarCollapsed() {
    document.body.classList.toggle('sidebar-collapsed', Boolean(state.settings.sidebarCollapsed));
  }
  function closeMobileDrawer() {
    document.getElementById('sidebar').classList.remove('drawer-open');
    document.getElementById('sidebar-backdrop').classList.add('hidden');
  }

  // ---------- Views Rendering ----------
  function applyTheme(id) { state.settings.theme = THEMES.some((x) => x.id === id) ? id : 'dark'; document.documentElement.setAttribute('data-theme', state.settings.theme); renderThemeSelectors(); }
  function renderThemeSelectors() {
    document.getElementById('sidebar-theme-dots').innerHTML = THEMES.map((th) => `<button class="theme-dot ${state.settings.theme === th.id ? 'active' : ''}" style="background:linear-gradient(135deg,${th.colors[0]} 45%,${th.colors[1]} 45%)" data-set-theme="${th.id}" title="${t('themes')[th.id]}"></button>`).join('');
    document.getElementById('theme-picker-grid').innerHTML = THEMES.map((th) => `<button class="theme-option ${state.settings.theme === th.id ? 'active' : ''}" data-set-theme="${th.id}"><div class="theme-swatch">${th.colors.map((c) => `<span style="background:${c}"></span>`).join('')}</div><span>${t('themes')[th.id]}</span></button>`).join('');
  }
  function switchView(view) {
    currentView = view;
    closeMobileDrawer();
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach((b) => {
      const act = b.dataset.view === view;
      b.classList.toggle('active', act);
      if (act) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    document.getElementById('page-title').textContent = viewTitle(view);
    if (view === 'pomodoro') renderMusicHub(false);
    renderAll();
  }
  function renderHeader() {
    const now = new Date(), m = computeMetrics();
    const u = currentCloudUser || (AUTH ? AUTH.getCurrentUser() : null);
    const uname = u ? (u.displayName || u.username) : '—';
    document.getElementById('sidebar-user-label').textContent = uname;
    if (P610) P610.renderAvatar(state, u ? (u.displayName || u.username) : '');
    document.getElementById('dynamic-greeting').textContent = getDynamicGreeting();
    document.getElementById('page-title').textContent = viewTitle(currentView);
    document.getElementById('word-of-year-badge').textContent = `✦ ${state.settings.wordOfYear || 'Grow'}`;
    const hijri = V2 ? V2.getHijriString(isAr()) : '';
    const greg = `${t('days')[now.getDay()]}${isAr() ? '، ' : ', '}${now.getDate()} ${t('months')[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById('today-date').textContent = hijri ? `${greg} • ${hijri}` : greg;
    if (V2) V2.applyAccent(state);
    const pend = state.tasks.filter((x) => !x.done).length, tb = document.getElementById('badge-tasks');
    tb.textContent = pend; tb.style.display = pend > 0 ? 'inline-block' : 'none';
    const pl = state.prayerLogs[toLocalISO()] || {};
    document.getElementById('badge-prayer').textContent = `${PRAYER_KEYS.filter((k) => pl[k]).length}/5`;
    document.getElementById('badge-level').textContent = `L${m.level}`;
    document.getElementById('ov-level-chip').textContent = `${m.rankIcon} Level ${m.level} • ${m.xp} XP`;
    if (SKY) SKY.updateTopbarGold(state);
    applyModuleVisibility();
  }
  function renderQuote() {
    const q = DATA.QUOTES[quoteIndex % Math.max(1, DATA.QUOTES.length)];
    document.getElementById('ov-quote-text').textContent = q ? (isAr() ? q.ar : q.en) : '—';
  }
  function renderBudgetAndBillsAlerts() {
    const mk = toMonthKey(), st = getBudgetStats(mk), thr = Number(state.settings.alertThreshold) || 80;
    const els = [document.getElementById('global-budget-alert'), document.getElementById('expenses-budget-alert')];
    let cls = '', html = '';
    if (st.plan.spendBudget > 0) {
      if (st.usagePct >= 100) { cls = 'alert-danger'; html = `<span>🚨 ${money(Math.abs(st.remainingBudget))} (${Math.round(st.usagePct)}%)</span>`; }
      else if (st.usagePct >= thr) { cls = 'alert-warning'; html = `<span>⚠️ ${Math.round(st.usagePct)}% • ${t('left_word')} <strong>${money(st.remainingBudget)}</strong></span>`; }
      else if (st.monthTotal > 0 && currentView === 'expenses') { cls = 'alert-good'; html = `<span>✅ ${Math.round(st.usagePct)}% • <strong>${money(st.dailySafe)}</strong>/${t('day_s')}</span>`; }
    }
    els.forEach((el, i) => { const sh = html && (i === 1 || cls !== 'alert-good'); el.className = `alert-banner ${sh ? cls : 'hidden'}`; el.innerHTML = sh ? html : ''; });
    const td = new Date().getDate(), unpaid = state.recurringBills.filter((b) => !(b.paidMonths || []).includes(mk) && b.day <= td + 3);
    const ba = document.getElementById('global-bills-alert');
    if (unpaid.length && (currentView === 'overview' || currentView === 'expenses')) {
      ba.innerHTML = `<span>🧾 ${unpaid.slice(0, 3).map((b) => esc(b.name)).join('، ')} (${unpaid.length})</span><button class="link-btn" data-goto="expenses">${t('details')}</button>`;
      ba.classList.remove('hidden');
    } else ba.classList.add('hidden');
    const wrEl = document.getElementById('weekly-review-banner');
    if (wrEl && TOOLKIT) {
      const tk = TOOLKIT.ensureToolkitState(state);
      const dow = new Date().getDay(), td = toLocalISO();
      if ((dow === 5 || dow === 0) && tk.lastWeeklyReview !== td && currentView === 'overview') {
        wrEl.innerHTML = `<span>✨ ${isAr() ? 'وقت المراجعة الأسبوعية! راجع سجل أسبوعك وإنجازاتك.' : 'Weekly Review Ritual! Check your scores & plan next week.'}</span><button type="button" class="btn btn-soft btn-sm" id="btn-mark-weekly-rev">${isAr() ? 'عرض التقرير' : 'Open Review'}</button>`;
        wrEl.classList.remove('hidden');
        const wb = document.getElementById('btn-mark-weekly-rev');
        if (wb) wb.onclick = () => { tk.lastWeeklyReview = td; saveState(); wrEl.classList.add('hidden'); switchView('growth'); };
      } else wrEl.classList.add('hidden');
    }
  }
  function taskRowHTML(tk) {
    const td = toLocalISO();
    const isOverdue = !tk.done && tk.due && tk.due < td;
    const pk = tk.priority === 'critical' ? null : (tk.priority === 'high' ? 'prio_high' : tk.priority === 'low' ? 'prio_low' : 'prio_medium');
    const pTxt = tk.priority === 'critical' ? (isAr() ? 'حرج' : 'Critical') : t(pk);
    const repMap = { daily: isAr() ? 'يومياً' : 'Daily', weekdays: isAr() ? 'أيام العمل' : 'Weekdays', weekly: isAr() ? 'أسبوعياً' : 'Weekly', biweekly: isAr() ? 'كل أسبوعين' : 'Biweekly', monthly: isAr() ? 'شهرياً' : 'Monthly', custom: isAr() ? `كل ${tk.repeatEveryDays || 2}ي` : `Every ${tk.repeatEveryDays || 2}d` };
    const repBadge = tk.repeat && tk.repeat !== 'none' ? `<span class="tag-emerald">🔁 ${repMap[tk.repeat] || tk.repeat}</span>` : '';
    const linkedBlk = (state.timeBlocks || []).find((b) => b.taskId === tk.id);
    const blkBadge = linkedBlk ? `<span class="tag-emerald" dir="ltr">🔗 ${esc(linkedBlk.start)}–${esc(linkedBlk.end)}</span>` : '';
    const isTiming = Boolean(PROD && PROD.getActiveTimer(state)?.taskId === tk.id);
    const sub = NEXT ? NEXT.renderSubtaskArea(tk, isAr()) : { badge: '', panel: '' };
    return `<div class="task-row ${tk.done ? 'done' : ''} ${isOverdue ? 'task-overdue' : ''} ${sub.panel ? 'has-subpanel' : ''} ${isTiming ? 'task-timing' : ''}"><button class="task-check ${tk.done ? 'checked' : ''}" data-toggle-task="${esc(tk.id)}">${tk.done ? '✓' : ''}</button>
      <div class="task-body"><div class="task-title">${esc(tk.title)}</div><div class="task-meta"><span class="priority-badge ${PRIORITY_CLS[tk.priority] || 'prio-medium'}">${pTxt}</span>${tk.tag ? `<span dir="ltr">#${esc(tk.tag)}</span>` : ''}${tk.due ? `<span dir="ltr">${isOverdue ? '⚠️' : '📅'} ${esc(tk.due)}</span>` : ''}${tk.estMin ? `<span dir="ltr">⏱ ${tk.estMin}m${tk.actualMin ? `/${tk.actualMin}m` : ''}</span>` : ''}${repBadge}${blkBadge}${sub.badge}</div></div>
      ${!tk.done ? `<button type="button" class="row-edit ${isTiming ? 'is-timing' : ''}" data-prod-task-timer="${esc(tk.id)}" title="${isTiming ? (isAr() ? 'إيقاف وحفظ الوقت' : 'Stop & save time') : (isAr() ? 'بدء مؤقت المهمة' : 'Start task timer')}" aria-label="${isTiming ? 'Stop timer' : 'Start timer'}">${isTiming ? '⏹' : '▶'}</button>` : ''}
      <button type="button" class="row-edit" data-prod-schedule-task="${esc(tk.id)}" title="${isAr() ? 'إسناد لجدول اليوم' : 'Schedule today'}" aria-label="Schedule task">📅</button>
      <button type="button" class="row-edit" data-prod-edit-task="${esc(tk.id)}" title="${isAr() ? 'تفاصيل المهمة وتتبع الوقت' : 'Details & time tracking'}" aria-label="Task details">📝</button>
      ${isOverdue ? `<button type="button" class="row-postpone" data-postpone-task="${esc(tk.id)}" title="${isAr() ? 'تأجيل لبكرة' : 'Move to tomorrow'}">⏭</button>` : ''}
      <button type="button" class="row-edit" data-edit-task="${esc(tk.id)}" title="${isAr() ? 'تعديل' : 'Edit'}">✏️</button>
      <button class="row-del" data-del-task="${esc(tk.id)}">🗑</button>${sub.panel}</div>`;
  }
  function renderOverview() {
    renderQuote(); renderPrayerCountdownTick();
    if (SKY) SKY.renderOverviewBriefing({ state, money, allCats: allCategories(), ar: isAr() });
    if (V2) V2.renderOverviewStrip({ state, ar: isAr() });
    if (TURBO) TURBO.renderOverviewPowerUps({ state, scoreFn: computeDailyScore, ar: isAr() });
    const today = toLocalISO();
    const sc = computeDailyScore(today);
    if (SCHOLAR) SCHOLAR.checkWorkflows(state, sc, (amt) => { if (SKY) SKY.awardGold(state, amt, 'wf'); }, showToast, isAr());
    document.getElementById('ov-score-chip').textContent = `⭐ ${sc.total}/100`;
    document.getElementById('ov-weekly-insight').textContent = getWeeklyInsightText();
    document.getElementById('ov-advice-text').textContent = sc.advice;
    document.getElementById('ov-advice-habit').textContent = sc.suggestedHabit;
    lastSuggestedHabit = sc.suggestedHabitTitle;
    renderBrainDump();
    renderCoachAndStreak();
    const wt = Math.max(1, Number(state.settings.waterTarget) || 8), wc = state.waterLogs[today] || 0;
    const glassMl = Number(state.settings.glassMl) || 250;
    const litersDone = ((wc * glassMl) / 1000).toFixed(2);
    const litersTarget = ((wt * glassMl) / 1000).toFixed(1);
    document.getElementById('ov-water-liters').textContent = `${litersDone} L / ${litersTarget} L`;
    if (PLANNER) {
      const planPct = sc.tasksTotal ? (sc.tasksDone / sc.tasksTotal) * 100 : (state.schedule[today] ? 40 : 0);
      const waterPct = (wc / wt) * 100;
      const habPct = sc.habitsTotal ? (sc.habitsDone / sc.habitsTotal) * 100 : 0;
      document.getElementById('ov-day-rings').innerHTML = PLANNER.renderDayRingsSVG(planPct, waterPct, habPct, {
        plan: isAr() ? 'خطة اليوم' : 'Day plan',
        water: isAr() ? `الماء (${wc}/${wt})` : `Water (${wc}/${wt})`,
        habits: isAr() ? 'العادات' : 'Habits',
      });
    }
    document.getElementById('ov-water-label').textContent = `${wc} / ${wt} ${t('cups')} (${litersDone}L)`;
    document.getElementById('ov-water-cups').innerHTML = Array.from({ length: wt }, (_, i) => `<button class="water-cup ${i < wc ? 'filled' : ''}" data-set-water="${i + 1}">${i < wc ? '💧' : ''}</button>`).join('');
    const cs = document.getElementById('ov-countdowns-strip'), scd = [...state.countdowns].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    if (!scd.length) cs.classList.add('hidden'); else { cs.classList.remove('hidden'); cs.innerHTML = scd.map((c) => { const d = diffDaysFromToday(c.date); return `<div class="cd-pill"><span>${esc(c.emoji || '🎯')}</span><span>${esc(c.title)}:</span><strong>${d === 0 ? `${t('today_word')}!` : d > 0 ? `${d}d` : `${Math.abs(d)}d ago`}</strong></div>`; }).join(''); }
    if (GROWTH) GROWTH.renderOverviewWidget({ state, ar: isAr(), achievements: DATA.ACHIEVEMENTS, metrics: computeMetrics() });
    const tt = state.tasks.length, dt = state.tasks.filter((x) => x.done).length, tp = tt ? Math.round((dt / tt) * 100) : 0;
    document.getElementById('ov-tasks-count').textContent = `${dt} / ${tt}`; document.getElementById('ov-tasks-bar').style.width = `${tp}%`; document.getElementById('ov-tasks-note').textContent = tt ? `${tp}%` : '—';
    const pl = state.prayerLogs[today] || {}, pd = PRAYER_KEYS.filter((k) => pl[k]).length, hd = state.habits.filter((h) => h.logs && h.logs[today]).length;
    document.getElementById('ov-habits-count').textContent = `${pd + hd} / ${5 + state.habits.length}`;
    document.getElementById('ov-habits-bar').style.width = `${Math.round(((pd + hd) / (5 + state.habits.length)) * 100)}%`;
    document.getElementById('ov-habits-note').textContent = `${pd}/5 • ${hd}/${state.habits.length}`;
    const st = getBudgetStats(toMonthKey());
    document.getElementById('ov-expense-today').textContent = money(st.todayTotal); document.getElementById('ov-expense-month').textContent = money(st.monthTotal);
    document.getElementById('ov-savings-projected').textContent = st.plan.income > 0 ? money(st.projectedSavings) : '—';
    document.getElementById('ov-savings-bar').style.width = st.plan.savingsTarget > 0 ? `${Math.max(0, Math.min(100, (st.projectedSavings / st.plan.savingsTarget) * 100))}%` : '0%';
    document.getElementById('ov-savings-note').textContent = st.plan.income > 0 ? `${t('savings_target_lbl')}: ${money(st.plan.savingsTarget)}` : '—';
    const top = [...state.tasks].sort((a, b) => Number(a.done) - Number(b.done) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]).slice(0, 5);
    document.getElementById('ov-tasks-list').innerHTML = top.length ? top.map(taskRowHTML).join('') : `<div class="empty-state">${isAr() ? '✨ لا توجد مهام حالياً — أضف أول مهمة بالأعلى!' : '✨ No tasks yet — add your first task above!'}</div>`;
    // Upcoming Schedule Snapshot (real data from state.schedule[today])
    const upEl = document.getElementById('ov-upcoming-schedule');
    if (upEl) {
      const daySch = state.schedule[today] || {};
      const nowH = new Date().getHours();
      const upcoming = [];
      for (let h = Math.max(6, nowH); h <= 23; h++) {
        const txt = String(daySch[h] || '').trim();
        if (txt) upcoming.push({ h, txt, isNow: h === nowH });
      }
      if (upcoming.length) {
        upEl.innerHTML = upcoming.slice(0, 4).map((it) => {
          const lbl = `${it.h % 12 || 12}:00 ${it.h >= 12 ? t('pm') : t('am')}`;
          return `<div class="bill-row ${it.isNow ? 'ov-sched-now' : ''}">
            <span><strong dir="ltr">${lbl}</strong>${it.isNow ? ` <span class="tag-emerald">${isAr() ? 'الآن' : 'Now'}</span>` : ''}</span>
            <span style="flex:1;margin-inline-start:10px">${esc(it.txt)}</span>
          </div>`;
        }).join('');
      } else {
        upEl.innerHTML = `<div class="empty-state" style="padding:10px">${isAr() ? 'لم تخطط أنشطة قادمة لليوم بعد — افتح الجدول أو اضغط "خطّط يومي تلقائياً".' : 'No upcoming activities scheduled yet — open Schedule to plan your day.'}</div>`;
      }
    }
    document.getElementById('ov-prayers-chips').innerHTML = PRAYER_KEYS.map((k) => `<button class="habit-chip ${pl[k] ? 'done' : ''}" data-toggle-prayer="${k}" data-date="${today}">${prayerLabel(k)} ${pl[k] ? '✓' : ''}</button>`).join('');
    document.getElementById('ov-habits-list').innerHTML = state.habits.map((h) => `<button class="habit-chip ${h.logs && h.logs[today] ? 'done' : ''}" data-toggle-habit="${esc(h.id)}" data-date="${today}">${esc(h.emoji || '⭐')} ${esc(h.name)}</button>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`;
    document.getElementById('ov-top-categories').innerHTML = st.categoriesSorted.length ? `<div class="cat-legend">${st.categoriesSorted.slice(0, 4).map((c) => `<div class="cat-bar-row"><div class="cat-bar-head"><span>${esc(c.emoji)} ${esc(c.label)}</span><span>${money(c.total)} (${Math.round(c.pct)}%)</span></div><div class="progress-bar"><div class="progress-fill" style="width:${c.pct}%;background:${c.color}"></div></div></div>`).join('')}</div>` : `<div class="empty-state">—</div>`;
    document.getElementById('ov-savings-goals').innerHTML = state.savingsGoals.length ? `<div class="goals-list">${state.savingsGoals.slice(0, 3).map((g) => { const p = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0; return `<div class="goal-card"><div class="goal-head"><span class="goal-title">${esc(g.emoji || '💰')} ${esc(g.name)}</span><strong>${p}%</strong></div><div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${p}%"></div></div></div>`; }).join('')}</div>` : `<div class="empty-state">—</div>`;
    renderPomoUI();
  }
  function renderPrayerView() {
    const today = toLocalISO(), timings = getAdjustedTimings(), next = getNextPrayerInfo(), pl = state.prayerLogs[today] || {};
    document.getElementById('pr-city').value = state.settings.prayer.city; document.getElementById('pr-country').value = state.settings.prayer.country;
    document.getElementById('pr-method').value = String(state.settings.prayer.method);
    document.getElementById('pr-alert-min').value = state.settings.prayer.alertMin; document.getElementById('pr-offset-min').value = state.settings.prayer.offsetMin;
    document.getElementById('prayer-hijri-date').textContent = state.prayerCache.hijri ? `${state.prayerCache.hijri} • ${cityDisplayName()}` : cityDisplayName();
    populateCountries(); populateGovernorateSelects();
    document.getElementById('prayer-cards-grid').innerHTML = PRAYER_KEYS.map((k) => {
      const done = Boolean(pl[k]), isN = next && !next.isTomorrow && next.key === k;
      return `<div class="prayer-card ${done ? 'done' : ''} ${isN ? 'next' : ''}" data-toggle-prayer="${k}" data-date="${today}"><div class="pr-name">${prayerLabel(k)}</div><div class="pr-time">${timings ? formatTime12(timings[k]) : '—'}</div><span class="pr-state">${done ? t('done_word') : isN ? t('next_word') : t('log_word')}</span></div>`;
    }).join('');
    document.getElementById('prayer-fetch-note').textContent = state.prayerCache.date === today ? `✓ ${today}` : '';
    const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)); let dc = 0;
    const rows = PRAYER_KEYS.map((k) => `<tr><td><strong>${prayerLabel(k)}</strong></td>${last7.map((iso) => { const ok = Boolean(state.prayerLogs[iso] && state.prayerLogs[iso][k]); if (ok) dc++; return `<td class="center"><button class="habit-day-btn ${ok ? 'done' : ''} ${iso === today ? 'today-col' : ''}" data-toggle-prayer="${k}" data-date="${iso}">✓</button></td>`; }).join('')}</tr>`).join('');
    document.getElementById('prayer-week-rate').textContent = `${t('week_commit')} ${Math.round((dc / 35) * 100)}%`;
    document.getElementById('prayer-week-table').innerHTML = `<thead><tr><th></th>${last7.map((iso) => { const d = parseISODate(iso); return `<th class="center">${iso === today ? t('today_word') : t('days')[d.getDay()]}<br><small>${d.getDate()}/${d.getMonth() + 1}</small></th>`; }).join('')}</tr></thead><tbody>${rows}</tbody>`;
    const qt = state.quran.byDate[today] || 0, qtg = Math.max(1, Number(state.quran.targetDaily) || 20), qtot = state.quran.totalPages || 0;
    document.getElementById('quran-today-pages').textContent = qt; document.getElementById('quran-daily-target').textContent = qtg; document.getElementById('quran-target-input').value = qtg;
    document.getElementById('quran-today-bar').style.width = `${Math.min(100, (qt / qtg) * 100)}%`; document.getElementById('quran-total-pages').textContent = qtot;
    document.getElementById('quran-khatmah-badge').textContent = `${Math.min(100, Math.round((qtot / QURAN_TOTAL_PAGES) * 100))}% ${t('khatmah_pct')}`;
    renderTasbeehUI();
    if (TOOLKIT) TOOLKIT.renderPrayerExtras(state, isAr());
    const al = state.adhkarLogs[today] || {};
    document.querySelectorAll('#adhkar-tabs .pill').forEach((b) => b.classList.toggle('active', b.dataset.adhkarTab === adhkarTab));
    const customAd = (state.ess && Array.isArray(state.ess.customAdhkar)) ? state.ess.customAdhkar : [];
    const allAdhkar = [...ADHKAR_DATA[adhkarTab], ...customAd];
    document.getElementById('adhkar-list').innerHTML = allAdhkar.map((it) => { const c = al[it.id] || 0, done = c >= it.target; return `<div class="dhikr-row ${done ? 'done' : ''}" data-tap-dhikr="${esc(it.id)}" data-target="${it.target}"><div class="dhikr-text">${esc(it.text)}</div><div class="dhikr-badge">${done ? '✓' : `${c}/${it.target}`}</div></div>`; }).join('');
    if (ESS) {
      ESS.renderCustomAdhkar(state, isAr());
      ESS.renderPrayerEss(state, prayerLabel, isAr());
    }
    if (FAITH) FAITH.renderPanel({ state, ar: isAr() });
    renderPrayerCountdownTick();
  }
  function renderTasks() {
    const td = toLocalISO();
    const overdueCount = state.tasks.filter((x) => !x.done && x.due && x.due < td).length;
    const ob = document.getElementById('overdue-count-badge');
    if (ob) ob.textContent = String(overdueCount);
    const searchEl = document.getElementById('task-search');
    const q = searchEl ? searchEl.value.trim().toLowerCase() : '';
    let list = [...state.tasks];
    if (taskFilter === 'inbox') list = list.filter((x) => !x.done && !x.due);
    else if (taskFilter === 'today') list = list.filter((x) => !x.due || x.due === td);
    else if (taskFilter === 'upcoming') list = list.filter((x) => !x.done && x.due && x.due > td);
    else if (taskFilter === 'active') list = list.filter((x) => !x.done);
    else if (taskFilter === 'done') list = list.filter((x) => x.done);
    else if (taskFilter === 'high') list = list.filter((x) => x.priority === 'high' || x.priority === 'critical');
    else if (taskFilter === 'overdue') list = list.filter((x) => !x.done && x.due && x.due < td);
    if (q) list = list.filter((x) => (x.title || '').toLowerCase().includes(q) || (x.tag || '').toLowerCase().includes(q));
    list.sort((a, b) => Number(a.done) - Number(b.done) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    const timerBanner = PROD ? PROD.renderActiveTimerBanner(state, isAr()) : '';
    document.getElementById('tasks-list').innerHTML = timerBanner + (list.map(taskRowHTML).join('') || `<div class="empty-state">${isAr() ? '✨ مفيش مهام مطابقة للفلتر الحالي — جرّب إضافة مهمة جديدة أو تغيير الفلتر.' : '✨ No tasks match this filter — add a task or adjust your filter.'}</div>`);
    renderKanbanBoard();
    if (PROD) PROD.renderTasksExtrasPanel({ state, ar: isAr() });
  }
  function renderSchedule() {
    const di = document.getElementById('schedule-date'), dt = di.value || toLocalISO(); di.value = dt;
    const dayObj = state.schedule[dt] || {};
    const td = toLocalISO();
    const isToday = dt === td;
    const nowH = new Date().getHours();
    let plannedCount = 0;
    const rows = [];
    for (let h = 6; h <= 23; h++) {
      const val = String(dayObj[h] || '').trim();
      if (val) plannedCount++;
      const isNow = isToday && h === nowH;
      const isPast = dt < td || (isToday && h < nowH);
      const hrBlocks = (state.timeBlocks || []).filter((b) => b.date === dt && Number(String(b.start || '00:00').split(':')[0]) === h);
      const blkChips = hrBlocks.map((b) => `<span class="sched-linked-chip ${b.done ? 'done' : ''}" dir="ltr">🔗 ${esc(b.start)} ${esc(b.title)}</span>`).join('');
      const cls = `sched-row${isNow ? ' sched-now' : isPast ? ' sched-past' : ' sched-upcoming'}${(val || hrBlocks.length) ? ' sched-filled' : ''}`;
      const lbl = `${h % 12 || 12}:00 ${h >= 12 ? t('pm') : t('am')}`;
      rows.push(`<div class="${cls}" id="sched-row-${h}"><span class="sched-hour" dir="ltr">${lbl}${isNow ? ` <em class="sched-now-pill">${isAr() ? 'الآن' : 'NOW'}</em>` : ''}</span><div class="sched-cell-wrap"><input type="text" aria-label="${lbl}" data-sched-hour="${h}" value="${esc(dayObj[h] || '')}" placeholder="${isAr() ? 'أضف نشاطاً...' : 'Add activity...'}" />${blkChips ? `<div class="sched-linked-strip">${blkChips}</div>` : ''}</div><button type="button" class="row-del" aria-label="Clear hour" data-clear-hour="${h}">✕</button></div>`);
    }
    const badge = document.getElementById('sched-planned-badge');
    if (badge) badge.textContent = `${plannedCount} / 18`;
    document.getElementById('schedule-grid').innerHTML = rows.join('');
    if (PROD) PROD.renderPlannerPanel({ state, ar: isAr(), dateIso: dt });
  }
  function renderHabits() {
    const td = toLocalISO(), l7 = Array.from({ length: 7 }, (_, i) => addDays(td, i - 6));
    const em = document.getElementById('habits-empty');
    if (!state.habits.length) { document.getElementById('habits-thead').innerHTML = ''; document.getElementById('habits-tbody').innerHTML = ''; document.getElementById('habits-summary').innerHTML = ''; em.classList.remove('hidden'); if (GROWTH) GROWTH.renderHabitsPanel({ state, ar: isAr() }); return; }
    em.classList.add('hidden');
    const wk = Math.round((state.habits.reduce((s, h) => s + l7.filter((d) => h.logs && h.logs[d]).length, 0) / (state.habits.length * 7)) * 100);
    document.getElementById('habits-summary').innerHTML = `<span>${t('today_word')}: <strong>${state.habits.filter((h) => h.logs && h.logs[td]).length}/${state.habits.length}</strong></span><span>${t('week_commit')} <strong>${wk}%</strong></span>`;
    document.getElementById('habits-thead').innerHTML = `<tr><th></th>${l7.map((iso) => { const d = parseISODate(iso); return `<th class="center">${iso === td ? t('today_word') : t('days')[d.getDay()]}<br><small>${d.getDate()}/${d.getMonth() + 1}</small></th>`; }).join('')}<th class="center">🔥</th><th></th></tr>`;
    document.getElementById('habits-tbody').innerHTML = state.habits.map((h) => `<tr><td><strong>${esc(h.emoji || '⭐')} ${esc(h.name)}</strong></td>${l7.map((iso) => `<td class="center"><button class="habit-day-btn ${h.logs && h.logs[iso] ? 'done' : ''}" data-toggle-habit="${esc(h.id)}" data-date="${iso}">✓</button></td>`).join('')}<td class="center"><span class="streak-badge">🔥 ${computeHabitStreak(h)}</span></td><td class="center"><button type="button" class="row-edit" data-edit-habit="${esc(h.id)}">✏️</button><button class="row-del" data-del-habit="${esc(h.id)}">🗑</button></td></tr>`).join('');
    if (GROWTH) GROWTH.renderHabitsPanel({ state, ar: isAr() });
  }
  function formatTime(sec) { const s = Math.max(0, Math.round(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function getModeDurSec(m) { const d = state.settings.pomo; return Math.max(1, Number(d[m === 'short' ? 'short' : m === 'long' ? 'long' : 'focus']) || 25) * 60; }
  function renderPomoUI() {
    const td = toLocalISO(), ts = state.pomoStats.byDate[td] || { sessions: 0, minutes: 0 };
    const frac = Math.max(0, Math.min(1, pomo.remainingSec / getModeDurSec(pomo.mode)));
    const ml = pomo.mode === 'focus' ? t('mode_focus') : pomo.mode === 'short' ? t('mode_short') : t('mode_long');
    const str = formatTime(pomo.remainingSec);
    document.getElementById('pomo-display').textContent = str; document.getElementById('ov-pomo-time').textContent = str;
    document.title = pomo.running ? `(${str}) ${t('doc_title')}` : t('doc_title');
    if (APEX) APEX.updateFaviconTimer(pomo.running, frac, pomo.mode === 'focus');
    document.getElementById('zen-clock').textContent = str;
    document.getElementById('fd-timer').textContent = str;
    document.getElementById('fd-toggle-timer').textContent = pomo.running ? '⏸' : '▶';
    document.getElementById('zen-start-btn').textContent = pomo.running ? t('btn_pause') : t('btn_start');
    const curTaskSel = document.getElementById('pomo-task-select');
    document.getElementById('zen-task').textContent = (curTaskSel && curTaskSel.value && curTaskSel.options[curTaskSel.selectedIndex]) ? curTaskSel.options[curTaskSel.selectedIndex].text : ml;
    document.getElementById('zen-tree').textContent = pomo.mode !== 'focus' ? '☕' : frac > 0.7 ? '🌱' : frac > 0.35 ? '🌿' : '🌳';
    document.getElementById('ov-pomo-mode').textContent = ml; document.getElementById('ov-pomo-sessions').textContent = `${ts.sessions} ${t('sessions_today')}`;
    document.getElementById('ov-pomo-toggle').textContent = pomo.running ? t('btn_stop_short') : t('btn_start');
    document.getElementById('pomo-start').textContent = pomo.running ? t('btn_pause') : t('btn_start');
    document.getElementById('pomo-status').textContent = ml;
    const ring = document.getElementById('pomo-ring'), rw = ring.closest('.timer-ring-wrap');
    if (rw) rw.classList.toggle('running', pomo.running);
    ring.style.strokeDasharray = String(RING_CIRCUMFERENCE); ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - frac));
    document.getElementById('live-tree-preview').textContent = pomo.mode !== 'focus' ? '☕' : frac > 0.7 ? '🌱' : frac > 0.35 ? '🌿' : '🌳';
    document.getElementById('lbl-dur-focus').textContent = state.settings.pomo.focus; document.getElementById('lbl-dur-short').textContent = state.settings.pomo.short; document.getElementById('lbl-dur-long').textContent = state.settings.pomo.long;
    document.getElementById('quick-dur-focus').value = state.settings.pomo.focus; document.getElementById('quick-dur-short').value = state.settings.pomo.short; document.getElementById('quick-dur-long').value = state.settings.pomo.long;
    document.getElementById('pomo-sound-enabled').checked = Boolean(state.settings.pomo.sound);
    document.getElementById('yt-auto-toggle').checked = Boolean(state.settings.music.autoPlay);
    document.getElementById('strict-forest-toggle').checked = Boolean(state.settings.pomo.strictForest);
    document.querySelectorAll('[data-pomo-mode]').forEach((b) => b.classList.toggle('active', b.dataset.pomoMode === pomo.mode));
    document.getElementById('pomo-stat-today').textContent = ts.sessions; document.getElementById('pomo-stat-minutes').textContent = `${ts.minutes} ${t('min_s')}`; document.getElementById('pomo-stat-total').textContent = state.pomoStats.totalSessions;
    // Forest
    const alive = (state.forest || []).filter((x) => !x.withered).length;
    document.getElementById('forest-count-badge').textContent = `${alive} 🌳`;
    document.getElementById('forest-garden').innerHTML = (state.forest || []).length
      ? [...state.forest].reverse().slice(0, 36).map((tr) => `<div class="tree-tile ${tr.withered ? 'withered' : ''}"><span class="tree-emoji">${tr.withered ? '🥀' : tr.emoji}</span><span>${tr.minutes}m</span></div>`).join('')
      : `<div class="empty-state" style="grid-column:1/-1;padding:10px">${isAr() ? 'خلص أول جلسة تركيز عشان تزرع أول شجرة في حديقتك! 🌱' : 'Complete a focus session to plant your first tree! 🌱'}</div>`;
    // Subjects & stats
    const subSel = document.getElementById('pomo-subject-select'), ps = subSel.value;
    subSel.innerHTML = state.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join(''); if (state.subjects.some((s) => s.id === ps)) subSel.value = ps;
    const l7 = new Set(Array.from({ length: 7 }, (_, i) => addDays(td, -i))), perS = {}; let tm = 0;
    state.studyLogs.forEach((lg) => { if (l7.has(lg.date)) { perS[lg.subjectId] = (perS[lg.subjectId] || 0) + lg.minutes; tm += lg.minutes; } });
    document.getElementById('study-week-total').textContent = `${(tm / 60).toFixed(1)} ${t('hrs')}`;
    document.getElementById('study-week-chart').innerHTML = tm ? `<div class="cat-legend">${Object.entries(perS).sort((a, b) => b[1] - a[1]).map(([sid, m]) => { const s = state.subjects.find((x) => x.id === sid), p = Math.round((m / tm) * 100); return `<div class="cat-bar-row"><div class="cat-bar-head"><span>📘 ${esc(s ? s.name : '—')}</span><span>${m} ${t('min_s')}</span></div><div class="progress-bar"><div class="progress-fill fill-indigo" style="width:${p}%"></div></div></div>`; }).join('')}</div>` : `<div class="empty-state" style="padding:10px">—</div>`;
    document.getElementById('subjects-list').innerHTML = state.subjects.map((s) => `<div class="task-row"><div class="task-body"><div class="task-title">📘 ${esc(s.name)}</div></div>${s.id !== 's_gen' ? `<button class="row-del" data-del-subject="${esc(s.id)}">🗑</button>` : ''}</div>`).join('');
    const tSel = document.getElementById('pomo-task-select'), pt = tSel.value, und = state.tasks.filter((x) => !x.done);
    tSel.innerHTML = `<option value="">${t('no_linked_task')}</option>` + und.map((x) => `<option value="${esc(x.id)}">${esc(x.title)}</option>`).join(''); if (und.some((x) => x.id === pt)) tSel.value = pt;
    if (ESS) ESS.renderStudyExtras(state, isAr());
    if (SCHOLAR) SCHOLAR.renderStudyPanel({ state, ar: isAr() });
    if (P610) P610.renderFocusPanel({ state, ar: isAr() });
  }
  function startPausePomo() {
    if (pomo.running) { pomo.running = false; pomo.remainingSec = Math.max(0, Math.round((pomo.endAt - Date.now()) / 1000)); clearInterval(pomo.timerId); pomo.timerId = null; if (state.settings.music.autoPlay) ytCommand('pauseVideo'); renderPomoUI(); return; }
    pomo.running = true; pomo.endAt = Date.now() + pomo.remainingSec * 1000;
    if (pomo.mode === 'focus' && state.settings.music.autoPlay) { renderMusicHub(true); ytCommand('playVideo'); } else if (state.settings.music.autoPlay) ytCommand('pauseVideo');
    pomo.timerId = setInterval(() => { const left = Math.round((pomo.endAt - Date.now()) / 1000); if (left <= 0) finishPomoSession(true); else { pomo.remainingSec = left; renderPomoUI(); } }, 500);
    renderPomoUI();
  }
  function finishPomoSession(completed, allowWilt = false) {
    const wasFocusRunning = pomo.running && pomo.mode === 'focus';
    clearInterval(pomo.timerId); pomo.timerId = null; pomo.running = false;
    if (state.settings.music.autoPlay) ytCommand('pauseVideo');
    if (completed && pomo.mode === 'focus') {
      const td = toLocalISO(), mins = Math.max(1, Number(state.settings.pomo.focus) || 25);
      if (!state.pomoStats.byDate[td]) state.pomoStats.byDate[td] = { sessions: 0, minutes: 0 };
      state.pomoStats.byDate[td].sessions++; state.pomoStats.byDate[td].minutes += mins; state.pomoStats.totalSessions++;
      state.studyLogs.push({ date: td, subjectId: document.getElementById('pomo-subject-select').value || 's_gen', minutes: mins, hour: new Date().getHours() });
      const seedEmoji = P610 ? P610.getSelectedSeed(state) : TREE_EMOJIS[Math.floor(Math.random() * TREE_EMOJIS.length)];
      state.forest.push({ date: td, emoji: seedEmoji, minutes: mins, withered: false });
      if (SKY) SKY.awardGold(state, 20, 'pomo');
      saveState(); checkLevelUp();
      if (TOOLKIT) TOOLKIT.sendNotification('Step to Grow 🌳', isAr() ? `انتهت جلسة التركيز (+${mins} د)` : `Focus session done (+${mins}m)`);
      triggerCelebration('🌳', isAr() ? `عاش! زرعت شجرة جديدة (+${mins} د)` : `Tree planted! (+${mins}m focus)`, isAr() ? 'خطوة جديدة نحو هدفك في Step to Grow' : 'Another step forward in Step to Grow');
    } else if (allowWilt && wasFocusRunning && state.settings.pomo.strictForest) {
      state.forest.push({ date: toLocalISO(), emoji: '🥀', minutes: 0, withered: true });
      saveState(); showToast(isAr() ? '🥀 ذبلت النبتة لأنك أوقفت الجلسة بدري' : '🥀 Sprout withered — session aborted');
    }
    pomo.mode = pomo.mode === 'focus' ? 'short' : 'focus'; pomo.remainingSec = getModeDurSec(pomo.mode); renderPomoUI();
  }

  function populateCategorySelects() {
    const opts = allCategories().map((c) => `<option value="${esc(c.id)}">${esc(c.emoji)} ${esc(catLabel(c.id))}</option>`).join('');
    ['exp-category', 'qexp-category', 'bill-category'].forEach((id) => { const el = document.getElementById(id), p = el.value; el.innerHTML = opts; if (p) el.value = p; });
    const f = document.getElementById('exp-filter-cat'), pf = f.value; f.innerHTML = `<option value="all">${t('all_cats')}</option>` + opts; if (pf) f.value = pf;
  }
  function renderPlanPreview() {
    const inc = Math.max(0, Number(document.getElementById('plan-income').value) || 0), val = Math.max(0, Number(document.getElementById('plan-savings-value').value) || 0), mode = document.getElementById('plan-savings-mode').value;
    let sv = mode === 'percent' ? (inc * Math.min(val, 100)) / 100 : val; if (inc > 0 && sv > inc) sv = inc;
    document.getElementById('plan-breakdown').innerHTML = `<div><span>${t('income_word')}</span><strong>${money(inc)}</strong></div><div><span>${t('savings_word')} (${inc > 0 ? Math.round((sv / inc) * 100) : 0}%)</span><strong style="color:var(--emerald)">${money(sv)}</strong></div><div><span>${t('spendable_word')}</span><strong style="color:var(--primary)">${money(Math.max(0, inc - sv))}</strong></div>`;
  }
  function renderSixMonthChart() {
    const base = toMonthKey(), months = Array.from({ length: 6 }, (_, i) => shiftMonth(base, i - 5)), plan = getPlanNumbers();
    const data = months.map((mk) => { const exp = getMonthExpenses(mk).reduce((s, e) => s + (Number(e.amount) || 0), 0); return { label: t('months')[Number(mk.split('-')[1]) - 1].slice(0, 5), exp, save: plan.income > 0 ? Math.max(0, plan.income - exp) : 0 }; });
    const maxV = Math.max(100, ...data.flatMap((d) => [d.exp, d.save])), W = 680, H = 180, ch = 130, sw = (W - 48) / data.length;
    document.getElementById('six-month-chart').innerHTML = `<svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}"><line x1="24" y1="${18 + ch}" x2="${W - 24}" y2="${18 + ch}" stroke="var(--border)"></line>${data.map((d, i) => { const cx = 24 + i * sw + sw / 2, eh = (d.exp / maxV) * ch, sh = (d.save / maxV) * ch; return `<rect x="${cx - 20}" y="${18 + ch - eh}" width="17" height="${Math.max(2, eh)}" rx="5" fill="var(--rose)"></rect><rect x="${cx + 3}" y="${18 + ch - sh}" width="17" height="${Math.max(2, sh)}" rx="5" fill="var(--emerald)"></rect><text x="${cx}" y="${H - 12}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${d.label}</text>`; }).join('')}</svg>`;
  }
  function renderExpenses() {
    document.getElementById('selected-month-label').textContent = formatMonthLabel(selectedMonth);
    const st = getBudgetStats(selectedMonth);
    document.getElementById('exp-today-total').textContent = money(st.todayTotal); document.getElementById('exp-daily-safe').textContent = st.plan.spendBudget > 0 ? `${money(st.dailySafe)}/${t('day_s')}` : '—';
    document.getElementById('exp-month-total').textContent = money(st.monthTotal);
    const bar = document.getElementById('exp-budget-bar'); bar.style.width = `${st.plan.spendBudget > 0 ? Math.min(100, st.usagePct) : 0}%`;
    bar.className = `progress-fill ${st.usagePct >= 100 ? 'fill-rose' : st.usagePct >= state.settings.alertThreshold ? 'fill-amber' : 'fill-indigo'}`;
    document.getElementById('exp-budget-foot').textContent = st.plan.spendBudget > 0 ? `${money(st.plan.spendBudget)} (${t('left_word')} ${money(st.remainingBudget)})` : '—';
    document.getElementById('exp-top-cat').textContent = st.topCategory ? `${st.topCategory.emoji} ${st.topCategory.label}` : '—';
    document.getElementById('exp-top-cat-val').textContent = st.topCategory ? `${money(st.topCategory.total)} (${Math.round(st.topCategory.pct)}%)` : '—';
    document.getElementById('exp-nospend-days').textContent = `${st.noSpendDays} ${t('day_s')}`;
    document.getElementById('exp-projected-save').textContent = st.plan.income > 0 ? money(st.projectedSavings) : '—';
    document.getElementById('plan-income').value = state.monthlyPlan.income || ''; document.getElementById('plan-savings-value').value = state.monthlyPlan.savingsValue ?? 20; document.getElementById('plan-savings-mode').value = state.monthlyPlan.savingsMode || 'percent';
    renderPlanPreview(); renderSixMonthChart();
    if (TOOLKIT) TOOLKIT.renderMonthComparison(state, selectedMonth, shiftMonth, money, getCategory, isAr());
    const wrap = document.getElementById('category-breakdown-wrap');
    if (!st.categoriesSorted.length) wrap.innerHTML = `<div class="empty-state" style="grid-column:1/-1">—</div>`;
    else {
      const r = 60, circ = 2 * Math.PI * r; let off = 0;
      const segs = st.categoriesSorted.map((c) => { const d = (c.pct / 100) * circ; const s = `<circle cx="85" cy="85" r="${r}" fill="none" stroke="${c.color}" stroke-width="24" stroke-dasharray="${d} ${circ - d}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"></circle>`; off += d; return s; }).join('');
      wrap.innerHTML = `<svg class="donut-svg" viewBox="0 0 170 170"><circle cx="85" cy="85" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="24"></circle>${segs}<text x="85" y="80" text-anchor="middle" fill="var(--text-muted)" font-size="11">${t('total_word')}</text><text x="85" y="100" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="800">${Math.round(st.monthTotal).toLocaleString('en-US')}</text></svg><div class="cat-legend">${st.categoriesSorted.map((c) => `<div class="cat-bar-row"><div class="cat-bar-head"><span><span class="cat-dot" style="background:${c.color}"></span>${esc(c.emoji)} ${esc(c.label)}</span><span>${money(c.total)} (${Math.round(c.pct)}%)</span></div><div class="progress-bar"><div class="progress-fill" style="width:${c.pct}%;background:${c.color}"></div></div></div>`).join('')}</div>`;
    }
    document.getElementById('goals-list').innerHTML = state.savingsGoals.map((g) => {
      const p = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      return `<div class="goal-card"><div class="goal-head"><span class="goal-title">${esc(g.emoji || '💰')} ${esc(g.name)}</span><span><button type="button" class="row-edit" data-edit-goal="${esc(g.id)}">✏️</button><button class="row-del" data-del-goal="${esc(g.id)}">🗑</button></span></div><div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${p}%"></div></div><div class="goal-nums"><span><strong>${money(g.saved)}</strong> ${t('of')} ${money(g.target)} (${p}%)</span></div><div class="goal-actions"><button class="btn btn-soft btn-sm" data-deposit-goal="${esc(g.id)}" data-mode="add">${t('deposit_btn')}</button><button class="btn btn-ghost btn-sm" data-deposit-goal="${esc(g.id)}" data-mode="sub">${t('withdraw_btn')}</button></div></div>`;
    }).join('') || `<div class="empty-state" style="padding:10px">—</div>`;
    const cb = document.getElementById('close-month-box');
    if (st.plan.income > 0 && st.projectedSavings > 0 && state.savingsGoals.length) { cb.classList.remove('hidden'); cb.innerHTML = `<span>💡 <strong>${money(st.projectedSavings)}</strong></span><button class="btn btn-primary btn-sm" id="btn-transfer-surplus">${t('transfer_btn')}</button>`; document.getElementById('btn-transfer-surplus').onclick = () => openDepositModal(state.savingsGoals[0].id, 'add', Math.round(st.projectedSavings)); } else cb.classList.add('hidden');
    // Leak Detector
    const billMonthly = state.recurringBills.reduce((s, b) => s + (Number(b.amount) || 0), 0);
    const pctInc = st.plan.income > 0 ? Math.round((billMonthly / st.plan.income) * 100) : 0;
    document.getElementById('bills-leak-summary').innerHTML = `<span>${isAr() ? 'شهرياً:' : 'Monthly:'} <strong>${money(billMonthly)}</strong></span><span>${isAr() ? 'سنوياً:' : 'Yearly:'} <strong style="color:var(--rose)">${money(billMonthly * 12)}</strong></span>${st.plan.income > 0 ? `<span>(${pctInc}%)</span>` : ''}`;
    document.getElementById('bills-list').innerHTML = state.recurringBills.map((b) => {
      const paid = (b.paidMonths || []).includes(selectedMonth);
      return `<div class="bill-row ${paid ? 'paid' : ''}"><div><strong>${esc(getCategory(b.category).emoji)} ${esc(b.name)}</strong><div class="subtitle" style="font-size:0.78rem">${money(b.amount)} • ${isAr() ? `يوم ${b.day}` : `Day ${b.day}`}</div></div><div style="display:flex;gap:6px;align-items:center">${paid ? `<span class="tag-emerald">${t('paid_word')}</span>` : `<button class="btn btn-primary btn-sm" data-pay-bill="${esc(b.id)}">${t('pay_bill_btn')}</button>`}<button type="button" class="row-edit" data-edit-bill="${esc(b.id)}">✏️</button><button class="row-del" data-del-bill="${esc(b.id)}">🗑</button></div></div>`;
    }).join('') || `<div class="empty-state" style="padding:8px">—</div>`;
    // Debts
    const owedMe = state.debts.filter((d) => !d.settled && d.type === 'owed_to_me').reduce((s, d) => s + Number(d.amount), 0);
    const iOwe = state.debts.filter((d) => !d.settled && d.type === 'i_owe').reduce((s, d) => s + Number(d.amount), 0);
    document.getElementById('debts-net-summary').innerHTML = `<span style="color:var(--emerald)">${t('owed_to_me')}: <strong>${money(owedMe)}</strong></span><span style="color:var(--rose)">${t('i_owe')}: <strong>${money(iOwe)}</strong></span><span>Net: <strong>${money(owedMe - iOwe)}</strong></span>`;
    document.getElementById('debts-list').innerHTML = state.debts.map((d) => `<div class="bill-row ${d.settled ? 'paid' : ''}"><div><strong>${d.type === 'owed_to_me' ? '🟢' : '🔴'} ${esc(d.person)}</strong><div class="subtitle" style="font-size:0.78rem">${money(d.amount)}${d.due ? ` • ${esc(d.due)}` : ''}</div></div><div style="display:flex;gap:6px">${d.settled ? `<span class="tag-emerald">✓</span>` : `<button class="btn btn-soft btn-sm" data-settle-debt="${esc(d.id)}">✓</button>`}<button class="row-del" data-del-debt="${esc(d.id)}">🗑</button></div></div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`;
    // History
    const q = (document.getElementById('exp-search').value || '').trim().toLowerCase(), cf = document.getElementById('exp-filter-cat').value;
    const filt = st.monthExpenses.filter((e) => cf === 'all' || e.category === cf).filter((e) => !q || (e.note || '').toLowerCase().includes(q) || String(e.amount).includes(q)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const tb = document.getElementById('expenses-tbody'), em = document.getElementById('expenses-empty');
    if (!filt.length) { tb.innerHTML = ''; em.classList.remove('hidden'); } else { em.classList.add('hidden'); tb.innerHTML = filt.map((e) => { const c = getCategory(e.category); return `<tr><td>${esc(e.date)}</td><td><span class="cat-pill">${esc(c.emoji)} ${esc(c.label)}</span></td><td>${esc(e.note || '—')}</td><td class="amount-cell">${money(e.amount)}</td><td><button class="row-edit" data-edit-exp="${esc(e.id)}">✏️</button><button class="row-del" data-del-exp="${esc(e.id)}">🗑</button></td></tr>`; }).join(''); }
    if (ESS) {
      ESS.renderIncomeAndNetWorth(state, selectedMonth, money, isAr());
      const rf = document.getElementById('exp-range-from')?.value || '';
      const rt = document.getElementById('exp-range-to')?.value || '';
      const rtot = document.getElementById('exp-range-total');
      if (rtot) rtot.textContent = (rf || rt) ? money(ESS.calcRangeTotal(state.expenses, rf, rt)) : '—';
    }
    if (FINPRO) FINPRO.renderPanel({ state, money, ar: isAr() });
    if (P610) P610.renderExpensesPanel({ state, money, allCats: allCategories(), ar: isAr() });
  }
  function renderJournalView() {
    const di = document.getElementById('journal-date'), d = di.value || toLocalISO(); di.value = d;
    const en = state.journal[d] || { mood: '🙂', win: '', tomorrow: '' }; currentJournalMood = en.mood || '🙂';
    document.querySelectorAll('#mood-picker .mood-btn').forEach((b) => b.classList.toggle('active', b.dataset.mood === currentJournalMood));
    document.getElementById('journal-win').value = en.win || ''; document.getElementById('journal-tomorrow').value = en.tomorrow || '';
    document.getElementById('journal-archive').innerHTML = Object.entries(state.journal).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12).map(([dt, j]) => `<div class="journal-entry-card"><div class="journal-entry-head"><span>📅 ${esc(dt)}</span><span>${esc(j.mood || '🙂')}</span></div>${j.win ? `<p>${esc(j.win)}</p>` : ''}${j.tomorrow ? `<p>→ ${esc(j.tomorrow)}</p>` : ''}</div>`).join('') || `<div class="empty-state">—</div>`;
    const sg = document.getElementById('sticky-grid');
    if (sg) {
      sg.innerHTML = (state.stickyNotes || []).map((n) => `
        <div class="sticky-note sticky-${esc(n.color || 'amber')}">
          <div>${n.pinned ? '📌 ' : ''}${esc(n.text)}</div>
          <div class="sticky-actions">
            <button type="button" class="chip-btn" data-pin-sticky="${esc(n.id)}" title="Pin">${n.pinned ? '📌' : '📍'}</button>
            <button type="button" class="row-del" data-del-sticky="${esc(n.id)}">🗑</button>
          </div>
        </div>
      `).join('') || `<div class="empty-state" style="grid-column:1/-1;padding:10px">—</div>`;
    }
    document.getElementById('countdowns-list').innerHTML = [...state.countdowns].sort((a, b) => a.date.localeCompare(b.date)).map((c) => { const days = diffDaysFromToday(c.date); return `<div class="task-row"><div class="task-body"><div class="task-title">${esc(c.emoji || '🎯')} ${esc(c.title)}</div><div class="task-meta"><span>📅 ${esc(c.date)}</span><span class="priority-badge prio-low">${days === 0 ? `${t('today_word')}!` : days > 0 ? `${days} ${t('day_s')}` : `${Math.abs(days)} ago`}</span></div></div><button class="row-del" data-del-cd="${esc(c.id)}">🗑</button></div>`; }).join('') || `<div class="empty-state">—</div>`;
    if (APEX) APEX.renderCapsules(state, isAr());
    if (P1115) P1115.renderBooksPanel({ state, ar: isAr() });
  }
  // ---------- Wellness View (Move, Sleep, Supplements, Life Wheel) ----------
  function renderWellnessView() {
    const td = toLocalISO();
    const moveGoal = Math.max(15, Number(state.settings.moveGoalMin) || 150);
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const iso = addDays(td, i - 6);
      const d = parseISODate(iso);
      const obj = (state.moveLogs && state.moveLogs[iso]) || { minutes: 0, steps: 0 };
      return { date: iso, label: t('days')[d.getDay()], minutes: Number(obj.minutes) || 0 };
    });
    const weekMin = last7.reduce((s, d) => s + d.minutes, 0);
    const todayMove = (state.moveLogs && state.moveLogs[td]) || { minutes: 0, steps: 0 };
    let moveStreak = 0, cur = (todayMove.minutes > 0) ? td : addDays(td, -1);
    while (state.moveLogs && state.moveLogs[cur] && state.moveLogs[cur].minutes > 0) { moveStreak++; cur = addDays(cur, -1); }
    document.getElementById('move-week-badge').textContent = `${weekMin} / ${moveGoal} ${t('min_s')}`;
    document.getElementById('move-today-min').textContent = todayMove.minutes || 0;
    document.getElementById('move-today-steps').textContent = Number(todayMove.steps || 0).toLocaleString('en-US');
    document.getElementById('move-streak-val').textContent = moveStreak;
    document.getElementById('steps-input').value = todayMove.steps || '';
    if (PLANNER) document.getElementById('move-week-chart').innerHTML = PLANNER.renderMoveWeekChart(last7);

    // Sleep
    const sp = state.settings.sleepPlan || { bedtime: '22:00', wakeup: '07:00' };
    document.getElementById('sleep-bedtime').value = sp.bedtime;
    document.getElementById('sleep-wakeup').value = sp.wakeup;
    document.getElementById('sleep-duration-badge').textContent = PLANNER ? `${PLANNER.calcSleepHours(sp.bedtime, sp.wakeup)} h` : '9.0 h';
    const slToday = (state.sleepLogs && state.sleepLogs[td]) || { inBed: false, phoneAway: false };
    document.getElementById('sleep-chk-bed').checked = Boolean(slToday.inBed);
    document.getElementById('sleep-chk-phone').checked = Boolean(slToday.phoneAway);
    document.getElementById('sleep-week-dots').innerHTML = last7.map((d) => {
      const sLog = state.sleepLogs && state.sleepLogs[d.date];
      const good = sLog && sLog.inBed && sLog.phoneAway;
      return `<div class="sleep-dot ${good ? 'good' : ''}">${d.label}<br>${good ? '🌙' : '·'}</div>`;
    }).join('');

    // Supplements
    const supps = state.supplements || [];
    const takenCount = supps.filter((s) => s.takenByDate && s.takenByDate[td]).length;
    document.getElementById('supps-today-badge').textContent = `${takenCount} / ${supps.length}`;
    document.getElementById('supps-list').innerHTML = supps.map((s) => {
      const done = Boolean(s.takenByDate && s.takenByDate[td]);
      return `<div class="task-row ${done ? 'done' : ''}">
        <button type="button" class="task-check ${done ? 'checked' : ''}" data-toggle-supp="${esc(s.id)}">${done ? '✓' : ''}</button>
        <div class="task-body"><div class="task-title">💊 ${esc(s.name)}</div><div class="task-meta"><span>⏰ ${esc(s.time || '12:00')}</span></div></div>
        <button type="button" class="row-del" data-del-supp="${esc(s.id)}">🗑</button>
      </div>`;
    }).join('') || `<div class="empty-state" style="padding:10px">${isAr() ? 'أضف مكملاتك أو فيتاميناتك اليومية.' : 'Add your daily supplements or vitamins.'}</div>`;

    // Life Wheel
    const lwLabels = isAr()
      ? { faith: 'الدين', health: 'الصحة', study: 'التطوير', work: 'الشغل', money: 'المال', balance: 'الراحة' }
      : { faith: 'Faith', health: 'Health', study: 'Growth', work: 'Work', money: 'Money', balance: 'Balance' };
    const lw = state.lifeWheel || { faith: 7, health: 6, study: 7, work: 6, money: 6, balance: 6 };
    if (PLANNER) document.getElementById('life-wheel-svg-wrap').innerHTML = PLANNER.renderLifeWheelSVG(lw, lwLabels);
    document.getElementById('life-wheel-sliders').innerHTML = Object.entries(lwLabels).map(([k, lbl]) => `
      <label class="lw-slider-row">
        <span class="lw-slider-head"><span>${lbl}</span><strong>${lw[k] || 5}/10</strong></span>
        <input type="range" min="1" max="10" value="${lw[k] || 5}" data-lw-key="${k}" />
      </label>
    `).join('');
    if (ESS) ESS.renderHealthSummary(state, isAr());
    if (STUDIO) STUDIO.renderWellnessStudio({ state, ar: isAr() });
    if (SCHOLAR) SCHOLAR.renderHealthPlusPanel({ state, ar: isAr() });
    if (P1115) P1115.renderHealthAndFitnessPanel({ state, ar: isAr() });
  }

  function applyNaturalSentence(text) {
    if (!PLANNER) return;
    const res = PLANNER.parseNaturalInput(text);
    if (!res) return;
    const td = toLocalISO();
    if (res.type === 'water') {
      state.waterLogs[td] = (state.waterLogs[td] || 0) + res.cups;
    } else if (res.type === 'expense') {
      state.expenses.push({ id: uid(), amount: res.amount, category: res.category, note: res.note, date: td, createdAt: Date.now() });
    } else if (res.type === 'prayer') {
      state.prayerLogs[td] = state.prayerLogs[td] || {};
      state.prayerLogs[td][res.key] = true;
    } else if (res.type === 'move') {
      state.moveLogs[td] = state.moveLogs[td] || { minutes: 0, steps: 0 };
      state.moveLogs[td].minutes += res.minutes;
      if (res.steps) state.moveLogs[td].steps += res.steps;
    } else if (res.type === 'study') {
      state.studyLogs.push({ date: td, subjectId: 's_gen', minutes: res.minutes });
      state.pomoStats.byDate[td] = state.pomoStats.byDate[td] || { sessions: 0, minutes: 0 };
      state.pomoStats.byDate[td].minutes += res.minutes;
    } else if (res.type === 'supplement') {
      const target = (state.supplements || []).find((s) => !(s.takenByDate && s.takenByDate[td]));
      if (target) { target.takenByDate = target.takenByDate || {}; target.takenByDate[td] = true; }
    } else if (res.type === 'schedule') {
      state.schedule[td] = state.schedule[td] || {};
      state.schedule[td][res.hour] = res.text;
    } else {
      state.tasks.unshift({ id: uid(), title: res.title, priority: 'medium', due: td, tag: '', done: false });
    }
    saveState(); checkLevelUp(); renderAll();
    const fb = document.getElementById('tell-day-feedback');
    fb.textContent = isAr() ? res.summaryAr : res.summaryEn;
    fb.style.display = 'inline-block';
    clearTimeout(applyNaturalSentence._t);
    applyNaturalSentence._t = setTimeout(() => { fb.style.display = 'none'; }, 3500);
    showToast(fb.textContent);
  }

  function applyLiquidGlass() {
    const on = state.settings.liquidGlass !== false;
    const blur = Math.max(6, Math.min(36, Number(state.settings.glassBlur) || 20));
    document.body.classList.toggle('liquid-glass', on);
    document.documentElement.style.setProperty('--lg-blur', `${blur}px`);
    if (TURBO) TURBO.applyGlassPreset(state);
    const btn = document.getElementById('btn-toggle-glass');
    if (btn) btn.classList.toggle('active', on);
  }
  function renderAll() {
    applyLanguage(); applyTheme(state.settings.theme); applyWallpaper(); applyLiquidGlass();
    if (APEX) APEX.applyPrivacyBlur(state);
    if (NEXT) { NEXT.applyFont(state); NEXT.applyOverviewCardVisibility(state); }
    if (ESS) ESS.applyFontScale((state.ess && state.ess.fontScale) || 1);
    if (ENH && state.settings.customTheme && state.settings.customTheme.enabled) ENH.applyCustomTheme(state.settings.customTheme);
    document.body.classList.toggle('minimal-mode', Boolean(state.settings.minimalMode));
    applySidebarCollapsed(); renderHeader(); renderBudgetAndBillsAlerts();
    if (currentView === 'overview') renderOverview();
    else if (currentView === 'prayer') renderPrayerView();
    else if (currentView === 'tasks') renderTasks();
    else if (currentView === 'schedule') renderSchedule();
    else if (currentView === 'habits') renderHabits();
    else if (currentView === 'wellness') renderWellnessView();
    else if (currentView === 'pomodoro') renderPomoUI();
    else if (currentView === 'expenses') renderExpenses();
    else if (currentView === 'growth') renderGrowthView();
    else if (currentView === 'journal') renderJournalView();
    else if (currentView === 'history') renderHistoryView();
    else if (currentView === 'toolkit' && TOOLKIT) {
      TOOLKIT.renderToolkitView({
        state, save: saveState, money, ar: isAr(), onToast: showToast,
        metrics: computeMetrics,
        onOpenArchive: (dt) => { historySelectedDate = dt; switchView('history'); },
        onAddExpense: (amount, category, note) => { state.expenses.push({ id: uid(), amount, category, note, date: toLocalISO(), createdAt: Date.now() }); saveState(); },
        onOpenWrapped: () => TOOLKIT.openWrappedSlides(state, computeMetrics(), isAr()),
      });
    } else if (currentView === 'prohub' && SKY) {
      SKY.renderHub({ state, money, allCats: allCategories(), ar: isAr(), scoreFn: computeDailyScore });
    } else if (currentView === 'academy' && ACADEMY) {
      ACADEMY.renderView({ state, ar: isAr() });
      if (P610) P610.renderAcademyPanel({ state, ar: isAr() });
    }
  }

  // ---------- Modals, Commands, PIN, Demo ----------
  function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
  function openDepositModal(gid, mode = 'add', pre = '') { const g = state.savingsGoals.find((x) => x.id === gid); if (!g) return; document.getElementById('deposit-goal-id').value = gid; document.getElementById('deposit-mode').value = mode; document.getElementById('deposit-modal-title').textContent = g.name; document.getElementById('deposit-label').textContent = t('amount'); document.getElementById('deposit-amount').value = pre; openModal('deposit-modal'); }
  function openEditItemModal(type, id, name, ex1, ex2, title, lbl1, lbl2) {
    editingItemCtx = { type, id };
    document.getElementById('edit-item-title').textContent = title;
    document.getElementById('edit-item-name').value = name || '';
    const w1 = document.getElementById('edit-item-extra-wrap');
    const w2 = document.getElementById('edit-item-extra2-wrap');
    if (lbl1) { w1.classList.remove('hidden'); document.getElementById('edit-item-extra-lbl').textContent = lbl1; document.getElementById('edit-item-extra').value = ex1 || ''; }
    else w1.classList.add('hidden');
    if (lbl2) { w2.classList.remove('hidden'); document.getElementById('edit-item-extra2-lbl').textContent = lbl2; document.getElementById('edit-item-extra2').value = ex2 || ''; }
    else w2.classList.add('hidden');
    openModal('edit-item-modal');
  }
  function cmdItems() {
    return [
      { label: `🏠 ${t('nav_overview')}`, run: () => switchView('overview') },
      { label: `🕌 ${t('nav_prayer')}`, run: () => switchView('prayer') },
      { label: `✓ ${t('nav_tasks')}`, run: () => switchView('tasks') },
      { label: `📅 ${t('nav_schedule')}`, run: () => switchView('schedule') },
      { label: `✦ ${t('nav_habits')}`, run: () => switchView('habits') },
      { label: `❤️ ${t('nav_wellness')}`, run: () => switchView('wellness') },
      { label: `🎧 ${t('nav_pomodoro')}`, run: () => switchView('pomodoro') },
      { label: `💰 ${t('nav_expenses')}`, run: () => switchView('expenses') },
      { label: `🏆 ${t('nav_growth')}`, run: () => switchView('growth') },
      { label: `📝 ${t('nav_journal')}`, run: () => switchView('journal') },
      { label: `📆 ${t('nav_history')}`, run: () => switchView('history') },
      { label: `🚀 ${t('nav_prohub')}`, run: () => switchView('prohub') },
      { label: `🎓 ${t('nav_academy')}`, run: () => switchView('academy') },
      { label: `🌙 ${t('btn_close_day')}`, run: () => openCloseoutModal() },
      { label: `⚙️ ${t('settings_title')}`, run: () => openSettingsModal() },
    ];
  }
  function renderCmdList(q = '') {
    const l = cmdItems();
    const res = TOOLKIT ? TOOLKIT.buildSpotlightResults(state, q, l, isAr()) : l.map((it, idx) => ({ type: 'cmd', label: it.label, idx }));
    document.getElementById('cmd-list').innerHTML = res.map((r) => r.type === 'cmd'
      ? `<button class="cmd-item" data-cmd-idx="${r.idx}"><span>${esc(r.label)}</span><span>↩</span></button>`
      : `<button class="cmd-item" data-goto="${r.view}" data-close-cmd="1"><span>${esc(r.label)}</span><span>→</span></button>`
    ).join('');
  }
  function renderCustomCatsList() {
    const el = document.getElementById('custom-cats-list'); if (!el) return;
    el.innerHTML = (state.settings.customCategories || []).map((c) => `
      <span class="cat-pill">${esc(c.emoji)} ${esc(c.label)} <button type="button" class="row-del" style="padding:0 4px" data-del-cc="${esc(c.id)}">✕</button></span>
    `).join('');
  }

  function openSettingsModal() {
    document.getElementById('set-username').value = state.settings.userName || '';
    document.getElementById('set-lang').value = L();
    document.getElementById('set-currency').value = state.settings.currency;
    document.getElementById('set-alert-pct').value = state.settings.alertThreshold;
    document.getElementById('set-water-target').value = state.settings.waterTarget;
    document.getElementById('set-word-of-year').value = state.settings.wordOfYear || 'Grow';
    document.getElementById('set-glass-ml').value = state.settings.glassMl || 250;
    document.getElementById('set-move-goal').value = state.settings.moveGoalMin || 150;
    document.getElementById('set-confetti-enabled').checked = state.settings.celebrations !== false;
    document.getElementById('set-liquid-glass').checked = state.settings.liquidGlass !== false;
    document.getElementById('set-glass-blur').value = String(state.settings.glassBlur || 20);
    if (TURBO) document.getElementById('set-eye-break').checked = TURBO.ensureTurboState(state).eyeBreak !== false;
    document.getElementById('set-minimal-mode').checked = Boolean(state.settings.minimalMode);
    document.getElementById('set-lb-public').checked = state.settings.lbPublic !== false;
    document.getElementById('set-chime-tone').value = state.settings.chimeTone || 'soft';
    document.getElementById('set-autolock-min').value = String(state.settings.autoLockMin || 0);
    const ct = state.settings.customTheme || {};
    if (ct.bg) document.getElementById('set-ct-bg').value = ct.bg;
    if (ct.primary) document.getElementById('set-ct-primary').value = ct.primary;
    if (ct.teal) document.getElementById('set-ct-teal').value = ct.teal;
    renderCustomCatsList();
    if (NEXT) NEXT.renderSettingsControls(state, isAr());
    if (P610) P610.renderAvatar(state);
    document.getElementById('pin-status-text').textContent = state.settings.pinHash ? t('pin_on') : t('pin_off');
    document.querySelectorAll('#bg-mode-pills [data-bg-mode]').forEach((b) => b.classList.toggle('active', b.dataset.bgMode === (state.settings.bgMode || 'fireflies')));
    populateCountries(); renderThemeSelectors(); renderWallpaperPresets(); renderModuleToggles(); openModal('settings-modal');
  }
  function lockApp() { if (!state.settings.pinHash) { showToast('🔒'); return; } pinBuffer = ''; updatePinDots(); document.getElementById('pin-error').classList.add('hidden'); document.getElementById('pin-overlay').classList.remove('hidden'); }
  function updatePinDots() { document.querySelectorAll('#pin-dots span').forEach((d, i) => d.classList.toggle('filled', i < pinBuffer.length)); }
  async function handlePinKey(k) {
    document.getElementById('pin-error').classList.add('hidden');
    if (k === 'clear') pinBuffer = ''; else if (k === 'back') pinBuffer = pinBuffer.slice(0, -1); else if (/^\d$/.test(k) && pinBuffer.length < 4) pinBuffer += k;
    updatePinDots();
    if (pinBuffer.length === 4) {
      const entered = pinBuffer;
      const ok = (SEC && SEC.verifyPin)
        ? await SEC.verifyPin(entered, state.settings.pinHash, simpleHash)
        : (simpleHash(entered) === state.settings.pinHash);
      if (ok) {
        // Transparently upgrade legacy weak FNV PIN hash to salted PBKDF2
        if (SEC && SEC.hashPin && state.settings.pinHash && !String(state.settings.pinHash).includes('$pbkdf2_')) {
          try {
            const upgraded = await SEC.hashPin(entered);
            if (upgraded) { state.settings.pinHash = upgraded; saveState(); }
          } catch {}
        }
        document.getElementById('pin-overlay').classList.add('hidden');
        pinBuffer = '';
      } else {
        document.getElementById('pin-error').classList.remove('hidden');
        pinBuffer = '';
        setTimeout(updatePinDots, 180);
      }
    }
  }
  function dl(content, name, type) { const b = new Blob([content], { type }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; a.click(); URL.revokeObjectURL(u); }

  // ---------- Auth Overlay Controller ----------
  function showAuthOverlay(tab = null) {
    authTab = tab || (AUTH && AUTH.hasAnyUsers() ? 'login' : 'signup');
    updateAuthTabsUI();
    document.getElementById('auth-error').classList.add('hidden');
    document.getElementById('auth-overlay').classList.remove('hidden');
  }
  function updateAuthTabsUI() {
    document.querySelectorAll('#auth-tabs [data-auth-tab]').forEach((b) => b.classList.toggle('active', b.dataset.authTab === authTab));
    document.getElementById('auth-name-wrap').classList.toggle('hidden', authTab !== 'signup');
    document.getElementById('auth-submit-btn').textContent = authTab === 'signup' ? t('auth_signup') : t('auth_login');
  }
  async function enterAppForCurrentUser(isNewSignup = false, migrated = false) {
    document.getElementById('auth-overlay').classList.add('hidden');
    state = loadState();
    // If cloud user, pull latest cloud state (or push existing local data if cloud row is empty!)
    if (CLOUD && currentCloudUser) {
      showToast(isAr() ? '☁️ جاري مزامنة بياناتك...' : '☁️ Syncing your data...');
      const pulled = await CLOUD.pullState(currentCloudUser.id);
      if (pulled.ok && pulled.state && typeof pulled.state === 'object' && Object.keys(pulled.state).length > 0) {
        const hadPendingOffline = Boolean(CLOUD.hasPendingFor && CLOUD.hasPendingFor(currentCloudUser.id));
        if (SEC && SEC.mergeStatesSafe) {
          const { merged, conflictDetected } = SEC.mergeStatesSafe(state, pulled.state, pulled.updatedAt);
          if (SEC.createSafetySnapshot && (conflictDetected || hadPendingOffline)) {
            SEC.createSafetySnapshot(activeStorageKey(), state, hadPendingOffline ? 'pre_offline_flush' : 'pre_cloud_merge');
          }
          try { localStorage.setItem(activeStorageKey(), JSON.stringify(merged)); } catch {}
          state = loadState();
          migrated = true;
          if (conflictDetected || hadPendingOffline) {
            await CLOUD.pushStateNow(currentCloudUser.id, state);
            showToast(isAr() ? '🔄 تم دمج تعديلات الجهازين بأمان بدون فقدان بيانات' : '🔄 Conflict resolved safely by merging both devices');
          }
        } else {
          const localTime = Date.parse(state._updatedAt || 0) || 0;
          const cloudTime = Date.parse(pulled.updatedAt || pulled.state._updatedAt || 0) || 0;
          if (cloudTime >= localTime || localTime === 0) {
            localStorage.setItem(activeStorageKey(), JSON.stringify(pulled.state));
            state = loadState();
            migrated = true;
          } else {
            await CLOUD.pushStateNow(currentCloudUser.id, state);
          }
        }
      } else if (pulled.ok && !pulled.state) {
        // Single validated, snapshot-protected legacy migration path (non-destructive)
        const legacyProfiles = (AUTH && AUTH.listLegacyProfiles) ? AUTH.listLegacyProfiles().filter((x) => x.hasData) : [];
        const legacyCheck = (AUTH && AUTH.readLegacyData) ? AUTH.readLegacyData(legacyProfiles[0]?.id) : null;
        if (legacyCheck && legacyCheck.ok && legacyCheck.data && (isNewSignup || (state.tasks.length === 0 && state.expenses.length === 0))) {
          if (SEC && SEC.createSafetySnapshot) SEC.createSafetySnapshot(activeStorageKey(), state, 'pre_legacy_migrate');
          try { localStorage.setItem(activeStorageKey(), JSON.stringify(legacyCheck.data)); } catch {}
          state = loadState();
          migrated = true;
          showToast(isAr() ? '📦 تم ترحيل بياناتك المحلية القديمة لحسابك السحابي بأمان!' : '📦 Legacy local data migrated to cloud safely!');
        }
        await CLOUD.pushStateNow(currentCloudUser.id, state);
      }
    }
    if (currentCloudUser) { try { localStorage.removeItem('stg_guest_v1'); } catch {} }
    ensureFirstUseDate();
    pomo.remainingSec = getModeDurSec(pomo.mode);
    selectedMonth = toMonthKey();
    historySelectedDate = toLocalISO();
    if (ENH) ENH.ensureRecurringTasksForToday(state);
    if (CLOUD && currentCloudUser) {
      if (CLOUD.onSessionExpired) {
        CLOUD.onSessionExpired(() => {
          currentCloudUser = null;
          showToast(isAr() ? '🔒 انتهت جلستك — أعد تسجيل الدخول (بياناتك المحلية محفوظة)' : '🔒 Session expired — please sign in again (local data safe)');
          showAuthOverlay('login');
        });
      }
      CLOUD.subscribeRealtime(currentCloudUser.id, (remoteData, updatedAt) => {
        if (SEC && SEC.mergeStatesSafe) {
          const { merged } = SEC.mergeStatesSafe(state, remoteData, updatedAt);
          try { localStorage.setItem(activeStorageKey(), JSON.stringify(merged)); } catch {}
          state = loadState();
          renderAll();
        } else {
          const lt = Date.parse(state._updatedAt || 0) || 0;
          const rt = Date.parse(updatedAt || remoteData._updatedAt || 0) || 0;
          if (rt > lt) {
            localStorage.setItem(activeStorageKey(), JSON.stringify(remoteData));
            state = loadState();
            renderAll();
          }
        }
      });
    }
    initBgParticles();
    renderAll();
    renderMusicHub(false);
    fetchPrayerTimes(false);
    // Quick Launch URL actions (?quick=expense|task|prayer|zen)
    const qp = new URLSearchParams(window.location.search).get('quick');
    if (qp === 'expense') openModal('quick-expense-modal');
    else if (qp === 'task') switchView('tasks');
    else if (qp === 'prayer') switchView('prayer');
    else if (qp === 'zen') { renderPomoUI(); openModal('zen-overlay'); }
    if (ENH) ENH.setupAutoLock(() => state.settings.autoLockMin, () => { if (state.settings.pinHash) lockApp(); });
    if (isNewSignup && !migrated && !state.wizardCompleted) openWizard();
    else if (state.settings.pinHash) lockApp();
  }

  // ---------- Events ----------
  function bindEvents() {
    document.getElementById('brand-home-btn').addEventListener('click', () => switchView('overview'));
    document.getElementById('btn-collapse-sidebar').addEventListener('click', () => {
      state.settings.sidebarCollapsed = !state.settings.sidebarCollapsed;
      applySidebarCollapsed(); saveState();
    });
    document.getElementById('btn-mobile-menu').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('drawer-open');
      document.getElementById('sidebar-backdrop').classList.remove('hidden');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileDrawer);
    // Wallpaper Controls
    document.addEventListener('click', (e) => {
      const wpp = e.target.closest('[data-wp-preset]');
      if (wpp) {
        state.settings.wallpaper = { ...(state.settings.wallpaper || {}), type: 'preset', value: wpp.dataset.wpPreset };
        saveState(); applyWallpaper(); renderWallpaperPresets();
      }
    });
    document.getElementById('input-wallpaper-file').addEventListener('change', (e) => {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = async () => {
          // Compress nicely to WebP/JPEG (max 1600px wide) & store in IndexedDB to skip 5MB localStorage limit!
          const maxW = 1600, scale = Math.min(1, maxW / img.width);
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          const dataUrl = cv.toDataURL('image/jpeg', 0.84);
          const colors = extractColorsFromImage(img);
          const storedIDB = APEX ? await APEX.saveWallpaperIDB('custom_wp', dataUrl) : false;
          state.settings.wallpaper = {
            ...(state.settings.wallpaper || {}),
            type: storedIDB ? 'idb' : 'image',
            value: storedIDB ? 'custom_wp' : dataUrl,
            accent: colors.primary, accentAlt: colors.accentAlt, isDark: colors.isDark,
          };
          saveState(); applyWallpaper(); renderWallpaperPresets();
          showToast(isAr() ? '🖼️ تم حفظ الخلفية بجودة عالية وتنسيق الألوان تلقائياً!' : '🖼️ High-res wallpaper saved & harmonized!');
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
    document.getElementById('btn-clear-wallpaper').addEventListener('click', () => {
      if (APEX) APEX.clearWallpaperIDB('custom_wp');
      state.settings.wallpaper = { type: 'none', value: '', blur: 6, dim: 0.45, harmony: true };
      saveState(); applyWallpaper(); renderWallpaperPresets();
    });
    document.getElementById('set-wp-blur').addEventListener('input', (e) => {
      state.settings.wallpaper = { ...(state.settings.wallpaper || {}), blur: Number(e.target.value) };
      applyWallpaper(); saveState();
    });
    document.getElementById('set-wp-dim').addEventListener('input', (e) => {
      state.settings.wallpaper = { ...(state.settings.wallpaper || {}), dim: Number(e.target.value) };
      applyWallpaper(); saveState();
    });
    document.getElementById('set-wp-harmony').addEventListener('change', (e) => {
      state.settings.wallpaper = { ...(state.settings.wallpaper || {}), harmony: e.target.checked };
      applyWallpaper(); saveState();
    });
    document.querySelectorAll('.nav-item').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    document.getElementById('btn-lang-toggle').addEventListener('click', () => { state.settings.lang = isAr() ? 'en' : 'ar'; saveState(); renderAll(); });
    document.getElementById('btn-next-quote').addEventListener('click', () => { quoteIndex++; renderQuote(); });
    document.getElementById('btn-download-wrapped').addEventListener('click', downloadWrappedPNG);
    document.getElementById('btn-print-report').addEventListener('click', () => window.print());

    document.addEventListener('click', (e) => {
      const gt = e.target.closest('[data-goto]'); if (gt) { if (gt.dataset.closeCmd) closeModal('cmd-modal'); switchView(gt.dataset.goto); }
      const th = e.target.closest('[data-set-theme]'); if (th) { applyTheme(th.dataset.setTheme); saveState(); }
      const bm = e.target.closest('[data-bg-mode]'); if (bm) { setBgMode(bm.dataset.bgMode); saveState(); }
      const wc = e.target.closest('[data-set-water]'); if (wc) { const td = toLocalISO(), v = Number(wc.dataset.setWater); state.waterLogs[td] = state.waterLogs[td] === v ? v - 1 : v; saveState(); renderOverview(); }
      const tp = e.target.closest('[data-toggle-prayer]'); if (tp) {
        const dt = tp.dataset.date, k = tp.dataset.togglePrayer;
        state.prayerLogs[dt] = state.prayerLogs[dt] || {};
        if (state.prayerLogs[dt][k]) delete state.prayerLogs[dt][k];
        else {
          state.prayerLogs[dt][k] = true;
          if (SKY) SKY.awardGold(state, 15, 'prayer');
          const all5 = PRAYER_KEYS.every((pk) => state.prayerLogs[dt][pk]);
          if (all5 && dt === toLocalISO()) triggerCelebration('🕌', isAr() ? 'تقبّل الله! أتممت الـ 5 صلوات اليوم' : 'All 5 prayers completed today!', isAr() ? 'ربنا يثبتك ويجعلها في ميزان حسناتك' : 'May Allah accept your prayers');
        }
        saveState(); checkLevelUp(); renderAll();
      }
      const dh = e.target.closest('[data-tap-dhikr]'); if (dh) { const td = toLocalISO(), id = dh.dataset.tapDhikr, tg = Number(dh.dataset.target); state.adhkarLogs[td] = state.adhkarLogs[td] || {}; state.adhkarLogs[td][id] = (state.adhkarLogs[td][id] || 0) < tg ? (state.adhkarLogs[td][id] || 0) + 1 : 0; saveState(); renderPrayerView(); }
      const tt = e.target.closest('[data-toggle-task]'); if (tt) { const x = state.tasks.find((a) => a.id === tt.dataset.toggleTask); if (x) { x.done = !x.done; if (PROD) PROD.syncFromTask(state, x.id); if (GROWTH) GROWTH.syncTaskToGoals(state, x.id); if (x.done && SKY) SKY.awardGold(state, 10, 'task'); if (x.done && TURBO) TURBO.checkMitBonus(state, showToast, (amt) => { if (SKY) SKY.awardGold(state, amt, 'mit'); }, isAr()); saveState(); renderAll(); } }
      const dt2 = e.target.closest('[data-del-task]'); if (dt2) {
        const delId = dt2.dataset.delTask;
        const removed = state.tasks.find((x) => x.id === delId);
        const unlinkedBlkIds = PROD ? PROD.unlinkDeletedTask(state, delId) : [];
        state.tasks = state.tasks.filter((x) => x.id !== delId); saveState(); renderAll();
        if (removed && ENH) ENH.showUndoToast(isAr() ? 'تم حذف المهمة' : 'Task deleted', () => {
          state.tasks.unshift(removed);
          if (unlinkedBlkIds.length) {
            (state.timeBlocks || []).forEach((b) => { if (unlinkedBlkIds.includes(b.id)) b.taskId = removed.id; });
          }
          saveState(); renderAll();
        }, isAr());
      }
      const chH = e.target.closest('[data-clear-hour]'); if (chH) { const d = document.getElementById('schedule-date').value; if (state.schedule[d]) { delete state.schedule[d][chH.dataset.clearHour]; saveState(); renderSchedule(); } }
      const thb = e.target.closest('[data-toggle-habit]'); if (thb) { const h = state.habits.find((x) => x.id === thb.dataset.toggleHabit), d = thb.dataset.date; if (h) { h.logs = h.logs || {}; h._awardedDays = h._awardedDays || {}; if (h.logs[d]) delete h.logs[d]; else { h.logs[d] = true; if (SKY && !h._awardedDays[d]) { h._awardedDays[d] = true; SKY.awardGold(state, 10, 'habit'); } } saveState(); renderAll(); } }
      const dhb = e.target.closest('[data-del-habit]'); if (dhb) {
        const removed = state.habits.find((x) => x.id === dhb.dataset.delHabit);
        state.habits = state.habits.filter((x) => x.id !== dhb.dataset.delHabit); saveState(); renderAll();
        if (removed && ENH) ENH.showUndoToast(isAr() ? 'تم حذف العادة' : 'Habit deleted', () => { state.habits.push(removed); saveState(); renderAll(); }, isAr());
      }
      const mp = e.target.closest('[data-music-plat]'); if (mp) { state.settings.music.platform = mp.dataset.musicPlat; saveState(); renderMusicHub(false); }
      const lp = e.target.closest('[data-load-playlist]'); if (lp) { const p = state.settings.music.saved[Number(lp.dataset.loadPlaylist)]; if (p) { state.settings.music.platform = p.platform; state.settings.music.url = p.url; saveState(); renderMusicHub(false); } }
      const ds = e.target.closest('[data-del-subject]'); if (ds) { state.subjects = state.subjects.filter((s) => s.id !== ds.dataset.delSubject); saveState(); renderPomoUI(); }
      const de = e.target.closest('[data-del-exp]'); if (de) {
        const removed = state.expenses.find((x) => x.id === de.dataset.delExp);
        state.expenses = state.expenses.filter((x) => x.id !== de.dataset.delExp); saveState(); renderAll();
        if (removed && ENH) ENH.showUndoToast(isAr() ? 'تم حذف المصروف' : 'Expense deleted', () => { state.expenses.push(removed); saveState(); renderAll(); }, isAr());
      }
      const ee = e.target.closest('[data-edit-exp]'); if (ee) { const x = state.expenses.find((a) => a.id === ee.dataset.editExp); if (x) { editingExpenseId = x.id; document.getElementById('exp-amount').value = x.amount; document.getElementById('exp-category').value = x.category; document.getElementById('exp-note').value = x.note || ''; document.getElementById('exp-date').value = x.date; document.getElementById('exp-submit-btn').textContent = t('save_edit'); document.getElementById('exp-cancel-edit').classList.remove('hidden'); } }
      const dg = e.target.closest('[data-del-goal]'); if (dg) { state.savingsGoals = state.savingsGoals.filter((g) => g.id !== dg.dataset.delGoal); saveState(); renderAll(); }
      const dpg = e.target.closest('[data-deposit-goal]'); if (dpg) openDepositModal(dpg.dataset.depositGoal, dpg.dataset.mode);
      const pb = e.target.closest('[data-pay-bill]'); if (pb) { const b = state.recurringBills.find((x) => x.id === pb.dataset.payBill); if (b) { b.paidMonths = b.paidMonths || []; if (!b.paidMonths.includes(selectedMonth)) b.paidMonths.push(selectedMonth); state.expenses.push({ id: uid(), amount: b.amount, category: b.category, note: b.name, date: toLocalISO() }); saveState(); renderAll(); } }
      const db = e.target.closest('[data-del-bill]'); if (db) { state.recurringBills = state.recurringBills.filter((x) => x.id !== db.dataset.delBill); saveState(); renderAll(); }
      const sd = e.target.closest('[data-settle-debt]'); if (sd) { const d = state.debts.find((x) => x.id === sd.dataset.settleDebt); if (d) { d.settled = true; saveState(); renderExpenses(); } }
      const dd = e.target.closest('[data-del-debt]'); if (dd) { state.debts = state.debts.filter((x) => x.id !== dd.dataset.delDebt); saveState(); renderExpenses(); }
      const dch = e.target.closest('[data-del-ch]'); if (dch) { state.challenges = state.challenges.filter((x) => x.id !== dch.dataset.delCh); saveState(); renderGrowthView(); }
      const sch = e.target.closest('[data-share-ch]'); if (sch) {
        const ch = state.challenges.find((x) => x.id === sch.dataset.shareCh);
        if (ch) {
          const encoded = btoa(unescape(encodeURIComponent(JSON.stringify({ title: ch.title, type: ch.type, goal: ch.goal }))));
          const link = `${location.origin}${location.pathname}#challenge=${encoded}`;
          navigator.clipboard?.writeText(link).then(() => showToast('🔗 Invite link copied!')).catch(() => prompt('Copy link:', link));
        }
      }
      const dcd = e.target.closest('[data-del-cd]'); if (dcd) { state.countdowns = state.countdowns.filter((x) => x.id !== dcd.dataset.delCd); saveState(); renderAll(); }
      const ci = e.target.closest('[data-cmd-idx]'); if (ci) { closeModal('cmd-modal'); cmdItems()[Number(ci.dataset.cmdIdx)].run(); }
      const pdh = e.target.closest('[data-pick-dhikr]'); if (pdh) { state.tasbeeh.activeId = pdh.dataset.pickDhikr; saveState(); renderTasbeehUI(); }
      const phd = e.target.closest('[data-pick-hist-day]'); if (phd) { historySelectedDate = phd.dataset.pickHistDay; renderHistoryView(); }
      const d2t = e.target.closest('[data-dump-to-task]'); if (d2t) {
        const it = state.brainDump.find((x) => x.id === d2t.dataset.dumpToTask);
        if (it) { state.tasks.unshift({ id: uid(), title: it.text, priority: 'medium', due: toLocalISO(), tag: '', done: false }); state.brainDump = state.brainDump.filter((x) => x.id !== it.id); saveState(); renderAll(); showToast('→ ✓'); }
      }
      // ---- V13 ESSENTIALS DELEGATED CLICKS ----
      const ppTk = e.target.closest('[data-postpone-task]'); if (ppTk) {
        const tk = state.tasks.find((x) => x.id === ppTk.dataset.postponeTask);
        if (tk) { tk.due = addDays(toLocalISO(), 1); saveState(); renderAll(); showToast(isAr() ? '⏭ تم تأجيل المهمة لبكرة' : '⏭ Moved to tomorrow'); }
      }
      const edTk = e.target.closest('[data-edit-task]'); if (edTk) {
        const tk = state.tasks.find((x) => x.id === edTk.dataset.editTask);
        if (tk) openEditItemModal('task', tk.id, tk.title, tk.due || '', tk.tag || '', isAr() ? '✏️ تعديل المهمة' : '✏️ Edit Task', isAr() ? 'التاريخ (YYYY-MM-DD)' : 'Due Date', isAr() ? 'التصنيف (Tag)' : 'Tag');
      }
      const edHb = e.target.closest('[data-edit-habit]'); if (edHb) {
        const h = state.habits.find((x) => x.id === edHb.dataset.editHabit);
        if (h) openEditItemModal('habit', h.id, h.name, h.emoji || '⭐', '', isAr() ? '✏️ تعديل العادة' : '✏️ Edit Habit', isAr() ? 'الأيقونة (Emoji)' : 'Emoji', '');
      }
      const edGl = e.target.closest('[data-edit-goal]'); if (edGl) {
        const g = state.savingsGoals.find((x) => x.id === edGl.dataset.editGoal);
        if (g) openEditItemModal('goal', g.id, g.name, String(g.target), String(g.saved || 0), isAr() ? '✏️ تعديل هدف التوفير' : '✏️ Edit Savings Goal', isAr() ? 'المبلغ المستهدف' : 'Target Amount', isAr() ? 'المحوّش حالياً' : 'Current Saved');
      }
      const edBl = e.target.closest('[data-edit-bill]'); if (edBl) {
        const b = state.recurringBills.find((x) => x.id === edBl.dataset.editBill);
        if (b) openEditItemModal('bill', b.id, b.name, String(b.amount), String(b.day || 1), isAr() ? '✏️ تعديل الفاتورة' : '✏️ Edit Bill', isAr() ? 'المبلغ' : 'Amount', isAr() ? 'يوم الاستحقاق (1-28)' : 'Due Day (1-28)');
      }
      const delInc = e.target.closest('[data-ess-del-inc]'); if (delInc && ESS) {
        const es = ESS.ensureEssState(state);
        es.incomes = es.incomes.filter((x) => x.id !== delInc.dataset.essDelInc);
        saveState(); renderExpenses();
      }
      const delAd = e.target.closest('[data-ess-del-ad]'); if (delAd && ESS) {
        const es = ESS.ensureEssState(state);
        es.customAdhkar = es.customAdhkar.filter((x) => x.id !== delAd.dataset.essDelAd);
        saveState(); renderPrayerView();
      }
      const qAdj = e.target.closest('[data-qada-adj]'); if (qAdj && ESS) {
        const es = ESS.ensureEssState(state);
        const k = qAdj.dataset.qadaAdj, d = Number(qAdj.dataset.d) || 0;
        es.qada[k] = Math.max(0, (Number(es.qada[k]) || 0) + d);
        saveState(); renderPrayerView();
      }
      if (e.target.closest('#btn-ess-save-bm') && ESS) {
        const es = ESS.ensureEssState(state);
        es.quranBookmark = {
          surah: document.getElementById('ess-bm-surah')?.value.trim() || 'الفاتحة',
          ayah: Math.max(1, Number(document.getElementById('ess-bm-ayah')?.value) || 1),
          juz: Math.min(30, Math.max(1, Number(document.getElementById('ess-bm-juz')?.value) || 1)),
        };
        saveState(); renderPrayerView(); showToast('📌 ✓');
      }
      if (e.target.closest('#ess-sw-toggle') && ESS) {
        ESS.toggleStopwatch(() => ESS.renderStudyExtras(state, isAr()));
      }
      if (e.target.closest('#ess-sw-log') && ESS) {
        const mins = ESS.getStopwatchMinutes();
        if (mins < 1) showToast(isAr() ? 'شغّل المؤقت دقيقة على الأقل' : 'Run for at least 1 min');
        else {
          const td = toLocalISO();
          if (!state.pomoStats.byDate[td]) state.pomoStats.byDate[td] = { sessions: 0, minutes: 0 };
          state.pomoStats.byDate[td].sessions++; state.pomoStats.byDate[td].minutes += mins; state.pomoStats.totalSessions++;
          state.studyLogs.push({ date: td, subjectId: document.getElementById('pomo-subject-select')?.value || 's_gen', minutes: mins, hour: new Date().getHours() });
          ESS.resetStopwatch(); saveState(); renderPomoUI(); showToast(`⏱ +${mins}m`);
        }
      }
      if (e.target.closest('#ess-sw-reset') && ESS) {
        ESS.resetStopwatch(); ESS.renderStudyExtras(state, isAr());
      }
      const kbm = e.target.closest('[data-kb-move]'); if (kbm) {
        const tk = state.tasks.find((x) => x.id === kbm.dataset.kbMove);
        if (tk) { tk.status = kbm.dataset.to; tk.done = tk.status === 'done'; if (PROD) PROD.syncFromTask(state, tk.id); if (GROWTH) GROWTH.syncTaskToGoals(state, tk.id); saveState(); checkLevelUp(); renderAll(); }
      }
      const amv = e.target.closest('[data-add-move]'); if (amv) {
        const td = toLocalISO();
        state.moveLogs[td] = state.moveLogs[td] || { minutes: 0, steps: 0 };
        state.moveLogs[td].minutes += Number(amv.dataset.addMove) || 15;
        saveState(); renderWellnessView(); showToast(`🏃 +${amv.dataset.addMove}m`);
      }
      const tsp = e.target.closest('[data-toggle-supp]'); if (tsp) {
        const s = (state.supplements || []).find((x) => x.id === tsp.dataset.toggleSupp), td = toLocalISO();
        if (s) { s.takenByDate = s.takenByDate || {}; if (s.takenByDate[td]) delete s.takenByDate[td]; else s.takenByDate[td] = true; saveState(); renderWellnessView(); }
      }
      const dsp = e.target.closest('[data-del-supp]'); if (dsp) {
        state.supplements = (state.supplements || []).filter((x) => x.id !== dsp.dataset.delSupp);
        saveState(); renderWellnessView();
      }
      const ddmp = e.target.closest('[data-del-dump]'); if (ddmp) { state.brainDump = state.brainDump.filter((x) => x.id !== ddmp.dataset.delDump); saveState(); renderBrainDump(); }
      const pSt = e.target.closest('[data-pin-sticky]'); if (pSt) { const n = (state.stickyNotes || []).find((x) => x.id === pSt.dataset.pinSticky); if (n) { n.pinned = !n.pinned; saveState(); renderJournalView(); renderCoachAndStreak(); } }
      const dSt = e.target.closest('[data-del-sticky]'); if (dSt) { state.stickyNotes = (state.stickyNotes || []).filter((x) => x.id !== dSt.dataset.delSticky); saveState(); renderJournalView(); renderCoachAndStreak(); }
      const dVis = e.target.closest('[data-del-vision]'); if (dVis) { state.visionBoard = (state.visionBoard || []).filter((x) => x.id !== dVis.dataset.delVision); saveState(); renderGrowthView(); }
      const dCc = e.target.closest('[data-del-cc]'); if (dCc) { state.settings.customCategories = (state.settings.customCategories || []).filter((x) => x.id !== dCc.dataset.delCc); saveState(); populateCategorySelects(); renderCustomCatsList(); }
      const wzg = e.target.closest('[data-wz-goal]'); if (wzg) { wizState.answers.goal = wzg.dataset.wzGoal; renderWizardStep(); }
      const wzr = e.target.closest('[data-wz-role]'); if (wzr) { wizState.answers.role = wzr.dataset.wzRole; renderWizardStep(); }
      const wzp = e.target.closest('[data-wz-prayer]'); if (wzp) { wizState.answers.usePrayer = wzp.dataset.wzPrayer === '1'; renderWizardStep(); }
      const wzpm = e.target.closest('[data-wz-pomo]'); if (wzpm) { wizState.answers.pomoPreset = wzpm.dataset.wzPomo; renderWizardStep(); }
      const wzth = e.target.closest('[data-wz-theme]'); if (wzth) { wizState.answers.theme = wzth.dataset.wzTheme; applyTheme(wzth.dataset.wzTheme); renderWizardStep(); }
      const wzh = e.target.closest('[data-wz-habit]'); if (wzh) {
        const idx = Number(wzh.dataset.wzHabit), arr = wizState.answers.habits || [];
        if (arr.includes(idx)) wizState.answers.habits = arr.filter((x) => x !== idx); else arr.push(idx);
        renderWizardStep();
      }
    });

    // Schedule inline autosave + live planned counter update
    document.getElementById('schedule-grid').addEventListener('change', (e) => {
      const h = e.target.dataset.schedHour; if (!h) return;
      const d = document.getElementById('schedule-date').value || toLocalISO();
      state.schedule[d] = state.schedule[d] || {};
      const v = e.target.value.trim();
      if (v) state.schedule[d][h] = v;
      else delete state.schedule[d][h];
      saveState();
      const row = e.target.closest('.sched-row');
      if (row) row.classList.toggle('sched-filled', Boolean(v));
      const badge = document.getElementById('sched-planned-badge');
      if (badge) {
        let cnt = 0;
        for (let hr = 6; hr <= 23; hr++) { if (String((state.schedule[d] || {})[hr] || '').trim()) cnt++; }
        badge.textContent = `${cnt} / 18`;
      }
    });
    document.getElementById('schedule-date').addEventListener('change', renderSchedule);
    document.getElementById('btn-clear-schedule').addEventListener('click', () => { delete state.schedule[document.getElementById('schedule-date').value]; saveState(); renderSchedule(); });
    document.getElementById('btn-sched-prev')?.addEventListener('click', () => {
      const di = document.getElementById('schedule-date');
      di.value = addDays(di.value || toLocalISO(), -1);
      renderSchedule();
    });
    document.getElementById('btn-sched-next')?.addEventListener('click', () => {
      const di = document.getElementById('schedule-date');
      di.value = addDays(di.value || toLocalISO(), 1);
      renderSchedule();
    });
    document.getElementById('btn-sched-today')?.addEventListener('click', () => {
      document.getElementById('schedule-date').value = toLocalISO();
      renderSchedule();
    });
    document.getElementById('btn-sched-now')?.addEventListener('click', () => {
      document.getElementById('schedule-date').value = toLocalISO();
      renderSchedule();
      const targetH = Math.min(23, Math.max(6, new Date().getHours()));
      document.getElementById(`sched-row-${targetH}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('kpi-link') && e.target.dataset.goto) {
        e.preventDefault();
        switchView(e.target.dataset.goto);
      }
    });

    // Water, Prayer, Countries, Governorates
    document.getElementById('btn-water-plus').addEventListener('click', () => { const d = toLocalISO(); state.waterLogs[d] = (state.waterLogs[d] || 0) + 1; saveState(); renderOverview(); });
    document.getElementById('btn-water-minus').addEventListener('click', () => { const d = toLocalISO(); state.waterLogs[d] = Math.max(0, (state.waterLogs[d] || 0) - 1); saveState(); renderOverview(); });
    document.getElementById('btn-refresh-prayers').addEventListener('click', () => fetchPrayerTimes(true));
    document.getElementById('pr-country-select').addEventListener('change', (e) => applyCountrySelection(e.target.value, true));
    document.getElementById('set-country-select').addEventListener('change', (e) => { applyCountrySelection(e.target.value, false); document.getElementById('set-currency').value = state.settings.currency; });
    document.getElementById('pr-gov-quick').addEventListener('change', (e) => { if (e.target.value === '__custom__') { document.getElementById('prayer-settings-form').classList.remove('hidden'); return; } state.settings.prayer.city = e.target.value; state.settings.prayer.country = 'Egypt'; state.settings.prayer.method = 5; state.prayerCache = { date: null, cityKey: '', timings: null, hijri: '' }; saveState(); fetchPrayerTimes(true); });
    document.getElementById('pr-gov-select').addEventListener('change', (e) => { if (e.target.value !== '__custom__') { document.getElementById('pr-city').value = e.target.value; document.getElementById('pr-country').value = 'Egypt'; document.getElementById('pr-method').value = '5'; } });
    document.getElementById('btn-toggle-prayer-settings').addEventListener('click', () => document.getElementById('prayer-settings-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-prayer-settings').addEventListener('click', () => document.getElementById('prayer-settings-form').classList.add('hidden'));
    document.getElementById('prayer-settings-form').addEventListener('submit', (e) => { e.preventDefault(); state.settings.prayer = { city: document.getElementById('pr-city').value.trim() || 'Alexandria', country: document.getElementById('pr-country').value.trim() || 'Egypt', method: Number(document.getElementById('pr-method').value) || 5, alertMin: Math.max(0, Number(document.getElementById('pr-alert-min').value) || 10), offsetMin: Number(document.getElementById('pr-offset-min').value) || 0 }; saveState(); document.getElementById('prayer-settings-form').classList.add('hidden'); fetchPrayerTimes(true); });

    // Quran, Tasbeeh, Adhkar
    const addQ = (dlt) => { const td = toLocalISO(), cur = state.quran.byDate[td] || 0, nxt = Math.max(0, cur + dlt); state.quran.byDate[td] = nxt; state.quran.totalPages = Math.max(0, (state.quran.totalPages || 0) + (nxt - cur)); saveState(); renderPrayerView(); };
    document.getElementById('btn-quran-minus').addEventListener('click', () => addQ(-1));
    document.getElementById('btn-quran-plus').addEventListener('click', () => addQ(1));
    document.getElementById('btn-quran-plus5').addEventListener('click', () => addQ(5));
    document.getElementById('btn-quran-plus20').addEventListener('click', () => addQ(20));
    document.getElementById('quran-target-input').addEventListener('change', (e) => { state.quran.targetDaily = Math.max(1, Number(e.target.value) || 20); saveState(); renderPrayerView(); });
    document.getElementById('btn-quran-reset-khatmah').addEventListener('click', () => { if (confirm('Reset?')) { state.quran.totalPages = 0; saveState(); renderPrayerView(); } });
    document.getElementById('btn-tasbeeh-tap').addEventListener('click', (e) => {
      const b = e.currentTarget; b.classList.remove('tap-pop'); void b.offsetWidth; b.classList.add('tap-pop');
      const td = toLocalISO(), act = getActiveDhikrObj();
      state.tasbeeh.byDate[td] = state.tasbeeh.byDate[td] || {};
      state.tasbeeh.totals = state.tasbeeh.totals || {};
      state.tasbeeh.byDate[td][act.id] = (state.tasbeeh.byDate[td][act.id] || 0) + 1;
      state.tasbeeh.totals[act.id] = (state.tasbeeh.totals[act.id] || 0) + 1;
      if (act.target > 0 && state.tasbeeh.byDate[td][act.id] === act.target) { playChime(); showToast(`✓ ${act.text} (${act.target})`); }
      saveState(); renderTasbeehUI();
    });
    document.getElementById('tasbeeh-phrase').addEventListener('change', (e) => { state.tasbeeh.activeId = e.target.value; saveState(); renderTasbeehUI(); });
    document.querySelectorAll('[data-tasbeeh-target]').forEach((b) => b.addEventListener('click', () => {
      const act = getActiveDhikrObj(); act.target = Number(b.dataset.tasbeehTarget); saveState(); renderTasbeehUI();
    }));
    document.getElementById('btn-tasbeeh-reset').addEventListener('click', () => {
      const td = toLocalISO(), act = getActiveDhikrObj();
      if (state.tasbeeh.byDate[td]) state.tasbeeh.byDate[td][act.id] = 0;
      saveState(); renderTasbeehUI();
    });
    document.getElementById('custom-dhikr-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = document.getElementById('custom-dhikr-input').value.trim(); if (!text) return;
      const target = Math.max(0, Number(document.getElementById('custom-dhikr-target').value) || 33);
      const id = 't_' + uid();
      state.tasbeeh.phrases.push({ id, text, target });
      state.tasbeeh.activeId = id;
      e.target.reset(); document.getElementById('custom-dhikr-target').value = 33;
      saveState(); renderTasbeehUI(); showToast('📿 ✓');
    });
    document.querySelectorAll('#adhkar-tabs .pill').forEach((b) => b.addEventListener('click', () => { adhkarTab = b.dataset.adhkarTab; renderPrayerView(); }));
    document.getElementById('btn-reset-adhkar').addEventListener('click', () => { state.adhkarLogs[toLocalISO()] = {}; saveState(); renderPrayerView(); });

    // Tasks & Habits
    document.getElementById('ov-task-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('ov-task-input').value.trim(); if (!title) return;
      const due = toLocalISO();
      if (state.tasks.some((x) => !x.done && String(x.title || '').trim().toLowerCase() === title.toLowerCase() && (x.due || '') === due)) {
        showToast(isAr() ? '⚠️ المهمة موجودة بالفعل اليوم — لم يتم تكرارها' : '⚠️ Task already exists today'); return;
      }
      state.tasks.unshift({ id: uid(), title, priority: document.getElementById('ov-task-priority').value, due, tag: '', done: false, status: 'todo' });
      document.getElementById('ov-task-input').value = ''; saveState(); renderAll();
    });
    document.getElementById('task-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('task-title').value.trim(); if (!title) return;
      const due = document.getElementById('task-due').value || toLocalISO();
      if (state.tasks.some((x) => !x.done && String(x.title || '').trim().toLowerCase() === title.toLowerCase() && (x.due || '') === due)) {
        showToast(isAr() ? '⚠️ المهمة موجودة بالفعل لنفس اليوم — لم يتم تكرارها' : '⚠️ Task already exists for this date'); return;
      }
      state.tasks.unshift({ id: uid(), title, priority: document.getElementById('task-priority').value, due, tag: document.getElementById('task-tag').value.trim(), repeat: document.getElementById('task-repeat').value || 'none', done: false, status: 'todo' });
      e.target.reset(); document.getElementById('task-due').value = toLocalISO(); saveState(); renderAll();
    });
    document.querySelectorAll('#task-filters .pill').forEach((b) => b.addEventListener('click', () => { taskFilter = b.dataset.filter; document.querySelectorAll('#task-filters .pill').forEach((p) => p.classList.toggle('active', p === b)); renderTasks(); }));
    document.getElementById('btn-clear-done-tasks').addEventListener('click', () => {
      state.tasks.filter((x) => x.done).forEach((x) => { if (PROD) PROD.unlinkDeletedTask(state, x.id); });
      state.tasks = state.tasks.filter((x) => !x.done);
      saveState(); renderAll();
    });
    document.getElementById('habit-form').addEventListener('submit', (e) => { e.preventDefault(); const name = document.getElementById('habit-name').value.trim(); if (!name) return; state.habits.push({ id: uid(), emoji: document.getElementById('habit-emoji').value, name, logs: {} }); document.getElementById('habit-name').value = ''; saveState(); renderAll(); });

    // Pomodoro, Music Hub & Ambient
    document.getElementById('pomo-start').addEventListener('click', startPausePomo);
    document.getElementById('ov-pomo-toggle').addEventListener('click', startPausePomo);
    document.getElementById('pomo-reset').addEventListener('click', () => finishPomoSession(false, true));
    document.getElementById('pomo-skip').addEventListener('click', () => finishPomoSession(false, false));
    document.querySelectorAll('[data-pomo-mode]').forEach((b) => b.addEventListener('click', () => { clearInterval(pomo.timerId); pomo.timerId = null; pomo.running = false; pomo.mode = b.dataset.pomoMode; pomo.remainingSec = getModeDurSec(pomo.mode); renderPomoUI(); }));
    ['focus', 'short', 'long'].forEach((k) => document.getElementById(`quick-dur-${k}`).addEventListener('change', (e) => { state.settings.pomo[k] = Math.max(1, Number(e.target.value) || 1); if (!pomo.running && pomo.mode === k) pomo.remainingSec = state.settings.pomo[k] * 60; saveState(); renderPomoUI(); }));
    document.getElementById('pomo-sound-enabled').addEventListener('change', (e) => { state.settings.pomo.sound = e.target.checked; saveState(); });
    document.getElementById('yt-auto-toggle').addEventListener('change', (e) => { state.settings.music.autoPlay = e.target.checked; saveState(); });
    document.getElementById('strict-forest-toggle').addEventListener('change', (e) => { state.settings.pomo.strictForest = e.target.checked; saveState(); });
    document.getElementById('music-url-form').addEventListener('submit', (e) => {
      e.preventDefault(); const raw = document.getElementById('music-url-input').value.trim(); if (!raw) return;
      const info = parseMusicEmbed(raw, state.settings.music.platform);
      state.settings.music.platform = info.platform; state.settings.music.url = raw;
      state.settings.music.saved = state.settings.music.saved || [];
      if (!state.settings.music.saved.some((x) => x.url === raw)) state.settings.music.saved.push({ name: info.platform.toUpperCase() + ' ' + (state.settings.music.saved.length + 1), platform: info.platform, url: raw });
      saveState(); renderMusicHub(false); showToast('🎧 Saved!');
    });
    document.querySelectorAll('#ambient-buttons [data-ambient]').forEach((b) => b.addEventListener('click', () => startAmbient(b.dataset.ambient)));
    document.getElementById('ambient-volume').addEventListener('input', (e) => { if (ambient.gain) ambient.gain.gain.value = (Number(e.target.value) || 0.35) * 0.6; });
    document.getElementById('subject-form').addEventListener('submit', (e) => { e.preventDefault(); const n = document.getElementById('subject-name-input').value.trim(); if (!n) return; state.subjects.push({ id: uid(), name: n }); document.getElementById('subject-name-input').value = ''; saveState(); renderPomoUI(); });

    // Expenses, Bills, Debts, Goals
    document.getElementById('btn-prev-month').addEventListener('click', () => { selectedMonth = shiftMonth(selectedMonth, -1); renderExpenses(); });
    document.getElementById('btn-next-month').addEventListener('click', () => { selectedMonth = shiftMonth(selectedMonth, 1); renderExpenses(); });
    document.querySelectorAll('#quick-amounts .chip-btn').forEach((b) => b.addEventListener('click', () => { const i = document.getElementById('exp-amount'); i.value = (Number(i.value) || 0) + Number(b.dataset.amt); }));
    document.getElementById('expense-form').addEventListener('submit', (e) => { e.preventDefault(); const am = Number(document.getElementById('exp-amount').value); if (!am) return; const cat = document.getElementById('exp-category').value, note = document.getElementById('exp-note').value.trim(), dt = document.getElementById('exp-date').value || toLocalISO(); if (editingExpenseId) { const x = state.expenses.find((a) => a.id === editingExpenseId); if (x) { x.amount = am; x.category = cat; x.note = note; x.date = dt; } editingExpenseId = null; document.getElementById('exp-submit-btn').textContent = t('log_expense'); document.getElementById('exp-cancel-edit').classList.add('hidden'); } else { state.expenses.push({ id: uid(), amount: am, category: cat, note, date: dt }); selectedMonth = dt.slice(0, 7); } document.getElementById('exp-amount').value = ''; document.getElementById('exp-note').value = ''; saveState(); renderAll(); showToast(money(am)); });
    document.getElementById('exp-cancel-edit').addEventListener('click', () => { editingExpenseId = null; document.getElementById('exp-amount').value = ''; document.getElementById('exp-note').value = ''; document.getElementById('exp-submit-btn').textContent = t('log_expense'); document.getElementById('exp-cancel-edit').classList.add('hidden'); });
    document.getElementById('btn-quick-expense').addEventListener('click', () => openModal('quick-expense-modal'));
    document.getElementById('btn-close-quick-exp').addEventListener('click', () => closeModal('quick-expense-modal'));
    document.getElementById('quick-expense-form').addEventListener('submit', (e) => { e.preventDefault(); const am = Number(document.getElementById('qexp-amount').value); if (!am) return; state.expenses.push({ id: uid(), amount: am, category: document.getElementById('qexp-category').value, note: document.getElementById('qexp-note').value.trim(), date: toLocalISO() }); e.target.reset(); closeModal('quick-expense-modal'); saveState(); renderAll(); });
    ['plan-income', 'plan-savings-value', 'plan-savings-mode'].forEach((id) => document.getElementById(id).addEventListener('input', renderPlanPreview));
    document.querySelectorAll('.preset-rules .chip-btn').forEach((b) => b.addEventListener('click', () => { document.getElementById('plan-savings-mode').value = 'percent'; document.getElementById('plan-savings-value').value = b.dataset.rule; renderPlanPreview(); }));
    document.getElementById('budget-form').addEventListener('submit', (e) => { e.preventDefault(); state.monthlyPlan = { income: Math.max(0, Number(document.getElementById('plan-income').value) || 0), savingsMode: document.getElementById('plan-savings-mode').value, savingsValue: Math.max(0, Number(document.getElementById('plan-savings-value').value) || 0) }; saveState(); renderAll(); showToast('✓'); });
    document.getElementById('btn-toggle-goal-form').addEventListener('click', () => document.getElementById('goal-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-goal').addEventListener('click', () => document.getElementById('goal-form').classList.add('hidden'));
    document.getElementById('goal-form').addEventListener('submit', (e) => { e.preventDefault(); state.savingsGoals.push({ id: uid(), name: document.getElementById('goal-name').value.trim(), target: Number(document.getElementById('goal-target').value), saved: Number(document.getElementById('goal-saved').value) || 0, emoji: document.getElementById('goal-emoji').value }); e.target.reset(); document.getElementById('goal-form').classList.add('hidden'); saveState(); renderAll(); });
    document.getElementById('btn-toggle-bill-form').addEventListener('click', () => document.getElementById('bill-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-bill').addEventListener('click', () => document.getElementById('bill-form').classList.add('hidden'));
    document.getElementById('bill-form').addEventListener('submit', (e) => { e.preventDefault(); state.recurringBills.push({ id: uid(), name: document.getElementById('bill-name').value.trim(), amount: Number(document.getElementById('bill-amount').value), day: Math.min(28, Math.max(1, Number(document.getElementById('bill-day').value) || 1)), category: document.getElementById('bill-category').value, paidMonths: [] }); e.target.reset(); document.getElementById('bill-form').classList.add('hidden'); saveState(); renderAll(); });
    document.getElementById('btn-toggle-debt-form').addEventListener('click', () => document.getElementById('debt-form').classList.toggle('hidden'));
    document.getElementById('debt-form').addEventListener('submit', (e) => { e.preventDefault(); state.debts.push({ id: uid(), person: document.getElementById('debt-person').value.trim(), amount: Number(document.getElementById('debt-amount').value), type: document.getElementById('debt-type').value, due: document.getElementById('debt-due').value, settled: false }); e.target.reset(); document.getElementById('debt-form').classList.add('hidden'); saveState(); renderExpenses(); });
    document.getElementById('btn-close-deposit').addEventListener('click', () => closeModal('deposit-modal'));
    document.getElementById('deposit-form').addEventListener('submit', (e) => { e.preventDefault(); const g = state.savingsGoals.find((x) => x.id === document.getElementById('deposit-goal-id').value); const am = Number(document.getElementById('deposit-amount').value); if (!g || !am) return; g.saved = document.getElementById('deposit-mode').value === 'add' ? g.saved + am : Math.max(0, g.saved - am); closeModal('deposit-modal'); saveState(); renderAll(); });
    document.getElementById('exp-search').addEventListener('input', renderExpenses); document.getElementById('exp-filter-cat').addEventListener('change', renderExpenses);
    document.getElementById('btn-export-csv').addEventListener('click', () => { const rows = getMonthExpenses(selectedMonth); const lines = [['Date', 'Category', 'Note', 'Amount'].join(','), ...rows.map((r) => [r.date, catLabel(r.category), `"${String(r.note || '').replace(/"/g, '""')}"`, r.amount].join(','))]; dl('\uFEFF' + lines.join('\n'), `step-to-grow-${selectedMonth}.csv`, 'text/csv;charset=utf-8;'); });

    // Challenges, Journal, Countdowns
    document.getElementById('btn-toggle-ch-form').addEventListener('click', () => document.getElementById('challenge-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-ch').addEventListener('click', () => document.getElementById('challenge-form').classList.add('hidden'));
    document.getElementById('challenge-form').addEventListener('submit', (e) => { e.preventDefault(); state.challenges.unshift({ id: uid(), title: document.getElementById('ch-title').value.trim(), type: document.getElementById('ch-type').value, goal: Math.max(1, Number(document.getElementById('ch-goal').value) || 10) }); e.target.reset(); document.getElementById('challenge-form').classList.add('hidden'); saveState(); renderGrowthView(); });
    document.getElementById('journal-date').addEventListener('change', renderJournalView);
    document.querySelectorAll('#mood-picker .mood-btn').forEach((b) => b.addEventListener('click', () => { currentJournalMood = b.dataset.mood; document.querySelectorAll('#mood-picker .mood-btn').forEach((x) => x.classList.toggle('active', x === b)); }));
    document.getElementById('journal-form').addEventListener('submit', (e) => { e.preventDefault(); const dt = document.getElementById('journal-date').value || toLocalISO(); state.journal[dt] = { mood: currentJournalMood, win: document.getElementById('journal-win').value.trim(), tomorrow: document.getElementById('journal-tomorrow').value.trim() }; saveState(); renderJournalView(); showToast('✓'); });
    document.getElementById('countdown-form').addEventListener('submit', (e) => { e.preventDefault(); state.countdowns.push({ id: uid(), title: document.getElementById('cd-title').value.trim(), date: document.getElementById('cd-date').value, emoji: document.getElementById('cd-emoji').value }); e.target.reset(); saveState(); renderAll(); });

    // Settings, PIN, Cmd, Demo
    document.getElementById('exp-note')?.addEventListener('input', (e) => { if (P610 && !editingExpenseId) P610.applyAutoCategoryRule(state, e.target.value, document.getElementById('exp-category')); });
    document.getElementById('sidebar-avatar-btn')?.addEventListener('click', openSettingsModal);
    document.getElementById('btn-open-settings').addEventListener('click', openSettingsModal);
    document.getElementById('btn-topbar-themes').addEventListener('click', openSettingsModal);
    document.getElementById('btn-close-settings').addEventListener('click', () => closeModal('settings-modal'));
    document.getElementById('set-lang').addEventListener('change', (e) => { state.settings.lang = e.target.value; saveState(); renderAll(); });
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      state.settings.userName = document.getElementById('set-username').value.trim();
      state.settings.lang = document.getElementById('set-lang').value;
      state.settings.currency = document.getElementById('set-currency').value.trim() || 'ج.م';
      state.settings.alertThreshold = Math.min(100, Math.max(50, Number(document.getElementById('set-alert-pct').value) || 80));
      state.settings.waterTarget = Math.min(20, Math.max(1, Number(document.getElementById('set-water-target').value) || 8));
      state.settings.wordOfYear = document.getElementById('set-word-of-year').value.trim() || 'Grow';
      state.settings.glassMl = Math.min(1000, Math.max(100, Number(document.getElementById('set-glass-ml').value) || 250));
      state.settings.moveGoalMin = Math.min(1000, Math.max(15, Number(document.getElementById('set-move-goal').value) || 150));
      state.settings.celebrations = document.getElementById('set-confetti-enabled').checked;
      state.settings.liquidGlass = document.getElementById('set-liquid-glass').checked;
      state.settings.glassBlur = Math.max(6, Math.min(36, Number(document.getElementById('set-glass-blur').value) || 20));
      state.settings.minimalMode = document.getElementById('set-minimal-mode').checked;
      state.settings.lbPublic = document.getElementById('set-lb-public').checked;
      state.settings.chimeTone = document.getElementById('set-chime-tone').value;
      state.settings.autoLockMin = Number(document.getElementById('set-autolock-min').value) || 0;
      if (state.settings.lbPublic === false && CLOUD && currentCloudUser) CLOUD.removeLeaderboard(currentCloudUser.id);
      saveState(); closeModal('settings-modal'); renderAll(); showToast('✓');
    });
    // Custom Theme Builder, Shortcuts, Sticky Notes, Vision Board, Custom Categories
    document.getElementById('btn-apply-custom-theme').addEventListener('click', () => {
      state.settings.customTheme = { enabled: true, bg: document.getElementById('set-ct-bg').value, primary: document.getElementById('set-ct-primary').value, teal: document.getElementById('set-ct-teal').value };
      saveState(); if (ENH) ENH.applyCustomTheme(state.settings.customTheme); showToast('🎨 ✓');
    });
    document.getElementById('btn-reset-custom-theme').addEventListener('click', () => {
      state.settings.customTheme = { ...(state.settings.customTheme || {}), enabled: false };
      if (ENH) ENH.clearCustomThemeProps(); saveState(); renderAll();
    });
    document.getElementById('btn-open-shortcuts').addEventListener('click', () => openModal('shortcuts-modal'));
    document.getElementById('btn-close-shortcuts').addEventListener('click', () => closeModal('shortcuts-modal'));
    document.getElementById('custom-cat-form').addEventListener('submit', (e) => {
      e.preventDefault(); const lbl = document.getElementById('cc-label').value.trim(); if (!lbl) return;
      state.settings.customCategories = state.settings.customCategories || [];
      state.settings.customCategories.push({ id: 'c_' + uid(), emoji: document.getElementById('cc-emoji').value.trim() || '🏷️', label: lbl, color: document.getElementById('cc-color').value || '#14b8a6' });
      document.getElementById('cc-label').value = ''; saveState(); populateCategorySelects(); renderCustomCatsList();
    });
    document.getElementById('sticky-form').addEventListener('submit', (e) => {
      e.preventDefault(); const text = document.getElementById('sticky-text').value.trim(); if (!text) return;
      state.stickyNotes = state.stickyNotes || [];
      state.stickyNotes.unshift({ id: uid(), text, color: document.getElementById('sticky-color').value || 'amber', pinned: false });
      document.getElementById('sticky-text').value = ''; saveState(); renderJournalView(); renderCoachAndStreak();
    });
    document.getElementById('vision-form').addEventListener('submit', (e) => {
      e.preventDefault(); const title = document.getElementById('vis-title').value.trim(); if (!title) return;
      state.visionBoard = state.visionBoard || [];
      state.visionBoard.push({ id: uid(), emoji: document.getElementById('vis-emoji').value, title, date: document.getElementById('vis-date').value, progress: 0 });
      e.target.reset(); saveState(); renderGrowthView();
    });
    document.getElementById('vision-board-grid').addEventListener('input', (e) => {
      const vid = e.target.dataset.visionProg; if (!vid) return;
      const v = (state.visionBoard || []).find((x) => x.id === vid);
      if (v) { v.progress = Number(e.target.value) || 0; saveState(); const s = e.target.parentElement.querySelector('strong'); if (s) s.textContent = `${v.progress}%`; }
    });

    // Planner 2027 Upgrades: Tell Me Your Day (Voice + Text), Move, Sleep, Supplements, Life Wheel
    document.getElementById('tell-day-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('tell-day-input');
      const val = inp.value.trim(); if (!val) return;
      applyNaturalSentence(val); inp.value = '';
    });
    document.getElementById('btn-voice-capture').addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { showToast(isAr() ? 'المتصفح لا يدعم الإدخال الصوتي — اكتب الجملة مباشرة' : 'Voice not supported — type your sentence'); return; }
      const btn = document.getElementById('btn-voice-capture');
      const rec = new SR();
      rec.lang = isAr() ? 'ar-EG' : 'en-US';
      rec.interimResults = false;
      btn.classList.add('listening');
      rec.onresult = (ev) => {
        const transcript = ev.results[0][0].transcript;
        document.getElementById('tell-day-input').value = transcript;
        applyNaturalSentence(transcript);
      };
      rec.onend = () => btn.classList.remove('listening');
      rec.onerror = () => { btn.classList.remove('listening'); showToast(isAr() ? 'تعذّر سماع الصوت' : 'Voice error'); };
      rec.start();
    });
    document.getElementById('steps-form').addEventListener('submit', (e) => {
      e.preventDefault(); const td = toLocalISO();
      state.moveLogs[td] = state.moveLogs[td] || { minutes: 0, steps: 0 };
      state.moveLogs[td].steps = Math.max(0, Number(document.getElementById('steps-input').value) || 0);
      saveState(); renderWellnessView(); showToast('✓');
    });
    document.getElementById('sleep-bedtime').addEventListener('change', (e) => { state.settings.sleepPlan.bedtime = e.target.value; saveState(); renderWellnessView(); });
    document.getElementById('sleep-wakeup').addEventListener('change', (e) => { state.settings.sleepPlan.wakeup = e.target.value; saveState(); renderWellnessView(); });
    document.getElementById('sleep-chk-bed').addEventListener('change', (e) => { const td = toLocalISO(); state.sleepLogs[td] = state.sleepLogs[td] || {}; state.sleepLogs[td].inBed = e.target.checked; saveState(); renderWellnessView(); });
    document.getElementById('sleep-chk-phone').addEventListener('change', (e) => { const td = toLocalISO(); state.sleepLogs[td] = state.sleepLogs[td] || {}; state.sleepLogs[td].phoneAway = e.target.checked; saveState(); renderWellnessView(); });
    document.getElementById('supp-form').addEventListener('submit', (e) => {
      e.preventDefault(); const name = document.getElementById('supp-name').value.trim(); if (!name) return;
      state.supplements.push({ id: uid(), name, time: document.getElementById('supp-time').value || '12:00', takenByDate: {} });
      e.target.reset(); document.getElementById('supp-time').value = '12:00'; saveState(); renderWellnessView();
    });
    document.getElementById('life-wheel-sliders').addEventListener('input', (e) => {
      const k = e.target.dataset.lwKey; if (!k) return;
      state.lifeWheel[k] = Number(e.target.value) || 5;
      saveState();
      if (PLANNER) {
        const lwLabels = isAr()
          ? { faith: 'الدين', health: 'الصحة', study: 'التطوير', work: 'الشغل', money: 'المال', balance: 'الراحة' }
          : { faith: 'Faith', health: 'Health', study: 'Growth', work: 'Work', money: 'Money', balance: 'Balance' };
        document.getElementById('life-wheel-svg-wrap').innerHTML = PLANNER.renderLifeWheelSVG(state.lifeWheel, lwLabels);
      }
      const strong = e.target.parentElement.querySelector('strong');
      if (strong) strong.textContent = `${state.lifeWheel[k]}/10`;
    });

    // Pro Features Event Bindings: Zen, Floating Music, Kanban Drag & Drop, Freeze, Leaderboard, Celebration
    document.getElementById('btn-close-cel').addEventListener('click', () => closeModal('celebration-modal'));
    document.getElementById('btn-enter-zen').addEventListener('click', () => { renderPomoUI(); openModal('zen-overlay'); });
    document.getElementById('fd-open-zen').addEventListener('click', () => { renderPomoUI(); openModal('zen-overlay'); });
    document.getElementById('btn-exit-zen').addEventListener('click', () => closeModal('zen-overlay'));
    document.getElementById('zen-start-btn').addEventListener('click', startPausePomo);
    document.getElementById('zen-reset-btn').addEventListener('click', () => finishPomoSession(false, true));
    document.getElementById('btn-float-music').addEventListener('click', () => setFloatingMusic(!musicFloating));
    document.getElementById('fd-toggle-timer').addEventListener('click', startPausePomo);
    document.getElementById('fd-expand').addEventListener('click', () => document.getElementById('floating-dock').classList.toggle('expanded'));
    document.getElementById('fd-close').addEventListener('click', () => setFloatingMusic(false));
    document.getElementById('btn-toggle-kanban').addEventListener('click', () => { taskViewMode = taskViewMode === 'kanban' ? 'list' : 'kanban'; renderTasks(); });
    document.getElementById('btn-refresh-leaderboard').addEventListener('click', () => renderLeaderboard(true));
    document.getElementById('btn-use-freeze').addEventListener('click', () => {
      const m = computeMetrics(), avail = Math.max(0, 1 + Math.floor(m.xp / 500) - (state.streakFreeze.usedDates || []).length);
      const y = addDays(toLocalISO(), -1);
      if (avail <= 0) return;
      if (!state.streakFreeze.usedDates.includes(y)) {
        state.streakFreeze.usedDates.push(y);
        saveState(); renderGrowthView(); renderCoachAndStreak();
        showToast(isAr() ? '❄️ تم حماية سلسلتك ليوم أمس!' : '❄️ Yesterday protected!');
      } else showToast(isAr() ? 'أمس محمي بالفعل' : 'Already protected');
    });
    // HTML5 Drag & Drop for Kanban
    let draggedTaskId = null;
    document.getElementById('kanban-board').addEventListener('dragstart', (e) => {
      const card = e.target.closest('[data-kb-drag]');
      if (card) draggedTaskId = card.dataset.kbDrag;
    });
    document.querySelectorAll('.kanban-col').forEach((col) => {
      col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('drag-over'); });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault(); col.classList.remove('drag-over');
        const targetStatus = col.dataset.kbCol;
        const tk = state.tasks.find((x) => x.id === draggedTaskId);
        if (tk && targetStatus) { tk.status = targetStatus; tk.done = targetStatus === 'done'; if (PROD) PROD.syncFromTask(state, tk.id); if (GROWTH) GROWTH.syncTaskToGoals(state, tk.id); saveState(); checkLevelUp(); renderAll(); }
        draggedTaskId = null;
      });
    });
    document.getElementById('btn-set-pin').addEventListener('click', async () => {
      const p = document.getElementById('set-pin-input').value.trim();
      if (!/^\d{4}$/.test(p)) return;
      state.settings.pinHash = (SEC && SEC.hashPin) ? (await SEC.hashPin(p)) || simpleHash(p) : simpleHash(p);
      document.getElementById('set-pin-input').value = '';
      document.getElementById('pin-status-text').textContent = t('pin_on');
      saveState(); showToast('🔒');
    });
    document.getElementById('btn-disable-pin').addEventListener('click', () => { state.settings.pinHash = null; document.getElementById('pin-status-text').textContent = t('pin_off'); saveState(); });
    document.getElementById('btn-lock-now').addEventListener('click', lockApp);
    document.querySelectorAll('#pin-keypad button').forEach((b) => b.addEventListener('click', () => handlePinKey(b.dataset.key)));
    document.getElementById('btn-export-json').addEventListener('click', () => {
      state.settings.lastBackupAt = Date.now();
      saveState();
      const payload = (SEC && SEC.buildExportPayload) ? SEC.buildExportPayload(state) : state;
      dl(JSON.stringify(payload, null, 2), `step-to-grow-backup-${toLocalISO()}.json`, 'application/json');
      showToast('💾 ✓');
    });
    // Auth, Wizard, Closeout, History, Brain Dump & Modules
    document.querySelectorAll('#auth-tabs [data-auth-tab]').forEach((b) => b.addEventListener('click', () => { authTab = b.dataset.authTab; updateAuthTabsUI(); }));
    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('auth-error'); errEl.classList.add('hidden');
      const u = document.getElementById('auth-username').value, p = document.getElementById('auth-password').value, dn = document.getElementById('auth-display-name').value;
      const btn = document.getElementById('auth-submit-btn'); btn.disabled = true;
      // SECURITY: Supabase Auth is the ONLY password authentication provider.
      // Never fall back to local password storage or local password hashing.
      if (!CLOUD || !CLOUD.isAvailable()) {
        btn.disabled = false;
        errEl.textContent = isAr()
          ? 'يلزم الاتصال بالإنترنت لتسجيل الدخول الآمن عبر Supabase Auth. يمكنك استخدام وضع الضيف (بدون كلمة مرور) للعمل محلياً مؤقتاً.'
          : 'An internet connection is required for secure Supabase Auth. You can use password-free Guest Mode temporarily.';
        errEl.classList.remove('hidden');
        return;
      }
      const res = authTab === 'signup' ? await CLOUD.signUp(u, p, dn) : await CLOUD.login(u, p);
      btn.disabled = false;
      if (!res.ok) {
        errEl.textContent = isAr() ? res.errorAr : res.errorEn;
        errEl.classList.remove('hidden');
        return;
      }
      currentCloudUser = res.user;
      e.target.reset();
      await enterAppForCurrentUser(authTab === 'signup', false);
    });
    document.getElementById('btn-logout').addEventListener('click', async () => {
      if (CLOUD && currentCloudUser) {
        if (CLOUD.flushPending) CLOUD.flushPending();
        if (CLOUD.unsubscribeRealtime) CLOUD.unsubscribeRealtime();
        await CLOUD.logout();
      }
      currentCloudUser = null;
      try { localStorage.removeItem('stg_guest_v1'); } catch {}
      if (AUTH) AUTH.logout();
      showAuthOverlay('login');
    });
    document.getElementById('btn-google-login').addEventListener('click', async () => {
      if (!CLOUD || !CLOUD.isAvailable()) { showToast(isAr() ? 'لا يوجد اتصال بـ Supabase حالياً' : 'Cloud unavailable'); return; }
      const r = await CLOUD.signInWithGoogle();
      if (!r.ok) showToast(isAr() ? 'فعّل Google Provider في Supabase أولاً' : 'Enable Google provider in Supabase first');
    });
    document.getElementById('btn-guest-login').addEventListener('click', async () => {
      currentCloudUser = null;
      try { localStorage.setItem('stg_guest_v1', '1'); } catch {}
      document.getElementById('auth-overlay').classList.add('hidden');
      state = loadState();
      ensureFirstUseDate();
      renderAll(); renderMusicHub(false); fetchPrayerTimes(false);
      showToast(isAr() ? '👤 دخلت في وضع الضيف (بيانات محلية)' : '👤 Guest Mode (local only)');
    });
    document.querySelectorAll('#toolkit-tabs [data-tk-tab]').forEach((b) => b.addEventListener('click', () => {
      if (TOOLKIT) { TOOLKIT.setTab(b.dataset.tkTab); renderAll(); }
    }));
    document.getElementById('btn-close-wrapped').addEventListener('click', () => closeModal('wrapped-modal'));
    document.getElementById('btn-sync-now').addEventListener('click', async () => {
      if (!CLOUD || !currentCloudUser) { showToast(isAr() ? 'محفوظ محلياً على جهازك' : 'Saved locally'); return; }
      const pushed = await CLOUD.pushStateNow(currentCloudUser.id, state);
      if (pushed.ok) showToast(isAr() ? '☁️ تمت المزامنة بنجاح!' : '☁️ Synced!');
      else showToast(`⚠️ ${pushed.error || (isAr() ? 'تعذّرت المزامنة' : 'Sync failed')}`);
    });
    document.getElementById('btn-close-wizard').addEventListener('click', () => { state.wizardCompleted = true; saveState(); closeModal('wizard-overlay'); });
    document.getElementById('wiz-btn-prev').addEventListener('click', () => { captureWizardInputs(); if (wizState.step > 1) { wizState.step--; renderWizardStep(); } });
    document.getElementById('wiz-btn-next').addEventListener('click', () => { captureWizardInputs(); if (wizState.step < 10) { wizState.step++; renderWizardStep(); } else finishWizard(); });
    document.getElementById('btn-rerun-wizard').addEventListener('click', () => { closeModal('settings-modal'); openWizard(); });
    document.getElementById('btn-close-day').addEventListener('click', openCloseoutModal);
    document.getElementById('btn-close-closeout').addEventListener('click', () => closeModal('closeout-modal'));
    document.getElementById('btn-add-suggested-habit').addEventListener('click', () => {
      if (!lastSuggestedHabit) return;
      if (!state.habits.some((h) => h.name === lastSuggestedHabit)) {
        state.habits.push({ id: uid(), emoji: '⭐', name: lastSuggestedHabit, logs: {} });
        saveState(); renderAll(); showToast('✓ ' + lastSuggestedHabit);
      } else showToast(isAr() ? 'العادة موجودة بالفعل' : 'Already added');
    });
    document.getElementById('dump-form').addEventListener('submit', (e) => {
      e.preventDefault(); const txt = document.getElementById('dump-input').value.trim(); if (!txt) return;
      state.brainDump.unshift({ id: uid(), text: txt, createdAt: Date.now() });
      document.getElementById('dump-input').value = ''; saveState(); renderBrainDump();
    });
    document.getElementById('history-date-picker').addEventListener('change', (e) => { historySelectedDate = e.target.value || toLocalISO(); renderHistoryView(); });
    document.getElementById('btn-hist-prev').addEventListener('click', () => { historySelectedDate = addDays(historySelectedDate, -1); renderHistoryView(); });
    document.getElementById('btn-hist-next').addEventListener('click', () => { historySelectedDate = addDays(historySelectedDate, 1); renderHistoryView(); });
    document.getElementById('btn-hist-today').addEventListener('click', () => { historySelectedDate = toLocalISO(); renderHistoryView(); });
    document.getElementById('modules-toggle-grid').addEventListener('change', (e) => {
      const k = e.target.dataset.modToggle; if (!k) return;
      state.settings.modules[k] = e.target.checked; saveState(); applyModuleVisibility(); renderOverview();
    });

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const check = (SEC && SEC.validateBackupObject)
            ? SEC.validateBackupObject(String(r.result))
            : { ok: true, data: JSON.parse(String(r.result)) };
          if (!check.ok) {
            showToast(`⚠️ ${isAr() ? check.errorAr : check.errorEn}`);
            return;
          }
          if (SEC && SEC.createSafetySnapshot) SEC.createSafetySnapshot(activeStorageKey(), state, 'pre_import');
          const doMerge = confirm(isAr() ? 'اضغط OK لدمج البيانات بذكاء مع بياناتك الحالية (أو Cancel للاستبدال بالكامل — تم حفظ لقطة أمان قبل الاستيراد).' : 'Press OK to smart-merge with existing data (Cancel to replace all — a safety snapshot was saved).');
          const nextState = (doMerge && ESS) ? ESS.smartMergeState(state, check.data) : check.data;
          localStorage.setItem(activeStorageKey(), JSON.stringify(nextState));
          state = loadState(); saveState(); closeModal('settings-modal'); renderAll();
          showToast(isAr() ? '✓ تم التحقق واستيراد البيانات بأمان' : '✓ Verified & imported safely!');
        } catch { showToast(isAr() ? '⚠️ ملف JSON غير صالح' : '⚠️ Invalid JSON'); }
      };
      r.readAsText(f);
      e.target.value = '';
    });
    // ---- V13 ESSENTIALS DIRECT LISTENERS ----
    document.getElementById('task-search').addEventListener('input', renderTasks);
    document.getElementById('btn-export-tasks-csv').addEventListener('click', () => { if (ESS) ESS.exportTasksCSV(state); });
    document.getElementById('btn-export-prayers-csv').addEventListener('click', () => { if (ESS) ESS.exportPrayersCSV(state); });
    document.getElementById('exp-range-from').addEventListener('change', renderExpenses);
    document.getElementById('exp-range-to').addEventListener('change', renderExpenses);
    document.getElementById('btn-open-help').addEventListener('click', () => openModal('help-modal'));
    document.getElementById('btn-close-help').addEventListener('click', () => closeModal('help-modal'));
    document.getElementById('btn-close-edit-item').addEventListener('click', () => closeModal('edit-item-modal'));
    document.getElementById('btn-copy-summary').addEventListener('click', () => {
      if (!ESS) return;
      const txt = ESS.buildDailySummaryText(state, computeDailyScore(toLocalISO()), money, isAr());
      navigator.clipboard?.writeText(txt).then(() => showToast(isAr() ? '📋 تم نسخ ملخص اليوم!' : '📋 Summary copied!')).catch(() => prompt('Copy:', txt));
    });
    const setFontScale = (val) => {
      if (!ESS) return;
      const es = ESS.ensureEssState(state);
      es.fontScale = Math.max(0.88, Math.min(1.2, Number(val.toFixed(2))));
      ESS.applyFontScale(es.fontScale); saveState();
    };
    document.getElementById('btn-font-dec').addEventListener('click', () => setFontScale(((state.ess && state.ess.fontScale) || 1) - 0.06));
    document.getElementById('btn-font-reset').addEventListener('click', () => setFontScale(1));
    document.getElementById('btn-font-inc').addEventListener('click', () => setFontScale(((state.ess && state.ess.fontScale) || 1) + 0.06));
    document.getElementById('btn-forgot-password').addEventListener('click', () => {
      const pre = document.getElementById('auth-username').value.trim();
      const emailInp = document.getElementById('forgot-email-input');
      const statusEl = document.getElementById('forgot-status-msg');
      if (statusEl) { statusEl.classList.add('hidden'); statusEl.textContent = ''; }
      if (emailInp) emailInp.value = pre.includes('@') ? pre : '';
      openModal('forgot-pw-modal');
      setTimeout(() => emailInp?.focus(), 60);
    });
    document.getElementById('btn-close-forgot-pw').addEventListener('click', () => closeModal('forgot-pw-modal'));
    document.getElementById('btn-close-recovery-pw').addEventListener('click', () => closeModal('recovery-pw-modal'));
    document.getElementById('forgot-pw-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email-input').value.trim();
      const statusEl = document.getElementById('forgot-status-msg');
      const btn = document.getElementById('btn-send-reset-email');
      if (!CLOUD || !CLOUD.resetPassword) {
        statusEl.textContent = isAr() ? 'ميزة الاستعادة متاحة لحسابات السحابة فقط.' : 'Cloud accounts only.';
        statusEl.style.background = 'var(--rose-soft)'; statusEl.style.color = 'var(--rose)';
        statusEl.classList.remove('hidden'); return;
      }
      btn.disabled = true;
      btn.textContent = isAr() ? '⏳ جاري الإرسال...' : '⏳ Sending...';
      const r = await CLOUD.resetPassword(email);
      btn.disabled = false;
      btn.textContent = isAr() ? 'إرسال رابط الاستعادة 📧' : 'Send Reset Link 📧';
      if (r.ok) {
        statusEl.textContent = isAr()
          ? `✅ تم إرسال رابط استعادة كلمة المرور إلى ${email}. افتح الإيميل (أو مجلد Spam) واضغط الرابط لتعيين كلمة مرور جديدة.`
          : `✅ Password reset link sent to ${email}. Check your inbox (or Spam folder).`;
        statusEl.style.background = 'var(--emerald-soft)'; statusEl.style.color = 'var(--emerald)';
      } else {
        statusEl.textContent = `⚠️ ${isAr() ? (r.errorAr || r.error || 'تعذّر الإرسال') : (r.errorEn || r.error || 'Failed to send')}`;
        statusEl.style.background = 'var(--rose-soft)'; statusEl.style.color = 'var(--rose)';
      }
      statusEl.classList.remove('hidden');
    });
    document.getElementById('recovery-pw-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const p1 = document.getElementById('recovery-new-pw').value;
      const p2 = document.getElementById('recovery-confirm-pw').value;
      const msg = document.getElementById('recovery-status-msg');
      if (p1.length < 6) { msg.textContent = isAr() ? 'كلمة المرور 6 أحرف على الأقل' : 'Min 6 characters'; msg.classList.remove('hidden'); return; }
      if (p1 !== p2) { msg.textContent = isAr() ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match'; msg.classList.remove('hidden'); return; }
      const r = CLOUD && CLOUD.updateUserPassword ? await CLOUD.updateUserPassword(p1) : { ok: false, error: 'Cloud unavailable' };
      if (r.ok) {
        closeModal('recovery-pw-modal');
        document.getElementById('recovery-pw-form').reset();
        msg.classList.add('hidden');
        showToast(isAr() ? '🔐 تم تعيين كلمة المرور الجديدة بنجاح!' : '🔐 Password updated!');
      } else {
        msg.textContent = r.error || 'Error';
        msg.classList.remove('hidden');
      }
    });
    document.getElementById('btn-change-password').addEventListener('click', async () => {
      const np = document.getElementById('set-new-password').value;
      if (!np || np.length < 6) { showToast(isAr() ? 'كلمة المرور 6 أحرف على الأقل' : 'Min 6 characters'); return; }
      if (!CLOUD || !currentCloudUser || !CLOUD.updateUserPassword) { showToast(isAr() ? 'سجّل بحساب السحابة لتغيير كلمة المرور' : 'Sign in with cloud account first'); return; }
      const r = await CLOUD.updateUserPassword(np);
      if (r.ok) { document.getElementById('set-new-password').value = ''; showToast(isAr() ? '🔐 تم تحديث كلمة المرور!' : '🔐 Password updated!'); }
      else showToast(r.error || 'Error');
    });
    document.getElementById('edit-item-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!editingItemCtx) return;
      const name = document.getElementById('edit-item-name').value.trim();
      const ex1 = document.getElementById('edit-item-extra').value.trim();
      const ex2 = document.getElementById('edit-item-extra2').value.trim();
      if (!name) return;
      if (editingItemCtx.type === 'task') {
        const tk = state.tasks.find((x) => x.id === editingItemCtx.id);
        if (tk) { tk.title = name; if (ex1) tk.due = ex1; tk.tag = ex2; if (PROD) PROD.syncFromTask(state, tk.id); }
      } else if (editingItemCtx.type === 'habit') {
        const h = state.habits.find((x) => x.id === editingItemCtx.id);
        if (h) { h.name = name; if (ex1) h.emoji = ex1; }
      } else if (editingItemCtx.type === 'goal') {
        const g = state.savingsGoals.find((x) => x.id === editingItemCtx.id);
        if (g) { g.name = name; if (Number(ex1) > 0) g.target = Number(ex1); if (ex2 !== '') g.saved = Math.max(0, Number(ex2) || 0); }
      } else if (editingItemCtx.type === 'bill') {
        const b = state.recurringBills.find((x) => x.id === editingItemCtx.id);
        if (b) { b.name = name; if (Number(ex1) > 0) b.amount = Number(ex1); if (Number(ex2) >= 1) b.day = Math.min(28, Math.max(1, Number(ex2))); }
      }
      editingItemCtx = null; closeModal('edit-item-modal'); saveState(); renderAll(); showToast('✓');
    });
    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'ess-income-form' && ESS) {
        e.preventDefault();
        const src = document.getElementById('ess-inc-src')?.value.trim();
        const amt = Number(document.getElementById('ess-inc-amt')?.value);
        if (!src || !amt) return;
        const es = ESS.ensureEssState(state);
        es.incomes.unshift({ id: uid(), source: src, amount: amt, date: toLocalISO() });
        saveState(); renderExpenses(); showToast(`💵 +${money(amt)}`);
      } else if (e.target && e.target.id === 'ess-adhkar-form' && ESS) {
        e.preventDefault();
        const text = document.getElementById('ess-ad-text')?.value.trim();
        const target = Math.max(1, Number(document.getElementById('ess-ad-target')?.value) || 3);
        if (!text) return;
        const es = ESS.ensureEssState(state);
        es.customAdhkar.push({ id: 'cad_' + uid(), text, target });
        saveState(); renderPrayerView(); showToast('✓');
      }
    });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (confirm('Delete all data for this account? (A safety snapshot will be kept locally.)')) {
        if (SEC && SEC.createSafetySnapshot) SEC.createSafetySnapshot(activeStorageKey(), state, 'pre_reset');
        localStorage.removeItem(activeStorageKey());
        state = defaultState();
        closeModal('settings-modal');
        renderAll();
        showToast(isAr() ? '🛡️ تم الحفظ في لقطات الأمان وإعادة التعيين' : '🛡️ Safety snapshot saved & reset');
      }
    });
    document.getElementById('btn-open-cmd').addEventListener('click', () => { renderCmdList(''); openModal('cmd-modal'); document.getElementById('cmd-input').focus(); });
    document.getElementById('btn-close-cmd').addEventListener('click', () => closeModal('cmd-modal'));
    document.getElementById('cmd-input').addEventListener('input', (e) => renderCmdList(e.target.value));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); renderCmdList(''); openModal('cmd-modal'); document.getElementById('cmd-input').focus(); }
      else if (e.key === 'Escape') { document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.classList.add('hidden')); document.getElementById('zen-overlay').classList.add('hidden'); }
      else if (!typing) {
        if (e.key.toLowerCase() === 'z') { renderPomoUI(); openModal('zen-overlay'); }
        else if (e.key.toLowerCase() === 'e') { openModal('quick-expense-modal'); }
        else if (e.key.toLowerCase() === 'n') { switchView('tasks'); }
        else if (e.key === '?') { openModal('shortcuts-modal'); }
      }
    });
    window.addEventListener('resize', initBgParticles);
    // Automatic cloud sync on reconnect, tab focus, and page hide
    window.addEventListener('online', () => {
      if (CLOUD && currentCloudUser) CLOUD.pushStateNow(currentCloudUser.id, state);
    });
    window.addEventListener('pagehide', () => {
      if (CLOUD && currentCloudUser) CLOUD.flushPending();
    });
    document.addEventListener('visibilitychange', async () => {
      if (!document.hidden && CLOUD && currentCloudUser) {
        const isDirty = CLOUD.hasPendingFor ? CLOUD.hasPendingFor(currentCloudUser.id) : CLOUD.hasPending();
        const pulled = await CLOUD.pullState(currentCloudUser.id);
        if (pulled.authError) {
          currentCloudUser = null;
          showToast(isAr() ? '🔒 انتهت صلاحية الجلسة — أعد تسجيل الدخول' : '🔒 Session expired — sign in again');
          showAuthOverlay('login');
          return;
        }
        if (pulled.ok && pulled.state && typeof pulled.state === 'object' && Object.keys(pulled.state).length > 0) {
          if (SEC && SEC.mergeStatesSafe) {
            const { merged, conflictDetected } = SEC.mergeStatesSafe(state, pulled.state, pulled.updatedAt);
            if (conflictDetected || isDirty) {
              try { localStorage.setItem(activeStorageKey(), JSON.stringify(merged)); } catch {}
              state = loadState();
              if (isDirty) await CLOUD.pushStateNow(currentCloudUser.id, state);
              renderAll();
            }
          }
        } else if (isDirty) {
          await CLOUD.pushStateNow(currentCloudUser.id, state);
        }
      }
    });
  }

  // ---------- PWA Install Prompt ----------
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredPrompt = e;
    const btn = document.getElementById('btn-install-pwa');
    btn.style.display = 'inline-flex';
    btn.onclick = () => { deferredPrompt.prompt(); deferredPrompt = null; btn.style.display = 'none'; };
  });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // ---------- Init ----------
  const yr = String(new Date().getFullYear());
  document.getElementById('copyright-year').textContent = yr;
  const fYr = document.getElementById('footer-year'); if (fYr) fYr.textContent = yr;
  document.getElementById('task-due').value = toLocalISO();
  document.getElementById('exp-date').value = toLocalISO();
  document.getElementById('journal-date').value = toLocalISO();
  document.getElementById('schedule-date').value = toLocalISO();
  document.getElementById('history-date-picker').value = toLocalISO();
  document.getElementById('cd-date').value = addDays(toLocalISO(), 7);
  bindEvents();
  document.getElementById('btn-toggle-glass')?.addEventListener('click', () => {
    state.settings.liquidGlass = state.settings.liquidGlass === false ? true : false;
    applyLiquidGlass(); saveState();
    showToast(state.settings.liquidGlass ? (isAr() ? '🧊 تم تفعيل Liquid Glass!' : '🧊 Liquid Glass ON') : (isAr() ? 'تم إيقاف Liquid Glass' : 'Liquid Glass OFF'));
  });
  document.getElementById('set-liquid-glass')?.addEventListener('change', (e) => {
    state.settings.liquidGlass = e.target.checked; applyLiquidGlass(); saveState();
  });
  document.getElementById('set-glass-blur')?.addEventListener('input', (e) => {
    state.settings.glassBlur = Number(e.target.value) || 20; applyLiquidGlass();
  });
  if (EMOJI) EMOJI.bindEvents({ ar: isAr, toast: showToast });
  // Global GitHub-style footer links handler
  document.getElementById('btn-close-legal')?.addEventListener('click', () => closeModal('legal-modal'));
  document.getElementById('stg-footer')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-legal]');
    if (!btn) return;
    const type = btn.dataset.legal;
    if (type === 'docs') { openModal('help-modal'); return; }
    if (type === 'data') { openSettingsModal(); return; }
    const ar = isAr();
    const titleEl = document.getElementById('legal-modal-title');
    const bodyEl = document.getElementById('legal-modal-body');
    const online = navigator.onLine;
    const kb = (() => {
      try {
        let b = 0;
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i); b += (k.length + (localStorage.getItem(k) || '').length) * 2;
        }
        return (b / 1024).toFixed(1);
      } catch { return '0'; }
    })();
    const map = {
      terms: {
        t: ar ? '📜 شروط الاستخدام (Terms)' : '📜 Terms of Use',
        b: ar
          ? '<p>تطبيق <strong>Step to Grow — قَدَم</strong> متاح للاستخدام الشخصي والتعليمي مجاناً بالكامل.</p><p>أنت مسؤول عن بياناتك ونسخك الاحتياطية (JSON)، والمحتوى التعليمي الخارجي يخضع لسياسات منصاته الأصلية.</p>'
          : '<p><strong>Step to Grow — Qadam</strong> is free for personal and educational use.</p><p>You remain responsible for your local backups (JSON). External course links follow their respective platform terms.</p>',
      },
      privacy: {
        t: ar ? '🔒 سياسة الخصوصية (Privacy)' : '🔒 Privacy Policy',
        b: ar
          ? '<p>نحترم خصوصيتك 100%: <strong>لا نبيع بياناتك</strong> ولا نعرض أي إعلانات أو تتبّع خارجي.</p><p>بياناتك تُحفظ محلياً على جهازك (<code>localStorage</code>)، وفي حال سجّلت دخولك السحابي تُخزّن بشكل خاص بك وحدك عبر <strong>Supabase RLS</strong>.</p>'
          : '<p>We respect your privacy: <strong>we never sell your data</strong> and run zero ads or trackers.</p><p>Data is stored locally on your device, and if you sign in, synced privately under <strong>Supabase Row Level Security (RLS)</strong>.</p>',
      },
      security: {
        t: ar ? '🛡️ الأمان (Security)' : '🛡️ Security Overview',
        b: ar
          ? '<p>• عزل كامل لبيانات كل حساب عبر سياسات <strong>RLS</strong> على Supabase.</p><p>• إمكانية تفعيل <strong>قفل PIN</strong> محلي لحماية التطبيق على جهازك.</p><p>• لا نطلب أو نخزّن أي مفاتيح سرية داخل المتصفح.</p>'
          : '<p>• Per-user data isolation powered by <strong>Supabase RLS</strong>.</p><p>• Optional local <strong>PIN lock</strong> for device privacy.</p><p>• Zero private/service keys exposed client-side.</p>',
      },
      status: {
        t: ar ? '🟢 حالة النظام (Status)' : '🟢 System Status',
        b: `<p>🌐 <strong>${ar ? 'الاتصال:' : 'Network:'}</strong> ${online ? (ar ? 'متصل ✅' : 'Online ✅') : (ar ? 'أوفلاين 📴' : 'Offline 📴')}</p>
            <p>☁️ <strong>Supabase:</strong> ${CLOUD && CLOUD.isAvailable() ? (currentCloudUser ? (ar ? 'مسجّل ومتصل ✅' : 'Signed in ✅') : (ar ? 'جاهز للاتصال 🟡' : 'Ready 🟡')) : (ar ? 'وضع محلي فقط' : 'Local only')}</p>
            <p>💾 <strong>${ar ? 'التخزين المحلي:' : 'Local Storage:'}</strong> ${kb} KB</p>`,
      },
      about: {
        t: ar ? '✨ عن Step to Grow — قَدَم' : '✨ About Step to Grow — Qadam',
        b: ar
          ? '<p>منصة شخصية شاملة لإدارة يومك: الصلاة والأذكار، المهام، العادات، التركيز، الميزانية والتوفير، الروتين، والأكاديمية وخرائط الطريق — مجانية بالكامل وبدون إعلانات.</p><p>تطوير: <strong>Ali Mohamed</strong></p>'
          : '<p>An all-in-one personal growth workspace covering Prayer, Tasks, Habits, Focus, Finance, Routines, and A–Z Roadmaps — free and ad-free.</p><p>Created by <strong>Ali Mohamed</strong></p>',
      },
    };
    const item = map[type];
    if (!item || !titleEl || !bodyEl) return;
    titleEl.textContent = item.t;
    bodyEl.innerHTML = item.b;
    openModal('legal-modal');
  });
  if (TURBO) {
    TURBO.bindEvents({
      getState: () => state,
      save: saveState,
      renderAll,
      toast: showToast,
      ar: isAr,
      onAddWater: () => { const d = toLocalISO(); state.waterLogs[d] = (state.waterLogs[d] || 0) + 1; saveState(); renderAll(); showToast(isAr() ? '💧 +1 كوب ماء!' : '💧 +1 cup of water'); },
      onOpenQuickExp: () => openModal('quick-expense-modal'),
      onOpenEmoji: () => { if (EMOJI) EMOJI.open({ ar: isAr() }); },
      onOpenZen: () => { renderPomoUI(); openModal('zen-overlay'); },
      onGoTasks: () => { switchView('tasks'); document.getElementById('task-title')?.focus(); },
      onStartPomo: () => { switchView('pomodoro'); if (!pomo.running) startPausePomo(); },
      getMoney: () => money,
      getMonthKey: () => selectedMonth,
    });
    TURBO.startEyeBreakWatcher(() => state, () => pomo.running, showToast, isAr);
  }
  if (NEXT) {
    NEXT.bindEvents({
      getState: () => state,
      save: saveState,
      renderAll,
      toast: showToast,
      ar: isAr,
      getTimings: getAdjustedTimings,
      getScheduleDate: () => document.getElementById('schedule-date').value || toLocalISO(),
      renderSchedule,
    });
  }
  if (FINPRO) {
    FINPRO.bindEvents({
      getState: () => state,
      save: saveState,
      renderExpenses,
      toast: showToast,
      ar: isAr,
      getMoney: () => money,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'finpro'); },
    });
  }
  if (FAITH) {
    FAITH.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'faith'); },
    });
  }
  if (APEX) {
    APEX.bindEvents({
      getState: () => state,
      save: saveState,
      renderAll,
      toast: showToast,
      ar: isAr,
      onRestoreState: (obj) => {
        try { localStorage.setItem(activeStorageKey(), JSON.stringify(obj)); } catch {}
        state = loadState(); saveState(); closeModal('settings-modal'); renderAll();
      },
    });
  }
  if (STUDIO) {
    STUDIO.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      getMoney: () => money,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'studio'); },
      renderProHub: () => { if (SKY) SKY.renderHub({ state, money, allCats: allCategories(), ar: isAr(), scoreFn: computeDailyScore }); },
      renderWellness: renderWellnessView,
    });
  }
  if (SCHOLAR) {
    SCHOLAR.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      renderProHub: () => { if (SKY) SKY.renderHub({ state, money, allCats: allCategories(), ar: isAr(), scoreFn: computeDailyScore }); },
      renderWellness: renderWellnessView,
      renderStudy: renderPomoUI,
      onRestoreState: (obj) => {
        try { localStorage.setItem(activeStorageKey(), JSON.stringify(obj)); } catch {}
        state = loadState(); saveState(); renderAll();
      },
    });
  }
  if (P610) {
    P610.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      getMoney: () => money,
      getAllCats: () => allCategories(),
      onApplyPreset: (f, s, l) => {
        state.settings.pomo.focus = f;
        state.settings.pomo.short = s;
        state.settings.pomo.long = l;
        clearInterval(pomo.timerId); pomo.timerId = null; pomo.running = false;
        pomo.mode = 'focus'; pomo.remainingSec = getModeDurSec('focus');
        saveState(); renderPomoUI();
      },
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'p610'); },
      renderProHub: () => { if (SKY) SKY.renderHub({ state, money, allCats: allCategories(), ar: isAr(), scoreFn: computeDailyScore }); },
      renderHeader,
    });
  }
  if (P1115) {
    P1115.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'p1115'); },
      renderProHub: () => { if (SKY) SKY.renderHub({ state, money, allCats: allCategories(), ar: isAr(), scoreFn: computeDailyScore }); },
    });
  }
  if (P1620) {
    P1620.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'p1620'); },
      renderProHub: () => { if (SKY) SKY.renderHub({ state, money, allCats: allCategories(), ar: isAr(), scoreFn: computeDailyScore }); },
    });
  }
  if (V2) {
    V2.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
    });
  }
  if (PROD) {
    PROD.bindEvents({
      getState: () => state,
      save: saveState,
      renderAll,
      toast: showToast,
      ar: isAr,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'prod'); },
    });
  }
  if (GROWTH) {
    GROWTH.bindEvents({
      getState: () => state,
      save: saveState,
      renderAll,
      toast: showToast,
      ar: isAr,
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'growth'); },
    });
  }
  if (ESS) ESS.setupOfflineBanner(isAr);
  if (SKY) SKY.bindEvents({
    getState: () => state,
    save: saveState,
    renderAll,
    toast: showToast,
    ar: isAr,
    getMoney: () => money,
    getAllCats: () => allCategories(),
    scoreFn: computeDailyScore,
    onJumpView: (v) => switchView(v),
  });
  if (ACADEMY) {
    ACADEMY.bindEvents({
      getState: () => state,
      save: saveState,
      toast: showToast,
      ar: isAr,
      onAddTask: (title) => {
        state.tasks.unshift({ id: uid(), title: `📚 ${title}`, priority: 'medium', due: toLocalISO(), tag: 'learning', done: false, status: 'todo' });
        saveState(); renderHeader();
      },
      onAwardGold: (amt) => { if (SKY) SKY.awardGold(state, amt, 'academy'); },
    });
    ACADEMY.syncCatalog(state, false, showToast, isAr()).then((updated) => {
      if (updated && currentView === 'academy') ACADEMY.renderView({ state, ar: isAr() });
    });
  }
  importChallengeFromHash();
  applyLanguage();
  applyTheme(state.settings.theme);
  updateAmbientUI();
  initBgParticles();
  tickBg();

  (async () => {
    if (CLOUD && CLOUD.isAvailable()) {
      if (CLOUD.onPasswordRecovery) {
        CLOUD.onPasswordRecovery(() => {
          document.getElementById('recovery-status-msg')?.classList.add('hidden');
          openModal('recovery-pw-modal');
        });
      }
      const cu = await CLOUD.getSessionUser(true);
      if (cu) {
        currentCloudUser = cu;
        await enterAppForCurrentUser(false, true);
        return;
      }
    }
    // SECURITY: Do not auto-authenticate legacy local password sessions.
    // All legacy local data remains safely preserved and migrates upon Supabase Auth sign-in.
    if (AUTH && AUTH.getCurrentUser()) {
      AUTH.logout();
      showAuthOverlay('signup');
      showToast(isAr() ? '🔒 لحماية حسابك، يرجى تسجيل الدخول عبر Supabase (بياناتك المحلية محفوظة بالكامل).' : '🔒 Please sign in with Supabase Auth (your legacy local data is safely preserved).');
    } else {
      let isGuest = false;
      try { isGuest = localStorage.getItem('stg_guest_v1') === '1'; } catch {}
      if (isGuest) {
        await enterAppForCurrentUser(false, false);
      } else {
        showAuthOverlay();
      }
    }
  })();

  let lastDay = toLocalISO();
  setInterval(() => {
    const td = toLocalISO();
    if (td !== lastDay) { lastDay = td; historySelectedDate = td; fetchPrayerTimes(false); renderAll(); }
    else renderPrayerCountdownTick();
  }, 1000);
})();
