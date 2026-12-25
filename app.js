(() => {
  'use strict';

  const STORAGE_KEY = 'yawmi_dashboard_v2';
  const LEGACY_KEY = 'yawmi_dashboard_v1';
  const DEFAULT_PLAYLIST_ID = 'PLJEObnngeJJg';
  const QURAN_TOTAL_PAGES = 604;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 106;

  // ---------- Full Arabic / English Dictionary ----------
  const I18N = {
    ar: {
      doc_title: 'يومي — داشبورد الحياة اليومية',
      brand_name: 'يومي',
      brand_sub: 'حياتك ومذاكرتك وميزانيتك',
      nav_overview: 'نظرة عامة',
      nav_prayer: 'الصلاة والورد',
      nav_tasks: 'المهام',
      nav_habits: 'العادات',
      nav_pomodoro: 'المذاكرة والتركيز',
      nav_expenses: 'المصاريف والتوفير',
      nav_journal: 'المفكرة والعدّادات',
      mob_home: 'الرئيسية', mob_prayer: 'الصلاة', mob_tasks: 'المهام',
      mob_study: 'مذاكرة', mob_exp: 'مصاريف', mob_journal: 'مفكرة',
      saved_local: 'محفوظ محلياً',
      btn_themes: '🎨 الثيمات',
      btn_quick_expense: '+ مصروف سريع',
      demo_load: 'جرّب ببيانات تجريبية',
      demo_reload: 'بيانات تجريبية',
      next_prayer: 'الصلاة القادمة',
      btn_track_prayers: 'تتبع الصلوات ←',
      water_title: '💧 شرب المية اليوم',
      cups: 'كوبايات',
      kpi_tasks: 'مهام اليوم',
      kpi_worship_habits: 'الصلوات والعادات',
      kpi_today_exp: 'مصروف اليوم',
      kpi_savings_left: 'المتبقي للتحويش',
      kpi_today_total: 'إجمالي اليوم',
      kpi_month_total: 'إجمالي الشهر',
      kpi_top_cat: 'أكتر فئة صرف',
      kpi_nospend: 'أيام بدون مصاريف',
      ov_top_tasks: 'أهم مهام اليوم',
      view_all: 'عرض الكل ←',
      ov_quick_focus: 'مذاكرة وتركيز سريع',
      open_player_timer: 'المشغّل والمؤقت ←',
      ov_quick_prayers: 'صلوات اليوم السريعة',
      wird_adhkar: 'الورد والأذكار ←',
      ov_habits: 'عادات اليوم',
      manage_habits: 'إدارة العادات ←',
      ov_top_spending: 'أكتر حاجة بتصرف عليها',
      details: 'التفاصيل ←',
      ov_savings_jars: 'حصّالات التوفير',
      manage_savings: 'إدارة التحويش ←',
      ph_new_task: 'اكتب مهمة جديدة...',
      prio_high: 'عالية', prio_medium: 'متوسطة', prio_low: 'منخفضة',
      prio_high_full: 'أولوية عالية', prio_medium_full: 'أولوية متوسطة', prio_low_full: 'أولوية منخفضة',
      add: 'إضافة', add_plus: '+ إضافة', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق', confirm: 'تأكيد',
      clear: 'مسح', reset: 'تصفير', update: 'تحديث', disable: 'إيقاف',
      today_timings: 'مواقيت اليوم',
      refresh_timings: '🔄 تحديث المواقيت',
      city_settings: '⚙️ المدينة وطريقة الحساب',
      lbl_gov: 'المحافظة (مصر)', custom_city: 'مدينة أخرى (يدوي)',
      lbl_city: 'المدينة / المحافظة', lbl_country: 'الدولة', lbl_method: 'طريقة الحساب',
      method_5: 'الهيئة المصرية العامة للمساحة', method_4: 'أم القرى (مكة المكرمة)',
      method_3: 'رابطة العالم الإسلامي', method_8: 'الخليج / دبي',
      method_2: 'أمريكا الشمالية (ISNA)', method_1: 'كراتشي',
      lbl_alert_min: 'تنبيه قبل الأذان بـ (دقائق)', lbl_offset_min: 'تعديل يدوي لفارق الدقائق',
      save_fetch: 'حفظ وجلب المواقيت',
      prayer_week_title: 'تتبع الصلوات (آخر 7 أيام)',
      week_commit: 'التزام الأسبوع:',
      quran_title: '📖 الورد اليومي للقرآن',
      pages_today: 'صفحة اليوم',
      juz_btn: 'جزء (20 ص)',
      khatmah_total: 'إجمالي الختمة الحالية:',
      daily_target: 'هدفي اليومي:',
      new_khatmah: 'بدء ختمة جديدة',
      khatmah_pct: 'من الختمة',
      tasbeeh_title: '📿 السبحة الإلكترونية',
      open_target: 'مفتوح',
      target_lbl: 'الهدف:',
      tasbeeh_total_lbl: 'إجمالي تسبيحاتك المحفوظة:',
      adhkar_title: 'أذكار الصباح والمساء',
      adhkar_morning: 'أذكار الصباح', adhkar_evening: 'أذكار المساء',
      reset_adhkar: 'تصفير عدّاد الأذكار لليوم',
      ph_task_full: 'إيه المهمة اللي عايز تنجزها؟',
      ph_tag: 'تصنيف (شغل/شخصي)',
      add_task: '+ إضافة مهمة',
      filter_all: 'الكل', filter_today: 'اليوم', filter_active: 'قيد التنفيذ',
      filter_done: 'مكتملة', filter_high: 'عالية فقط',
      clear_done: 'مسح المكتملة',
      ph_habit: 'اسم العادة اليومية (مثلاً: قراءة 15 دقيقة)',
      add_habit: '+ إضافة عادة',
      habits_empty: 'مفيش عادات مضافة لسه — ابدأ بعادة واحدة بسيطة!',
      mode_focus: 'تركيز', mode_short: 'راحة قصيرة', mode_long: 'راحة طويلة',
      lbl_subject: 'المادة / المجال:', lbl_linked_task: 'المهمة المرتبطة:',
      no_linked_task: '— بدون ربط بمهمة —',
      btn_start: 'ابدأ', btn_pause: 'إيقاف مؤقت', btn_stop_short: 'إيقاف',
      reset_btn: 'إعادة', skip_btn: 'تخطي',
      yt_auto_lbl: 'تشغيل قائمة اليوتيوب تلقائياً مع المذاكرة وإيقافها في الراحة',
      pomo_sound_lbl: 'صوت تنبيه عند انتهاء الجلسة',
      yt_title: '🎵 قائمة المذاكرة (YouTube)', yt_open: 'فتح في يوتيوب ↗',
      yt_file_title: 'لتشغيل يوتيوب بدون الخطأ 153',
      yt_file_desc: 'متصفحات الويب بتمنع تضمين يوتيوب عند فتح الملف مباشرة من file://. شغّل الداشبورد من ملف Start-Yawmi.bat وهتشتغل القائمة جوه الصفحة تلقائياً!',
      yt_open_now: 'افتح القائمة في يوتيوب الآن ↗',
      yt_helper: 'شغّل الداشبورد من Start-Yawmi.bat لتعمل القائمة تلقائياً بدون الخطأ 153.',
      yt_helper_http: 'القائمة مدمجة عبر السيرفر المحلي وجاهزة للتشغيل التلقائي مع المؤقت ✅',
      ph_yt_url: 'رابط أو ID قائمة يوتيوب',
      ambient_title: '🌧 أصوات تركيز بدون نت',
      amb_off: 'إيقاف', amb_rain: '🌧 مطر هادي', amb_brown: '🌊 ضوضاء دافئة', amb_wind: '🍃 هواء/موج',
      volume: 'مستوى الصوت',
      study_week_title: 'إحصائيات المذاكرة الأسبوعية',
      sessions_today: 'جلسات اليوم', minutes_today: 'دقايق اليوم', sessions_total: 'إجمالي الجلسات',
      subjects_title: 'مواد المذاكرة', ph_subject: 'أضف مادة (برمجة، فيزياء...)',
      timer_durations: 'إعدادات مدد المؤقت',
      dur_focus: 'تركيز (د)', dur_short: 'راحة قصيرة', dur_long: 'راحة طويلة',
      export_csv: 'تصدير CSV (Excel)',
      add_exp_title: 'تسجيل مصروف في ثواني',
      amount: 'المبلغ', category: 'الفئة', note: 'ملاحظة', note_opt: 'ملاحظة (اختياري)',
      ph_exp_note: 'غداء، مواصلات، قهوة', date: 'التاريخ', action: 'إجراء',
      log_expense: '+ تسجيل المصروف', save_edit: 'حفظ التعديل', cancel_edit: 'إلغاء التعديل',
      budget_plan_title: 'خطة الميزانية والتوفير الشهري',
      savings_mechanism: 'آلية التحويش',
      monthly_income: 'الدخل الشهري', savings_target_lbl: 'هدف التحويش الشهري',
      fixed: 'مبلغ', quick_rule: 'قاعدة سريعة:', save_plan: 'حفظ خطة الشهر',
      six_month_title: 'مقارنة آخر 6 شهور (المصاريف مقابل التوفير المتوقع)',
      legend_exp: 'المصاريف', legend_save: 'التوفير المتوقع',
      donut_title: 'توزيع المصاريف حسب الفئة',
      goals_title: 'حصّالات وأهداف التوفير', new_goal: '+ هدف جديد',
      goal_name: 'اسم الهدف', goal_target: 'المبلغ المطلوب', goal_saved: 'محوّش حالياً', icon: 'أيقونة',
      bills_title: '🧾 الفواتير والاشتراكات الثابتة الشهرية', new_bill: '+ فاتورة ثابتة',
      bill_name: 'اسم الفاتورة', bill_day: 'يوم الاستحقاق',
      history_title: 'سجل مصاريف الشهر', ph_search: 'ابحث بملاحظة أو مبلغ...',
      expenses_empty: 'مفيش مصاريف مسجلة في الشهر ده لسه.',
      journal_title: '📝 مفكرة وتقييم اليوم',
      mood_lbl: 'مزاجك / طاقتك النهارده',
      mood_fire: '🔥 حماس', mood_happy: '😄 مبسوط', mood_good: '🙂 تمام', mood_ok: '😐 عادي', mood_tired: '😓 مضغوط',
      win_lbl: 'أهم حاجة أنجزتها النهارده', tomorrow_lbl: 'ملاحظة / خطة لبكرة',
      save_journal: 'حفظ تقييم اليوم',
      countdowns_title: '⏳ العدّادات التنازلية المهمة',
      cd_title_lbl: 'الحدث / الهدف', add_cd: '+ إضافة عدّاد',
      journal_archive_title: 'أرشيف المفكرة (آخر التدوينات)',
      settings_title: 'الإعدادات واللغة والثيمات',
      lbl_lang: 'اللغة / Language', lbl_currency: 'العملة',
      choose_theme: 'اختر الثيم',
      lbl_budget_alert: 'تنبيه الميزانية (%)', lbl_water_target: 'هدف المية (كوبايات)',
      save_settings: 'حفظ الإعدادات',
      pin_settings_title: 'قفل الخصوصية (PIN)',
      pin_on: 'القفل مفعّل حالياً ✅', pin_off: 'القفل غير مفعّل حالياً.',
      ph_pin: '4 أرقام جديدة', enable_pin: 'تفعيل / تغيير',
      backup_title: 'النسخ الاحتياطي (محلي)',
      export_json: 'تصدير نسخة (JSON)', import_json: 'استرجاع نسخة (JSON)',
      reset_all: 'مسح كل البيانات',
      quick_exp_title: 'إضافة مصروف سريع',
      cmd_title: '⚡ أوامر وانتقال سريع (Ctrl+K)', ph_cmd: 'اكتب اسم صفحة أو إجراء...',
      pin_title: 'داشبورد يومي مقفول', pin_sub: 'أدخل الرقم السري المكوّن من 4 أرقام',
      pin_wrong: 'الرقم السري غير صحيح',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      days: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      today_word: 'اليوم', am: 'ص', pm: 'م',
      prayers: { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' },
      cats: {
        food: 'أكل وشرب', transport: 'مواصلات', bills: 'فواتير والتزامات', shopping: 'تسوق ولبس',
        health: 'صحة وأدوية', fun: 'خروجات وترفيه', edu: 'تعليم وكورسات', other: 'أخرى',
      },
      themes: {
        light: 'فاتح كلاسيكي', dark: 'داكن ليلي', emerald: 'زمردي هادي',
        warm: 'دافئ / ورقي', ocean: 'أزرق محيطي', amoled: 'أسود AMOLED',
      },
      all_cats: 'كل الفئات',
      total_word: 'الإجمالي',
      done_word: 'تمت ✓', next_word: 'القادمة', log_word: 'سجّلها',
      paid_word: 'مدفوعة ✓', pay_bill_btn: 'سجّلها كمصروف',
      deposit_btn: '+ إيداع', withdraw_btn: '- سحب',
      transfer_btn: 'تحويل للتحويش',
      completed_pct: '% منجز',
      no_tasks_ov: 'مفيش مهام لسه — أضف أول مهمة فوق ✨',
      no_tasks_list: 'لا توجد مهام في هذا القسم.',
      no_habits_ov: 'مفيش عادات مضافة لسه.',
      no_exp_ov: 'مفيش مصاريف مسجلة الشهر ده لسه.',
      no_goals_ov: 'اعمل أول حصّالة توفير من صفحة المصاريف.',
      no_goals_list: 'مفيش أهداف تحويش لسه — اعمل أول حصّالة!',
      no_bills: 'سجّل فواتيرك الثابتة (نت، إيجار، جيم، اشتراكات) عشان يفكرك بيها كل شهر.',
      no_study: 'ابدأ أول جلسة مذاكرة عشان تظهر إحصائيات الأسبوع هنا.',
      no_journal: 'مفيش تدوينات لسه — اكتب تقييمك لليوم واحفظه.',
      no_cd: 'مفيش عدّادات مضافة لسه.',
      hrs: 'ساعة', min_s: 'د', day_s: 'يوم',
      of: 'من', left_word: 'متبقي:',
      income_word: 'الدخل', savings_word: 'التحويش', spendable_word: 'متاح للصرف',
    },
    en: {
      doc_title: 'Yawmi — Personal Daily Dashboard',
      brand_name: 'Yawmi',
      brand_sub: 'Life, Study & Budget',
      nav_overview: 'Overview',
      nav_prayer: 'Prayer & Adhkar',
      nav_tasks: 'Tasks',
      nav_habits: 'Habits',
      nav_pomodoro: 'Study & Focus',
      nav_expenses: 'Expenses & Savings',
      nav_journal: 'Journal & Timers',
      mob_home: 'Home', mob_prayer: 'Prayer', mob_tasks: 'Tasks',
      mob_study: 'Study', mob_exp: 'Budget', mob_journal: 'Journal',
      saved_local: 'Saved locally',
      btn_themes: '🎨 Themes',
      btn_quick_expense: '+ Quick Expense',
      demo_load: 'Load Demo Data',
      demo_reload: 'Demo Data',
      next_prayer: 'Next Prayer',
      btn_track_prayers: 'Track Prayers →',
      water_title: '💧 Water Intake Today',
      cups: 'cups',
      kpi_tasks: 'Today Tasks',
      kpi_worship_habits: 'Prayers & Habits',
      kpi_today_exp: 'Spent Today',
      kpi_savings_left: 'Projected Savings',
      kpi_today_total: 'Today Total',
      kpi_month_total: 'Month Total',
      kpi_top_cat: 'Top Category',
      kpi_nospend: 'No-Spend Days',
      ov_top_tasks: 'Priority Tasks',
      view_all: 'View all →',
      ov_quick_focus: 'Quick Focus Session',
      open_player_timer: 'Open Player →',
      ov_quick_prayers: 'Today’s Prayers',
      wird_adhkar: 'Wird & Adhkar →',
      ov_habits: 'Daily Habits',
      manage_habits: 'Manage →',
      ov_top_spending: 'Top Spending Categories',
      details: 'Details →',
      ov_savings_jars: 'Savings Jars',
      manage_savings: 'Manage →',
      ph_new_task: 'Add a new task...',
      prio_high: 'High', prio_medium: 'Medium', prio_low: 'Low',
      prio_high_full: 'High Priority', prio_medium_full: 'Medium Priority', prio_low_full: 'Low Priority',
      add: 'Add', add_plus: '+ Add', save: 'Save', cancel: 'Cancel', close: 'Close', confirm: 'Confirm',
      clear: 'Clear', reset: 'Reset', update: 'Update', disable: 'Disable',
      today_timings: 'Today’s Timings',
      refresh_timings: '🔄 Refresh Timings',
      city_settings: '⚙️ City & Method',
      lbl_gov: 'Governorate (Egypt)', custom_city: 'Other city (custom)',
      lbl_city: 'City / Governorate', lbl_country: 'Country', lbl_method: 'Calculation Method',
      method_5: 'Egyptian General Authority of Survey', method_4: 'Umm Al-Qura (Makkah)',
      method_3: 'Muslim World League', method_8: 'Gulf Region',
      method_2: 'ISNA (North America)', method_1: 'Karachi',
      lbl_alert_min: 'Alert before Adhan (min)', lbl_offset_min: 'Manual minute offset',
      save_fetch: 'Save & Fetch',
      prayer_week_title: 'Prayer Tracker (Last 7 Days)',
      week_commit: 'Weekly rate:',
      quran_title: '📖 Daily Quran Reading',
      pages_today: 'pages today',
      juz_btn: '1 Juz (20p)',
      khatmah_total: 'Current Khatmah:',
      daily_target: 'Daily target:',
      new_khatmah: 'Start New Khatmah',
      khatmah_pct: 'of Khatmah',
      tasbeeh_title: '📿 Digital Tasbeeh',
      open_target: 'Open',
      target_lbl: 'Target:',
      tasbeeh_total_lbl: 'Total saved tasbeeh:',
      adhkar_title: 'Morning & Evening Adhkar',
      adhkar_morning: 'Morning', adhkar_evening: 'Evening',
      reset_adhkar: 'Reset today’s Adhkar',
      ph_task_full: 'What do you want to get done?',
      ph_tag: 'Tag (work/personal)',
      add_task: '+ Add Task',
      filter_all: 'All', filter_today: 'Today', filter_active: 'Active',
      filter_done: 'Completed', filter_high: 'High Only',
      clear_done: 'Clear Done',
      ph_habit: 'Habit name (e.g., Read 15 min)',
      add_habit: '+ Add Habit',
      habits_empty: 'No habits yet — start with one small daily habit!',
      mode_focus: 'Focus', mode_short: 'Short Break', mode_long: 'Long Break',
      lbl_subject: 'Subject:', lbl_linked_task: 'Linked Task:',
      no_linked_task: '— No linked task —',
      btn_start: 'Start', btn_pause: 'Pause', btn_stop_short: 'Pause',
      reset_btn: 'Reset', skip_btn: 'Skip',
      yt_auto_lbl: 'Auto-play YouTube playlist on Focus & pause on break',
      pomo_sound_lbl: 'Play chime sound when session finishes',
      yt_title: '🎵 Study Playlist (YouTube)', yt_open: 'Open on YouTube ↗',
      yt_file_title: 'Play YouTube without Error 153',
      yt_file_desc: 'Browsers block YouTube embeds from local file:// URLs. Launch the app via Start-Yawmi.bat and your playlist will play inside this card!',
      yt_open_now: 'Open Playlist on YouTube ↗',
      yt_helper: 'Launch via Start-Yawmi.bat to play embedded YouTube without Error 153.',
      yt_helper_http: 'Embedded via local server — ready for auto-play with Pomodoro ✅',
      ph_yt_url: 'YouTube playlist URL or ID',
      ambient_title: '🌧 Offline Focus Sounds',
      amb_off: 'Off', amb_rain: '🌧 Soft Rain', amb_brown: '🌊 Warm Noise', amb_wind: '🍃 Wind / Waves',
      volume: 'Volume',
      study_week_title: 'Weekly Study Stats',
      sessions_today: 'Sessions Today', minutes_today: 'Minutes Today', sessions_total: 'Total Sessions',
      subjects_title: 'Study Subjects', ph_subject: 'Add subject (Code, Physics...)',
      timer_durations: 'Timer Durations',
      dur_focus: 'Focus (m)', dur_short: 'Short Break', dur_long: 'Long Break',
      export_csv: 'Export CSV (Excel)',
      add_exp_title: 'Quick Add Expense',
      amount: 'Amount', category: 'Category', note: 'Note', note_opt: 'Note (optional)',
      ph_exp_note: 'Lunch, commute, coffee', date: 'Date', action: 'Action',
      log_expense: '+ Add Expense', save_edit: 'Save Changes', cancel_edit: 'Cancel Edit',
      budget_plan_title: 'Monthly Budget & Savings Plan',
      savings_mechanism: 'Savings Rule',
      monthly_income: 'Monthly Income', savings_target_lbl: 'Monthly Savings Goal',
      fixed: 'Fixed', quick_rule: 'Quick rule:', save_plan: 'Save Plan',
      six_month_title: 'Last 6 Months (Expenses vs Projected Savings)',
      legend_exp: 'Expenses', legend_save: 'Projected Savings',
      donut_title: 'Spending by Category',
      goals_title: 'Savings Jars & Goals', new_goal: '+ New Goal',
      goal_name: 'Goal name', goal_target: 'Target amount', goal_saved: 'Saved so far', icon: 'Icon',
      bills_title: '🧾 Recurring Monthly Bills', new_bill: '+ Recurring Bill',
      bill_name: 'Bill name', bill_day: 'Due day',
      history_title: 'Monthly Expense History', ph_search: 'Search note or amount...',
      expenses_empty: 'No expenses recorded this month yet.',
      journal_title: '📝 Daily Reflection Journal',
      mood_lbl: 'Mood / Energy Today',
      mood_fire: '🔥 Motivated', mood_happy: '😄 Happy', mood_good: '🙂 Good', mood_ok: '😐 Okay', mood_tired: '😓 Stressed',
      win_lbl: 'Biggest win today', tomorrow_lbl: 'Note / plan for tomorrow',
      save_journal: 'Save Entry',
      countdowns_title: '⏳ Important Countdowns',
      cd_title_lbl: 'Event / Goal', add_cd: '+ Add Countdown',
      journal_archive_title: 'Journal Archive',
      settings_title: 'Settings, Language & Themes',
      lbl_lang: 'Language / اللغة', lbl_currency: 'Currency',
      choose_theme: 'Choose Theme',
      lbl_budget_alert: 'Budget Alert (%)', lbl_water_target: 'Water Goal (cups)',
      save_settings: 'Save Settings',
      pin_settings_title: 'Privacy Lock (PIN)',
      pin_on: 'PIN lock is enabled ✅', pin_off: 'PIN lock is disabled.',
      ph_pin: '4-digit PIN', enable_pin: 'Enable / Change',
      backup_title: 'Backup & Restore (Local)',
      export_json: 'Export Backup (JSON)', import_json: 'Restore Backup (JSON)',
      reset_all: 'Clear All Data',
      quick_exp_title: 'Quick Add Expense',
      cmd_title: '⚡ Quick Commands (Ctrl+K)', ph_cmd: 'Search page or action...',
      pin_title: 'Yawmi is Locked', pin_sub: 'Enter your 4-digit PIN',
      pin_wrong: 'Incorrect PIN',
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      today_word: 'Today', am: 'AM', pm: 'PM',
      prayers: { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' },
      cats: {
        food: 'Food & Drinks', transport: 'Transport', bills: 'Bills & Rent', shopping: 'Shopping',
        health: 'Health', fun: 'Fun & Outings', edu: 'Education', other: 'Other',
      },
      themes: {
        light: 'Classic Light', dark: 'Midnight Dark', emerald: 'Calm Emerald',
        warm: 'Warm Paper', ocean: 'Ocean Blue', amoled: 'AMOLED Black',
      },
      all_cats: 'All Categories',
      total_word: 'Total',
      done_word: 'Done ✓', next_word: 'Next', log_word: 'Mark',
      paid_word: 'Paid ✓', pay_bill_btn: 'Log Expense',
      deposit_btn: '+ Deposit', withdraw_btn: '- Withdraw',
      transfer_btn: 'Transfer Surplus',
      completed_pct: '% done',
      no_tasks_ov: 'No tasks yet — add your first task above ✨',
      no_tasks_list: 'No tasks in this filter.',
      no_habits_ov: 'No habits added yet.',
      no_exp_ov: 'No expenses logged this month yet.',
      no_goals_ov: 'Create your first savings jar in Expenses.',
      no_goals_list: 'No savings goals yet — create your first jar!',
      no_bills: 'Add recurring bills (internet, rent, gym) for monthly reminders.',
      no_study: 'Complete your first focus session to see weekly study stats.',
      no_journal: 'No journal entries yet — write your daily reflection.',
      no_cd: 'No countdowns added yet.',
      hrs: 'h', min_s: 'm', day_s: 'days',
      of: 'of', left_word: 'Left:',
      income_word: 'Income', savings_word: 'Savings', spendable_word: 'Spendable',
    },
  };

  function L() { return state.settings.lang === 'en' ? 'en' : 'ar'; }
  function t(key) { return (I18N[L()] && I18N[L()][key]) || I18N.ar[key] || key; }

  const THEMES = [
    { id: 'light', colors: ['#f4f6fb', '#4f46e5', '#0d9488'] },
    { id: 'dark', colors: ['#0b1120', '#6366f1', '#2dd4bf'] },
    { id: 'emerald', colors: ['#f0f9f5', '#059669', '#0d9488'] },
    { id: 'warm', colors: ['#f7f1e6', '#b45309', '#0f766e'] },
    { id: 'ocean', colors: ['#0c192c', '#38bdf8', '#2dd4bf'] },
    { id: 'amoled', colors: ['#000000', '#a78bfa', '#2dd4bf'] },
  ];

  const PRAYER_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  const EGYPT_GOVS = [
    { city: 'Alexandria', ar: 'الإسكندرية', en: 'Alexandria' },
    { city: 'Cairo', ar: 'القاهرة', en: 'Cairo' },
    { city: 'Giza', ar: 'الجيزة', en: 'Giza' },
    { city: 'Benha', ar: 'القليوبية (بنها)', en: 'Qalyubia (Benha)' },
    { city: 'Port Said', ar: 'بورسعيد', en: 'Port Said' },
    { city: 'Suez', ar: 'السويس', en: 'Suez' },
    { city: 'Mansoura', ar: 'الدقهلية (المنصورة)', en: 'Dakahlia (Mansoura)' },
    { city: 'Zagazig', ar: 'الشرقية (الزقازيق)', en: 'Sharqia (Zagazig)' },
    { city: 'Tanta', ar: 'الغربية (طنطا)', en: 'Gharbia (Tanta)' },
    { city: 'Shibin El Kom', ar: 'المنوفية', en: 'Monufia' },
    { city: 'Damanhur', ar: 'البحيرة (دمنهور)', en: 'Beheira (Damanhur)' },
    { city: 'Kafr El Sheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
    { city: 'Damietta', ar: 'دمياط', en: 'Damietta' },
    { city: 'Ismailia', ar: 'الإسماعيلية', en: 'Ismailia' },
    { city: 'Faiyum', ar: 'الفيوم', en: 'Faiyum' },
    { city: 'Beni Suef', ar: 'بني سويف', en: 'Beni Suef' },
    { city: 'Minya', ar: 'المنيا', en: 'Minya' },
    { city: 'Asyut', ar: 'أسيوط', en: 'Asyut' },
    { city: 'Sohag', ar: 'سوهاج', en: 'Sohag' },
    { city: 'Qena', ar: 'قنا', en: 'Qena' },
    { city: 'Luxor', ar: 'الأقصر', en: 'Luxor' },
    { city: 'Aswan', ar: 'أسوان', en: 'Aswan' },
    { city: 'Hurghada', ar: 'البحر الأحمر (الغردقة)', en: 'Red Sea (Hurghada)' },
    { city: 'Kharga', ar: 'الوادي الجديد', en: 'New Valley' },
    { city: 'Marsa Matruh', ar: 'مطروح', en: 'Matrouh' },
    { city: 'Arish', ar: 'شمال سيناء (العريش)', en: 'North Sinai (Arish)' },
    { city: 'Sharm El Sheikh', ar: 'جنوب سيناء (شرم الشيخ)', en: 'South Sinai (Sharm)' },
  ];

  function cityDisplayName() {
    const c = state.settings.prayer.city || 'Alexandria';
    const found = EGYPT_GOVS.find((g) => g.city.toLowerCase() === c.toLowerCase());
    if (found) return L() === 'ar' ? `${found.ar}، مصر` : `${found.en}, Egypt`;
    return `${c}, ${state.settings.prayer.country}`;
  }

  function populateGovernorateSelects() {
    const opts = EGYPT_GOVS.map((g) => `<option value="${esc(g.city)}">${L() === 'ar' ? g.ar : g.en}</option>`).join('')
      + `<option value="__custom__">${t('custom_city')}</option>`;
    const matched = EGYPT_GOVS.find((g) => g.city.toLowerCase() === (state.settings.prayer.city || '').toLowerCase());
    const val = matched ? matched.city : '__custom__';
    ['pr-gov-quick', 'pr-gov-select'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) { el.innerHTML = opts; el.value = val; }
    });
  }

  function getDynamicGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return L() === 'ar' ? '🌅 صباح الخير، يومك مبارك' : '🌅 Good morning — make today count';
    if (h >= 12 && h < 17) return L() === 'ar' ? '☀️ نهارك سعيد، كمّل إنجازك' : '☀️ Good afternoon — keep the momentum';
    if (h >= 17 && h < 21) return L() === 'ar' ? '🌇 مساء الخير، راجع يومك وارتاح' : '🌇 Good evening — wrap up nicely';
    return L() === 'ar' ? '🌙 ليلة هادية، لا تنسَ أذكارك' : '🌙 Calm night — reflect & recharge';
  }

  const ADHKAR_DATA = {
    morning: [
      { id: 'm1', text: 'آية الكرسي: ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...﴾', target: 1 },
      { id: 'm2', text: 'سورة الإخلاص (قُلْ هُوَ اللَّهُ أَحَدٌ)', target: 3 },
      { id: 'm3', text: 'المعوذتان (الفلق والناس)', target: 3 },
      { id: 'm4', text: 'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له...', target: 1 },
      { id: 'm5', text: 'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور', target: 1 },
      { id: 'm6', text: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', target: 3 },
      { id: 'm7', text: 'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً', target: 3 },
      { id: 'm8', text: 'سبحان الله وبحمده', target: 100 },
    ],
    evening: [
      { id: 'e1', text: 'آية الكرسي: ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...﴾', target: 1 },
      { id: 'e2', text: 'سورة الإخلاص (قُلْ هُوَ اللَّهُ أَحَدٌ)', target: 3 },
      { id: 'e3', text: 'المعوذتان (الفلق والناس)', target: 3 },
      { id: 'e4', text: 'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له...', target: 1 },
      { id: 'e5', text: 'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير', target: 1 },
      { id: 'e6', text: 'أعوذ بكلمات الله التامات من شر ما خلق', target: 3 },
      { id: 'e7', text: 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', target: 7 },
      { id: 'e8', text: 'أستغفر الله وأتوب إليه', target: 100 },
    ],
  };

  const CATEGORIES = [
    { id: 'food', emoji: '🍔', color: '#f59e0b' },
    { id: 'transport', emoji: '🚕', color: '#3b82f6' },
    { id: 'bills', emoji: '🧾', color: '#8b5cf6' },
    { id: 'shopping', emoji: '🛍️', color: '#ec4899' },
    { id: 'health', emoji: '💊', color: '#10b981' },
    { id: 'fun', emoji: '🎮', color: '#06b6d4' },
    { id: 'edu', emoji: '📚', color: '#6366f1' },
    { id: 'other', emoji: '📦', color: '#64748b' },
  ];

  const PRIORITY_RANK = { high: 1, medium: 2, low: 3 };
  const PRIORITY_CLS = { high: 'prio-high', medium: 'prio-medium', low: 'prio-low' };

  function prayerLabel(key) { return t('prayers')[key] || key; }
  function catLabel(id) { return t('cats')[id] || id; }
  function getCategory(id) {
    const c = CATEGORIES.find((x) => x.id === id) || CATEGORIES[CATEGORIES.length - 1];
    return { ...c, label: catLabel(c.id) };
  }
  function viewTitle(view) {
    const map = {
      overview: 'nav_overview', prayer: 'nav_prayer', tasks: 'nav_tasks',
      habits: 'nav_habits', pomodoro: 'nav_pomodoro', expenses: 'nav_expenses', journal: 'nav_journal',
    };
    return t(map[view] || 'nav_overview');
  }

  // ---------- Helpers ----------
  function toLocalISO(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function toMonthKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
  function parseISODate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function addDays(iso, delta) {
    const d = parseISODate(iso); d.setDate(d.getDate() + delta); return toLocalISO(d);
  }
  function diffDaysFromToday(iso) {
    return Math.round((parseISODate(iso) - parseISODate(toLocalISO())) / 86400000);
  }
  function formatMonthLabel(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return `${t('months')[m - 1]} ${y}`;
  }
  function daysInMonth(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }
  function shiftMonth(monthKey, delta) {
    const [y, m] = monthKey.split('-').map(Number);
    return toMonthKey(new Date(y, m - 1 + delta, 1));
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function simpleHash(pin) {
    const s = `yawmi::${pin}::salt2026`;
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'h_' + (h >>> 0).toString(16);
  }
  function extractPlaylistId(input) {
    const raw = (input || '').trim();
    if (!raw) return DEFAULT_PLAYLIST_ID;
    const match = raw.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return match ? match[1] : (raw.replace(/[^a-zA-Z0-9_-]/g, '') || DEFAULT_PLAYLIST_ID);
  }

  // ---------- Default State (Alexandria, Egypt) ----------
  function defaultState() {
    return {
      alexandriaDefaultApplied: true,
      settings: {
        lang: 'ar',
        theme: 'light',
        currency: 'ج.م',
        alertThreshold: 80,
        waterTarget: 8,
        pinHash: null,
        pomo: { focus: 25, short: 5, long: 15, sound: true },
        yt: { playlistId: DEFAULT_PLAYLIST_ID, autoPlay: true },
        prayer: { city: 'Alexandria', country: 'Egypt', method: 5, alertMin: 10, offsetMin: 0 },
      },
      prayerCache: { date: null, cityKey: '', timings: null, hijri: '' },
      prayerLogs: {},
      quran: { targetDaily: 20, totalPages: 0, byDate: {} },
      tasbeeh: { count: 0, target: 33, total: 0, phrase: 'سبحان الله' },
      adhkarLogs: {},
      waterLogs: {},
      tasks: [],
      habits: [],
      subjects: [{ id: 's_gen', name: 'مذاكرة عامة' }],
      studyLogs: [],
      expenses: [],
      recurringBills: [],
      monthlyPlan: { income: 0, savingsMode: 'percent', savingsValue: 20 },
      savingsGoals: [],
      countdowns: [],
      journal: {},
      pomoStats: { totalSessions: 0, byDate: {} },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = {
        ...base,
        ...parsed,
        settings: {
          ...base.settings,
          ...(parsed.settings || {}),
          pomo: { ...base.settings.pomo, ...((parsed.settings && parsed.settings.pomo) || {}) },
          yt: { ...base.settings.yt, ...((parsed.settings && parsed.settings.yt) || {}) },
          prayer: { ...base.settings.prayer, ...((parsed.settings && parsed.settings.prayer) || {}) },
        },
        prayerCache: { ...base.prayerCache, ...(parsed.prayerCache || {}) },
        quran: { ...base.quran, ...(parsed.quran || {}), byDate: { ...((parsed.quran && parsed.quran.byDate) || {}) } },
        tasbeeh: { ...base.tasbeeh, ...(parsed.tasbeeh || {}) },
        monthlyPlan: { ...base.monthlyPlan, ...(parsed.monthlyPlan || {}) },
        pomoStats: { ...base.pomoStats, ...(parsed.pomoStats || {}), byDate: { ...((parsed.pomoStats && parsed.pomoStats.byDate) || {}) } },
      };
      // One-time migration: switch old default Cairo -> Alexandria as requested
      if (!parsed.alexandriaDefaultApplied) {
        if ((merged.settings.prayer.city || '').toLowerCase() === 'cairo') {
          merged.settings.prayer.city = 'Alexandria';
          merged.prayerCache = { date: null, cityKey: '', timings: null, hijri: '' };
        }
        merged.alexandriaDefaultApplied = true;
      }
      return merged;
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let currentView = 'overview';
  let taskFilter = 'all';
  let adhkarTab = 'morning';
  let selectedMonth = toMonthKey();
  let editingExpenseId = null;
  let lastAlertedPrayerKey = null;
  let pinBuffer = '';
  let currentJournalMood = '🙂';

  const pomo = { mode: 'focus', running: false, remainingSec: state.settings.pomo.focus * 60, endAt: null, timerId: null };

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function money(value) {
    const n = Number(value) || 0;
    return `${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 })} ${state.settings.currency}`;
  }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  // ---------- Apply Language (AR / EN) ----------
  function applyLanguage() {
    const lang = L();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('doc_title');
    document.getElementById('btn-lang-toggle').textContent = lang === 'ar' ? 'EN' : 'عربي';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const k = el.dataset.i18nPh;
      if (I18N[lang][k]) el.setAttribute('placeholder', I18N[lang][k]);
    });
    populateCategorySelects();
    populateGovernorateSelects();
    document.getElementById('btn-prev-month').textContent = lang === 'ar' ? '→' : '←';
    document.getElementById('btn-next-month').textContent = lang === 'ar' ? '←' : '→';
    document.getElementById('exp-submit-btn').textContent = editingExpenseId ? t('save_edit') : t('log_expense');
  }

  // ---------- Audio ----------
  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + i * 0.18 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.45);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.18); osc.stop(ctx.currentTime + i * 0.18 + 0.48);
      });
    } catch { /* ignore */ }
  }

  const ambient = { ctx: null, src: null, gain: null, mode: 'off', lfo: null };
  function stopAmbient() {
    if (ambient.src) { try { ambient.src.stop(); } catch {} ambient.src = null; }
    if (ambient.lfo) { try { ambient.lfo.stop(); } catch {} ambient.lfo = null; }
    ambient.mode = 'off'; updateAmbientUI();
  }
  function startAmbient(mode) {
    stopAmbient();
    if (mode === 'off') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ambient.ctx) ambient.ctx = new AudioCtx();
      const ctx = ambient.ctx;
      if (ctx.state === 'suspended') ctx.resume();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        if (mode === 'brown') { data[i] = (lastOut + 0.02 * white) / 1.02; lastOut = data[i]; data[i] *= 3.2; }
        else data[i] = white * 0.5;
      }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      gain.gain.value = (Number(document.getElementById('ambient-volume').value) || 0.35) * 0.6;
      if (mode === 'rain') { filter.type = 'bandpass'; filter.frequency.value = 1100; filter.Q.value = 0.6; }
      else if (mode === 'wind') {
        filter.type = 'lowpass'; filter.frequency.value = 420;
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 0.12; lg.gain.value = 260;
        lfo.connect(lg); lg.connect(filter.frequency); lfo.start(); ambient.lfo = lfo;
      } else { filter.type = 'lowpass'; filter.frequency.value = 600; }
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination); src.start();
      ambient.src = src; ambient.gain = gain; ambient.mode = mode; updateAmbientUI();
    } catch { showToast(L() === 'ar' ? 'تعذر تشغيل الصوت المحلي' : 'Audio error'); }
  }
  function updateAmbientUI() {
    const names = { off: t('amb_off'), rain: t('amb_rain'), brown: t('amb_brown'), wind: t('amb_wind') };
    document.getElementById('ambient-status').textContent = names[ambient.mode] || t('amb_off');
    document.querySelectorAll('#ambient-buttons [data-ambient]').forEach((b) => b.classList.toggle('active', b.dataset.ambient === ambient.mode));
  }

  // ---------- YouTube Playlist Bridge (Fixes Error 153) ----------
  function isFileProtocol() { return window.location.protocol === 'file:'; }
  function ytEmbedUrl(autoStart = false) {
    const id = encodeURIComponent(state.settings.yt.playlistId || DEFAULT_PLAYLIST_ID);
    const origin = encodeURIComponent(window.location.origin);
    return `https://www.youtube.com/embed/videoseries?list=${id}&enablejsapi=1&rel=0&origin=${origin}${autoStart ? '&autoplay=1' : ''}`;
  }
  function loadYouTubeIframe(autoStart = false) {
    const iframe = document.getElementById('yt-iframe');
    const notice = document.getElementById('yt-file-notice');
    const helper = document.getElementById('yt-helper-note');
    const pid = state.settings.yt.playlistId || DEFAULT_PLAYLIST_ID;
    const ytUrl = `https://www.youtube.com/playlist?list=${pid}`;
    document.getElementById('yt-open-link').href = ytUrl;
    document.getElementById('yt-notice-open').href = ytUrl;
    document.getElementById('yt-playlist-input').value = pid;

    if (isFileProtocol()) {
      iframe.classList.add('hidden');
      iframe.removeAttribute('src');
      notice.classList.remove('hidden');
      helper.textContent = t('yt_helper');
      return;
    }
    notice.classList.add('hidden');
    iframe.classList.remove('hidden');
    helper.textContent = t('yt_helper_http');
    const targetSrc = ytEmbedUrl(autoStart);
    if (iframe.getAttribute('src') !== targetSrc) iframe.setAttribute('src', targetSrc);
  }
  function ytCommand(cmd) {
    if (isFileProtocol()) return;
    const iframe = document.getElementById('yt-iframe');
    if (!iframe || !iframe.contentWindow) return;
    try { iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: cmd, args: [] }), '*'); } catch { /* ignore */ }
  }

  // ---------- Prayer Times ----------
  function prayerCityKey() {
    const p = state.settings.prayer;
    return `${p.city}|${p.country}|${p.method}`.toLowerCase();
  }
  function applyOffsetToTime(hhmm, offsetMin) {
    if (!hhmm) return null;
    const [h, m] = String(hhmm).split(' ')[0].split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    let total = ((h * 60 + m + (Number(offsetMin) || 0)) % 1440 + 1440) % 1440;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }
  function formatTime12(hhmm) {
    if (!hhmm) return '—';
    const [h, m] = hhmm.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? t('pm') : t('am')}`;
  }
  function getAdjustedTimings() {
    if (!state.prayerCache.timings) return null;
    const off = Number(state.settings.prayer.offsetMin) || 0;
    const out = {};
    PRAYER_KEYS.forEach((k) => { out[k] = applyOffsetToTime(state.prayerCache.timings[k], off); });
    return out;
  }
  async function fetchPrayerTimes(force = false) {
    const today = toLocalISO(), key = prayerCityKey();
    if (!force && state.prayerCache.date === today && state.prayerCache.cityKey === key && state.prayerCache.timings) return;
    const p = state.settings.prayer;
    try {
      const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(p.city)}&country=${encodeURIComponent(p.country)}&method=${encodeURIComponent(p.method)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const tim = data && data.data && data.data.timings;
      if (!tim) throw new Error('Invalid');
      const hij = data.data.date && data.data.date.hijri;
      state.prayerCache = {
        date: today,
        cityKey: key,
        timings: {
          Fajr: String(tim.Fajr).split(' ')[0], Dhuhr: String(tim.Dhuhr).split(' ')[0],
          Asr: String(tim.Asr).split(' ')[0], Maghrib: String(tim.Maghrib).split(' ')[0],
          Isha: String(tim.Isha).split(' ')[0],
        },
        hijri: hij ? `${hij.day} ${hij.month.ar || hij.month.en} ${hij.year}` : '',
      };
      saveState();
      if (force) showToast(L() === 'ar' ? 'تم تحديث مواقيت الصلاة 🕌' : 'Prayer times updated 🕌');
    } catch { /* fallback to cache */ }
    renderPrayerCountdownTick();
    if (currentView === 'prayer' || currentView === 'overview') renderAll();
  }
  function getNextPrayerInfo() {
    const timings = getAdjustedTimings();
    if (!timings) return null;
    const now = new Date();
    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    for (const k of PRAYER_KEYS) {
      const hhmm = timings[k]; if (!hhmm) continue;
      const [h, m] = hhmm.split(':').map(Number);
      const pSec = h * 3600 + m * 60;
      if (pSec > nowSec) return { key: k, label: prayerLabel(k), time: hhmm, diffSec: pSec - nowSec, isTomorrow: false };
    }
    const [h, m] = timings.Fajr.split(':').map(Number);
    return {
      key: 'Fajr',
      label: L() === 'ar' ? `${prayerLabel('Fajr')} (غداً)` : `${prayerLabel('Fajr')} (Tomorrow)`,
      time: timings.Fajr, diffSec: (86400 - nowSec) + h * 3600 + m * 60, isTomorrow: true,
    };
  }
  function formatHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function renderPrayerCountdownTick() {
    const info = getNextPrayerInfo();
    const alertEl = document.getElementById('global-prayer-alert');
    document.getElementById('ov-prayer-city').textContent = cityDisplayName();
    if (!info) {
      document.getElementById('ov-next-prayer-name').textContent = L() === 'ar' ? 'اتصل بالنت لجلب المواقيت' : 'Connect to fetch timings';
      document.getElementById('ov-next-prayer-time').textContent = '—';
      document.getElementById('ov-prayer-countdown').textContent = '--:--:--';
      document.getElementById('prayer-hero-title').textContent = `${t('next_prayer')}: —`;
      document.getElementById('prayer-countdown-lg').textContent = '--:--:--';
      alertEl.classList.add('hidden'); return;
    }
    const clock = formatHMS(info.diffSec), timeStr = formatTime12(info.time);
    document.getElementById('ov-next-prayer-name').textContent = info.label;
    document.getElementById('ov-next-prayer-time').textContent = timeStr;
    document.getElementById('ov-prayer-countdown').textContent = clock;
    document.getElementById('prayer-hero-title').textContent = `${t('next_prayer')}: ${info.label} (${timeStr})`;
    document.getElementById('prayer-countdown-lg').textContent = clock;

    const alertMin = Number(state.settings.prayer.alertMin) || 0;
    if (alertMin > 0 && info.diffSec <= alertMin * 60 && info.diffSec > 0) {
      const mLeft = Math.ceil(info.diffSec / 60);
      alertEl.innerHTML = L() === 'ar'
        ? `<span>🕌 فاضل <strong>${mLeft} دقيقة</strong> على أذان <strong>${esc(info.label)}</strong> (${timeStr}).</span>`
        : `<span>🕌 <strong>${mLeft} min</strong> until <strong>${esc(info.label)}</strong> (${timeStr}).</span>`;
      alertEl.classList.remove('hidden');
      const ak = `${toLocalISO()}_${info.key}`;
      if (lastAlertedPrayerKey !== ak) { lastAlertedPrayerKey = ak; playChime(); }
    } else alertEl.classList.add('hidden');
  }

  // ---------- Budget & Savings ----------
  function getPlanNumbers() {
    const income = Math.max(0, Number(state.monthlyPlan.income) || 0);
    const val = Math.max(0, Number(state.monthlyPlan.savingsValue) || 0);
    const mode = state.monthlyPlan.savingsMode === 'fixed' ? 'fixed' : 'percent';
    let savingsTarget = mode === 'percent' ? (income * Math.min(val, 100)) / 100 : val;
    if (income > 0 && savingsTarget > income) savingsTarget = income;
    return { income, mode, val, savingsTarget, spendBudget: Math.max(0, income - savingsTarget) };
  }
  function getMonthExpenses(mk) { return state.expenses.filter((e) => (e.date || '').startsWith(mk)); }
  function getBudgetStats(mk = selectedMonth) {
    const today = toLocalISO(), thisMK = toMonthKey();
    const monthExpenses = getMonthExpenses(mk);
    const monthTotal = monthExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const todayTotal = state.expenses.filter((e) => e.date === today).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const plan = getPlanNumbers();
    const remainingBudget = plan.spendBudget - monthTotal;
    const projectedSavings = plan.income - monthTotal;
    const usagePct = plan.spendBudget > 0 ? (monthTotal / plan.spendBudget) * 100 : 0;
    const totalDays = daysInMonth(mk);
    let remDays = totalDays, elDays = totalDays;
    if (mk === thisMK) { elDays = new Date().getDate(); remDays = Math.max(1, totalDays - elDays + 1); }
    else if (mk > thisMK) elDays = 0;
    const dailySafe = plan.spendBudget > 0 ? Math.max(0, remainingBudget / remDays) : 0;
    const catMap = {};
    for (const e of monthExpenses) catMap[e.category] = (catMap[e.category] || 0) + (Number(e.amount) || 0);
    const categoriesSorted = Object.entries(catMap)
      .map(([id, total]) => ({ ...getCategory(id), total, pct: monthTotal > 0 ? (total / monthTotal) * 100 : 0 }))
      .sort((a, b) => b.total - a.total);
    const spendDays = new Set(monthExpenses.map((e) => e.date));
    let noSpendDays = 0;
    for (let d = 1; d <= elDays; d++) if (!spendDays.has(`${mk}-${String(d).padStart(2, '0')}`)) noSpendDays++;
    return { monthExpenses, monthTotal, todayTotal, plan, remainingBudget, projectedSavings, usagePct, dailySafe, categoriesSorted, topCategory: categoriesSorted[0] || null, noSpendDays };
  }
  function computeHabitStreak(h) {
    const logs = h.logs || {}, today = toLocalISO();
    let streak = 0, cur = logs[today] ? today : addDays(today, -1);
    while (logs[cur]) { streak++; cur = addDays(cur, -1); }
    return streak;
  }

  // ---------- Theme ----------
  function applyTheme(id) {
    state.settings.theme = THEMES.some((x) => x.id === id) ? id : 'light';
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    renderThemeSelectors();
  }
  function renderThemeSelectors() {
    document.getElementById('sidebar-theme-dots').innerHTML = THEMES.map((th) => `
      <button class="theme-dot ${state.settings.theme === th.id ? 'active' : ''}"
        style="background:linear-gradient(135deg, ${th.colors[0]} 45%, ${th.colors[1]} 45%)"
        data-set-theme="${th.id}" title="${t('themes')[th.id]}"></button>
    `).join('');
    document.getElementById('theme-picker-grid').innerHTML = THEMES.map((th) => `
      <button class="theme-option ${state.settings.theme === th.id ? 'active' : ''}" data-set-theme="${th.id}">
        <div class="theme-swatch">${th.colors.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
        <span>${t('themes')[th.id]}</span>
      </button>
    `).join('');
  }

  function switchView(view) {
    currentView = view;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    document.getElementById('page-title').textContent = viewTitle(view);
    if (view === 'pomodoro') loadYouTubeIframe(false);
    renderAll();
  }

  // ---------- Render: Header & Alerts ----------
  function renderHeader() {
    const now = new Date();
    const sep = L() === 'ar' ? '، ' : ', ';
    document.getElementById('dynamic-greeting').textContent = getDynamicGreeting();
    document.getElementById('page-title').textContent = viewTitle(currentView);
    document.getElementById('today-date').textContent = `${t('days')[now.getDay()]}${sep}${now.getDate()} ${t('months')[now.getMonth()]} ${now.getFullYear()}`;
    const pending = state.tasks.filter((x) => !x.done).length;
    const tb = document.getElementById('badge-tasks');
    tb.textContent = pending; tb.style.display = pending > 0 ? 'inline-block' : 'none';
    const pLog = state.prayerLogs[toLocalISO()] || {};
    document.getElementById('badge-prayer').textContent = `${PRAYER_KEYS.filter((k) => pLog[k]).length}/5`;
    const hasData = state.tasks.length + state.habits.length + state.expenses.length + state.savingsGoals.length > 0;
    document.getElementById('btn-demo-data').textContent = hasData ? t('demo_reload') : t('demo_load');
  }

  function renderBudgetAndBillsAlerts() {
    const thisMK = toMonthKey(), stats = getBudgetStats(thisMK);
    const thr = Number(state.settings.alertThreshold) || 80;
    const els = [document.getElementById('global-budget-alert'), document.getElementById('expenses-budget-alert')];
    let cls = '', html = '';
    if (stats.plan.spendBudget > 0) {
      if (stats.usagePct >= 100) {
        cls = 'alert-danger';
        html = L() === 'ar'
          ? `<span>🚨 عدّيت ميزانية الشهر بمقدار <strong>${money(Math.abs(stats.remainingBudget))}</strong> (${Math.round(stats.usagePct)}%).</span>`
          : `<span>🚨 Over monthly budget by <strong>${money(Math.abs(stats.remainingBudget))}</strong> (${Math.round(stats.usagePct)}%).</span>`;
      } else if (stats.usagePct >= thr) {
        cls = 'alert-warning';
        html = L() === 'ar'
          ? `<span>⚠️ قربت تعدي ميزانيتك! صرفت <strong>${Math.round(stats.usagePct)}%</strong> والمتبقي <strong>${money(stats.remainingBudget)}</strong> (${money(stats.dailySafe)}/${t('day_s')}).</span>`
          : `<span>⚠️ Approaching budget! Used <strong>${Math.round(stats.usagePct)}%</strong>, remaining <strong>${money(stats.remainingBudget)}</strong> (${money(stats.dailySafe)}/day).</span>`;
      } else if (stats.monthTotal > 0 && currentView === 'expenses') {
        cls = 'alert-good';
        html = L() === 'ar'
          ? `<span>✅ ممتاز! صرفت ${Math.round(stats.usagePct)}%، والمتاح يومياً <strong>${money(stats.dailySafe)}</strong> لتحويش <strong>${money(stats.plan.savingsTarget)}</strong>.</span>`
          : `<span>✅ On track! Used ${Math.round(stats.usagePct)}%, safe daily allowance <strong>${money(stats.dailySafe)}</strong> to save <strong>${money(stats.plan.savingsTarget)}</strong>.</span>`;
      }
    }
    els.forEach((el, i) => {
      const show = html && (i === 1 || cls !== 'alert-good');
      el.className = `alert-banner ${show ? cls : 'hidden'}`;
      el.innerHTML = show ? html : '';
    });

    const todayDay = new Date().getDate();
    const unpaid = state.recurringBills.filter((b) => !(b.paidMonths || []).includes(thisMK) && b.day <= todayDay + 3);
    const ba = document.getElementById('global-bills-alert');
    if (unpaid.length > 0 && (currentView === 'overview' || currentView === 'expenses')) {
      const names = unpaid.slice(0, 3).map((b) => esc(b.name)).join(L() === 'ar' ? '، ' : ', ');
      ba.innerHTML = L() === 'ar'
        ? `<span>🧾 فواتير مستحقة: <strong>${names}</strong> (${unpaid.length})</span><button class="link-btn" data-goto="expenses">تسجيلها ←</button>`
        : `<span>🧾 Bills due: <strong>${names}</strong> (${unpaid.length})</span><button class="link-btn" data-goto="expenses">Review →</button>`;
      ba.classList.remove('hidden');
    } else ba.classList.add('hidden');
  }

  // ---------- Render: Overview ----------
  function renderOverview() {
    const today = toLocalISO(), thisMK = toMonthKey();
    renderPrayerCountdownTick();
    const wTarget = Math.max(1, Number(state.settings.waterTarget) || 8), wCount = state.waterLogs[today] || 0;
    document.getElementById('ov-water-label').textContent = `${wCount} / ${wTarget} ${t('cups')}`;
    document.getElementById('ov-water-cups').innerHTML = Array.from({ length: wTarget }, (_, i) => `
      <button class="water-cup ${i < wCount ? 'filled' : ''}" data-set-water="${i + 1}">${i < wCount ? '💧' : ''}</button>
    `).join('');

    const cdStrip = document.getElementById('ov-countdowns-strip');
    const sortedCd = [...state.countdowns].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    if (!sortedCd.length) cdStrip.classList.add('hidden');
    else {
      cdStrip.classList.remove('hidden');
      cdStrip.innerHTML = sortedCd.map((c) => {
        const d = diffDaysFromToday(c.date);
        const lbl = d === 0 ? `${t('today_word')}!` : d > 0 ? (L() === 'ar' ? `فاضل ${d} يوم` : `${d}d left`) : (L() === 'ar' ? `فات ${Math.abs(d)} يوم` : `${Math.abs(d)}d ago`);
        return `<div class="cd-pill"><span>${esc(c.emoji || '🎯')}</span><span>${esc(c.title)}:</span><strong>${lbl}</strong></div>`;
      }).join('');
    }

    const totalTasks = state.tasks.length, doneTasks = state.tasks.filter((x) => x.done).length;
    const tp = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    document.getElementById('ov-tasks-count').textContent = `${doneTasks} / ${totalTasks}`;
    document.getElementById('ov-tasks-bar').style.width = `${tp}%`;
    document.getElementById('ov-tasks-note').textContent = totalTasks ? `${tp}${t('completed_pct')}` : t('no_tasks_ov');

    const pLog = state.prayerLogs[today] || {};
    const pDone = PRAYER_KEYS.filter((k) => pLog[k]).length;
    const hDone = state.habits.filter((h) => h.logs && h.logs[today]).length;
    const cTot = 5 + state.habits.length, cDone = pDone + hDone;
    document.getElementById('ov-habits-count').textContent = `${cDone} / ${cTot}`;
    document.getElementById('ov-habits-bar').style.width = `${Math.round((cDone / cTot) * 100)}%`;
    document.getElementById('ov-habits-note').textContent = L() === 'ar'
      ? `صلوات: ${pDone}/5 • عادات: ${hDone}/${state.habits.length}`
      : `Prayers: ${pDone}/5 • Habits: ${hDone}/${state.habits.length}`;

    const stats = getBudgetStats(thisMK);
    document.getElementById('ov-expense-today').textContent = money(stats.todayTotal);
    document.getElementById('ov-expense-month').textContent = `${t('kpi_month_total')}: ${money(stats.monthTotal)}`;
    const sb = document.getElementById('ov-savings-bar');
    if (stats.plan.income > 0) {
      document.getElementById('ov-savings-projected').textContent = money(stats.projectedSavings);
      const sp = stats.plan.savingsTarget > 0 ? Math.max(0, Math.min(100, (stats.projectedSavings / stats.plan.savingsTarget) * 100)) : 0;
      sb.style.width = `${sp}%`;
      sb.className = `progress-fill ${stats.projectedSavings >= stats.plan.savingsTarget ? 'fill-emerald' : stats.projectedSavings >= 0 ? 'fill-amber' : 'fill-rose'}`;
      document.getElementById('ov-savings-note').textContent = `${t('savings_target_lbl')}: ${money(stats.plan.savingsTarget)}`;
    } else {
      document.getElementById('ov-savings-projected').textContent = '—';
      sb.style.width = '0%';
      document.getElementById('ov-savings-note').textContent = L() === 'ar' ? 'حدد دخلك من المصاريف' : 'Set income in Expenses';
    }

    const topTasks = [...state.tasks].sort((a, b) => Number(a.done) - Number(b.done) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]).slice(0, 5);
    document.getElementById('ov-tasks-list').innerHTML = topTasks.length ? topTasks.map(taskRowHTML).join('') : `<div class="empty-state">${t('no_tasks_ov')}</div>`;
    document.getElementById('ov-prayers-chips').innerHTML = PRAYER_KEYS.map((k) => {
      const done = Boolean(pLog[k]);
      return `<button class="habit-chip ${done ? 'done' : ''}" data-toggle-prayer="${k}" data-date="${today}">${prayerLabel(k)} ${done ? '✓' : ''}</button>`;
    }).join('');
    document.getElementById('ov-habits-list').innerHTML = state.habits.length
      ? state.habits.map((h) => {
          const done = Boolean(h.logs && h.logs[today]);
          return `<button class="habit-chip ${done ? 'done' : ''}" data-toggle-habit="${esc(h.id)}" data-date="${today}"><span>${esc(h.emoji || '⭐')}</span><span>${esc(h.name)}</span>${done ? '✓' : ''}</button>`;
        }).join('')
      : `<div class="empty-state" style="width:100%;padding:10px">${t('no_habits_ov')}</div>`;
    document.getElementById('ov-top-categories').innerHTML = stats.categoriesSorted.length
      ? `<div class="cat-legend">${stats.categoriesSorted.slice(0, 4).map((c) => `
          <div class="cat-bar-row"><div class="cat-bar-head"><span>${esc(c.emoji)} ${esc(c.label)}</span><span>${money(c.total)} (${Math.round(c.pct)}%)</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${c.pct}%;background:${c.color}"></div></div></div>
        `).join('')}</div>`
      : `<div class="empty-state">${t('no_exp_ov')}</div>`;
    document.getElementById('ov-savings-goals').innerHTML = state.savingsGoals.length
      ? `<div class="goals-list">${state.savingsGoals.slice(0, 3).map((g) => {
          const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
          return `<div class="goal-card"><div class="goal-head"><span class="goal-title">${esc(g.emoji || '💰')} ${esc(g.name)}</span><strong>${pct}%</strong></div>
            <div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${pct}%"></div></div>
            <div class="goal-nums"><span>${money(g.saved)} ${t('of')} ${money(g.target)}</span><span>${t('left_word')} ${money(Math.max(0, g.target - g.saved))}</span></div></div>`;
        }).join('')}</div>`
      : `<div class="empty-state">${t('no_goals_ov')}</div>`;
    renderPomoUI();
  }

  // ---------- Render: Prayer ----------
  function renderPrayerView() {
    const today = toLocalISO(), timings = getAdjustedTimings(), next = getNextPrayerInfo(), pLog = state.prayerLogs[today] || {};
    document.getElementById('pr-city').value = state.settings.prayer.city;
    document.getElementById('pr-country').value = state.settings.prayer.country;
    document.getElementById('pr-method').value = String(state.settings.prayer.method);
    document.getElementById('pr-alert-min').value = state.settings.prayer.alertMin;
    document.getElementById('pr-offset-min').value = state.settings.prayer.offsetMin;
    document.getElementById('prayer-hijri-date').textContent = state.prayerCache.hijri
      ? `${state.prayerCache.hijri} • ${cityDisplayName()}` : cityDisplayName();
    populateGovernorateSelects();
    document.getElementById('prayer-cards-grid').innerHTML = PRAYER_KEYS.map((k) => {
      const done = Boolean(pLog[k]), isNext = next && !next.isTomorrow && next.key === k;
      return `<div class="prayer-card ${done ? 'done' : ''} ${isNext ? 'next' : ''}" data-toggle-prayer="${k}" data-date="${today}">
        <div class="pr-name">${prayerLabel(k)}</div>
        <div class="pr-time">${timings ? formatTime12(timings[k]) : '—'}</div>
        <span class="pr-state">${done ? t('done_word') : isNext ? t('next_word') : t('log_word')}</span>
      </div>`;
    }).join('');
    document.getElementById('prayer-fetch-note').textContent = (state.prayerCache.date === today && state.prayerCache.timings)
      ? (L() === 'ar' ? `محدّثة تلقائياً لليوم (${today}) ومحفوظة محلياً للعمل بدون نت.` : `Auto-updated for today (${today}) and cached offline.`)
      : (L() === 'ar' ? 'اضغط «تحديث المواقيت» عند توفر الإنترنت.' : 'Click Refresh Timings when online.');

    const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    let doneCount = 0;
    const rows = PRAYER_KEYS.map((k) => `<tr><td><strong>${prayerLabel(k)}</strong></td>${last7.map((iso) => {
      const done = Boolean(state.prayerLogs[iso] && state.prayerLogs[iso][k]); if (done) doneCount++;
      return `<td class="center"><button class="habit-day-btn ${done ? 'done' : ''} ${iso === today ? 'today-col' : ''}" data-toggle-prayer="${k}" data-date="${iso}">✓</button></td>`;
    }).join('')}</tr>`).join('');
    document.getElementById('prayer-week-rate').textContent = `${t('week_commit')} ${Math.round((doneCount / 35) * 100)}%`;
    document.getElementById('prayer-week-table').innerHTML = `<thead><tr><th></th>${last7.map((iso) => {
      const d = parseISODate(iso);
      return `<th class="center">${iso === today ? t('today_word') : t('days')[d.getDay()]}<br><small>${d.getDate()}/${d.getMonth() + 1}</small></th>`;
    }).join('')}</tr></thead><tbody>${rows}</tbody>`;

    const qToday = state.quran.byDate[today] || 0, qTarget = Math.max(1, Number(state.quran.targetDaily) || 20), qTot = state.quran.totalPages || 0;
    document.getElementById('quran-today-pages').textContent = qToday;
    document.getElementById('quran-daily-target').textContent = qTarget;
    document.getElementById('quran-target-input').value = qTarget;
    document.getElementById('quran-today-bar').style.width = `${Math.min(100, (qToday / qTarget) * 100)}%`;
    document.getElementById('quran-total-pages').textContent = qTot;
    document.getElementById('quran-khatmah-badge').textContent = `${Math.min(100, Math.round((qTot / QURAN_TOTAL_PAGES) * 100))}% ${t('khatmah_pct')}`;

    document.getElementById('tasbeeh-phrase').value = state.tasbeeh.phrase;
    document.getElementById('tasbeeh-count').textContent = state.tasbeeh.count;
    document.getElementById('tasbeeh-target-label').textContent = state.tasbeeh.target > 0 ? `${t('target_lbl')} ${state.tasbeeh.target}` : t('open_target');
    document.getElementById('tasbeeh-total').textContent = state.tasbeeh.total;

    const logs = state.adhkarLogs[today] || {};
    document.querySelectorAll('#adhkar-tabs .pill').forEach((b) => b.classList.toggle('active', b.dataset.adhkarTab === adhkarTab));
    document.getElementById('adhkar-list').innerHTML = ADHKAR_DATA[adhkarTab].map((it) => {
      const c = logs[it.id] || 0, done = c >= it.target;
      return `<div class="dhikr-row ${done ? 'done' : ''}" data-tap-dhikr="${it.id}" data-target="${it.target}">
        <div class="dhikr-text">${esc(it.text)}</div><div class="dhikr-badge">${done ? '✓' : `${c}/${it.target}`}</div>
      </div>`;
    }).join('');
    renderPrayerCountdownTick();
  }

  // ---------- Tasks & Habits ----------
  function taskRowHTML(tk) {
    const pKey = tk.priority === 'high' ? 'prio_high' : tk.priority === 'low' ? 'prio_low' : 'prio_medium';
    return `<div class="task-row ${tk.done ? 'done' : ''}">
      <button class="task-check ${tk.done ? 'checked' : ''}" data-toggle-task="${esc(tk.id)}">${tk.done ? '✓' : ''}</button>
      <div class="task-body"><div class="task-title">${esc(tk.title)}</div>
        <div class="task-meta"><span class="priority-badge ${PRIORITY_CLS[tk.priority] || 'prio-medium'}">${t(pKey)}</span>
        ${tk.tag ? `<span>#${esc(tk.tag)}</span>` : ''}${tk.due ? `<span>📅 ${esc(tk.due)}</span>` : ''}</div>
      </div><button class="row-del" data-del-task="${esc(tk.id)}">🗑</button></div>`;
  }
  function renderTasks() {
    const today = toLocalISO();
    let list = [...state.tasks];
    if (taskFilter === 'today') list = list.filter((x) => !x.due || x.due === today);
    else if (taskFilter === 'active') list = list.filter((x) => !x.done);
    else if (taskFilter === 'done') list = list.filter((x) => x.done);
    else if (taskFilter === 'high') list = list.filter((x) => x.priority === 'high');
    list.sort((a, b) => Number(a.done) - Number(b.done) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    document.getElementById('tasks-list').innerHTML = list.length ? list.map(taskRowHTML).join('') : `<div class="empty-state">${t('no_tasks_list')}</div>`;
  }
  function renderHabits() {
    const today = toLocalISO(), last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const thead = document.getElementById('habits-thead'), tbody = document.getElementById('habits-tbody');
    const empty = document.getElementById('habits-empty'), sum = document.getElementById('habits-summary');
    if (!state.habits.length) { thead.innerHTML = ''; tbody.innerHTML = ''; sum.innerHTML = ''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    const wk = Math.round((state.habits.reduce((s, h) => s + last7.filter((d) => h.logs && h.logs[d]).length, 0) / (state.habits.length * 7)) * 100);
    sum.innerHTML = `<span>${t('today_word')}: <strong>${state.habits.filter((h) => h.logs && h.logs[today]).length}/${state.habits.length}</strong></span><span>${t('week_commit')} <strong>${wk}%</strong></span>`;
    thead.innerHTML = `<tr><th></th>${last7.map((iso) => {
      const d = parseISODate(iso);
      return `<th class="center">${iso === today ? t('today_word') : t('days')[d.getDay()]}<br><small>${d.getDate()}/${d.getMonth() + 1}</small></th>`;
    }).join('')}<th class="center">🔥</th><th class="center"></th></tr>`;
    tbody.innerHTML = state.habits.map((h) => `<tr><td><strong>${esc(h.emoji || '⭐')} ${esc(h.name)}</strong></td>
      ${last7.map((iso) => `<td class="center"><button class="habit-day-btn ${h.logs && h.logs[iso] ? 'done' : ''} ${iso === today ? 'today-col' : ''}" data-toggle-habit="${esc(h.id)}" data-date="${iso}">✓</button></td>`).join('')}
      <td class="center"><span class="streak-badge">🔥 ${computeHabitStreak(h)}</span></td>
      <td class="center"><button class="row-del" data-del-habit="${esc(h.id)}">🗑</button></td></tr>`).join('');
  }

  // ---------- Pomodoro & Study ----------
  function formatTime(sec) { const s = Math.max(0, Math.round(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function getModeDurSec(m) { const d = state.settings.pomo; return Math.max(1, Number(d[m === 'short' ? 'short' : m === 'long' ? 'long' : 'focus']) || 25) * 60; }
  function renderPomoUI() {
    const today = toLocalISO(), ts = state.pomoStats.byDate[today] || { sessions: 0, minutes: 0 };
    const frac = Math.max(0, Math.min(1, pomo.remainingSec / getModeDurSec(pomo.mode)));
    const mLbl = pomo.mode === 'focus' ? t('mode_focus') : pomo.mode === 'short' ? t('mode_short') : t('mode_long');
    const timeStr = formatTime(pomo.remainingSec);
    document.getElementById('pomo-display').textContent = timeStr;
    document.getElementById('ov-pomo-time').textContent = timeStr;
    document.getElementById('ov-pomo-mode').textContent = mLbl;
    document.getElementById('ov-pomo-sessions').textContent = `${ts.sessions} ${t('sessions_today')}`;
    document.getElementById('ov-pomo-toggle').textContent = pomo.running ? t('btn_stop_short') : t('btn_start');
    document.getElementById('pomo-start').textContent = pomo.running ? t('btn_pause') : t('btn_start');
    document.getElementById('pomo-status').textContent = pomo.running ? `${mLbl}...` : mLbl;
    const ring = document.getElementById('pomo-ring');
    const ringWrap = ring.closest('.timer-ring-wrap');
    if (ringWrap) ringWrap.classList.toggle('running', pomo.running);
    ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - frac));
    ring.style.stroke = pomo.mode === 'focus' ? 'var(--primary)' : 'var(--teal)';
    document.getElementById('lbl-dur-focus').textContent = state.settings.pomo.focus;
    document.getElementById('lbl-dur-short').textContent = state.settings.pomo.short;
    document.getElementById('lbl-dur-long').textContent = state.settings.pomo.long;
    document.getElementById('quick-dur-focus').value = state.settings.pomo.focus;
    document.getElementById('quick-dur-short').value = state.settings.pomo.short;
    document.getElementById('quick-dur-long').value = state.settings.pomo.long;
    document.getElementById('pomo-sound-enabled').checked = Boolean(state.settings.pomo.sound);
    document.getElementById('yt-auto-toggle').checked = Boolean(state.settings.yt.autoPlay);
    document.querySelectorAll('[data-pomo-mode]').forEach((b) => b.classList.toggle('active', b.dataset.pomoMode === pomo.mode));
    document.getElementById('pomo-stat-today').textContent = ts.sessions;
    document.getElementById('pomo-stat-minutes').textContent = `${ts.minutes} ${t('min_s')}`;
    document.getElementById('pomo-stat-total').textContent = state.pomoStats.totalSessions;

    const subSel = document.getElementById('pomo-subject-select'), prevS = subSel.value;
    subSel.innerHTML = state.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    if (state.subjects.some((s) => s.id === prevS)) subSel.value = prevS;

    const last7Set = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, -i)));
    const perSub = {}; let totMin = 0;
    for (const lg of state.studyLogs) if (last7Set.has(lg.date)) { perSub[lg.subjectId] = (perSub[lg.subjectId] || 0) + lg.minutes; totMin += lg.minutes; }
    document.getElementById('study-week-total').textContent = `${(totMin / 60).toFixed(1)} ${t('hrs')}`;
    document.getElementById('study-week-chart').innerHTML = totMin === 0
      ? `<div class="empty-state" style="padding:12px">${t('no_study')}</div>`
      : `<div class="cat-legend">${Object.entries(perSub).sort((a, b) => b[1] - a[1]).map(([sid, m]) => {
          const sub = state.subjects.find((s) => s.id === sid), pct = Math.round((m / totMin) * 100);
          return `<div class="cat-bar-row"><div class="cat-bar-head"><span>📘 ${esc(sub ? sub.name : '—')}</span><span>${m} ${t('min_s')} (${pct}%)</span></div>
            <div class="progress-bar"><div class="progress-fill fill-indigo" style="width:${pct}%"></div></div></div>`;
        }).join('')}</div>`;
    document.getElementById('subjects-list').innerHTML = state.subjects.map((s) => `<div class="task-row"><div class="task-body"><div class="task-title">📘 ${esc(s.name)}</div></div>${s.id !== 's_gen' ? `<button class="row-del" data-del-subject="${esc(s.id)}">🗑</button>` : ''}</div>`).join('');

    const tSel = document.getElementById('pomo-task-select'), prevT = tSel.value;
    const undone = state.tasks.filter((x) => !x.done);
    tSel.innerHTML = `<option value="">${t('no_linked_task')}</option>` + undone.map((x) => `<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('');
    if (undone.some((x) => x.id === prevT)) tSel.value = prevT;
  }
  function startPausePomo() {
    if (pomo.running) {
      pomo.running = false; pomo.remainingSec = Math.max(0, Math.round((pomo.endAt - Date.now()) / 1000));
      clearInterval(pomo.timerId); pomo.timerId = null;
      if (state.settings.yt.autoPlay) ytCommand('pauseVideo');
      renderPomoUI(); return;
    }
    pomo.running = true; pomo.endAt = Date.now() + pomo.remainingSec * 1000;
    if (pomo.mode === 'focus' && state.settings.yt.autoPlay) { loadYouTubeIframe(true); ytCommand('playVideo'); }
    else if (state.settings.yt.autoPlay) ytCommand('pauseVideo');
    pomo.timerId = setInterval(() => {
      const left = Math.round((pomo.endAt - Date.now()) / 1000);
      if (left <= 0) finishPomoSession(true); else { pomo.remainingSec = left; renderPomoUI(); }
    }, 500);
    renderPomoUI();
  }
  function finishPomoSession(completed) {
    clearInterval(pomo.timerId); pomo.timerId = null; pomo.running = false;
    if (state.settings.yt.autoPlay) ytCommand('pauseVideo');
    if (completed && pomo.mode === 'focus') {
      const today = toLocalISO(), mins = Math.max(1, Number(state.settings.pomo.focus) || 25);
      if (!state.pomoStats.byDate[today]) state.pomoStats.byDate[today] = { sessions: 0, minutes: 0 };
      state.pomoStats.byDate[today].sessions++; state.pomoStats.byDate[today].minutes += mins; state.pomoStats.totalSessions++;
      state.studyLogs.push({ date: today, subjectId: document.getElementById('pomo-subject-select').value || 's_gen', minutes: mins });
      saveState(); if (state.settings.pomo.sound) playChime();
      showToast(L() === 'ar' ? `عاش! خلصت جلسة مذاكرة (${mins} د) 🎉` : `Great! Focus session done (${mins}m) 🎉`);
    } else if (completed) { if (state.settings.pomo.sound) playChime(); showToast(L() === 'ar' ? 'الراحة خلصت — يلا نرجع!' : 'Break finished — back to focus!'); }
    pomo.mode = pomo.mode === 'focus' ? 'short' : 'focus'; pomo.remainingSec = getModeDurSec(pomo.mode); renderPomoUI();
  }
  function resetPomo() { clearInterval(pomo.timerId); pomo.timerId = null; pomo.running = false; pomo.remainingSec = getModeDurSec(pomo.mode); if (state.settings.yt.autoPlay) ytCommand('pauseVideo'); renderPomoUI(); }
  function setPomoMode(m) { clearInterval(pomo.timerId); pomo.timerId = null; pomo.running = false; pomo.mode = m; pomo.remainingSec = getModeDurSec(m); if (m !== 'focus' && state.settings.yt.autoPlay) ytCommand('pauseVideo'); renderPomoUI(); }

  // ---------- Expenses ----------
  function populateCategorySelects() {
    const opts = CATEGORIES.map((c) => `<option value="${c.id}">${c.emoji} ${catLabel(c.id)}</option>`).join('');
    ['exp-category', 'qexp-category', 'bill-category'].forEach((id) => {
      const el = document.getElementById(id), prev = el.value; el.innerHTML = opts; if (prev) el.value = prev;
    });
    const f = document.getElementById('exp-filter-cat'), pf = f.value;
    f.innerHTML = `<option value="all">${t('all_cats')}</option>` + opts;
    if (pf) f.value = pf;
  }
  function renderPlanPreview() {
    const income = Math.max(0, Number(document.getElementById('plan-income').value) || 0);
    const val = Math.max(0, Number(document.getElementById('plan-savings-value').value) || 0);
    const mode = document.getElementById('plan-savings-mode').value;
    let save = mode === 'percent' ? (income * Math.min(val, 100)) / 100 : val;
    if (income > 0 && save > income) save = income;
    const pct = income > 0 ? Math.round((save / income) * 100) : 0;
    document.getElementById('plan-breakdown').innerHTML = `
      <div><span>${t('income_word')}</span><strong>${money(income)}</strong></div>
      <div><span>${t('savings_word')} (${pct}%)</span><strong style="color:var(--emerald)">${money(save)}</strong></div>
      <div><span>${t('spendable_word')}</span><strong style="color:var(--primary)">${money(Math.max(0, income - save))}</strong></div>`;
  }
  function renderSixMonthChart() {
    const base = toMonthKey(), months = Array.from({ length: 6 }, (_, i) => shiftMonth(base, i - 5)), plan = getPlanNumbers();
    const data = months.map((mk) => {
      const exp = getMonthExpenses(mk).reduce((s, e) => s + (Number(e.amount) || 0), 0);
      return { label: t('months')[Number(mk.split('-')[1]) - 1].slice(0, 5), exp, save: plan.income > 0 ? Math.max(0, plan.income - exp) : 0 };
    });
    const maxVal = Math.max(100, ...data.flatMap((d) => [d.exp, d.save]));
    const W = 680, H = 190, padB = 34, padT = 18, padX = 24, ch = H - padB - padT, sw = (W - padX * 2) / data.length;
    document.getElementById('six-month-chart').innerHTML = `<svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}">
      <line x1="${padX}" y1="${padT + ch}" x2="${W - padX}" y2="${padT + ch}" stroke="var(--border)"></line>
      ${data.map((d, i) => {
        const cx = padX + i * sw + sw / 2, eh = (d.exp / maxVal) * ch, sh = (d.save / maxVal) * ch;
        return `<rect x="${cx - 20}" y="${padT + ch - eh}" width="17" height="${Math.max(2, eh)}" rx="5" fill="var(--rose)"></rect>
          <rect x="${cx + 3}" y="${padT + ch - sh}" width="17" height="${Math.max(2, sh)}" rx="5" fill="var(--emerald)"></rect>
          <text x="${cx}" y="${H - 12}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${d.label}</text>`;
      }).join('')}</svg>`;
  }
  function renderExpenses() {
    document.getElementById('selected-month-label').textContent = formatMonthLabel(selectedMonth);
    const stats = getBudgetStats(selectedMonth);
    document.getElementById('exp-today-total').textContent = money(stats.todayTotal);
    document.getElementById('exp-daily-safe').textContent = stats.plan.spendBudget > 0 ? `${L() === 'ar' ? 'الحد اليومي الآمن:' : 'Daily safe:'} ${money(stats.dailySafe)}` : '—';
    document.getElementById('exp-month-total').textContent = money(stats.monthTotal);
    const bar = document.getElementById('exp-budget-bar');
    bar.style.width = `${stats.plan.spendBudget > 0 ? Math.min(100, Math.max(0, stats.usagePct)) : 0}%`;
    bar.className = `progress-fill ${stats.usagePct >= 100 ? 'fill-rose' : stats.usagePct >= state.settings.alertThreshold ? 'fill-amber' : 'fill-indigo'}`;
    document.getElementById('exp-budget-foot').textContent = stats.plan.spendBudget > 0 ? `${money(stats.plan.spendBudget)} (${t('left_word')} ${money(stats.remainingBudget)})` : '—';
    document.getElementById('exp-top-cat').textContent = stats.topCategory ? `${stats.topCategory.emoji} ${stats.topCategory.label}` : '—';
    document.getElementById('exp-top-cat-val').textContent = stats.topCategory ? `${money(stats.topCategory.total)} (${Math.round(stats.topCategory.pct)}%)` : t('no_exp_ov');
    document.getElementById('exp-nospend-days').textContent = `${stats.noSpendDays} ${t('day_s')}`;
    document.getElementById('exp-projected-save').textContent = stats.plan.income > 0 ? `${t('kpi_savings_left')}: ${money(stats.projectedSavings)}` : '—';
    document.getElementById('plan-income').value = state.monthlyPlan.income || '';
    document.getElementById('plan-savings-value').value = state.monthlyPlan.savingsValue ?? 20;
    document.getElementById('plan-savings-mode').value = state.monthlyPlan.savingsMode || 'percent';
    renderPlanPreview(); renderSixMonthChart();

    const wrap = document.getElementById('category-breakdown-wrap');
    if (!stats.categoriesSorted.length) wrap.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${t('no_exp_ov')}</div>`;
    else {
      const r = 60, circ = 2 * Math.PI * r; let offset = 0;
      const segs = stats.categoriesSorted.map((c) => {
        const dash = (c.pct / 100) * circ;
        const s = `<circle cx="85" cy="85" r="${r}" fill="none" stroke="${c.color}" stroke-width="24" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 85 85)"></circle>`;
        offset += dash; return s;
      }).join('');
      wrap.innerHTML = `<svg class="donut-svg" viewBox="0 0 170 170"><circle cx="85" cy="85" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="24"></circle>${segs}
        <text x="85" y="80" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${t('total_word')}</text>
        <text x="85" y="100" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="800">${Math.round(stats.monthTotal).toLocaleString('en-US')}</text></svg>
        <div class="cat-legend">${stats.categoriesSorted.map((c) => `<div class="cat-bar-row"><div class="cat-bar-head"><span><span class="cat-dot" style="background:${c.color}"></span>${esc(c.emoji)} ${esc(c.label)}</span><span>${money(c.total)} (${Math.round(c.pct)}%)</span></div><div class="progress-bar"><div class="progress-fill" style="width:${c.pct}%;background:${c.color}"></div></div></div>`).join('')}</div>`;
    }

    document.getElementById('goals-list').innerHTML = !state.savingsGoals.length
      ? `<div class="empty-state" style="padding:14px">${t('no_goals_list')}</div>`
      : state.savingsGoals.map((g) => {
          const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
          const left = Math.max(0, g.target - g.saved), est = left > 0 && stats.plan.savingsTarget > 0 ? Math.ceil(left / stats.plan.savingsTarget) : null;
          return `<div class="goal-card"><div class="goal-head"><span class="goal-title">${esc(g.emoji || '💰')} ${esc(g.name)}</span><button class="row-del" data-del-goal="${esc(g.id)}">🗑</button></div>
            <div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${pct}%"></div></div>
            <div class="goal-nums"><span><strong>${money(g.saved)}</strong> ${t('of')} ${money(g.target)} (${pct}%)</span><span>${left === 0 ? '🎉' : est ? `~${est} ${L() === 'ar' ? 'شهر' : 'mo'}` : `${t('left_word')} ${money(left)}`}</span></div>
            <div class="goal-actions"><button class="btn btn-soft btn-sm" data-deposit-goal="${esc(g.id)}" data-mode="add">${t('deposit_btn')}</button><button class="btn btn-ghost btn-sm" data-deposit-goal="${esc(g.id)}" data-mode="sub">${t('withdraw_btn')}</button></div></div>`;
        }).join('');

    const cb = document.getElementById('close-month-box');
    if (stats.plan.income > 0 && stats.projectedSavings > 0 && state.savingsGoals.length > 0) {
      cb.classList.remove('hidden');
      cb.innerHTML = `<span>💡 ${L() === 'ar' ? 'الفائض المتوقع:' : 'Projected surplus:'} <strong>${money(stats.projectedSavings)}</strong></span><button class="btn btn-primary btn-sm" id="btn-transfer-surplus">${t('transfer_btn')}</button>`;
      document.getElementById('btn-transfer-surplus').onclick = () => openDepositModal(state.savingsGoals[0].id, 'add', Math.round(stats.projectedSavings));
    } else cb.classList.add('hidden');

    const todayDay = new Date().getDate();
    document.getElementById('bills-list').innerHTML = !state.recurringBills.length
      ? `<div class="empty-state" style="padding:12px">${t('no_bills')}</div>`
      : state.recurringBills.map((b) => {
          const paid = (b.paidMonths || []).includes(selectedMonth), dueSoon = !paid && b.day <= todayDay + 3 && selectedMonth === toMonthKey();
          const c = getCategory(b.category);
          return `<div class="bill-row ${paid ? 'paid' : ''} ${dueSoon ? 'due-soon' : ''}"><div><strong>${esc(c.emoji)} ${esc(b.name)}</strong><div class="subtitle" style="font-size:0.78rem">${L() === 'ar' ? `يوم ${b.day}` : `Day ${b.day}`} • ${money(b.amount)}</div></div>
            <div style="display:flex;gap:6px;align-items:center">${paid ? `<span class="tag-emerald">${t('paid_word')}</span>` : `<button class="btn btn-primary btn-sm" data-pay-bill="${esc(b.id)}">${t('pay_bill_btn')}</button>`}<button class="row-del" data-del-bill="${esc(b.id)}">🗑</button></div></div>`;
        }).join('');

    const q = (document.getElementById('exp-search').value || '').trim().toLowerCase(), cf = document.getElementById('exp-filter-cat').value;
    const filtered = stats.monthExpenses.filter((e) => cf === 'all' || e.category === cf).filter((e) => !q || (e.note || '').toLowerCase().includes(q) || String(e.amount).includes(q))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
    const tbody = document.getElementById('expenses-tbody'), empty = document.getElementById('expenses-empty');
    if (!filtered.length) { tbody.innerHTML = ''; empty.classList.remove('hidden'); }
    else {
      empty.classList.add('hidden');
      tbody.innerHTML = filtered.map((e) => {
        const c = getCategory(e.category);
        return `<tr><td>${esc(e.date)}</td><td><span class="cat-pill">${esc(c.emoji)} ${esc(c.label)}</span></td><td>${esc(e.note || '—')}</td><td class="amount-cell">${money(e.amount)}</td>
          <td><button class="row-edit" data-edit-exp="${esc(e.id)}">✏️</button><button class="row-del" data-del-exp="${esc(e.id)}">🗑</button></td></tr>`;
      }).join('');
    }
  }

  // ---------- Journal & Countdowns ----------
  function renderJournalView() {
    const di = document.getElementById('journal-date'), d = di.value || toLocalISO(); di.value = d;
    const entry = state.journal[d] || { mood: '🙂', win: '', tomorrow: '' };
    currentJournalMood = entry.mood || '🙂';
    document.querySelectorAll('#mood-picker .mood-btn').forEach((b) => b.classList.toggle('active', b.dataset.mood === currentJournalMood));
    document.getElementById('journal-win').value = entry.win || '';
    document.getElementById('journal-tomorrow').value = entry.tomorrow || '';
    const arc = Object.entries(state.journal).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12);
    document.getElementById('journal-archive').innerHTML = arc.length
      ? arc.map(([dt, j]) => `<div class="journal-entry-card"><div class="journal-entry-head"><span>📅 ${esc(dt)}</span><span>${esc(j.mood || '🙂')}</span></div>${j.win ? `<p>${esc(j.win)}</p>` : ''}${j.tomorrow ? `<p><strong>→</strong> ${esc(j.tomorrow)}</p>` : ''}</div>`).join('')
      : `<div class="empty-state">${t('no_journal')}</div>`;
    const cds = [...state.countdowns].sort((a, b) => a.date.localeCompare(b.date));
    document.getElementById('countdowns-list').innerHTML = cds.length
      ? cds.map((c) => {
          const days = diffDaysFromToday(c.date);
          const lbl = days === 0 ? `${t('today_word')}! 🎉` : days > 0 ? (L() === 'ar' ? `فاضل ${days} يوم` : `${days}d left`) : (L() === 'ar' ? `فات ${Math.abs(days)} يوم` : `${Math.abs(days)}d ago`);
          return `<div class="task-row"><div class="task-body"><div class="task-title">${esc(c.emoji || '🎯')} ${esc(c.title)}</div><div class="task-meta"><span>📅 ${esc(c.date)}</span><span class="priority-badge ${days <= 3 && days >= 0 ? 'prio-high' : 'prio-low'}">${lbl}</span></div></div><button class="row-del" data-del-cd="${esc(c.id)}">🗑</button></div>`;
        }).join('')
      : `<div class="empty-state" style="padding:12px">${t('no_cd')}</div>`;
  }

  function renderAll() {
    applyLanguage(); applyTheme(state.settings.theme); renderHeader(); renderBudgetAndBillsAlerts();
    if (currentView === 'overview') renderOverview();
    else if (currentView === 'prayer') renderPrayerView();
    else if (currentView === 'tasks') renderTasks();
    else if (currentView === 'habits') renderHabits();
    else if (currentView === 'pomodoro') renderPomoUI();
    else if (currentView === 'expenses') renderExpenses();
    else if (currentView === 'journal') renderJournalView();
  }

  // ---------- Modals, Command Palette & PIN ----------
  function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
  function openDepositModal(goalId, mode = 'add', prefill = '') {
    const g = state.savingsGoals.find((x) => x.id === goalId); if (!g) return;
    document.getElementById('deposit-goal-id').value = goalId;
    document.getElementById('deposit-mode').value = mode;
    document.getElementById('deposit-modal-title').textContent = `${mode === 'add' ? t('deposit_btn') : t('withdraw_btn')}: ${g.name}`;
    document.getElementById('deposit-label').textContent = t('amount');
    document.getElementById('deposit-amount').value = prefill;
    openModal('deposit-modal'); document.getElementById('deposit-amount').focus();
  }
  function cmdItems() {
    return [
      { label: `🏠 ${t('nav_overview')}`, run: () => switchView('overview') },
      { label: `🕌 ${t('nav_prayer')}`, run: () => switchView('prayer') },
      { label: `✓ ${t('nav_tasks')}`, run: () => switchView('tasks') },
      { label: `✦ ${t('nav_habits')}`, run: () => switchView('habits') },
      { label: `⏱ ${t('nav_pomodoro')}`, run: () => switchView('pomodoro') },
      { label: `💰 ${t('nav_expenses')}`, run: () => switchView('expenses') },
      { label: `📝 ${t('nav_journal')}`, run: () => switchView('journal') },
      { label: `🌐 ${L() === 'ar' ? 'Switch to English' : 'التحويل للعربية'}`, run: () => { state.settings.lang = L() === 'ar' ? 'en' : 'ar'; saveState(); renderAll(); } },
      { label: `🎨 ${t('settings_title')}`, run: () => openSettingsModal() },
      { label: `🔒 ${L() === 'ar' ? 'قفل الداشبورد' : 'Lock Dashboard'}`, run: () => lockApp() },
    ];
  }
  function renderCmdList(query = '') {
    const q = query.trim().toLowerCase(), list = cmdItems();
    document.getElementById('cmd-list').innerHTML = list.filter((i) => !q || i.label.toLowerCase().includes(q))
      .map((it) => `<button class="cmd-item" data-cmd-idx="${list.indexOf(it)}"><span>${it.label}</span><span>↩</span></button>`).join('');
  }
  function openSettingsModal() {
    document.getElementById('set-lang').value = L();
    document.getElementById('set-currency').value = state.settings.currency;
    document.getElementById('set-alert-pct').value = state.settings.alertThreshold;
    document.getElementById('set-water-target').value = state.settings.waterTarget;
    document.getElementById('pin-status-text').textContent = state.settings.pinHash ? t('pin_on') : t('pin_off');
    renderThemeSelectors(); openModal('settings-modal');
  }
  function lockApp() {
    if (!state.settings.pinHash) { showToast(L() === 'ar' ? 'فعّل الرقم السري من الإعدادات 🔒' : 'Enable PIN in Settings first 🔒'); return; }
    pinBuffer = ''; updatePinDots(); document.getElementById('pin-error').classList.add('hidden');
    document.getElementById('pin-overlay').classList.remove('hidden');
  }
  function updatePinDots() { document.querySelectorAll('#pin-dots span').forEach((d, i) => d.classList.toggle('filled', i < pinBuffer.length)); }
  function handlePinKey(key) {
    document.getElementById('pin-error').classList.add('hidden');
    if (key === 'clear') pinBuffer = ''; else if (key === 'back') pinBuffer = pinBuffer.slice(0, -1);
    else if (/^\d$/.test(key) && pinBuffer.length < 4) pinBuffer += key;
    updatePinDots();
    if (pinBuffer.length === 4) {
      if (simpleHash(pinBuffer) === state.settings.pinHash) { document.getElementById('pin-overlay').classList.add('hidden'); pinBuffer = ''; }
      else { document.getElementById('pin-error').classList.remove('hidden'); pinBuffer = ''; setTimeout(updatePinDots, 180); }
    }
  }

  // ---------- Demo Data ----------
  function loadDemoData() {
    const has = state.tasks.length + state.habits.length + state.expenses.length + state.savingsGoals.length > 0;
    if (has && !confirm(L() === 'ar' ? 'ده هيستبدل البيانات الحالية ببيانات تجريبية. متأكد؟' : 'Replace current data with demo data?')) return;
    const today = toLocalISO(), y1 = addDays(today, -1), y2 = addDays(today, -2), y3 = addDays(today, -3), y4 = addDays(today, -4), y5 = addDays(today, -5);
    const prevM = shiftMonth(toMonthKey(), -1), prevM2 = shiftMonth(toMonthKey(), -2);
    state.monthlyPlan = { income: 12000, savingsMode: 'percent', savingsValue: 20 };
    state.prayerLogs = { [today]: { Fajr: true, Dhuhr: true, Asr: true }, [y1]: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true }, [y2]: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true } };
    state.quran.totalPages = 148; state.quran.byDate[today] = 10; state.waterLogs[today] = 5;
    state.tasks = [
      { id: uid(), title: L() === 'ar' ? 'مراجعة إيميلات الشغل' : 'Review work emails', priority: 'high', due: today, tag: 'work', done: true },
      { id: uid(), title: L() === 'ar' ? 'إنهاء مذاكرة الفصل الرابع' : 'Finish chapter 4 study', priority: 'high', due: today, tag: 'study', done: false },
      { id: uid(), title: L() === 'ar' ? 'دفع فاتورة الإنترنت' : 'Pay internet bill', priority: 'medium', due: today, tag: 'bills', done: false },
    ];
    state.habits = [
      { id: uid(), emoji: '💧', name: L() === 'ar' ? 'شرب 2 لتر ميه' : 'Drink 2L water', logs: { [today]: true, [y1]: true, [y2]: true, [y3]: true, [y5]: true } },
      { id: uid(), emoji: '📚', name: L() === 'ar' ? 'قراءة 20 دقيقة' : 'Read 20 min', logs: { [y1]: true, [y2]: true, [y3]: true } },
      { id: uid(), emoji: '🏃', name: L() === 'ar' ? 'مشي 30 دقيقة' : 'Walk 30 min', logs: { [today]: true, [y2]: true, [y4]: true } },
    ];
    state.subjects = [{ id: 's_gen', name: L() === 'ar' ? 'مذاكرة عامة' : 'General' }, { id: 's_prog', name: L() === 'ar' ? 'برمجة' : 'Coding' }, { id: 's_eng', name: 'English' }];
    state.studyLogs = [{ date: today, subjectId: 's_prog', minutes: 75 }, { date: y1, subjectId: 's_eng', minutes: 50 }, { date: y2, subjectId: 's_prog', minutes: 100 }];
    state.expenses = [
      { id: uid(), amount: 185, category: 'food', note: 'Lunch', date: today, createdAt: Date.now() },
      { id: uid(), amount: 65, category: 'transport', note: 'Commute', date: today, createdAt: Date.now() - 5 },
      { id: uid(), amount: 540, category: 'food', note: 'Groceries', date: y2, createdAt: Date.now() - 10 },
      { id: uid(), amount: 950, category: 'shopping', note: 'Shoes', date: y5, createdAt: Date.now() - 15 },
      { id: uid(), amount: 450, category: 'edu', note: 'Online course', date: y1, createdAt: Date.now() - 20 },
      { id: uid(), amount: 7400, category: 'bills', note: 'Last month total', date: `${prevM}-15`, createdAt: 1 },
      { id: uid(), amount: 8800, category: 'bills', note: '2 months ago', date: `${prevM2}-12`, createdAt: 1 },
    ];
    state.recurringBills = [
      { id: uid(), name: L() === 'ar' ? 'الإنترنت المنزلي' : 'Home Internet', amount: 320, day: 1, category: 'bills', paidMonths: [] },
      { id: uid(), name: L() === 'ar' ? 'اشتراك الجيم' : 'Gym Membership', amount: 450, day: 25, category: 'health', paidMonths: [] },
    ];
    state.savingsGoals = [
      { id: uid(), emoji: '🛡️', name: L() === 'ar' ? 'صندوق طوارئ' : 'Emergency Fund', target: 25000, saved: 8500 },
      { id: uid(), emoji: '💻', name: L() === 'ar' ? 'لابتوب جديد' : 'New Laptop', target: 30000, saved: 12000 },
    ];
    state.countdowns = [
      { id: uid(), title: L() === 'ar' ? 'الامتحانات' : 'Exams', date: addDays(today, 18), emoji: '📚' },
      { id: uid(), title: L() === 'ar' ? 'موعد القبض' : 'Payday', date: addDays(today, 6), emoji: '💰' },
    ];
    state.journal[today] = { mood: '🔥', win: L() === 'ar' ? 'بدأت يومي بتركيز ومذاكرة.' : 'Started my day focused.', tomorrow: L() === 'ar' ? 'مراجعة الفصل الخامس.' : 'Review chapter 5.' };
    selectedMonth = toMonthKey(); saveState(); renderAll(); showToast('🎉 Demo loaded');
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  function exportExpensesCSV() {
    const rows = getMonthExpenses(selectedMonth).sort((a, b) => a.date.localeCompare(b.date));
    const lines = [[t('date'), t('category'), t('note'), `${t('amount')} (${state.settings.currency})`].join(',')];
    for (const r of rows) lines.push([r.date, catLabel(r.category), `"${String(r.note || '').replace(/"/g, '""')}"`, r.amount].join(','));
    downloadFile('\uFEFF' + lines.join('\n'), `expenses-${selectedMonth}.csv`, 'text/csv;charset=utf-8;');
    showToast('CSV ✓');
  }

  // ---------- Events ----------
  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    document.getElementById('btn-lang-toggle').addEventListener('click', () => {
      state.settings.lang = L() === 'ar' ? 'en' : 'ar'; saveState(); renderAll();
    });

    document.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]'); if (goto) switchView(goto.dataset.goto);
      const th = e.target.closest('[data-set-theme]'); if (th) { applyTheme(th.dataset.setTheme); saveState(); }
      const wc = e.target.closest('[data-set-water]');
      if (wc) { const td = toLocalISO(), v = Number(wc.dataset.setWater); state.waterLogs[td] = state.waterLogs[td] === v ? v - 1 : v; saveState(); renderOverview(); }
      const tp = e.target.closest('[data-toggle-prayer]');
      if (tp) {
        const dt = tp.dataset.date, k = tp.dataset.togglePrayer;
        state.prayerLogs[dt] = state.prayerLogs[dt] || {};
        if (state.prayerLogs[dt][k]) delete state.prayerLogs[dt][k]; else state.prayerLogs[dt][k] = true;
        saveState(); renderAll();
      }
      const dh = e.target.closest('[data-tap-dhikr]');
      if (dh) {
        const td = toLocalISO(), id = dh.dataset.tapDhikr, tg = Number(dh.dataset.target);
        state.adhkarLogs[td] = state.adhkarLogs[td] || {};
        state.adhkarLogs[td][id] = (state.adhkarLogs[td][id] || 0) < tg ? (state.adhkarLogs[td][id] || 0) + 1 : 0;
        saveState(); renderPrayerView();
      }
      const tt = e.target.closest('[data-toggle-task]');
      if (tt) { const x = state.tasks.find((a) => a.id === tt.dataset.toggleTask); if (x) { x.done = !x.done; saveState(); renderAll(); } }
      const dt2 = e.target.closest('[data-del-task]');
      if (dt2) { state.tasks = state.tasks.filter((x) => x.id !== dt2.dataset.delTask); saveState(); renderAll(); }
      const thb = e.target.closest('[data-toggle-habit]');
      if (thb) {
        const h = state.habits.find((x) => x.id === thb.dataset.toggleHabit), dt = thb.dataset.date;
        if (h && dt) { h.logs = h.logs || {}; if (h.logs[dt]) delete h.logs[dt]; else h.logs[dt] = true; saveState(); renderAll(); }
      }
      const dhb = e.target.closest('[data-del-habit]');
      if (dhb) { state.habits = state.habits.filter((x) => x.id !== dhb.dataset.delHabit); saveState(); renderAll(); }
      const ds = e.target.closest('[data-del-subject]');
      if (ds) { state.subjects = state.subjects.filter((s) => s.id !== ds.dataset.delSubject); saveState(); renderPomoUI(); }
      const de = e.target.closest('[data-del-exp]');
      if (de) { state.expenses = state.expenses.filter((x) => x.id !== de.dataset.delExp); saveState(); renderAll(); }
      const ee = e.target.closest('[data-edit-exp]');
      if (ee) {
        const exp = state.expenses.find((x) => x.id === ee.dataset.editExp);
        if (exp) {
          editingExpenseId = exp.id;
          document.getElementById('exp-amount').value = exp.amount;
          document.getElementById('exp-category').value = exp.category;
          document.getElementById('exp-note').value = exp.note || '';
          document.getElementById('exp-date').value = exp.date;
          document.getElementById('exp-submit-btn').textContent = t('save_edit');
          document.getElementById('exp-cancel-edit').classList.remove('hidden');
          document.getElementById('exp-amount').focus();
        }
      }
      const dg = e.target.closest('[data-del-goal]');
      if (dg) { state.savingsGoals = state.savingsGoals.filter((g) => g.id !== dg.dataset.delGoal); saveState(); renderAll(); }
      const dpg = e.target.closest('[data-deposit-goal]');
      if (dpg) openDepositModal(dpg.dataset.depositGoal, dpg.dataset.mode);
      const pb = e.target.closest('[data-pay-bill]');
      if (pb) {
        const b = state.recurringBills.find((x) => x.id === pb.dataset.payBill);
        if (b) {
          b.paidMonths = b.paidMonths || [];
          if (!b.paidMonths.includes(selectedMonth)) b.paidMonths.push(selectedMonth);
          state.expenses.push({ id: uid(), amount: b.amount, category: b.category, note: b.name, date: toLocalISO(), createdAt: Date.now() });
          saveState(); renderAll(); showToast('✓');
        }
      }
      const db = e.target.closest('[data-del-bill]');
      if (db) { state.recurringBills = state.recurringBills.filter((x) => x.id !== db.dataset.delBill); saveState(); renderAll(); }
      const dcd = e.target.closest('[data-del-cd]');
      if (dcd) { state.countdowns = state.countdowns.filter((x) => x.id !== dcd.dataset.delCd); saveState(); renderAll(); }
      const ci = e.target.closest('[data-cmd-idx]');
      if (ci) { closeModal('cmd-modal'); cmdItems()[Number(ci.dataset.cmdIdx)].run(); }
    });

    document.getElementById('btn-water-plus').addEventListener('click', () => { const d = toLocalISO(); state.waterLogs[d] = (state.waterLogs[d] || 0) + 1; saveState(); renderOverview(); });
    document.getElementById('btn-water-minus').addEventListener('click', () => { const d = toLocalISO(); state.waterLogs[d] = Math.max(0, (state.waterLogs[d] || 0) - 1); saveState(); renderOverview(); });
    document.getElementById('btn-refresh-prayers').addEventListener('click', () => fetchPrayerTimes(true));
    document.getElementById('pr-gov-quick').addEventListener('change', (e) => {
      const v = e.target.value;
      if (v === '__custom__') {
        document.getElementById('prayer-settings-form').classList.remove('hidden');
        document.getElementById('pr-city').focus();
        return;
      }
      state.settings.prayer.city = v;
      state.settings.prayer.country = 'Egypt';
      state.settings.prayer.method = 5;
      state.prayerCache = { date: null, cityKey: '', timings: null, hijri: '' };
      saveState();
      populateGovernorateSelects();
      fetchPrayerTimes(true);
    });
    document.getElementById('pr-gov-select').addEventListener('change', (e) => {
      const v = e.target.value;
      if (v !== '__custom__') {
        document.getElementById('pr-city').value = v;
        document.getElementById('pr-country').value = 'Egypt';
        document.getElementById('pr-method').value = '5';
      } else {
        document.getElementById('pr-city').focus();
      }
    });
    document.getElementById('btn-toggle-prayer-settings').addEventListener('click', () => document.getElementById('prayer-settings-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-prayer-settings').addEventListener('click', () => document.getElementById('prayer-settings-form').classList.add('hidden'));
    document.getElementById('prayer-settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.prayer = {
        city: document.getElementById('pr-city').value.trim() || 'Alexandria',
        country: document.getElementById('pr-country').value.trim() || 'Egypt',
        method: Number(document.getElementById('pr-method').value) || 5,
        alertMin: Math.max(0, Math.min(60, Number(document.getElementById('pr-alert-min').value) || 10)),
        offsetMin: Math.max(-30, Math.min(30, Number(document.getElementById('pr-offset-min').value) || 0)),
      };
      saveState(); document.getElementById('prayer-settings-form').classList.add('hidden'); fetchPrayerTimes(true);
    });

    const addQ = (delta) => { const d = toLocalISO(), cur = state.quran.byDate[d] || 0, nxt = Math.max(0, cur + delta); state.quran.byDate[d] = nxt; state.quran.totalPages = Math.max(0, (state.quran.totalPages || 0) + (nxt - cur)); saveState(); renderPrayerView(); };
    document.getElementById('btn-quran-minus').addEventListener('click', () => addQ(-1));
    document.getElementById('btn-quran-plus').addEventListener('click', () => addQ(1));
    document.getElementById('btn-quran-plus5').addEventListener('click', () => addQ(5));
    document.getElementById('btn-quran-plus20').addEventListener('click', () => addQ(20));
    document.getElementById('quran-target-input').addEventListener('change', (e) => { state.quran.targetDaily = Math.max(1, Number(e.target.value) || 20); saveState(); renderPrayerView(); });
    document.getElementById('btn-quran-reset-khatmah').addEventListener('click', () => { if (confirm(L() === 'ar' ? 'بدء ختمة جديدة؟' : 'Start new khatmah?')) { state.quran.totalPages = 0; saveState(); renderPrayerView(); } });

    document.getElementById('btn-tasbeeh-tap').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      btn.classList.remove('tap-pop'); void btn.offsetWidth; btn.classList.add('tap-pop');
      state.tasbeeh.count++; state.tasbeeh.total++;
      if (state.tasbeeh.target > 0 && state.tasbeeh.count === state.tasbeeh.target) { playChime(); showToast(`✓ ${state.tasbeeh.target}`); }
      saveState(); renderPrayerView();
    });
    document.getElementById('tasbeeh-phrase').addEventListener('change', (e) => { state.tasbeeh.phrase = e.target.value; saveState(); });
    document.querySelectorAll('[data-tasbeeh-target]').forEach((b) => b.addEventListener('click', () => { state.tasbeeh.target = Number(b.dataset.tasbeehTarget); saveState(); renderPrayerView(); }));
    document.getElementById('btn-tasbeeh-reset').addEventListener('click', () => { state.tasbeeh.count = 0; saveState(); renderPrayerView(); });
    document.querySelectorAll('#adhkar-tabs .pill').forEach((b) => b.addEventListener('click', () => { adhkarTab = b.dataset.adhkarTab; renderPrayerView(); }));
    document.getElementById('btn-reset-adhkar').addEventListener('click', () => { state.adhkarLogs[toLocalISO()] = {}; saveState(); renderPrayerView(); });

    document.getElementById('ov-task-form').addEventListener('submit', (e) => {
      e.preventDefault(); const title = document.getElementById('ov-task-input').value.trim(); if (!title) return;
      state.tasks.unshift({ id: uid(), title, priority: document.getElementById('ov-task-priority').value, due: toLocalISO(), tag: '', done: false });
      document.getElementById('ov-task-input').value = ''; saveState(); renderAll();
    });
    document.getElementById('task-form').addEventListener('submit', (e) => {
      e.preventDefault(); const title = document.getElementById('task-title').value.trim(); if (!title) return;
      state.tasks.unshift({ id: uid(), title, priority: document.getElementById('task-priority').value, due: document.getElementById('task-due').value || toLocalISO(), tag: document.getElementById('task-tag').value.trim(), done: false });
      e.target.reset(); document.getElementById('task-due').value = toLocalISO(); saveState(); renderAll();
    });
    document.querySelectorAll('#task-filters .pill').forEach((b) => b.addEventListener('click', () => {
      taskFilter = b.dataset.filter; document.querySelectorAll('#task-filters .pill').forEach((p) => p.classList.toggle('active', p === b)); renderTasks();
    }));
    document.getElementById('btn-clear-done-tasks').addEventListener('click', () => { state.tasks = state.tasks.filter((x) => !x.done); saveState(); renderAll(); });
    document.getElementById('habit-form').addEventListener('submit', (e) => {
      e.preventDefault(); const name = document.getElementById('habit-name').value.trim(); if (!name) return;
      state.habits.push({ id: uid(), emoji: document.getElementById('habit-emoji').value, name, logs: {} });
      document.getElementById('habit-name').value = ''; saveState(); renderAll();
    });

    document.getElementById('pomo-start').addEventListener('click', startPausePomo);
    document.getElementById('ov-pomo-toggle').addEventListener('click', startPausePomo);
    document.getElementById('pomo-reset').addEventListener('click', resetPomo);
    document.getElementById('pomo-skip').addEventListener('click', () => finishPomoSession(false));
    document.querySelectorAll('[data-pomo-mode]').forEach((b) => b.addEventListener('click', () => setPomoMode(b.dataset.pomoMode)));
    ['focus', 'short', 'long'].forEach((k) => document.getElementById(`quick-dur-${k}`).addEventListener('change', (e) => {
      const val = Math.max(1, Math.min(120, Number(e.target.value) || 1));
      state.settings.pomo[k] = val; if (!pomo.running && pomo.mode === k) pomo.remainingSec = val * 60; saveState(); renderPomoUI();
    }));
    document.getElementById('pomo-sound-enabled').addEventListener('change', (e) => { state.settings.pomo.sound = e.target.checked; saveState(); });
    document.getElementById('yt-auto-toggle').addEventListener('change', (e) => { state.settings.yt.autoPlay = e.target.checked; saveState(); });
    document.getElementById('yt-url-form').addEventListener('submit', (e) => {
      e.preventDefault(); state.settings.yt.playlistId = extractPlaylistId(document.getElementById('yt-playlist-input').value);
      saveState(); loadYouTubeIframe(false); showToast('🎵 Updated');
    });
    document.querySelectorAll('#ambient-buttons [data-ambient]').forEach((b) => b.addEventListener('click', () => startAmbient(b.dataset.ambient)));
    document.getElementById('ambient-volume').addEventListener('input', (e) => { if (ambient.gain) ambient.gain.gain.value = (Number(e.target.value) || 0.35) * 0.6; });
    document.getElementById('subject-form').addEventListener('submit', (e) => {
      e.preventDefault(); const n = document.getElementById('subject-name-input').value.trim(); if (!n) return;
      state.subjects.push({ id: uid(), name: n }); document.getElementById('subject-name-input').value = ''; saveState(); renderPomoUI();
    });

    document.getElementById('btn-prev-month').addEventListener('click', () => { selectedMonth = shiftMonth(selectedMonth, -1); renderExpenses(); });
    document.getElementById('btn-next-month').addEventListener('click', () => { selectedMonth = shiftMonth(selectedMonth, 1); renderExpenses(); });
    document.querySelectorAll('#quick-amounts .chip-btn').forEach((b) => b.addEventListener('click', () => { const i = document.getElementById('exp-amount'); i.value = (Number(i.value) || 0) + Number(b.dataset.amt); }));
    document.getElementById('expense-form').addEventListener('submit', (e) => {
      e.preventDefault(); const amount = Number(document.getElementById('exp-amount').value); if (!amount || amount <= 0) return;
      const category = document.getElementById('exp-category').value, note = document.getElementById('exp-note').value.trim(), date = document.getElementById('exp-date').value || toLocalISO();
      if (editingExpenseId) {
        const it = state.expenses.find((x) => x.id === editingExpenseId); if (it) { it.amount = amount; it.category = category; it.note = note; it.date = date; }
        editingExpenseId = null; document.getElementById('exp-submit-btn').textContent = t('log_expense'); document.getElementById('exp-cancel-edit').classList.add('hidden');
      } else { state.expenses.push({ id: uid(), amount, category, note, date, createdAt: Date.now() }); selectedMonth = date.slice(0, 7); }
      document.getElementById('exp-amount').value = ''; document.getElementById('exp-note').value = ''; document.getElementById('exp-date').value = toLocalISO();
      saveState(); renderAll(); showToast(money(amount));
    });
    document.getElementById('exp-cancel-edit').addEventListener('click', () => {
      editingExpenseId = null; document.getElementById('exp-amount').value = ''; document.getElementById('exp-note').value = '';
      document.getElementById('exp-submit-btn').textContent = t('log_expense'); document.getElementById('exp-cancel-edit').classList.add('hidden');
    });
    document.getElementById('btn-quick-expense').addEventListener('click', () => { openModal('quick-expense-modal'); document.getElementById('qexp-amount').focus(); });
    document.getElementById('btn-close-quick-exp').addEventListener('click', () => closeModal('quick-expense-modal'));
    document.getElementById('quick-expense-form').addEventListener('submit', (e) => {
      e.preventDefault(); const amount = Number(document.getElementById('qexp-amount').value); if (!amount || amount <= 0) return;
      state.expenses.push({ id: uid(), amount, category: document.getElementById('qexp-category').value, note: document.getElementById('qexp-note').value.trim(), date: toLocalISO(), createdAt: Date.now() });
      e.target.reset(); closeModal('quick-expense-modal'); saveState(); renderAll(); showToast(money(amount));
    });
    ['plan-income', 'plan-savings-value', 'plan-savings-mode'].forEach((id) => document.getElementById(id).addEventListener('input', renderPlanPreview));
    document.querySelectorAll('.preset-rules .chip-btn').forEach((b) => b.addEventListener('click', () => { document.getElementById('plan-savings-mode').value = 'percent'; document.getElementById('plan-savings-value').value = b.dataset.rule; renderPlanPreview(); }));
    document.getElementById('budget-form').addEventListener('submit', (e) => {
      e.preventDefault(); state.monthlyPlan.income = Math.max(0, Number(document.getElementById('plan-income').value) || 0);
      state.monthlyPlan.savingsMode = document.getElementById('plan-savings-mode').value;
      state.monthlyPlan.savingsValue = Math.max(0, Number(document.getElementById('plan-savings-value').value) || 0);
      saveState(); renderAll(); showToast('✓');
    });
    document.getElementById('btn-toggle-goal-form').addEventListener('click', () => document.getElementById('goal-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-goal').addEventListener('click', () => document.getElementById('goal-form').classList.add('hidden'));
    document.getElementById('goal-form').addEventListener('submit', (e) => {
      e.preventDefault(); const n = document.getElementById('goal-name').value.trim(), tg = Number(document.getElementById('goal-target').value);
      if (!n || !tg) return;
      state.savingsGoals.push({ id: uid(), name: n, target: tg, saved: Math.max(0, Number(document.getElementById('goal-saved').value) || 0), emoji: document.getElementById('goal-emoji').value });
      e.target.reset(); document.getElementById('goal-saved').value = 0; document.getElementById('goal-form').classList.add('hidden'); saveState(); renderAll();
    });
    document.getElementById('btn-toggle-bill-form').addEventListener('click', () => document.getElementById('bill-form').classList.toggle('hidden'));
    document.getElementById('btn-cancel-bill').addEventListener('click', () => document.getElementById('bill-form').classList.add('hidden'));
    document.getElementById('bill-form').addEventListener('submit', (e) => {
      e.preventDefault(); const n = document.getElementById('bill-name').value.trim(), am = Number(document.getElementById('bill-amount').value);
      if (!n || !am) return;
      state.recurringBills.push({ id: uid(), name: n, amount: am, day: Math.min(28, Math.max(1, Number(document.getElementById('bill-day').value) || 1)), category: document.getElementById('bill-category').value, paidMonths: [] });
      e.target.reset(); document.getElementById('bill-day').value = 1; document.getElementById('bill-form').classList.add('hidden'); saveState(); renderAll();
    });
    document.getElementById('btn-close-deposit').addEventListener('click', () => closeModal('deposit-modal'));
    document.getElementById('deposit-form').addEventListener('submit', (e) => {
      e.preventDefault(); const g = state.savingsGoals.find((x) => x.id === document.getElementById('deposit-goal-id').value);
      const mode = document.getElementById('deposit-mode').value, am = Number(document.getElementById('deposit-amount').value);
      if (!g || !am) return; g.saved = mode === 'add' ? g.saved + am : Math.max(0, g.saved - am);
      closeModal('deposit-modal'); saveState(); renderAll();
    });
    document.getElementById('exp-search').addEventListener('input', renderExpenses);
    document.getElementById('exp-filter-cat').addEventListener('change', renderExpenses);
    document.getElementById('btn-export-csv').addEventListener('click', exportExpensesCSV);

    document.getElementById('journal-date').addEventListener('change', renderJournalView);
    document.querySelectorAll('#mood-picker .mood-btn').forEach((b) => b.addEventListener('click', () => {
      currentJournalMood = b.dataset.mood; document.querySelectorAll('#mood-picker .mood-btn').forEach((x) => x.classList.toggle('active', x === b));
    }));
    document.getElementById('journal-form').addEventListener('submit', (e) => {
      e.preventDefault(); const dt = document.getElementById('journal-date').value || toLocalISO();
      state.journal[dt] = { mood: currentJournalMood, win: document.getElementById('journal-win').value.trim(), tomorrow: document.getElementById('journal-tomorrow').value.trim() };
      saveState(); renderJournalView(); showToast('✓');
    });
    document.getElementById('countdown-form').addEventListener('submit', (e) => {
      e.preventDefault(); const title = document.getElementById('cd-title').value.trim(), date = document.getElementById('cd-date').value;
      if (!title || !date) return; state.countdowns.push({ id: uid(), title, date, emoji: document.getElementById('cd-emoji').value });
      e.target.reset(); saveState(); renderAll();
    });

    document.getElementById('btn-open-settings').addEventListener('click', openSettingsModal);
    document.getElementById('btn-topbar-themes').addEventListener('click', openSettingsModal);
    document.getElementById('btn-close-settings').addEventListener('click', () => closeModal('settings-modal'));
    document.getElementById('set-lang').addEventListener('change', (e) => { state.settings.lang = e.target.value; saveState(); renderAll(); });
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      state.settings.lang = document.getElementById('set-lang').value;
      state.settings.currency = document.getElementById('set-currency').value;
      state.settings.alertThreshold = Math.min(100, Math.max(50, Number(document.getElementById('set-alert-pct').value) || 80));
      state.settings.waterTarget = Math.min(20, Math.max(1, Number(document.getElementById('set-water-target').value) || 8));
      saveState(); closeModal('settings-modal'); renderAll(); showToast('✓');
    });
    document.getElementById('btn-set-pin').addEventListener('click', () => {
      const p = document.getElementById('set-pin-input').value.trim(); if (!/^\d{4}$/.test(p)) return;
      state.settings.pinHash = simpleHash(p); document.getElementById('set-pin-input').value = '';
      document.getElementById('pin-status-text').textContent = t('pin_on'); saveState(); showToast('🔒');
    });
    document.getElementById('btn-disable-pin').addEventListener('click', () => { state.settings.pinHash = null; document.getElementById('pin-status-text').textContent = t('pin_off'); saveState(); });
    document.getElementById('btn-lock-now').addEventListener('click', lockApp);
    document.querySelectorAll('#pin-keypad button').forEach((b) => b.addEventListener('click', () => handlePinKey(b.dataset.key)));
    document.getElementById('btn-export-json').addEventListener('click', () => downloadFile(JSON.stringify(state, null, 2), `yawmi-backup-${toLocalISO()}.json`, 'application/json'));
    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(JSON.parse(String(r.result)))); state = loadState(); closeModal('settings-modal'); renderAll(); showToast('✓'); } catch { showToast('Invalid JSON'); } };
      r.readAsText(f); e.target.value = '';
    });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (!confirm(L() === 'ar' ? 'مسح كل البيانات نهائياً؟' : 'Delete all data permanently?')) return;
      localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(LEGACY_KEY); state = defaultState(); closeModal('settings-modal'); renderAll();
    });
    document.getElementById('btn-demo-data').addEventListener('click', loadDemoData);
    document.getElementById('btn-open-cmd').addEventListener('click', () => { renderCmdList(''); openModal('cmd-modal'); document.getElementById('cmd-input').focus(); });
    document.getElementById('btn-close-cmd').addEventListener('click', () => closeModal('cmd-modal'));
    document.getElementById('cmd-input').addEventListener('input', (e) => renderCmdList(e.target.value));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); renderCmdList(''); openModal('cmd-modal'); document.getElementById('cmd-input').focus(); }
      else if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.classList.add('hidden'));
    });
  }

  // ---------- Init ----------
  populateCategorySelects();
  document.getElementById('task-due').value = toLocalISO();
  document.getElementById('exp-date').value = toLocalISO();
  document.getElementById('journal-date').value = toLocalISO();
  document.getElementById('cd-date').value = addDays(toLocalISO(), 7);
  bindEvents();
  renderAll();
  updateAmbientUI();
  loadYouTubeIframe(false);
  fetchPrayerTimes(false);

  let lastCheckedDay = toLocalISO();
  setInterval(() => {
    const today = toLocalISO();
    if (today !== lastCheckedDay) { lastCheckedDay = today; fetchPrayerTimes(false); renderAll(); }
    else renderPrayerCountdownTick();
  }, 1000);

  if (state.settings.pinHash) lockApp();
})();
