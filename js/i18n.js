import { state } from './store.js';

const en = {
  'app.name': 'Wifebook', back: 'Back', add: 'Add', edit: 'Edit', delete: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close',
  done: 'Done', today: 'Today', saved: 'Saved', seeAll: 'See all', thisWeek: 'Back to this week', untitled: 'Untitled',
  confirmDelete: 'Delete this item?', overdue: 'Overdue', expired: 'Expired', inDays: 'in {n}d', family: 'Family',
  privacy: 'your data stays on this phone',
  'welcome.title': 'Welcome to Wifebook', 'welcome.sub': 'Your home, organised in one place.', 'welcome.nameLabel': 'What should we call you?', 'welcome.namePh': 'Your name', 'welcome.start': 'Get started',
  'hero.done': 'done', 'hero.chores': '{n} chores left', 'hero.bills': '{n} bills due', 'hero.events': '{n} events today',
  'quote.0': 'A tidy home, a calm mind.', 'quote.1': 'Small steps every day add up.', 'quote.2': 'You run the whole show. Take a breath.',
  'quote.3': 'Plan today, enjoy tomorrow.', 'quote.4': 'Home is where the heart is.', 'quote.5': 'Done is better than perfect.', 'quote.6': 'Be kind to yourself today.',
  'qa.expense': 'Expense', 'qa.grocery': 'Grocery', 'qa.chore': 'Chore', 'qa.meal': 'Meal', 'qa.note': 'Note', 'qa.event': 'Event', 'qa.todo': 'To-do', 'qa.med': 'Medicine',
  'start.title': 'Get started', 'start.budget': 'Set your monthly budget', 'start.chore': 'Add your first chore', 'start.meal': "Plan today's meals", 'start.bill': 'Add a bill to remember',
  'home.noMeal': "No menu planned for today yet.", 'home.noChoresYet': 'No chores yet. Set up your routine.', 'home.noBillsYet': 'No bills added yet.',
  'cta.meal': "Plan today's menu", 'cta.chore': 'Add chore', 'cta.bill': 'Add bill', 'cta.event': 'Add event',
  'chores.nothing': 'Nothing planned', 'chores.copyNext': 'Copy to next week', 'chores.copied': '{n} chore(s) copied to next week',
  'chores.clearWeek': 'Clear this week', 'chores.clearConfirm': 'Delete ALL chores in this week?',
  'inst.title': 'Install Wifebook on your phone', 'inst.desc': 'Get the full app experience. It opens like a normal app from your home screen.',
  'inst.b1': 'One tap from your home screen', 'inst.b2': 'Works without internet', 'inst.b3': 'Your data stays on your phone',
  'inst.how': 'How to install', 'inst.go': 'Install now', 'inst.later': 'Maybe later', 'inst.ok': 'OK, got it', 'inst.never': "Don't show again",
  'inst.ios1': 'Tap the Share button (square with an arrow) in Safari.', 'inst.ios2': 'Scroll down and tap "Add to Home Screen".', 'inst.ios3': 'Tap "Add". Install before entering your data.',
  'inst.and1': 'Tap the ⋮ menu at the top right of Chrome.', 'inst.and2': 'Tap "Install app" or "Add to Home screen".', 'inst.and3': 'Tap "Install" to confirm.',
  'install.manual': 'Open the browser menu ⋮ and tap "Install app" or "Add to Home screen".',
  'greet.morning': 'Good morning', 'greet.afternoon': 'Good afternoon', 'greet.evening': 'Good evening',
  'tab.home': 'Home', 'tab.kitchen': 'Kitchen', 'tab.chores': 'Chores', 'tab.money': 'Money', 'tab.more': 'More',

  'home.meals': "Today's menu", 'home.chores': "Today's chores", 'home.noChores': 'No chores today. Enjoy!',
  'home.meds': 'Medicine today', 'home.bills': 'Bills due soon', 'home.noBills': 'No bills due in the next 7 days',
  'home.events': 'Coming up', 'home.noEvents': 'Nothing planned this week', 'home.budget': 'Budget this month',
  'home.noBudget': 'Set a monthly budget to track your spending.', 'home.expiring': 'Expiring soon',
  'home.groceryLeft': 'items to buy', 'home.todosOpen': 'open to-dos', spentOf: '{a} spent of {b}',

  'install.title': 'Install Wifebook', 'install.desc': 'Add it to your home screen to use it like an app, even offline.',
  'install.ios': 'Tap the Share button, then "Add to Home Screen".', 'install.btn': 'Install app', 'install.done': 'Wifebook installed!',

  'k.meals': 'Meals', 'k.recipes': 'Recipes', 'k.grocery': 'Grocery', 'k.pantry': 'Pantry',
  'meal.breakfast': 'Breakfast', 'meal.lunch': 'Lunch', 'meal.dinner': 'Dinner',
  'recipe.add': 'New recipe', 'recipe.edit': 'Edit recipe', 'recipes.empty': 'No recipes yet. Tap + to add one.',
  ingredients: 'ingredients', toGrocery: '+ Grocery', addedToGrocery: '{n} item(s) added to grocery list',
  'grocery.ph': 'Add item…', 'grocery.empty': 'Your grocery list is empty.', 'grocery.clear': 'Clear {n} ticked item(s)',
  'pantry.add': 'Add pantry item', 'pantry.empty': 'No pantry items yet. Add stock and expiry dates.',

  'chores.all': 'All chores', 'chores.empty': 'No chores yet. Tap + to add one.', 'chores.progress': '{a} of {b} done this week',
  'chore.add': 'New chore', 'chore.edit': 'Edit chore',
  'freq.daily': 'Every day', 'freq.weekly': 'Every week', 'freq.monthly': 'Every month', monthDay: 'Day {n} of month',

  'm.overview': 'Overview', 'm.expenses': 'Transactions', 'm.bills': 'Bills',
  budget: 'Monthly budget', 'budget.monthly': 'Budget per month', 'budget.set': 'Set budget',
  spent: 'Spent', remaining: 'Remaining', overBy: 'Over budget by', income: 'Income', expense: 'Expense', balance: 'Balance', byCategory: 'Spending by category',
  'exp.add': 'Add transaction', 'exp.edit': 'Edit transaction', 'exp.empty': 'No transactions this month.',
  'bill.add': 'New bill', 'bills.empty': 'No bills yet. Add rent, electricity, internet…', 'bills.hint': 'Tick a bill when paid. It resets every month.',
  dueDay: 'Due on day {n}',

  'p.family': 'Family calendar', 'p.family.d': 'Events, birthdays, appointments',
  'p.kids': 'Kids', 'p.kids.d': 'School schedule, vaccines, birthdays',
  'p.health': 'Health', 'p.health.d': 'Medicine reminders and notes',
  'p.notes': 'Notes', 'p.notes.d': 'Quick notes and ideas',
  'p.todo': 'To-do list', 'p.todo.d': 'Things to remember',
  'p.settings': 'Settings', 'p.settings.d': 'Language, theme, backup',

  'cal.none': 'Nothing on this day.', 'ev.add': 'New event', 'ev.event': 'Event', 'ev.appointment': 'Appointment', 'ev.birthday': 'Birthday',
  'ev.school': 'School', 'ev.health': 'Health', birthdayOf: "{name}'s birthday", vaccine: 'Vaccine',
  'kids.profiles': 'Children', 'kids.add': 'Add child', 'kids.empty': 'No children added yet.', age: '{n} yrs',
  'kids.schedule': 'School schedule (weekly)', 'kids.addSched': 'Add class / activity', 'sched.empty': 'No schedule yet.',
  'kids.vaccines': 'Vaccinations', 'kids.addVacc': 'Add vaccination', 'vacc.empty': 'No vaccination records yet.',
  'health.meds': 'Medicine', 'health.notes': 'Health notes', 'health.today': 'Today', 'health.all': 'All medicine',
  'med.add': 'Add medicine', 'meds.none': 'No medicine scheduled today.', 'meds.empty': 'No medicine added yet.',
  'hnote.add': 'Health note', 'hnotes.empty': 'No health notes yet.',
  'note.add': 'New note', 'notes.empty': 'No notes yet.', 'todo.ph': 'Add a to-do…', 'todo.empty': 'Nothing to do. 🎉', 'todo.clear': 'Clear done',

  'f.name': 'Name', 'f.title': 'Title', 'f.category': 'Category', 'f.qty': 'Quantity', 'f.qtyPh': 'e.g. 2 packs', 'f.expiry': 'Expiry date',
  'f.ingredients': 'Ingredients', 'f.ingredientsPh': 'One per line', 'f.notes': 'Notes', 'f.repeat': 'Repeat', 'f.day': 'Day', 'f.dueDay': 'Day of month',
  'f.type': 'Type', 'f.amount': 'Amount', 'f.date': 'Date', 'f.note': 'Note', 'f.billPh': 'e.g. Electricity', 'f.time': 'Time',
  'f.yearly': 'Repeat every year', 'f.birth': 'Date of birth', 'f.child': 'Child', 'f.schedPh': 'e.g. Piano class', 'f.vaccPh': 'e.g. MMR',
  'f.dose': 'Dose', 'f.dosePh': 'e.g. 5ml', 'f.person': 'For', 'f.personPh': 'e.g. Aiman', 'f.times': 'Times (comma separated)', 'f.pin': 'Pin to top',

  's.profile': 'Profile', 's.name': 'Your name', 's.namePh': 'Shown in the greeting', 's.currency': 'Currency symbol', 's.language': 'Language',
  's.appearance': 'Appearance', 's.mode': 'Theme', 's.auto': 'Auto', 's.light': 'Light', 's.dark': 'Dark', 's.accent': 'Accent colour',
  's.font': 'Text size', 's.small': 'Small', 's.medium': 'Medium', 's.large': 'Large',
  's.notifications': 'Reminders', 's.notifEnable': 'Enable notifications', 's.notifHint': 'Medicine and daily summary. Works while the app is installed or open.',
  's.notifDenied': 'Blocked in browser settings. Allow notifications for this site.', 's.notifUnsupported': 'This browser does not support notifications.',
  's.remindTime': 'Daily summary time',
  's.data': 'Your data', 's.dataDesc': 'Everything is stored on this phone only. Back up regularly so you can restore it on a new phone.',
  's.backup': 'Backup', 's.restore': 'Restore', 's.reset': 'Erase all data',
  'backup.done': 'Backup file saved', 'restore.confirm': 'Replace all current data with this backup?', 'restore.done': 'Data restored',
  'restore.bad': 'This file is not a valid Wifebook backup.', 'reset.confirm': 'Erase ALL data on this phone? This cannot be undone.', 'reset.done': 'All data erased',
  'notif.on': 'Notifications are on', 'notif.med': 'Time for medicine', 'notif.daily': 'Wifebook: today',
  'notif.chores': '{n} chore(s)', 'notif.bills': '{n} bill(s) due soon', 'notif.expiry': '{n} item(s) expiring', 'notif.events': '{n} event(s)',

  'cat.produce': 'Fruit & veg', 'cat.meat': 'Meat & fish', 'cat.dairy': 'Dairy & eggs', 'cat.dry': 'Dry goods', 'cat.frozen': 'Frozen',
  'cat.drinks': 'Drinks', 'cat.household': 'Household', 'cat.other': 'Other',
  'cat.groceries': 'Groceries', 'cat.bills': 'Bills', 'cat.kids': 'Kids', 'cat.health': 'Health', 'cat.transport': 'Transport',
  'cat.dining': 'Dining out', 'cat.home': 'Home', 'cat.personal': 'Personal',
};

const ms = {
  'app.name': 'Wifebook', back: 'Kembali', add: 'Tambah', edit: 'Ubah', delete: 'Padam', save: 'Simpan', cancel: 'Batal', close: 'Tutup',
  done: 'Siap', today: 'Hari ini', saved: 'Disimpan', seeAll: 'Lihat semua', thisWeek: 'Kembali ke minggu ini', untitled: 'Tanpa tajuk',
  confirmDelete: 'Padam item ini?', overdue: 'Lewat', expired: 'Tamat tempoh', inDays: 'dalam {n} hari', family: 'Keluarga',
  privacy: 'data anda kekal dalam telefon ini',
  'welcome.title': 'Selamat datang ke Wifebook', 'welcome.sub': 'Urus rumah anda di satu tempat.', 'welcome.nameLabel': 'Siapa nama anda?', 'welcome.namePh': 'Nama anda', 'welcome.start': 'Mula',
  'hero.done': 'siap', 'hero.chores': '{n} kerja lagi', 'hero.bills': '{n} bil perlu dibayar', 'hero.events': '{n} acara hari ini',
  'quote.0': 'Rumah kemas, fikiran tenang.', 'quote.1': 'Langkah kecil setiap hari memberi hasil.', 'quote.2': 'Anda uruskan semuanya. Tarik nafas dahulu.',
  'quote.3': 'Rancang hari ini, nikmati esok.', 'quote.4': 'Rumah ialah tempat hati berada.', 'quote.5': 'Siap lebih baik daripada sempurna.', 'quote.6': 'Berlembutlah dengan diri sendiri hari ini.',
  'qa.expense': 'Belanja', 'qa.grocery': 'Barang', 'qa.chore': 'Kerja', 'qa.meal': 'Menu', 'qa.note': 'Nota', 'qa.event': 'Acara', 'qa.todo': 'Tugasan', 'qa.med': 'Ubat',
  'start.title': 'Mulakan', 'start.budget': 'Tetapkan bajet bulanan', 'start.chore': 'Tambah kerja pertama', 'start.meal': 'Rancang menu hari ini', 'start.bill': 'Tambah bil untuk diingat',
  'home.noMeal': 'Belum ada menu untuk hari ini.', 'home.noChoresYet': 'Belum ada kerja. Sediakan rutin anda.', 'home.noBillsYet': 'Belum ada bil ditambah.',
  'cta.meal': 'Rancang menu hari ini', 'cta.chore': 'Tambah kerja', 'cta.bill': 'Tambah bil', 'cta.event': 'Tambah acara',
  'chores.nothing': 'Tiada rancangan', 'chores.copyNext': 'Salin ke minggu depan', 'chores.copied': '{n} kerja disalin ke minggu depan',
  'chores.clearWeek': 'Kosongkan minggu ini', 'chores.clearConfirm': 'Padam SEMUA kerja minggu ini?',
  'inst.title': 'Pasang Wifebook di telefon anda', 'inst.desc': 'Dapatkan pengalaman aplikasi penuh. Ia dibuka seperti aplikasi biasa dari skrin utama.',
  'inst.b1': 'Satu ketikan dari skrin utama', 'inst.b2': 'Berfungsi tanpa internet', 'inst.b3': 'Data anda kekal dalam telefon',
  'inst.how': 'Cara memasang', 'inst.go': 'Pasang sekarang', 'inst.later': 'Mungkin nanti', 'inst.ok': 'OK, faham', 'inst.never': 'Jangan tunjuk lagi',
  'inst.ios1': 'Tekan butang Kongsi (petak dengan anak panah) dalam Safari.', 'inst.ios2': 'Tatal ke bawah dan tekan "Tambah ke Skrin Utama".', 'inst.ios3': 'Tekan "Tambah". Pasang sebelum memasukkan data anda.',
  'inst.and1': 'Tekan menu ⋮ di penjuru kanan atas Chrome.', 'inst.and2': 'Tekan "Pasang aplikasi" atau "Tambah ke skrin utama".', 'inst.and3': 'Tekan "Pasang" untuk mengesahkan.',
  'install.manual': 'Buka menu pelayar ⋮ dan tekan "Pasang aplikasi" atau "Tambah ke skrin utama".',
  'greet.morning': 'Selamat pagi', 'greet.afternoon': 'Selamat petang', 'greet.evening': 'Selamat malam',
  'tab.home': 'Utama', 'tab.kitchen': 'Dapur', 'tab.chores': 'Kerja', 'tab.money': 'Wang', 'tab.more': 'Lagi',

  'home.meals': 'Menu hari ini', 'home.chores': 'Kerja rumah hari ini', 'home.noChores': 'Tiada kerja hari ini. Berehatlah!',
  'home.meds': 'Ubat hari ini', 'home.bills': 'Bil akan tamat tempoh', 'home.noBills': 'Tiada bil perlu dibayar dalam 7 hari',
  'home.events': 'Akan datang', 'home.noEvents': 'Tiada acara minggu ini', 'home.budget': 'Bajet bulan ini',
  'home.noBudget': 'Tetapkan bajet bulanan untuk jejak perbelanjaan.', 'home.expiring': 'Hampir tamat tempoh',
  'home.groceryLeft': 'barang untuk dibeli', 'home.todosOpen': 'tugasan belum siap', spentOf: '{a} dibelanjakan daripada {b}',

  'install.title': 'Pasang Wifebook', 'install.desc': 'Tambah ke skrin utama untuk guna seperti aplikasi, walaupun luar talian.',
  'install.ios': 'Tekan butang Kongsi, kemudian "Tambah ke Skrin Utama".', 'install.btn': 'Pasang aplikasi', 'install.done': 'Wifebook dipasang!',

  'k.meals': 'Hidangan', 'k.recipes': 'Resipi', 'k.grocery': 'Barang dapur', 'k.pantry': 'Stok',
  'meal.breakfast': 'Sarapan', 'meal.lunch': 'Tengah hari', 'meal.dinner': 'Malam',
  'recipe.add': 'Resipi baharu', 'recipe.edit': 'Ubah resipi', 'recipes.empty': 'Belum ada resipi. Tekan + untuk tambah.',
  ingredients: 'bahan', toGrocery: '+ Beli', addedToGrocery: '{n} barang ditambah ke senarai beli',
  'grocery.ph': 'Tambah barang…', 'grocery.empty': 'Senarai barang dapur kosong.', 'grocery.clear': 'Buang {n} barang bertanda',
  'pantry.add': 'Tambah stok', 'pantry.empty': 'Belum ada stok. Tambah stok dan tarikh luput.',

  'chores.all': 'Semua kerja', 'chores.empty': 'Belum ada kerja. Tekan + untuk tambah.', 'chores.progress': '{a} daripada {b} siap minggu ini',
  'chore.add': 'Kerja baharu', 'chore.edit': 'Ubah kerja',
  'freq.daily': 'Setiap hari', 'freq.weekly': 'Setiap minggu', 'freq.monthly': 'Setiap bulan', monthDay: 'Hari ke-{n} setiap bulan',

  'm.overview': 'Ringkasan', 'm.expenses': 'Transaksi', 'm.bills': 'Bil',
  budget: 'Bajet bulanan', 'budget.monthly': 'Bajet sebulan', 'budget.set': 'Tetapkan bajet',
  spent: 'Dibelanjakan', remaining: 'Baki', overBy: 'Lebih bajet sebanyak', income: 'Pendapatan', expense: 'Perbelanjaan', balance: 'Baki bersih', byCategory: 'Belanja mengikut kategori',
  'exp.add': 'Tambah transaksi', 'exp.edit': 'Ubah transaksi', 'exp.empty': 'Tiada transaksi bulan ini.',
  'bill.add': 'Bil baharu', 'bills.empty': 'Belum ada bil. Tambah sewa, elektrik, internet…', 'bills.hint': 'Tanda bil apabila dibayar. Ia ditetapkan semula setiap bulan.',
  dueDay: 'Tarikh bayar: hari ke-{n}',

  'p.family': 'Kalendar keluarga', 'p.family.d': 'Acara, hari lahir, temu janji',
  'p.kids': 'Anak-anak', 'p.kids.d': 'Jadual sekolah, vaksin, hari lahir',
  'p.health': 'Kesihatan', 'p.health.d': 'Peringatan ubat dan nota',
  'p.notes': 'Nota', 'p.notes.d': 'Nota dan idea pantas',
  'p.todo': 'Senarai tugasan', 'p.todo.d': 'Perkara untuk diingat',
  'p.settings': 'Tetapan', 'p.settings.d': 'Bahasa, tema, sandaran',

  'cal.none': 'Tiada apa-apa pada hari ini.', 'ev.add': 'Acara baharu', 'ev.event': 'Acara', 'ev.appointment': 'Temu janji', 'ev.birthday': 'Hari lahir',
  'ev.school': 'Sekolah', 'ev.health': 'Kesihatan', birthdayOf: 'Hari lahir {name}', vaccine: 'Vaksin',
  'kids.profiles': 'Anak-anak', 'kids.add': 'Tambah anak', 'kids.empty': 'Belum ada anak ditambah.', age: '{n} tahun',
  'kids.schedule': 'Jadual sekolah (mingguan)', 'kids.addSched': 'Tambah kelas / aktiviti', 'sched.empty': 'Belum ada jadual.',
  'kids.vaccines': 'Vaksinasi', 'kids.addVacc': 'Tambah vaksinasi', 'vacc.empty': 'Belum ada rekod vaksinasi.',
  'health.meds': 'Ubat', 'health.notes': 'Nota kesihatan', 'health.today': 'Hari ini', 'health.all': 'Semua ubat',
  'med.add': 'Tambah ubat', 'meds.none': 'Tiada ubat dijadualkan hari ini.', 'meds.empty': 'Belum ada ubat ditambah.',
  'hnote.add': 'Nota kesihatan', 'hnotes.empty': 'Belum ada nota kesihatan.',
  'note.add': 'Nota baharu', 'notes.empty': 'Belum ada nota.', 'todo.ph': 'Tambah tugasan…', 'todo.empty': 'Tiada tugasan. 🎉', 'todo.clear': 'Buang yang siap',

  'f.name': 'Nama', 'f.title': 'Tajuk', 'f.category': 'Kategori', 'f.qty': 'Kuantiti', 'f.qtyPh': 'cth. 2 paket', 'f.expiry': 'Tarikh luput',
  'f.ingredients': 'Bahan-bahan', 'f.ingredientsPh': 'Satu bahan setiap baris', 'f.notes': 'Nota', 'f.repeat': 'Ulang', 'f.day': 'Hari', 'f.dueDay': 'Tarikh dalam bulan',
  'f.type': 'Jenis', 'f.amount': 'Jumlah', 'f.date': 'Tarikh', 'f.note': 'Catatan', 'f.billPh': 'cth. Elektrik', 'f.time': 'Masa',
  'f.yearly': 'Ulang setiap tahun', 'f.birth': 'Tarikh lahir', 'f.child': 'Anak', 'f.schedPh': 'cth. Kelas piano', 'f.vaccPh': 'cth. MMR',
  'f.dose': 'Dos', 'f.dosePh': 'cth. 5ml', 'f.person': 'Untuk', 'f.personPh': 'cth. Aiman', 'f.times': 'Waktu (pisah dengan koma)', 'f.pin': 'Sematkan di atas',

  's.profile': 'Profil', 's.name': 'Nama anda', 's.namePh': 'Dipaparkan pada ucapan', 's.currency': 'Simbol mata wang', 's.language': 'Bahasa',
  's.appearance': 'Paparan', 's.mode': 'Tema', 's.auto': 'Auto', 's.light': 'Cerah', 's.dark': 'Gelap', 's.accent': 'Warna aksen',
  's.font': 'Saiz teks', 's.small': 'Kecil', 's.medium': 'Sederhana', 's.large': 'Besar',
  's.notifications': 'Peringatan', 's.notifEnable': 'Aktifkan notifikasi', 's.notifHint': 'Ubat dan ringkasan harian. Berfungsi apabila aplikasi dipasang atau dibuka.',
  's.notifDenied': 'Disekat dalam tetapan pelayar. Benarkan notifikasi untuk laman ini.', 's.notifUnsupported': 'Pelayar ini tidak menyokong notifikasi.',
  's.remindTime': 'Masa ringkasan harian',
  's.data': 'Data anda', 's.dataDesc': 'Semua data disimpan dalam telefon ini sahaja. Buat sandaran kerap supaya boleh dipulihkan di telefon baharu.',
  's.backup': 'Sandaran', 's.restore': 'Pulihkan', 's.reset': 'Padam semua data',
  'backup.done': 'Fail sandaran disimpan', 'restore.confirm': 'Gantikan semua data semasa dengan sandaran ini?', 'restore.done': 'Data dipulihkan',
  'restore.bad': 'Fail ini bukan sandaran Wifebook yang sah.', 'reset.confirm': 'Padam SEMUA data dalam telefon ini? Tidak boleh diundur.', 'reset.done': 'Semua data dipadam',
  'notif.on': 'Notifikasi diaktifkan', 'notif.med': 'Masa makan ubat', 'notif.daily': 'Wifebook: hari ini',
  'notif.chores': '{n} kerja', 'notif.bills': '{n} bil hampir tamat tempoh', 'notif.expiry': '{n} barang hampir luput', 'notif.events': '{n} acara',

  'cat.produce': 'Sayur & buah', 'cat.meat': 'Daging & ikan', 'cat.dairy': 'Susu & telur', 'cat.dry': 'Barang kering', 'cat.frozen': 'Beku',
  'cat.drinks': 'Minuman', 'cat.household': 'Barang rumah', 'cat.other': 'Lain-lain',
  'cat.groceries': 'Barang dapur', 'cat.bills': 'Bil', 'cat.kids': 'Anak-anak', 'cat.health': 'Kesihatan', 'cat.transport': 'Pengangkutan',
  'cat.dining': 'Makan luar', 'cat.home': 'Rumah', 'cat.personal': 'Peribadi',
};

const DICTS = { en, ms };
export const locale = () => (state.settings.lang === 'ms' ? 'ms-MY' : 'en-MY');

export function t(key, vars) {
  let s = (DICTS[state.settings.lang] || en)[key] ?? en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
  return s;
}

export const fmtDate = (d, opts) => new Intl.DateTimeFormat(locale(), opts).format(d);
export const fmtMonth = d => fmtDate(d, { month: 'long', year: 'numeric' });
// i: 0 = Sunday … 6 = Saturday
export const dayName = (i, style = 'long') => fmtDate(new Date(2024, 0, 7 + Number(i)), { weekday: style });
