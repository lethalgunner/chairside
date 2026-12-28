// Made by `npm run help:build` from src/content/help/*.md. Don't edit by hand.
import type { Article } from './load';

export const ARTICLES: Article[] = [
 {
  "slug": "activity",
  "title": "See who did what",
  "category": "settings",
  "order": 10,
  "summary": "Every bill, payment, change and sign-in, with the person’s name.",
  "can": [],
  "who": "Clinic owners",
  "keywords": [
   "activity",
   "log",
   "audit",
   "history",
   "who changed",
   "who cancelled",
   "theft",
   "staff"
  ],
  "related": [
   "team-and-roles",
   "cancel-a-bill-or-payment"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Activity**. The newest is at the top. Pick **Money**, **Patients**, **Settings** or **Sign-ins and access** to narrow it, or pick one person."
   },
   {
    "t": "p",
    "text": "Bill and payment numbers open the bill or payment. Look here first if a bill was cancelled and you want to know who did it."
   },
   {
    "t": "p",
    "text": "Nobody can edit or delete this list from Chairside, not even the owner."
   }
  ]
 },
 {
  "slug": "bill-header",
  "title": "Bill header",
  "category": "settings",
  "order": 5,
  "summary": "Your logo, address and footer on bills, estimates and prescriptions.",
  "can": [
   "branch.manage"
  ],
  "who": null,
  "keywords": [
   "logo",
   "letterhead",
   "print",
   "footer",
   "address",
   "branding",
   "header"
  ],
  "related": [
   "print-and-share",
   "branches"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "Open **Settings → Bill header** and find the branch.",
     "Fill in **Clinic name as printed**, the address (up to 4 lines), email and **Footer**.",
     "Add your logo: PNG or JPG, under 200 KB.",
     "Look at the preview, then press **Save header**."
    ]
   },
   {
    "t": "p",
    "text": "Anything left empty uses the branch's own details. The GSTIN prints only for a GST-registered branch."
   },
   {
    "t": "p",
    "text": "New printouts use the change straight away, including reprints of older bills."
   }
  ]
 },
 {
  "slug": "book-appointments",
  "title": "Book an appointment",
  "category": "desk",
  "order": 3,
  "summary": "From the patient's page or straight from the day's free times.",
  "can": [
   "appointment.manage"
  ],
  "who": null,
  "keywords": [
   "appointment",
   "booking",
   "schedule",
   "slot",
   "calendar",
   "time",
   "double booking",
   "confirmation",
   "whatsapp"
  ],
  "related": [
   "change-an-appointment",
   "doctor-leave",
   "come-back-reminders",
   "todays-messages"
  ],
  "blocks": [
   {
    "t": "h2",
    "text": "From the patient",
    "id": "from-the-patient"
   },
   {
    "t": "ol",
    "items": [
     "On their page, press **Book appointment**.",
     "Pick the **Doctor** and the **Date**.",
     "Tap one of the **Free times**, or type an **Other time**.",
     "Set the **Length** if it isn't the usual. If your price list has lengths for treatments, pick the **Treatment** and it fills in.",
     "Add a short **Reason** if it helps. It stays inside Chairside.",
     "Press the **Book** button."
    ]
   },
   {
    "t": "h2",
    "text": "From the day",
    "id": "from-the-day"
   },
   {
    "t": "p",
    "text": "Open **Appointments**, go to the day, and tap a free time under the doctor. Then find the patient."
   },
   {
    "t": "img",
    "alt": "The day, by doctor",
    "src": "appointments.webp",
    "w": 1400,
    "h": 985
   },
   {
    "t": "h2",
    "text": "Tell the patient",
    "id": "tell-the-patient"
   },
   {
    "t": "p",
    "text": "After booking, press **Send** beside \"a WhatsApp confirmation\". WhatsApp opens with the date, time, address and an add-to-calendar link. It never mentions the doctor, the treatment or the reason. Nothing goes until you press send in WhatsApp."
   },
   {
    "t": "h2",
    "text": "What the messages mean",
    "id": "what-the-messages-mean"
   },
   {
    "t": "ul",
    "items": [
     "\"…already has someone from 12:00 to 12:15\": that doctor is taken. Chairside won't double-book a doctor, even if two people try at the same moment.",
     "**On leave**: the doctor is away. Pick another day or doctor.",
     "**Not working this day**: it's outside their usual hours. You can still book with **Other time**."
    ]
   },
   {
    "t": "tip",
    "text": "Want to see them \"in about six months\" rather than at a set time? Use a [come-back reminder](come-back-reminders) instead."
   }
  ]
 },
 {
  "slug": "branches",
  "title": "Branches",
  "category": "settings",
  "order": 4,
  "summary": "Address, GST, cash settings and UPI for each branch, and adding a new one.",
  "can": [
   "branch.manage"
  ],
  "who": null,
  "keywords": [
   "branch",
   "location",
   "add branch",
   "gstin",
   "gst registration",
   "float",
   "tolerance",
   "address",
   "upi"
  ],
  "related": [
   "upi-scan-to-pay",
   "bill-header",
   "close-the-day",
   "doctors-and-hours"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Branches**."
   },
   {
    "t": "h2",
    "text": "What you can set",
    "id": "what-you-can-set"
   },
   {
    "t": "table",
    "head": [
     "Setting",
     "What it does"
    ],
    "rows": [
     [
      "**GST registered: charge GST on taxable items at this branch**",
      "Off means the branch charges no GST at all"
     ],
     [
      "**GSTIN**",
      "Needed if registered. The first two digits must match the state"
     ],
     [
      "**Day-close tolerance (₹)**",
      "A bigger cash difference needs a written reason"
     ],
     [
      "**Opening float (₹)**",
      "Cash left in the drawer each morning. A change applies from the next day opened"
     ],
     [
      "**UPI ID for scan-to-pay**",
      "Shows a QR on bills. See [UPI scan-to-pay](upi-scan-to-pay)"
     ]
    ]
   },
   {
    "t": "p",
    "text": "Bills already issued keep the GST status and GSTIN they were issued under."
   },
   {
    "t": "h2",
    "text": "Add a branch",
    "id": "add-a-branch"
   },
   {
    "t": "ol",
    "items": [
     "Press **+ Add a branch**.",
     "Choose a 3-character code, like `PUN`. It goes in every bill number and can't ever change.",
     "Enter the name, state, address and GST details, then press **Add branch**.",
     "Set [doctors' hours](doctors-and-hours) there, and give [staff access](team-and-roles)."
    ]
   }
  ]
 },
 {
  "slug": "bring-your-data",
  "title": "Bring patients and appointments from your old software",
  "category": "start",
  "order": 4,
  "summary": "Import from Excel or CSV, with a check first that saves nothing.",
  "can": [
   "staff.manage"
  ],
  "who": null,
  "keywords": [
   "import",
   "migrate",
   "switch",
   "excel",
   "csv",
   "practo",
   "move",
   "export",
   "upload",
   "transfer"
  ],
  "related": [
   "set-up-your-clinic",
   "running-alongside",
   "not-yet"
  ],
  "blocks": [
   {
    "t": "img",
    "alt": "The import screen after pressing Check",
    "src": "import.webp",
    "w": 1400,
    "h": 1477
   },
   {
    "t": "h2",
    "text": "Before you start",
    "id": "before-you-start"
   },
   {
    "t": "ul",
    "items": [
     "Export your patients from the old software to Excel or CSV, and coming appointments if you have them.",
     "Pick the branch they belong to in the branch menu. Patients get that branch's file numbers.",
     "Choose a quiet time. A large import pauses new registrations at that branch for a few seconds."
    ]
   },
   {
    "t": "h2",
    "text": "Import patients",
    "id": "import-patients"
   },
   {
    "t": "ol",
    "items": [
     "Open **Settings → Bring your data** and stay on **1. Patients**.",
     "Copy the cells in Excel and paste them in the box, or pick a .csv file.",
     "Press **Check**. Every row says **Will add**, **Skipped** or **Problem**, with the reason. Nothing is saved yet.",
     "If any row says **Problem**, fix it in Excel, paste again and press **Check**.",
     "Press the Import button. It says how many it will add."
    ]
   },
   {
    "t": "p",
    "text": "You can do up to 1,000 rows at a time."
   },
   {
    "t": "h2",
    "text": "Then import appointments",
    "id": "then-import-appointments"
   },
   {
    "t": "p",
    "text": "Go to **2. Coming appointments** and repeat the same steps. Do patients first, because appointments find their patient by mobile number."
   },
   {
    "t": "h2",
    "text": "What it understands",
    "id": "what-it-understands"
   },
   {
    "t": "ul",
    "items": [
     "Columns are found by their names: Name, Mobile or Phone, Gender, Age, DOB; and for appointments Mobile, Patient, Date, Time, Doctor, Duration.",
     "Dates like `21/11/2026` and times like `11:00` or `4:30 pm`.",
     "Someone already here with the same mobile and name is skipped. The same mobile with a different name is added, because families share phones.",
     "Past appointments are skipped.",
     "Doctors must match a doctor at that branch. \"Dr\" and full stops don't matter."
    ]
   },
   {
    "t": "h2",
    "text": "What patients will notice",
    "id": "what-patients-will-notice"
   },
   {
    "t": "p",
    "text": "Nothing at first. Imported appointments don't trigger a booking message, since the patient already knows. The usual reminders before the appointment still go."
   },
   {
    "t": "warn",
    "text": "Money patients owe in the old software isn't imported yet. Please don't enter it as bills: that would count old work as new income. See [What Chairside doesn't do yet](not-yet)."
   }
  ]
 },
 {
  "slug": "cancel-a-bill-or-payment",
  "title": "Cancel a bill or a payment",
  "category": "money",
  "order": 5,
  "summary": "How to undo a mistake without leaving a gap in the books.",
  "can": [
   "invoice.void",
   "invoice.void_own_today",
   "receipt.cancel"
  ],
  "who": null,
  "keywords": [
   "void",
   "delete",
   "undo",
   "wrong bill",
   "mistake",
   "refund",
   "correct",
   "edit bill",
   "reverse"
  ],
  "related": [
   "make-a-bill",
   "take-a-payment",
   "done-not-billed",
   "close-the-day"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Bills and payments are never edited or deleted. You cancel the wrong one with a reason and make a new one. The old number stays, marked cancelled."
   },
   {
    "t": "h2",
    "text": "Who can do it",
    "id": "who-can-do-it"
   },
   {
    "t": "table",
    "head": [
     "To cancel",
     "Who"
    ],
    "rows": [
     [
      "Your own unpaid bill, on the day you made it",
      "Front desk"
     ],
     [
      "Any unpaid bill",
      "Branch manager, owner"
     ],
     [
      "A payment",
      "Owner only"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Cancel a bill",
    "id": "cancel-a-bill"
   },
   {
    "t": "ol",
    "items": [
     "Open the bill and press **Cancel this bill…**",
     "Say why.",
     "Answer **Was this work done?** *Yes* sends the work back to be billed again. *No* means it never happened.",
     "Confirm."
    ]
   },
   {
    "t": "p",
    "text": "**A bill with a payment on it** can't be cancelled until the payment is. The bill lists the payments to cancel first."
   },
   {
    "t": "h2",
    "text": "Cancel a payment (owner)",
    "id": "cancel-a-payment-owner"
   },
   {
    "t": "ol",
    "items": [
     "Open the patient, then the payment under **Payments**.",
     "Press **Cancel this payment…** and say why.",
     "Confirm. The bill shows as due again."
    ]
   },
   {
    "t": "h2",
    "text": "If the day is closed",
    "id": "if-the-day-is-closed"
   },
   {
    "t": "p",
    "text": "The owner has to [reopen that day](close-the-day) first. This keeps a closed day from changing without anyone noticing."
   }
  ]
 },
 {
  "slug": "change-an-appointment",
  "title": "Arrived, moved, cancelled or missed",
  "category": "desk",
  "order": 4,
  "summary": "What each button on an appointment does.",
  "can": [
   "appointment.manage"
  ],
  "who": null,
  "keywords": [
   "reschedule",
   "move",
   "cancel",
   "no-show",
   "no show",
   "missed",
   "arrived",
   "check in",
   "confirm"
  ],
  "related": [
   "book-appointments",
   "waiting-room",
   "doctor-leave"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Each appointment on **Appointments** has its own buttons."
   },
   {
    "t": "table",
    "head": [
     "Button",
     "When to use it"
    ],
    "rows": [
     [
      "**Arrived**",
      "They've walked in. This puts them in the waiting room with a token. Today only"
     ],
     [
      "**Confirm**",
      "They've told you they're coming"
     ],
     [
      "**Move**",
      "Pick a new date, time or doctor"
     ],
     [
      "**No-show**",
      "They didn't come. Today only. Pressed by mistake? Use **Undo no-show**"
     ],
     [
      "**Cancel**",
      "It isn't happening. Give a short reason, then press **Cancel appointment**"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Good to know",
    "id": "good-to-know"
   },
   {
    "t": "ul",
    "items": [
     "Moving gives the patient fresh reminders for the new time. The old ones drop away.",
     "Cancelling doesn't message the patient, so please call them.",
     "Booking an appointment closes that patient's come-back reminder. If you later cancel, set the reminder again."
    ]
   }
  ]
 },
 {
  "slug": "clinic-settings",
  "title": "Clinic settings",
  "category": "settings",
  "order": 7,
  "summary": "Clinic name, discount limits, come-back gaps, and the old-software switch.",
  "can": [
   "staff.manage"
  ],
  "who": null,
  "keywords": [
   "settings",
   "clinic name",
   "discount limit",
   "recall gap",
   "old software",
   "parallel"
  ],
  "related": [
   "discounts",
   "come-back-reminders",
   "running-alongside"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Clinic**."
   },
   {
    "t": "h2",
    "text": "Clinic name",
    "id": "clinic-name"
   },
   {
    "t": "p",
    "text": "Shown at sign-in and in the menu. What prints on bills is set separately in [Bill header](bill-header)."
   },
   {
    "t": "h2",
    "text": "Running alongside your old software?",
    "id": "running-alongside-your-old-software"
   },
   {
    "t": "p",
    "text": "Leave **Yes, we still use the old software too** ticked while you're comparing the two. Untick it when you switch over. See [Running alongside your old software](running-alongside)."
   },
   {
    "t": "h2",
    "text": "Discount limits",
    "id": "discount-limits"
   },
   {
    "t": "p",
    "text": "The most each role can take off one line, as a percent. Blank means no limit, which is how every clinic starts. As owner, you're never limited. Press **Update discount limits**."
   },
   {
    "t": "h2",
    "text": "Come-back gaps",
    "id": "come-back-gaps"
   },
   {
    "t": "p",
    "text": "How many days ahead a reminder is suggested for a check-up, cleaning, continued treatment and review. Staff can still pick any date. Press **Update come-back gaps**."
   }
  ]
 },
 {
  "slug": "close-the-day",
  "title": "Close the day",
  "category": "money",
  "order": 8,
  "summary": "Count the drawer, explain any difference, and lock the day.",
  "can": [
   "day.close"
  ],
  "who": null,
  "keywords": [
   "day close",
   "end of day",
   "cash",
   "drawer",
   "tally",
   "variance",
   "short",
   "reopen",
   "petty cash",
   "expense",
   "float"
  ],
  "related": [
   "running-alongside",
   "done-not-billed",
   "dashboard",
   "cancel-a-bill-or-payment"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Do this once a day at each branch, after the last payment."
   },
   {
    "t": "img",
    "alt": "Closing the day",
    "src": "day-close.webp",
    "w": 1400,
    "h": 1662
   },
   {
    "t": "ol",
    "items": [
     "Open **Day close**.",
     "Under **Cash paid out of the drawer**, add anything you paid in cash today, like courier or tea.",
     "Under **Count the drawer**, type how many of each note and coin. Chairside adds it up and compares it with what should be there.",
     "If you're short or over by more than the branch allows, write what happened.",
     "If you still use your old software too, enter its bill count and collection.",
     "Press **Close the day**, then **Yes, close the day**."
    ]
   },
   {
    "t": "h2",
    "text": "If the cash doesn't match",
    "id": "if-the-cash-doesnt-match"
   },
   {
    "t": "p",
    "text": "Recount first. Then look for a cash payment recorded as UPI, change given wrongly, or cash paid out that nobody entered. If you can't find it, write down what you know and close anyway. A difference with a note is fine. Never change a figure to make it zero."
   },
   {
    "t": "h2",
    "text": "After closing",
    "id": "after-closing"
   },
   {
    "t": "p",
    "text": "Nothing more can be billed, received or cancelled at that branch today. **Send summary on WhatsApp** prepares a totals-only message for the owner, with no patient names."
   },
   {
    "t": "h2",
    "text": "Closed too early?",
    "id": "closed-too-early"
   },
   {
    "t": "p",
    "text": "Only the owner can reopen a day, with a reason. Then close it again when you're done."
   },
   {
    "t": "h2",
    "text": "Look back",
    "id": "look-back"
   },
   {
    "t": "p",
    "text": "Use **Previous day** or **Go to day**. Past days are read-only. The dashboard warns you about any day that was never closed."
   }
  ]
 },
 {
  "slug": "come-back-reminders",
  "title": "Remind patients to come back",
  "category": "desk",
  "order": 6,
  "summary": "Set a check-up or cleaning for months from now, and work through who's due.",
  "can": [
   "recall.manage"
  ],
  "who": null,
  "keywords": [
   "recall",
   "follow up",
   "check-up",
   "checkup",
   "cleaning",
   "six months",
   "next visit",
   "reminder"
  ],
  "related": [
   "book-appointments",
   "clinic-settings",
   "set-up-reminders"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "A come-back reminder is not a booking. It has a date but no time, and it's there so you remember to call."
   },
   {
    "t": "h2",
    "text": "Set one",
    "id": "set-one"
   },
   {
    "t": "ol",
    "items": [
     "On the patient's page, find **Remind to come back**.",
     "Pick **Check-up**, **Cleaning**, **Continue treatment** or **Review**. The date fills in from your clinic's usual gap.",
     "Change the date if you need to, then press **Set reminder**."
    ]
   },
   {
    "t": "p",
    "text": "A new reminder replaces the old one at that branch."
   },
   {
    "t": "h2",
    "text": "Work through who's due",
    "id": "work-through-whos-due"
   },
   {
    "t": "p",
    "text": "Open **Recalls**. It shows **Overdue**, **Due today** and **Due this week**, oldest first."
   },
   {
    "t": "ul",
    "items": [
     "**Remind** opens WhatsApp with a message saying their next visit is due. It doesn't name the treatment.",
     "**Booked** when they've made a time.",
     "**Not needed** to close it."
    ]
   },
   {
    "t": "p",
    "text": "Booking an appointment closes the reminder for you."
   },
   {
    "t": "tip",
    "text": "To see a patient at a set time, press **Book appointment** instead. The gaps for each kind are set by the owner in [Clinic settings](clinic-settings)."
   }
  ]
 },
 {
  "slug": "dashboard",
  "title": "Read the dashboard",
  "category": "reports",
  "order": 1,
  "summary": "What each number means and what to do about it.",
  "can": [
   "report.branch",
   "day.close"
  ],
  "who": null,
  "keywords": [
   "today",
   "home",
   "figures",
   "summary",
   "reports",
   "owner",
   "billed",
   "collected",
   "past day",
   "streak"
  ],
  "related": [
   "close-the-day",
   "done-not-billed",
   "money-owed",
   "pilot-scorecard"
  ],
  "blocks": [
   {
    "t": "img",
    "alt": "The dashboard",
    "src": "dashboard.webp",
    "w": 1400,
    "h": 875
   },
   {
    "t": "table",
    "head": [
     "Figure",
     "What it means"
    ],
    "rows": [
     [
      "**Billed today**",
      "Bills issued today, not counting cancelled ones"
     ],
     [
      "**Collected today**",
      "Money received today, including for older bills"
     ],
     [
      "**Done, not billed**",
      "Work recorded but never charged. Aim for zero"
     ],
     [
      "**Patients owe**",
      "Everything still due on open bills"
     ]
    ]
   },
   {
    "t": "p",
    "text": "Billed and collected rarely match on a given day. People pay old bills today, and today's bills later."
   },
   {
    "t": "h2",
    "text": "Below that",
    "id": "below-that"
   },
   {
    "t": "ul",
    "items": [
     "Each branch: whether the day is closed, bills, and money by mode. \"Last 5 days all closed\" is a good habit showing.",
     "**Stock**, **Messages**, **Appointments** and **Waiting room** appear when there's something to look at.",
     "An amber note means an earlier day was never closed."
    ]
   },
   {
    "t": "h2",
    "text": "Look at another day",
    "id": "look-at-another-day"
   },
   {
    "t": "p",
    "text": "Use **Previous day**, **Next day** or **Go to day**. Past days are read-only. **Back to today** returns."
   },
   {
    "t": "h2",
    "text": "More than one branch",
    "id": "more-than-one-branch"
   },
   {
    "t": "p",
    "text": "Choose **All branches (view only)** in the branch menu to see them together."
   }
  ]
 },
 {
  "slug": "discounts",
  "title": "Give a discount",
  "category": "money",
  "order": 2,
  "summary": "A rupee amount on each line, within your limit.",
  "can": [
   "invoice.issue"
  ],
  "who": null,
  "keywords": [
   "discount",
   "concession",
   "reduce",
   "limit",
   "cap",
   "percent",
   "free"
  ],
  "related": [
   "make-a-bill",
   "clinic-settings"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Discounts are given on each line of a bill, in rupees."
   },
   {
    "t": "ol",
    "items": [
     "On the line, type the amount under **Discount (₹)**.",
     "Add a reason if you like. A box appears for it, and it's optional."
    ]
   },
   {
    "t": "p",
    "text": "A discount can't be more than the line's price. The bill records the amount and who issued it."
   },
   {
    "t": "h2",
    "text": "\"Your limit is 10%\"",
    "id": "your-limit-is-10"
   },
   {
    "t": "p",
    "text": "The owner can set the most each role may take off a line. If you go over, Chairside shows your limit in rupees for that line and won't issue the bill. Ask the owner to make the bill, or to raise the limit in [Clinic settings](clinic-settings)."
   },
   {
    "t": "p",
    "text": "The owner is never limited. Someone with two roles gets the higher limit."
   }
  ]
 },
 {
  "slug": "doctor-leave",
  "title": "Doctor leave",
  "category": "clinical",
  "order": 3,
  "summary": "Block days off, and see which bookings need moving.",
  "can": [
   "appointment.manage"
  ],
  "who": null,
  "keywords": [
   "holiday",
   "leave",
   "away",
   "vacation",
   "off",
   "block",
   "unavailable"
  ],
  "related": [
   "book-appointments",
   "change-an-appointment",
   "doctors-and-hours"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "Open **Appointments**, then **Doctor leave**.",
     "Pick the doctor, the **First day away** and the **Last day away**. Leave the last day blank for a single day.",
     "Press **Save leave**."
    ]
   },
   {
    "t": "p",
    "text": "Those days show **On leave** with no free times, at every branch."
   },
   {
    "t": "h2",
    "text": "Bookings already made",
    "id": "bookings-already-made"
   },
   {
    "t": "p",
    "text": "Chairside doesn't cancel them. It lists them under **To move**. Call each patient, then press **Move** to pick a new time."
   },
   {
    "t": "h2",
    "text": "Back early?",
    "id": "back-early"
   },
   {
    "t": "p",
    "text": "Press **Remove** beside the leave and the days open up again."
   },
   {
    "t": "tip",
    "text": "Leave is for whole days. For a late start, change the doctor's usual hours in [Doctors and hours](doctors-and-hours), or simply don't book those times."
   }
  ]
 },
 {
  "slug": "doctors-and-hours",
  "title": "Doctors and hours",
  "category": "settings",
  "order": 2,
  "summary": "Profiles, registration numbers, working hours and private calendar links.",
  "can": [
   "provider.manage"
  ],
  "who": null,
  "keywords": [
   "doctor",
   "provider",
   "hours",
   "schedule",
   "timing",
   "registration",
   "slot",
   "google calendar",
   "iphone calendar",
   "visiting",
   "consultant"
  ],
  "related": [
   "team-and-roles",
   "doctor-leave",
   "book-appointments",
   "prescriptions"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Doctors**."
   },
   {
    "t": "h2",
    "text": "Add a doctor",
    "id": "add-a-doctor"
   },
   {
    "t": "ul",
    "items": [
     "With a sign-in: invite them from [Team](team-and-roles) with the doctor role. Their profile appears here by itself.",
     "Without one, such as a visiting specialist: press **+ Doctor without a login**. You can still book and bill for them.",
     "You, the owner: press **Add me as a doctor** if you treat patients too."
    ]
   },
   {
    "t": "h2",
    "text": "Fill in the profile",
    "id": "fill-in-the-profile"
   },
   {
    "t": "p",
    "text": "Press **Edit profile**. Add the name as it should print, qualification, registration number and council. The registration number prints on prescriptions."
   },
   {
    "t": "p",
    "text": "**Appointment slot** is the usual length of a visit: 10, 15, 20 or 30 minutes. Free times on the calendar follow it."
   },
   {
    "t": "h2",
    "text": "Set the hours",
    "id": "set-the-hours"
   },
   {
    "t": "p",
    "text": "For each branch, press **Add** or **Change**, tick the working days, set the times and press **Save hours**. If they've stopped working there, press **Doesn't work here any more**."
   },
   {
    "t": "h2",
    "text": "See appointments in Google or iPhone Calendar",
    "id": "see-appointments-in-google-or-iphone-calendar"
   },
   {
    "t": "ol",
    "items": [
     "Press **Create calendar link**, then **Copy link**.",
     "For Google Calendar, on a computer: Other calendars, then From URL.",
     "For an iPhone: Settings, Calendar, Accounts, Add Subscribed Calendar."
    ]
   },
   {
    "t": "p",
    "text": "The link shows times and the branch, never patient names. These calendars update on their own schedule, so a new booking can take hours to appear. The **Appointments** page is always current."
   },
   {
    "t": "p",
    "text": "If the link gets out, press **New link (old one stops)**."
   },
   {
    "t": "h2",
    "text": "A doctor leaves",
    "id": "a-doctor-leaves"
   },
   {
    "t": "p",
    "text": "Press **Deactivate**. They're no longer offered on new bills or appointments, and old records keep their name."
   }
  ]
 },
 {
  "slug": "done-not-billed",
  "title": "Done, not billed",
  "category": "money",
  "order": 6,
  "summary": "Find work that was done but never charged for.",
  "can": [
   "invoice.issue"
  ],
  "who": null,
  "keywords": [
   "unbilled",
   "missed billing",
   "leakage",
   "forgot to bill",
   "not done",
   "remove"
  ],
  "related": [
   "make-a-bill",
   "waiting-room",
   "treatment-plans"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Unbilled**. It lists every treatment recorded without a bill, with the doctor, the date and the value. The dashboard shows the total."
   },
   {
    "t": "p",
    "text": "Work lands here when someone:"
   },
   {
    "t": "ul",
    "items": [
     "pressed **Save as done, bill later** on a bill",
     "ticked it off on a [treatment plan](treatment-plans)",
     "cancelled a bill and said the work *was* done"
    ]
   },
   {
    "t": "h2",
    "text": "Bill it",
    "id": "bill-it"
   },
   {
    "t": "p",
    "text": "Press **Bill** beside it. On the new bill, press **Add to this bill** next to the recorded work."
   },
   {
    "t": "h2",
    "text": "It never happened",
    "id": "it-never-happened"
   },
   {
    "t": "p",
    "text": "A branch manager or the owner can press **Not done: remove** and give a reason. The front desk can't, so the list stays an honest record of what was missed."
   },
   {
    "t": "tip",
    "text": "A quick look here before closing the day is the easiest money a clinic can find."
   }
  ]
 },
 {
  "slug": "export-your-data",
  "title": "Export your data",
  "category": "reports",
  "order": 4,
  "summary": "Download everything as spreadsheets, whenever you like.",
  "can": [
   "data.export"
  ],
  "who": null,
  "keywords": [
   "download",
   "csv",
   "excel",
   "backup",
   "leave",
   "export",
   "ca",
   "spreadsheet",
   "data"
  ],
  "related": [
   "gst-papers",
   "safety-and-privacy"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "It's your data. Open **Settings → Export my data** and download any of these. Each covers every branch and opens in Excel or Google Sheets."
   },
   {
    "t": "table",
    "head": [
     "File",
     "What's in it"
    ],
    "rows": [
     [
      "**Patients**",
      "Name, mobile, file numbers, age, how they heard about you"
     ],
     [
      "**Bills**",
      "One row per bill, cancelled ones included"
     ],
     [
      "**Bill lines**",
      "Every item with its HSN/SAC and tax. This is the one for your CA"
     ],
     [
      "**Payments**",
      "Every payment with its mode and reference"
     ]
    ]
   },
   {
    "t": "warn",
    "text": "These files hold patients' names and mobile numbers. Keep them on the clinic's computer, don't forward them, and delete copies you no longer need. Every download is recorded with your name."
   },
   {
    "t": "p",
    "text": "An apostrophe in front of a cell that starts with = or + is deliberate. It stops Excel from running that cell as a formula."
   }
  ]
 },
 {
  "slug": "find-and-edit-patients",
  "title": "Find a patient and fix their details",
  "category": "desk",
  "order": 2,
  "summary": "Search, what's on the patient page, and correcting a name or number.",
  "can": [
   "patient.view"
  ],
  "who": null,
  "keywords": [
   "search",
   "edit",
   "correct",
   "typo",
   "wrong number",
   "change name",
   "history",
   "statement",
   "patient page",
   "balance"
  ],
  "related": [
   "register-a-patient",
   "treatment-plans",
   "money-owed"
  ],
  "blocks": [
   {
    "t": "h2",
    "text": "Find someone",
    "id": "find-someone"
   },
   {
    "t": "p",
    "text": "Use the search box at the top of any screen, or open **Patients**. Search by name, by any 3 or more digits of the phone, or by file number."
   },
   {
    "t": "h2",
    "text": "What's on their page",
    "id": "whats-on-their-page"
   },
   {
    "t": "img",
    "alt": "A patient's page",
    "src": "patient.webp",
    "w": 1400,
    "h": 1169
   },
   {
    "t": "ul",
    "items": [
     "Four figures at the top: **Still to do**, **Done, not billed**, billed and paid, and what they owe or have paid in advance.",
     "Buttons for the next step: **New bill**, **Record payment**, **Book appointment**, **Add to today's queue**. Owners and doctors also see **Write prescription**.",
     "**Allergies**, prescriptions, treatment plans and coming appointments.",
     "**Bills**, **Payments** and an **Account statement** with the running balance."
    ]
   },
   {
    "t": "h2",
    "text": "Fix a name, mobile, sex or age",
    "id": "fix-a-name-mobile-sex-or-age"
   },
   {
    "t": "ol",
    "items": [
     "On their page, press **Edit details**.",
     "Correct it and press **Save changes**."
    ]
   },
   {
    "t": "p",
    "text": "The front desk, branch managers and the owner can do this. Each change is recorded with who made it, and what it was before."
   },
   {
    "t": "tip",
    "text": "A corrected name also shows on that patient's earlier bills."
   }
  ]
 },
 {
  "slug": "free-trial",
  "title": "Your free trial",
  "category": "start",
  "order": 6,
  "summary": "How long it lasts, what happens at the end, and why nothing gets deleted.",
  "can": [],
  "who": "Clinic owners",
  "keywords": [
   "trial",
   "days left",
   "view only",
   "ended",
   "paused",
   "locked",
   "pay",
   "price",
   "claim",
   "link",
   "start"
  ],
  "related": [
   "set-up-your-clinic",
   "export-your-data",
   "safety-and-privacy"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "We prepare your clinic and send you a private link. Open it, check your clinic's name, choose a password, and you're in. The link works once, for 14 days. If it has run out, ask us for a new one."
   },
   {
    "t": "p",
    "text": "Your trial starts the day you open the link, and lasts 14 days. While it runs, the owner sees how many days are left at the top of the screen."
   },
   {
    "t": "h2",
    "text": "When the trial ends",
    "id": "when-the-trial-ends"
   },
   {
    "t": "p",
    "text": "Nothing is deleted. Everyone can still sign in and look at patients, bills and reports, and the owner can still download it all from **Settings → Export my data**."
   },
   {
    "t": "p",
    "text": "You can't add or change anything until you carry on with Chairside. The bar at the top then says **The trial has ended.**"
   },
   {
    "t": "h2",
    "text": "If the bar says the clinic is paused",
    "id": "if-the-bar-says-the-clinic-is-paused"
   },
   {
    "t": "p",
    "text": "It works the same way: look and export, but no changes. Talk to the person who set up your clinic."
   }
  ]
 },
 {
  "slug": "gst-papers",
  "title": "GST working papers",
  "category": "reports",
  "order": 2,
  "summary": "Monthly figures for your CA, built from the tax on each bill line.",
  "can": [
   "report.gst"
  ],
  "who": null,
  "keywords": [
   "gst",
   "tax",
   "ca",
   "accountant",
   "return",
   "hsn",
   "sac",
   "cgst",
   "sgst",
   "filing",
   "exempt"
  ],
  "related": [
   "price-list",
   "export-your-data",
   "branches"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **GST working papers**, pick a **Month** and press **Show**. For each branch you see exempt and taxable supplies, CGST, SGST and IGST, and totals by HSN/SAC code."
   },
   {
    "t": "warn",
    "text": "These are working papers, not for filing. Your CA should check how each kind of item is treated. Don't file from them."
   },
   {
    "t": "h2",
    "text": "Where the numbers come from",
    "id": "where-the-numbers-come-from"
   },
   {
    "t": "p",
    "text": "Each bill line keeps the tax rate it was issued with. Changing a price, a rate or a branch's GST status never changes a bill already issued."
   },
   {
    "t": "h2",
    "text": "Give your CA the detail",
    "id": "give-your-ca-the-detail"
   },
   {
    "t": "p",
    "text": "The owner can download every bill line with its HSN/SAC and tax from [Export your data](export-your-data)."
   },
   {
    "t": "h2",
    "text": "Which rate applies to what?",
    "id": "which-rate-applies-to-what"
   },
   {
    "t": "p",
    "text": "That's for you and your CA to decide. Chairside applies what's in your [Price list](price-list) and can't give tax advice."
   }
  ]
 },
 {
  "slug": "make-a-bill",
  "title": "Make a bill",
  "category": "money",
  "order": 1,
  "summary": "Pick the doctor, add the work, and issue it.",
  "can": [
   "invoice.issue"
  ],
  "who": null,
  "keywords": [
   "invoice",
   "billing",
   "new bill",
   "treatment",
   "tooth",
   "issue",
   "gst",
   "custom item",
   "new item"
  ],
  "related": [
   "discounts",
   "take-a-payment",
   "cancel-a-bill-or-payment",
   "print-and-share"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "Open the patient and press **New bill**.",
     "Pick the **Doctor** who did the work.",
     "In **Add treatment or item**, type a few letters and press Enter. Repeat for each item.",
     "Fill in the tooth number and quantity where it matters.",
     "Check the total and press **Issue bill**, then **Yes, issue bill**."
    ]
   },
   {
    "t": "img",
    "alt": "Making a bill",
    "src": "bill.webp",
    "w": 1400,
    "h": 803
   },
   {
    "t": "p",
    "text": "The bill gets its number and you can go straight to **Record payment**."
   },
   {
    "t": "h2",
    "text": "Billing later",
    "id": "billing-later"
   },
   {
    "t": "p",
    "text": "If the work is done but you're not charging yet, press **Save as done, bill later**. It waits under [Done, not billed](done-not-billed) and appears at the top of that patient's next bill, ready to add."
   },
   {
    "t": "h2",
    "text": "The treatment isn't in the list",
    "id": "the-treatment-isnt-in-the-list"
   },
   {
    "t": "p",
    "text": "The owner can type it and press **+ New item**, right on the bill. It goes into the price list for every branch and onto this bill. Everyone else will need to ask the owner."
   },
   {
    "t": "h2",
    "text": "GST",
    "id": "gst"
   },
   {
    "t": "p",
    "text": "Tax is worked out line by line, so one bill can mix exempt treatment with taxable items. A branch that isn't GST-registered charges none. The total is rounded to the nearest rupee and shown as **Rounding**."
   },
   {
    "t": "h2",
    "text": "Made a mistake?",
    "id": "made-a-mistake"
   },
   {
    "t": "p",
    "text": "Before issuing, press × at the end of the line to take it off. After issuing, a bill can't be edited: [cancel it](cancel-a-bill-or-payment) and make a new one."
   },
   {
    "t": "tip",
    "text": "Pressed the button twice? You won't get two bills. If you're unsure, check **Bills** before trying again."
   }
  ]
 },
 {
  "slug": "medicines-and-templates",
  "title": "Medicines and prescription templates",
  "category": "settings",
  "order": 6,
  "summary": "Build your medicine list once, then prescribe in a few taps.",
  "can": [
   "medicine.manage"
  ],
  "who": null,
  "keywords": [
   "medicine",
   "drug list",
   "template",
   "dose",
   "rx",
   "formulary",
   "prescription set"
  ],
  "related": [
   "prescriptions",
   "stock"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Medicines and templates**. The owner, managers and doctors can change it."
   },
   {
    "t": "h2",
    "text": "Medicines",
    "id": "medicines"
   },
   {
    "t": "ul",
    "items": [
     "**Add common dental medicines** starts you off with about 30. A doctor should check each dose before anyone uses it.",
     "**+ Medicine** adds your own, with strength, form and usual dose.",
     "**Hide** takes one off new prescriptions. **Bring back** returns it."
    ]
   },
   {
    "t": "h2",
    "text": "Templates",
    "id": "templates"
   },
   {
    "t": "p",
    "text": "A template is a ready set, like three medicines after a root canal."
   },
   {
    "t": "ol",
    "items": [
     "Press **+ Template** and name it.",
     "Pick the treatment under **Suggest after treatment**, if there is one.",
     "Add the medicines with dose, how often and days.",
     "Add **Advice to print**, then press **Save template**."
    ]
   },
   {
    "t": "p",
    "text": "When that treatment is done today or on the patient's plan, the template gets a ★ on the prescription screen."
   },
   {
    "t": "tip",
    "text": "These only fill in the form. The doctor checks every prescription before signing."
   }
  ]
 },
 {
  "slug": "money-owed",
  "title": "Who owes money, and reminding them",
  "category": "money",
  "order": 7,
  "summary": "Open bills by age, and a polite WhatsApp nudge.",
  "can": [],
  "who": "Everyone who can see patients or reports. The front desk, managers and the owner can send reminders",
  "keywords": [
   "receivables",
   "dues",
   "outstanding",
   "balance",
   "overdue",
   "collect",
   "remind",
   "whatsapp",
   "ageing"
  ],
  "related": [
   "take-a-payment",
   "todays-messages",
   "set-up-reminders"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Receivables**. Open bills are listed oldest first, with totals for 0–30, 31–60, 61–90 and over 90 days."
   },
   {
    "t": "h2",
    "text": "Send a reminder",
    "id": "send-a-reminder"
   },
   {
    "t": "ol",
    "items": [
     "Press **Remind** beside the patient, or **Remind on WhatsApp** on their page.",
     "If you're still using your old software too, check the amount there and tick the box. If the two disagree, don't send. Find the missing entry first.",
     "Press **Open WhatsApp**. The message is ready with the first name, branch and amount. Press send there."
    ]
   },
   {
    "t": "p",
    "text": "The list then shows **Reminded today**, and later how many days ago, so nobody gets chased twice."
   },
   {
    "t": "tip",
    "text": "\"No mobile on file\" means the number isn't a valid Indian mobile. Fix it with **Edit details** on their page."
   }
  ]
 },
 {
  "slug": "my-account",
  "title": "Change your password",
  "category": "start",
  "order": 7,
  "summary": "Your own details, and a new password.",
  "can": [],
  "who": "Everyone",
  "keywords": [
   "password",
   "change",
   "account",
   "profile",
   "my account",
   "email",
   "sign out everywhere"
  ],
  "related": [
   "sign-in",
   "team-and-roles"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Press your name at the bottom of the menu to open **My account**."
   },
   {
    "t": "p",
    "text": "Type your **Current password**, then the new one twice, and press **Change password**. You stay signed in here and are signed out everywhere else."
   },
   {
    "t": "p",
    "text": "To change your name, email or access, ask your clinic's owner. Forgotten your password? See [Sign in](sign-in)."
   }
  ]
 },
 {
  "slug": "not-yet",
  "title": "What Chairside doesn't do yet",
  "category": "help",
  "order": 3,
  "summary": "Straight answers, so you can plan around the gaps.",
  "can": [],
  "who": "Everyone",
  "keywords": [
   "refund",
   "missing",
   "feature",
   "limitation",
   "coming soon",
   "roadmap",
   "opening balance",
   "app",
   "offline",
   "tooth chart",
   "x-ray",
   "lab",
   "sms",
   "email"
  ],
  "related": [
   "running-alongside",
   "take-a-payment",
   "bring-your-data"
  ],
  "blocks": [
   {
    "t": "table",
    "head": [
     "Not yet",
     "What to do for now"
    ],
    "rows": [
     [
      "Refunds",
      "Return the money and keep a note outside Chairside. Ask your owner before cancelling anything"
     ],
     [
      "Moving a payment to another bill or patient",
      "The owner cancels it and the desk records it again"
     ],
     [
      "Money owed from your old software",
      "Collect it in the old software for now"
     ],
     [
      "Real bills with GST",
      "If your clinic is registered for GST, talk to Chairside before switching to [real bills](real-bills)"
     ],
     [
      "Sending WhatsApp messages without anyone pressing send",
      "The desk sends them from **Messages**"
     ],
     [
      "Booking by patients themselves",
      "Take bookings at the desk or by phone"
     ],
     [
      "Tooth charts, X-rays and clinical notes",
      "Keep these where you do today"
     ],
     [
      "Lab orders",
      "Keep these where you do today"
     ],
     [
      "Working without internet",
      "Write it down and enter it when you're back online"
     ],
     [
      "An app from the Play Store or App Store",
      "Use the phone's browser"
     ]
    ]
   },
   {
    "t": "p",
    "text": "Need one of these? Tell your clinic owner, so it reaches the people who build Chairside."
   }
  ]
 },
 {
  "slug": "on-screen-messages",
  "title": "What does this message mean?",
  "category": "help",
  "order": 1,
  "summary": "The messages Chairside shows, in plain words, with what to do.",
  "can": [],
  "who": "Everyone who signs in",
  "keywords": [
   "error",
   "message",
   "warning",
   "problem",
   "not working",
   "failed",
   "stuck",
   "slow",
   "saving"
  ],
  "related": [
   "sign-in",
   "running-alongside"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Search this page for a few words from your message (Ctrl+F, or ⌘F on a Mac)."
   },
   {
    "t": "h2",
    "text": "Connection and sign-in",
    "id": "connection-and-sign-in"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**Chairside was just updated. Reload the page, then try again. Nothing was saved.**",
      "Press **Reload the page** and enter it again"
     ],
     [
      "**Not sent: check the internet and press again. Nothing was saved.**",
      "Check the internet, then press the button again. It's safe: you won't get two"
     ],
     [
      "**Something went wrong and nothing was saved. Try again. If it keeps happening, contact Chairside (Settings → Plan).**",
      "Try once more. If it repeats, tell the owner what you were doing"
     ],
     [
      "**This page didn't load**",
      "Press **Try again**. Bills and payments already saved are safe"
     ],
     [
      "**You were signed out. Nothing was saved.**",
      "Sign in and enter the form again"
     ],
     [
      "**Too many attempts. Try again in 15 minutes.**",
      "Wait 15 minutes"
     ]
    ]
   },
   {
    "t": "p",
    "text": "If a button stays on **Saving…** for more than a few seconds, don't press it again. Open the patient and check whether it was saved."
   },
   {
    "t": "h2",
    "text": "Branches and access",
    "id": "branches-and-access"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**Pick a branch in the branch menu before creating anything.**",
      "You're viewing all branches. Pick one"
     ],
     [
      "**You don't have access to settings.**",
      "Your role doesn't include it. Ask the owner"
     ],
     [
      "**That record doesn't exist, or it belongs to a branch you can't see.**",
      "Check the branch menu, or ask the owner"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Bills",
    "id": "bills"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**Pick the doctor who did the work.**",
      "Choose the doctor at the top of the bill"
     ],
     [
      "**That doctor does not work at this branch.**",
      "Pick another doctor, or ask the owner to add hours there"
     ],
     [
      "**One of those items is not in this branch's price list.**",
      "Ask the owner to add it or reactivate it"
     ],
     [
      "**One of those procedures is already billed or belongs elsewhere.**",
      "Someone billed it already. Look under **Bills**"
     ],
     [
      "**This bill has payments. Cancel them first, then cancel the bill.**",
      "The owner cancels the payments first"
     ],
     [
      "**Only the owner can cancel this bill.**",
      "You can cancel only your own unpaid bills, on the same day"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Payments and day close",
    "id": "payments-and-day-close"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**Confirm that the extra amount should be kept as an advance.**",
      "They've paid more than they owe. Tick the box if that's right"
     ],
     [
      "**Each way of paying once: add the amounts for the same way together.**",
      "You've split into two cash parts, say. Make them one"
     ],
     [
      "**Count the cash in the drawer first (enter 0 if it is empty).**",
      "Type the count of notes and coins"
     ],
     [
      "**Write what happened to the difference before closing.**",
      "Say why the cash is short or over"
     ],
     [
      "**Today is already closed.**",
      "Someone closed it. Only the owner can reopen it"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Appointments and waiting room",
    "id": "appointments-and-waiting-room"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**That time has been booked for someone else since. Book a new time instead.**",
      "Someone took it while you were booking. Pick another"
     ],
     [
      "**Only today's appointments can be marked arrived.**",
      "Check the date you're looking at"
     ],
     [
      "**Only today's queue can change.**",
      "Yesterday's waiting room is closed. Add them to today's"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Team",
    "id": "team"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**That email already belongs to someone else in this clinic.**",
      "Find them in the list, or use another email"
     ],
     [
      "**Reactivate them before sending a new link.**",
      "They were deactivated. Press **Reactivate** first"
     ],
     [
      "**This is the last active owner. Add another owner first.**",
      "A clinic always needs one owner"
     ],
     [
      "**That is their only role. Deactivate them instead, or add the new role first.**",
      "Add the new role, then remove the old one"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Importing",
    "id": "importing"
   },
   {
    "t": "table",
    "head": [
     "Message",
     "What to do"
    ],
    "rows": [
     [
      "**No patient with this mobile. Import patients first.**",
      "Import patients, then appointments"
     ],
     [
      "**Fix the rows marked Problem, paste again and press Check. Nothing is imported until every row is right.**",
      "Fix them in Excel, then paste again"
     ]
    ]
   }
  ]
 },
 {
  "slug": "pilot-scorecard",
  "title": "Pilot scorecard",
  "category": "reports",
  "order": 3,
  "summary": "Five measures that show whether you're ready to switch over.",
  "can": [
   "report.branch"
  ],
  "who": null,
  "keywords": [
   "pilot",
   "scorecard",
   "parallel run",
   "pass mark",
   "ready",
   "measure"
  ],
  "related": [
   "running-alongside",
   "close-the-day",
   "dashboard"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "**Pilot scorecard** shows while you're still using your old software too. Pick dates and press **Show**. It opens on the last 5 days, and can cover up to 31."
   },
   {
    "t": "table",
    "head": [
     "Measure",
     "Pass mark"
    ],
    "rows": [
     [
      "Old software's bills that are also in Chairside",
      "80% or more"
     ],
     [
      "Days where bill count and collection both match",
      "4 of every 5"
     ],
     [
      "Middle time to register a patient",
      "Under 40 seconds"
     ],
     [
      "Days the owner opened the dashboard",
      "3 of every 5"
     ],
     [
      "Days closed",
      "For information"
     ]
    ]
   },
   {
    "t": "p",
    "text": "Only days with activity count, so a holiday doesn't lower the score."
   },
   {
    "t": "h2",
    "text": "A result looks wrong",
    "id": "a-result-looks-wrong"
   },
   {
    "t": "p",
    "text": "Almost always, the old software's figures weren't entered at day close. Check that first."
   }
  ]
 },
 {
  "slug": "plan-and-contact",
  "title": "Your plan, workspace ID, and how to reach us",
  "category": "settings",
  "order": 9,
  "summary": "What you have, what it costs, and the number to quote when you write to us.",
  "can": [],
  "who": "Clinic owners",
  "keywords": [
   "plan",
   "licence",
   "license",
   "price",
   "renewal",
   "workspace id",
   "support",
   "contact",
   "email",
   "help",
   "pilot",
   "trial"
  ],
  "related": [
   "free-trial",
   "export-your-data",
   "activity"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Plan**. It shows your plan, its price, how long it runs, and how many branches and people you have."
   },
   {
    "t": "h2",
    "text": "Your workspace ID",
    "id": "your-workspace-id"
   },
   {
    "t": "p",
    "text": "Every clinic has one. It looks like CS-482-716 and never changes. It's also at the bottom of the menu, on every screen, so anyone at the clinic can read it out."
   },
   {
    "t": "p",
    "text": "Include it when you write to us, so we know which clinic you mean. It isn't a password: knowing it doesn't let anyone in."
   },
   {
    "t": "warn",
    "text": "Never send us a password, or a patient's name or number."
   }
  ]
 },
 {
  "slug": "prescriptions",
  "title": "Write a prescription",
  "category": "clinical",
  "order": 2,
  "summary": "Templates, allergies, signing, and correcting one later.",
  "can": [
   "rx.write"
  ],
  "who": null,
  "keywords": [
   "prescription",
   "medicine",
   "rx",
   "drug",
   "dose",
   "sign",
   "allergy",
   "template",
   "antibiotic",
   "doctor"
  ],
  "related": [
   "medicines-and-templates",
   "doctors-and-hours",
   "print-and-share"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "On the patient's page, press **Write prescription**.",
     "Check **Allergies** first. What you type is saved on the patient and printed on every prescription.",
     "Tap a template, or type a medicine and press Enter. A ★ marks templates that fit today's treatment or the patient's plan.",
     "Check each dose, how often, and for how many days.",
     "Add **Advice** if you like, then press **Sign prescription**."
    ]
   },
   {
    "t": "img",
    "alt": "Writing a prescription",
    "src": "prescription.webp",
    "w": 1400,
    "h": 1108
   },
   {
    "t": "warn",
    "text": "Templates and starting doses only save typing. The doctor signing is responsible for checking every line."
   },
   {
    "t": "h2",
    "text": "Fix one that's already signed",
    "id": "fix-one-thats-already-signed"
   },
   {
    "t": "p",
    "text": "A signed prescription can't be edited. Open it and press **Correct (new prescription)**. The new one takes over, and the old one is marked as replaced."
   },
   {
    "t": "h2",
    "text": "You can't sign yet",
    "id": "you-cant-sign-yet"
   },
   {
    "t": "p",
    "text": "Only a doctor with a profile at this branch can sign."
   },
   {
    "t": "ul",
    "items": [
     "Owner who also treats patients: press **Add me as a doctor and continue**.",
     "Doctor at a different branch: ask the owner to add this branch to your hours.",
     "\"Your registration number isn't set\": you can still sign, but the number won't print. The owner adds it in [Doctors and hours](doctors-and-hours)."
    ]
   }
  ]
 },
 {
  "slug": "price-list",
  "title": "Price list",
  "category": "settings",
  "order": 3,
  "summary": "Treatments, prices and GST. Add one, or paste hundreds from Excel.",
  "can": [
   "catalogue.manage"
  ],
  "who": null,
  "keywords": [
   "price",
   "rates",
   "treatment list",
   "catalogue",
   "fee",
   "procedure",
   "paste",
   "excel",
   "gst rate",
   "hsn",
   "sac",
   "deactivate"
  ],
  "related": [
   "make-a-bill",
   "gst-papers",
   "set-up-your-clinic"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings → Price list**. There's one list for every branch."
   },
   {
    "t": "img",
    "alt": "The price list",
    "src": "price-list.webp",
    "w": 1400,
    "h": 923
   },
   {
    "t": "h2",
    "text": "Add or change one",
    "id": "add-or-change-one"
   },
   {
    "t": "ol",
    "items": [
     "Press **Add item**, or **Edit** beside an existing one.",
     "Give it a short code like `RCT`. The code can't change later.",
     "Enter the name, price before GST, and **GST treatment**.",
     "Press **Add item** or **Save changes**."
    ]
   },
   {
    "t": "p",
    "text": "A new price applies to bills from now on. Bills already issued keep the old one."
   },
   {
    "t": "p",
    "text": "Two handy extras:"
   },
   {
    "t": "ul",
    "items": [
     "**Appointment length (min)** sets how long to book for that treatment.",
     "**Suggest coming back after (days)** offers a come-back reminder once it's billed, such as 182 for a cleaning."
    ]
   },
   {
    "t": "h2",
    "text": "Paste many from Excel",
    "id": "paste-many-from-excel"
   },
   {
    "t": "ol",
    "items": [
     "Press **Paste from Excel**.",
     "In Excel, have 7 columns in this order: Code, Name, Category, Price (₹), GST treatment, HSN/SAC, GST %.",
     "Copy the rows, paste them in the box and press **Check**.",
     "Each row says **New**, **Will update** or **Error**. Fix errors in Excel and paste again.",
     "Press the **Save** button. Nothing is saved until every row is right."
    ]
   },
   {
    "t": "p",
    "text": "GST treatment can be `exempt`, `prosthetic`, `retail`, `cosmetic` or `other`. You can paste up to 500 rows at a time."
   },
   {
    "t": "h2",
    "text": "Stop offering something",
    "id": "stop-offering-something"
   },
   {
    "t": "p",
    "text": "Press **Deactivate**. It stays on old bills but can't be added to new ones. **Reactivate** brings it back."
   },
   {
    "t": "tip",
    "text": "GST rates here haven't been confirmed by a CA. Check yours before relying on them."
   }
  ]
 },
 {
  "slug": "print-and-share",
  "title": "Print or save a bill",
  "category": "money",
  "order": 9,
  "summary": "Bills, estimates and prescriptions, on paper or as a PDF.",
  "can": [
   "patient.view"
  ],
  "who": null,
  "keywords": [
   "print",
   "pdf",
   "download",
   "printer",
   "share",
   "letterhead",
   "test bill"
  ],
  "related": [
   "bill-header",
   "make-a-bill",
   "treatment-plans",
   "prescriptions"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "Open the bill and press **Print**. For a plan, press **Print estimate**. A signed prescription is ready to print as soon as you open it.",
     "Press **Print or save as PDF**.",
     "In your browser's print window, pick your printer, or choose \"Save as PDF\"."
    ]
   },
   {
    "t": "p",
    "text": "To send a bill to a patient, save it as a PDF and attach it yourself in WhatsApp or email."
   },
   {
    "t": "p",
    "text": "The logo, address and footer come from [Bill header](bill-header)."
   },
   {
    "t": "warn",
    "text": "While your clinic is testing alongside its old software, bills print as **TEST BILL · NOT A TAX INVOICE**. Don't give those to patients. The owner switches to real ones in [Settings → Real bills](real-bills)."
   }
  ]
 },
 {
  "slug": "real-bills",
  "title": "Switch from test bills to real bills",
  "category": "settings",
  "order": 8,
  "summary": "When and how to drop the “test bill” label.",
  "can": [],
  "who": "Clinic owners",
  "keywords": [
   "test bill",
   "not a tax invoice",
   "real",
   "label",
   "remove",
   "number",
   "series",
   "ca",
   "go live"
  ],
  "related": [
   "bill-header",
   "print-and-share",
   "running-alongside"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "A new clinic starts on test bills. They print **TEST BILL · NOT A TAX INVOICE**, so nobody gives one to a patient while you're still trying Chairside out."
   },
   {
    "t": "h2",
    "text": "To switch",
    "id": "to-switch"
   },
   {
    "t": "ol",
    "items": [
     "Show your CA a printed bill. Check the name and address at the top in [Bill header](bill-header).",
     "Open **Settings → Real bills**.",
     "Tick both boxes and press **Switch to real bills**."
    ]
   },
   {
    "t": "p",
    "text": "If you still use your old software too, turn that off first in **Settings → Clinic**."
   },
   {
    "t": "h2",
    "text": "What changes",
    "id": "what-changes"
   },
   {
    "t": "ul",
    "items": [
     "New bills and payments lose the \"test\" label and start at number 1.",
     "Bills you've already made stay as test bills. If a patient needs a real one, cancel the test bill and make it again.",
     "What patients owe, payments and reports carry on as they are."
    ]
   },
   {
    "t": "p",
    "text": "You can press **Go back to test bills** only until your first real bill or payment."
   },
   {
    "t": "warn",
    "text": "Registered for GST? Talk to Chairside first. We go through the tax on your bills with your CA before they become real."
   }
  ]
 },
 {
  "slug": "register-a-patient",
  "title": "Register a patient",
  "category": "desk",
  "order": 1,
  "summary": "Mobile, name, sex and age. Everything else can wait.",
  "can": [
   "patient.register"
  ],
  "who": null,
  "keywords": [
   "new patient",
   "add patient",
   "duplicate",
   "family",
   "baby",
   "same phone",
   "file number"
  ],
  "related": [
   "find-and-edit-patients",
   "make-a-bill",
   "waiting-room"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "Press **New patient** at the top of the menu.",
     "Type the **Mobile**. +91, spaces and a leading 0 are fine.",
     "Type the **Full name**, then pick the sex and enter the age.",
     "Press **Register patient**."
    ]
   },
   {
    "t": "p",
    "text": "Chairside gives them a file number and opens their page, ready to bill or book."
   },
   {
    "t": "img",
    "alt": "The new patient form",
    "src": "new-patient.webp",
    "w": 1400,
    "h": 954
   },
   {
    "t": "h2",
    "text": "\"This may already be a patient\"",
    "id": "this-may-already-be-a-patient"
   },
   {
    "t": "p",
    "text": "If the mobile or name looks familiar, Chairside lists who it found."
   },
   {
    "t": "ul",
    "items": [
     "Same person? Click their name and use the record that's already there.",
     "Someone else, such as a child on a parent's phone? Tick that this is a different person, then press **Register anyway.**"
    ]
   },
   {
    "t": "h2",
    "text": "Good to know",
    "id": "good-to-know"
   },
   {
    "t": "ul",
    "items": [
     "For a baby under 1, enter 0 as the age. If someone isn't sure, a close guess is fine. You can fix it later with **Edit details**.",
     "**How did they hear about us?** is optional, and helps the owner see what brings patients in.",
     "If **New patient** is missing, pick a branch in the branch menu first."
    ]
   }
  ]
 },
 {
  "slug": "running-alongside",
  "title": "Running alongside your old software",
  "category": "start",
  "order": 5,
  "summary": "How to compare the two systems each day, and when to switch over.",
  "can": [],
  "who": "Everyone, during the changeover",
  "keywords": [
   "parallel run",
   "old system",
   "compare",
   "pilot",
   "switch over",
   "mismatch",
   "does not match",
   "numbers different",
   "test bill"
  ],
  "related": [
   "close-the-day",
   "pilot-scorecard",
   "clinic-settings"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "For the first days, enter everything in both systems. Your old software stays the official record until you decide to switch."
   },
   {
    "t": "h2",
    "text": "Each day",
    "id": "each-day"
   },
   {
    "t": "ol",
    "items": [
     "Enter every patient, bill and payment in Chairside as it happens, not at the end of the day.",
     "At closing, open **Day close**. Under **Check against the old system (pilot)**, type the old software's bill count and collection.",
     "Chairside says whether they match. If not, it tells you how many bills or how much money may be missing.",
     "Add anything missing, then close the day."
    ]
   },
   {
    "t": "warn",
    "text": "Bills made during this time say **TEST BILL · NOT A TAX INVOICE** when printed. Give patients the bill from your old software, not this one. When you're ready to bill only in Chairside, see [Switch from test bills to real bills](real-bills)."
   },
   {
    "t": "h2",
    "text": "If the numbers don't match",
    "id": "if-the-numbers-dont-match"
   },
   {
    "t": "p",
    "text": "Check these in order. It's nearly always one of the first two."
   },
   {
    "t": "ul",
    "items": [
     "A bill or payment was entered in only one system.",
     "A payment was entered under a different mode, such as UPI instead of cash.",
     "A discount was entered differently.",
     "The old software's day ends at a different time."
    ]
   },
   {
    "t": "p",
    "text": "If you can't explain a difference in a bill total or in tax, stop and tell the owner. Don't adjust a figure to make it match."
   },
   {
    "t": "h2",
    "text": "When to switch over",
    "id": "when-to-switch-over"
   },
   {
    "t": "p",
    "text": "A good test is five working days in a row where both the bill count and the collection match. The owner can follow this on the [Pilot scorecard](pilot-scorecard)."
   },
   {
    "t": "p",
    "text": "To switch, the owner opens **Settings → Clinic** and unticks **Yes, we still use the old software too**. The comparison boxes, the scorecard and the \"I checked the old software\" tick disappear. Nothing is deleted, and ticking it again brings them back."
   }
  ]
 },
 {
  "slug": "safety-and-privacy",
  "title": "Keeping patient information safe",
  "category": "help",
  "order": 2,
  "summary": "Simple habits that protect patients and the clinic.",
  "can": [],
  "who": "Everyone who signs in",
  "keywords": [
   "privacy",
   "security",
   "data",
   "dpdp",
   "safe",
   "phishing",
   "password",
   "confidential",
   "photo",
   "screenshot"
  ],
  "related": [
   "sign-in",
   "team-and-roles",
   "export-your-data"
  ],
  "blocks": [
   {
    "t": "h2",
    "text": "Every day",
    "id": "every-day"
   },
   {
    "t": "ul",
    "items": [
     "Use your own sign-in. Never share it.",
     "Press **Sign out** on a shared computer.",
     "Turn the screen away from the waiting area where you can.",
     "Don't put treatments or reasons in WhatsApp messages. Chairside's own messages leave them out on purpose."
    ]
   },
   {
    "t": "h2",
    "text": "When you ask for help",
    "id": "when-you-ask-for-help"
   },
   {
    "t": "p",
    "text": "Hide patient names and phone numbers in screenshots. A bill number or file number is enough for us to understand."
   },
   {
    "t": "h2",
    "text": "If something seems wrong",
    "id": "if-something-seems-wrong"
   },
   {
    "t": "p",
    "text": "Tell the owner straight away if:"
   },
   {
    "t": "ul",
    "items": [
     "a link or a downloaded file went to the wrong person",
     "someone used a sign-in that isn't theirs",
     "you can see something you don't think you should",
     "someone asks for your password, even if they say they're from Chairside"
    ]
   },
   {
    "t": "h2",
    "text": "For owners",
    "id": "for-owners"
   },
   {
    "t": "ul",
    "items": [
     "[Deactivate](team-and-roles) people the day they leave.",
     "Send invite and reset links privately, never in a group.",
     "Keep [exported files](export-your-data) on the clinic's computer, and delete old copies.",
     "If a patient asks to see, correct or delete their information, speak to your legal adviser. Some records have to be kept for a time."
    ]
   },
   {
    "t": "h2",
    "text": "What Chairside does",
    "id": "what-chairside-does"
   },
   {
    "t": "ul",
    "items": [
     "Each person sees only the branches and screens their role allows.",
     "Every change to money, patients and access is recorded with a name and a time.",
     "Your clinic's data is stored in India, in Mumbai.",
     "Passwords are stored scrambled. Nobody can read them, including us."
    ]
   }
  ]
 },
 {
  "slug": "set-up-reminders",
  "title": "Choose when reminders go and what they say",
  "category": "messages",
  "order": 2,
  "summary": "Start from a suggested set, then change the timing and wording.",
  "can": [
   "staff.manage"
  ],
  "who": null,
  "keywords": [
   "reminders",
   "automation",
   "template",
   "wording",
   "hindi",
   "quiet hours",
   "rules",
   "schedule",
   "configure",
   "whatsapp message"
  ],
  "related": [
   "todays-messages",
   "clinic-settings",
   "come-back-reminders"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Nothing goes to patients until you switch something on."
   },
   {
    "t": "img",
    "alt": "Reminder settings",
    "src": "reminders.webp",
    "w": 1400,
    "h": 862
   },
   {
    "t": "h2",
    "text": "The quick start",
    "id": "the-quick-start"
   },
   {
    "t": "ol",
    "items": [
     "Open **Settings → Reminders**.",
     "Press **Add suggested reminders**."
    ]
   },
   {
    "t": "p",
    "text": "You get a booking confirmation, reminders 1 day and 2 hours before, a note after a missed appointment, one when a come-back is due, and one for money owed every 7 days, up to 3 times. **Pause** or **Remove** any you don't want."
   },
   {
    "t": "h2",
    "text": "Add your own",
    "id": "add-your-own"
   },
   {
    "t": "ol",
    "items": [
     "Press **+ Add a reminder**.",
     "Pick **When**: right after booking, before the appointment, after a missed one, after a visit, when a come-back is due, or money owed.",
     "Pick the **Wording** and the branch, then press **Add reminder**."
    ]
   },
   {
    "t": "p",
    "text": "You can have up to 6 per appointment."
   },
   {
    "t": "h2",
    "text": "Write your own wording",
    "id": "write-your-own-wording"
   },
   {
    "t": "p",
    "text": "Press **+ New wording** and write in English or Hindi. Tap a detail to insert it, such as `{first_name}` or `{time}`, and check the preview."
   },
   {
    "t": "p",
    "text": "If a detail is missing, that line is left out. No phone number set means no \"call us on\" line."
   },
   {
    "t": "p",
    "text": "There's no detail for the treatment or the reason, on purpose: a phone screen isn't private. The doctor's name appears only if you tick **Allow the doctor's name in appointment messages**."
   },
   {
    "t": "tip",
    "text": "Read the suggested Hindi before using it, or ask someone who writes Hindi well."
   },
   {
    "t": "h2",
    "text": "Quiet hours",
    "id": "quiet-hours"
   },
   {
    "t": "p",
    "text": "Set **Quiet from** and **Until**. They start as 9 pm to 8 am. A reminder due in that time waits until morning, or goes the evening before an early appointment."
   },
   {
    "t": "h2",
    "text": "Moved and cancelled appointments",
    "id": "moved-and-cancelled-appointments"
   },
   {
    "t": "p",
    "text": "A moved appointment gets fresh reminders for its new time. A cancelled one gets none."
   }
  ]
 },
 {
  "slug": "set-up-your-clinic",
  "title": "Set up your clinic",
  "category": "start",
  "order": 2,
  "summary": "The owner's checklist, from an empty clinic to the first bill.",
  "can": [
   "staff.manage"
  ],
  "who": null,
  "keywords": [
   "getting started",
   "onboarding",
   "new clinic",
   "checklist",
   "first time"
  ],
  "related": [
   "price-list",
   "doctors-and-hours",
   "bill-header",
   "team-and-roles",
   "bring-your-data"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Open **Settings**, then **Getting started checklist**. Each step ticks itself off when it's done, so you can stop and come back."
   },
   {
    "t": "h2",
    "text": "The steps",
    "id": "the-steps"
   },
   {
    "t": "ol",
    "items": [
     "**Add your treatments and prices.** Paste them from Excel or add them one by one. See [Price list](price-list).",
     "**Set up your doctors**: registration numbers, working days and hours. See [Doctors and hours](doctors-and-hours).",
     "**Bill header and UPI**: your logo, address and footer, and the UPI ID patients pay to. See [Bill header](bill-header) and [UPI scan-to-pay](upi-scan-to-pay).",
     "**Invite your front desk.** One sign-in per person, never shared. See [Team and roles](team-and-roles).",
     "**Register your first patient**, or [bring everyone from your old software](bring-your-data) at once.",
     "**Make your first bill.** See [Make a bill](make-a-bill)."
    ]
   },
   {
    "t": "h2",
    "text": "Worth doing in the first week",
    "id": "worth-doing-in-the-first-week"
   },
   {
    "t": "ul",
    "items": [
     "Check each branch's details in **Settings → Branches**: phone, address and GST status.",
     "Set the cash left in the drawer each morning, and how big a cash difference needs a written reason. See [Branches](branches).",
     "Turn on [reminders](set-up-reminders). Nothing goes to patients until you do.",
     "Still using your old software too? Read [Running alongside your old software](running-alongside)."
    ]
   },
   {
    "t": "tip",
    "text": "Ask your CA to check the GST treatment of each item before you rely on it. Chairside applies what you enter; it doesn't decide what the law says."
   }
  ]
 },
 {
  "slug": "sign-in",
  "title": "Sign in, and what to do if you can't",
  "category": "start",
  "order": 3,
  "summary": "Your first password, forgotten passwords, and being signed out.",
  "can": [],
  "who": "Everyone who signs in",
  "keywords": [
   "login",
   "log in",
   "password",
   "forgot",
   "reset",
   "locked",
   "expired",
   "link",
   "session",
   "signed out",
   "too many attempts"
  ],
  "related": [
   "team-and-roles",
   "safety-and-privacy"
  ],
  "blocks": [
   {
    "t": "h2",
    "text": "The first time",
    "id": "the-first-time"
   },
   {
    "t": "ol",
    "items": [
     "The owner sends you a private link. Open it on your own phone or computer.",
     "Choose a password of at least 10 characters. A short sentence is easiest to remember.",
     "Type it again and press **Set password and sign in**."
    ]
   },
   {
    "t": "p",
    "text": "The link works once and lasts 72 hours. Nobody else ever sees your password, not even the owner."
   },
   {
    "t": "h2",
    "text": "Every day after that",
    "id": "every-day-after-that"
   },
   {
    "t": "p",
    "text": "Go to your clinic's Chairside address, enter your email and password, and press **Sign in**. You stay signed in for 12 hours after you last used it. On a shared computer, press **Sign out** when you leave."
   },
   {
    "t": "h2",
    "text": "If you can't get in",
    "id": "if-you-cant-get-in"
   },
   {
    "t": "table",
    "head": [
     "What the screen says",
     "What to do"
    ],
    "rows": [
     [
      "**Email or password is incorrect.**",
      "Check caps lock and the spelling of your email, then try once more"
     ],
     [
      "**Too many attempts. Try again in 15 minutes.**",
      "Wait 15 minutes. A new password won't make it quicker"
     ],
     [
      "**Link not valid**",
      "The link was used already or is over 72 hours old. Ask the owner for a new one"
     ],
     [
      "**You were signed out. Nothing was saved.**",
      "Your session ended while a form was open. Sign in and you return to the same page. Enter the form again"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Forgot your password",
    "id": "forgot-your-password"
   },
   {
    "t": "p",
    "text": "Ask the owner. They open **Settings → Team** and press **Reset password link** beside your name, then send you the link privately. Your old password keeps working until you use the new link, and using it signs you out everywhere else."
   },
   {
    "t": "p",
    "text": "If your sign-in page shows **Forgot password?**, you can email yourself a link instead."
   },
   {
    "t": "warn",
    "text": "Chairside will never ask for your password by phone, email or WhatsApp. If someone does, don't share it, and tell the owner."
   }
  ]
 },
 {
  "slug": "start-here",
  "title": "Chairside in five minutes",
  "category": "start",
  "order": 1,
  "summary": "What each screen is for, and the few things worth knowing on day one.",
  "can": [],
  "who": "Everyone who signs in",
  "keywords": [
   "overview",
   "menu",
   "sidebar",
   "introduction",
   "basics",
   "search",
   "phone",
   "mobile",
   "branch"
  ],
  "related": [
   "sign-in",
   "register-a-patient",
   "make-a-bill",
   "close-the-day"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Chairside runs the front desk and keeps the clinic's books in step. You register a patient, bill the work, take the payment and close the day. The reports fill themselves in from that."
   },
   {
    "t": "img",
    "alt": "Today, the first screen after signing in",
    "src": "dashboard.webp",
    "w": 1400,
    "h": 875
   },
   {
    "t": "h2",
    "text": "The menu",
    "id": "the-menu"
   },
   {
    "t": "p",
    "text": "You see only what your role can use, so your menu may be shorter than a colleague's."
   },
   {
    "t": "table",
    "head": [
     "Menu",
     "What it's for"
    ],
    "rows": [
     [
      "**Dashboard**",
      "Today at a glance: billed, collected, done but not billed, and who owes"
     ],
     [
      "**Appointments**",
      "The day by doctor. Book, move, cancel, mark arrived"
     ],
     [
      "**Waiting room**",
      "Who's here now, by token number"
     ],
     [
      "**Messages**",
      "WhatsApp reminders to send today. Shows once the owner has set reminders up"
     ],
     [
      "**Day close**",
      "Count the cash and close the day"
     ],
     [
      "**Unbilled**",
      "Work that was done but never billed"
     ],
     [
      "**Patients**",
      "Find or register anyone"
     ],
     [
      "**Bills**",
      "Every bill, with today's totals"
     ],
     [
      "**Receivables**",
      "Who owes money, oldest first"
     ],
     [
      "**Recalls**",
      "Patients due to come back"
     ],
     [
      "**Stock**",
      "Medicines and clinic supplies"
     ],
     [
      "**Settings**",
      "Prices, team, doctors, branches and more"
     ]
    ]
   },
   {
    "t": "h2",
    "text": "Pick your branch first",
    "id": "pick-your-branch-first"
   },
   {
    "t": "p",
    "text": "The **Branch** menu at the top decides where bills, payments and appointments go. If you work at more than one branch, check it when you sit down."
   },
   {
    "t": "p",
    "text": "**All branches (view only)** shows everything together, but nothing can be added from there. If a button you expect is missing, this is usually why."
   },
   {
    "t": "h2",
    "text": "Find a patient from anywhere",
    "id": "find-a-patient-from-anywhere"
   },
   {
    "t": "p",
    "text": "Type a name, any 3 or more digits of their phone, or a file number in the search box at the top. Pressing `/` on the keyboard jumps to it."
   },
   {
    "t": "h2",
    "text": "Three rules that explain most things",
    "id": "three-rules-that-explain-most-things"
   },
   {
    "t": "ul",
    "items": [
     "Nothing issued is ever edited. A wrong bill or payment is cancelled with a reason, and you make a new one. The old number stays, so there are never gaps.",
     "Balances add themselves up from bills and payments. Nobody can type one in.",
     "Changes carry a name. Bills, payments, patient details and access are recorded with who did what. That's why each person needs their own sign-in."
    ]
   },
   {
    "t": "h2",
    "text": "On a phone",
    "id": "on-a-phone"
   },
   {
    "t": "p",
    "text": "Open the same address in the phone's browser. The menu wraps at the top and tables become cards. There's no app to install."
   }
  ]
 },
 {
  "slug": "stock",
  "title": "Keep track of stock",
  "category": "stock",
  "order": 1,
  "summary": "Medicines and clinic supplies, with low-stock and expiry warnings.",
  "can": [
   "stock.manage"
  ],
  "who": null,
  "keywords": [
   "inventory",
   "medicines",
   "supplies",
   "gloves",
   "reorder",
   "expiry",
   "expired",
   "count",
   "low stock",
   "consumables"
  ],
  "related": [
   "medicines-and-templates",
   "price-list"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Each branch has its own shelf. Pick a branch in the branch menu, then open **Stock**."
   },
   {
    "t": "img",
    "alt": "Stock at one branch",
    "src": "stock.webp",
    "w": 1400,
    "h": 800
   },
   {
    "t": "h2",
    "text": "Add something",
    "id": "add-something"
   },
   {
    "t": "ol",
    "items": [
     "Press **+ Stock item**.",
     "Choose a medicine from your list, or a clinic supply such as gloves.",
     "Set what it's **Counted in** and **Reorder when down to**.",
     "For something you sell to patients, link it under **Sold to patients as**.",
     "Press **Add item**."
    ]
   },
   {
    "t": "h2",
    "text": "Record what happens",
    "id": "record-what-happens"
   },
   {
    "t": "ul",
    "items": [
     "**Received**: how many came, and the expiry date for medicines.",
     "**Used**: how many, and what for.",
     "**Adjust**: when a count doesn't match. Say why, such as \"Counted 2 short\"."
    ]
   },
   {
    "t": "p",
    "text": "The number on hand is worked out from these. Entries are never edited, so correct a mistake with **Adjust**."
   },
   {
    "t": "h2",
    "text": "Items you sell",
    "id": "items-you-sell"
   },
   {
    "t": "p",
    "text": "Once linked, billing the item takes it off the shelf. If that bill is cancelled because it wasn't handed over, it goes back."
   },
   {
    "t": "h2",
    "text": "Warnings",
    "id": "warnings"
   },
   {
    "t": "ul",
    "items": [
     "**Low**: at or below your reorder number.",
     "**May expire**: something received is within 60 days of its date. It says \"may\" because Chairside doesn't track which box you opened first.",
     "**Below zero: record what was received.** More was used than recorded coming in."
    ]
   },
   {
    "t": "p",
    "text": "These also show on the dashboard."
   }
  ]
 },
 {
  "slug": "take-a-payment",
  "title": "Take a payment",
  "category": "money",
  "order": 3,
  "summary": "Cash, UPI, card and more. Part payments and advances included.",
  "can": [
   "receipt.record"
  ],
  "who": null,
  "keywords": [
   "payment",
   "receipt",
   "cash",
   "upi",
   "card",
   "cheque",
   "partial",
   "part payment",
   "advance",
   "deposit",
   "overpaid",
   "split"
  ],
  "related": [
   "upi-scan-to-pay",
   "make-a-bill",
   "money-owed",
   "cancel-a-bill-or-payment"
  ],
  "blocks": [
   {
    "t": "ol",
    "items": [
     "Open the patient and press **Record payment**.",
     "Enter the **Amount received (₹)**.",
     "Pick how they paid: **Cash**, **UPI**, **Card**, **Bank transfer**, **Cheque** or **Financing**. A reference is optional.",
     "Read the line that says what this will settle, then press the **Record** button."
    ]
   },
   {
    "t": "img",
    "alt": "Recording a payment",
    "src": "payment.webp",
    "w": 1400,
    "h": 862
   },
   {
    "t": "p",
    "text": "The oldest bill is settled first. A smaller amount is fine, and the rest stays due."
   },
   {
    "t": "h2",
    "text": "Paid two ways",
    "id": "paid-two-ways"
   },
   {
    "t": "ol",
    "items": [
     "Press **Paid more than one way? Split the payment**.",
     "Enter each amount and how it was paid. **Fill the rest** puts what's left in the last box.",
     "Press the **Record** button."
    ]
   },
   {
    "t": "p",
    "text": "You can split up to 4 ways, each mode once. All parts are saved together or not at all, and each gets its own receipt number."
   },
   {
    "t": "h2",
    "text": "Paid more than they owe",
    "id": "paid-more-than-they-owe"
   },
   {
    "t": "p",
    "text": "Chairside asks you to tick that the extra is kept as an advance. It's used automatically on their next bill at the same branch."
   },
   {
    "t": "h2",
    "text": "Good to know",
    "id": "good-to-know"
   },
   {
    "t": "ul",
    "items": [
     "Payments always count on the day you record them. You can't add one to a past day.",
     "Wrong amount or wrong patient? The owner can [cancel the payment](cancel-a-bill-or-payment), and you record it again.",
     "Giving money back isn't in Chairside yet. See [What Chairside doesn't do yet](not-yet)."
    ]
   }
  ]
 },
 {
  "slug": "team-and-roles",
  "title": "Team and roles",
  "category": "settings",
  "order": 1,
  "summary": "Invite people, change what they can do, and remove someone who's left.",
  "can": [
   "staff.manage"
  ],
  "who": null,
  "keywords": [
   "staff",
   "user",
   "invite",
   "permission",
   "access",
   "role",
   "deactivate",
   "leave",
   "resign",
   "add user",
   "password reset",
   "login"
  ],
  "related": [
   "sign-in",
   "doctors-and-hours",
   "safety-and-privacy"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Give each person their own sign-in. Sharing one means nobody can tell who cancelled a bill or recorded a payment."
   },
   {
    "t": "img",
    "alt": "The team page",
    "src": "team.webp",
    "w": 1400,
    "h": 954
   },
   {
    "t": "h2",
    "text": "Invite someone",
    "id": "invite-someone"
   },
   {
    "t": "ol",
    "items": [
     "Open **Settings → Team**.",
     "Under **Invite someone**, enter their name, email, role and branch.",
     "Press **Create invite link**, then **Copy**.",
     "Send it to them privately, on WhatsApp or in person."
    ]
   },
   {
    "t": "p",
    "text": "The link is shown once. It works once and lasts 72 hours. If it's lost, press **New link** beside their name."
   },
   {
    "t": "h2",
    "text": "What each role can do",
    "id": "what-each-role-can-do"
   },
   {
    "t": "roles"
   },
   {
    "t": "p",
    "text": "Someone can hold more than one role, for example owner and doctor. They get everything both allow."
   },
   {
    "t": "h2",
    "text": "Change what someone can do",
    "id": "change-what-someone-can-do"
   },
   {
    "t": "ul",
    "items": [
     "**+ Access** gives another role or branch.",
     "**Remove** takes one away. If it's their only role, deactivate them instead."
    ]
   },
   {
    "t": "p",
    "text": "It takes effect on their next click."
   },
   {
    "t": "h2",
    "text": "Someone forgot their password",
    "id": "someone-forgot-their-password"
   },
   {
    "t": "p",
    "text": "Press **Reset password link** beside their name and send it privately. You can't make one for yourself. Another owner has to."
   },
   {
    "t": "h2",
    "text": "Someone has left",
    "id": "someone-has-left"
   },
   {
    "t": "p",
    "text": "Press **Deactivate** the same day. They're signed out straight away, and their past work stays on record. **Reactivate** brings them back. The last owner can't be deactivated."
   }
  ]
 },
 {
  "slug": "todays-messages",
  "title": "Send today's reminders",
  "category": "messages",
  "order": 1,
  "summary": "One list, one tap each, from the clinic's own WhatsApp.",
  "can": [
   "patient.remind"
  ],
  "who": null,
  "keywords": [
   "messages",
   "whatsapp",
   "reminder",
   "send",
   "stop",
   "unsubscribe",
   "automatic",
   "skip"
  ],
  "related": [
   "set-up-reminders",
   "money-owed",
   "come-back-reminders"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Once the owner has set up reminders, **Messages** lists everything due today at your branch."
   },
   {
    "t": "img",
    "alt": "Today's messages",
    "src": "messages.webp",
    "w": 1400,
    "h": 708
   },
   {
    "t": "ol",
    "items": [
     "Open **Messages** on the device where the clinic's WhatsApp is signed in.",
     "Under **Send now**, press **Send**. WhatsApp opens with the message written.",
     "Press send in WhatsApp, then come back for the next one."
    ]
   },
   {
    "t": "p",
    "text": "**Skip** takes one off the list without sending it. **Later today** shows what's still to come."
   },
   {
    "t": "h2",
    "text": "Why doesn't it send by itself?",
    "id": "why-doesnt-it-send-by-itself"
   },
   {
    "t": "p",
    "text": "Today a person presses send each time. Automatic sending needs WhatsApp's business service, which isn't connected yet."
   },
   {
    "t": "p",
    "text": "\"Sent\" means you pressed **Send** here. Chairside can't see whether WhatsApp delivered it."
   },
   {
    "t": "h2",
    "text": "A patient says stop",
    "id": "a-patient-says-stop"
   },
   {
    "t": "p",
    "text": "Open their page and press **Patient said STOP**. They come off every planned reminder. **Turn reminders back on** undoes it. The separate **Remind on WhatsApp** buttons still work, so please don't use them for that patient."
   },
   {
    "t": "h2",
    "text": "Common questions",
    "id": "common-questions"
   },
   {
    "t": "ul",
    "items": [
     "\"No WhatsApp number\": their number isn't a valid Indian mobile. Fix it with **Edit details**, or skip.",
     "Missed one yesterday? Only the latest reminder for each appointment shows. Old ones aren't sent late.",
     "No Messages in your menu? The owner hasn't set up reminders yet, or your role doesn't send them."
    ]
   }
  ]
 },
 {
  "slug": "treatment-plans",
  "title": "Treatment plans and estimates",
  "category": "clinical",
  "order": 1,
  "summary": "Agree the work and the price up front, then tick it off visit by visit.",
  "can": [
   "plan.manage"
  ],
  "who": null,
  "keywords": [
   "plan",
   "estimate",
   "quotation",
   "quote",
   "sittings",
   "pending work",
   "completed",
   "rct",
   "crown",
   "several visits"
  ],
  "related": [
   "done-not-billed",
   "print-and-share",
   "make-a-bill"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Use a plan when work takes more than one visit, or when the patient wants to know the cost first."
   },
   {
    "t": "img",
    "alt": "A treatment plan",
    "src": "plan.webp",
    "w": 1400,
    "h": 1108
   },
   {
    "t": "h2",
    "text": "Make a plan",
    "id": "make-a-plan"
   },
   {
    "t": "ol",
    "items": [
     "On the patient's page, press **+ New plan**.",
     "Give it a name and pick the **Doctor**.",
     "Add each treatment with its tooth and **Sitting** number. Put work for the same visit in the same sitting.",
     "Change the **Agreed price (₹)** if you've settled on something different, and say why.",
     "Press **Save plan**."
    ]
   },
   {
    "t": "h2",
    "text": "Give the patient an estimate",
    "id": "give-the-patient-an-estimate"
   },
   {
    "t": "p",
    "text": "Press **Print estimate**. It says clearly that it's an estimate, not a bill, and it doesn't use up a bill number. When they agree, press **Patient accepted the estimate**."
   },
   {
    "t": "h2",
    "text": "At each visit",
    "id": "at-each-visit"
   },
   {
    "t": "ol",
    "items": [
     "Open the plan and tick what was done today.",
     "Pick who did it under **Done today by**, then press **Mark ticked work done**.",
     "Press **Bill the done work →** to bill it, at the agreed price."
    ]
   },
   {
    "t": "h2",
    "text": "When the plan changes",
    "id": "when-the-plan-changes"
   },
   {
    "t": "ul",
    "items": [
     "**Change** edits work that's still to do. **Drop** removes it, with a reason.",
     "**Add more treatment to this plan** adds new work.",
     "To charge less than agreed, give a [discount](discounts) on the bill.",
     "**Mark plan complete** when it's all finished. **Reopen plan** if more comes up."
    ]
   },
   {
    "t": "h2",
    "text": "See where a patient stands",
    "id": "see-where-a-patient-stands"
   },
   {
    "t": "p",
    "text": "The top of their page shows **Still to do**, **Done, not billed**, billed and owed, across all their plans."
   }
  ]
 },
 {
  "slug": "upi-scan-to-pay",
  "title": "UPI scan-to-pay",
  "category": "money",
  "order": 4,
  "summary": "Show a QR for the exact amount due, and set up your UPI ID.",
  "can": [
   "receipt.record"
  ],
  "who": null,
  "keywords": [
   "qr",
   "qr code",
   "gpay",
   "phonepe",
   "paytm",
   "bhim",
   "upi id",
   "scan"
  ],
  "related": [
   "take-a-payment",
   "branches"
  ],
  "blocks": [
   {
    "t": "p",
    "text": "Once the owner adds a UPI ID, a QR code appears on every bill with money due and on the payment screen. It carries the exact amount and the bill number, and any UPI app can scan it."
   },
   {
    "t": "h2",
    "text": "At the desk",
    "id": "at-the-desk"
   },
   {
    "t": "ol",
    "items": [
     "Let the patient scan the code and pay.",
     "Wait for the money to show in the clinic's own UPI app. Don't go by the patient's screen.",
     "Record it in Chairside as a **UPI** payment."
    ]
   },
   {
    "t": "warn",
    "text": "The QR doesn't record the payment for you. Until you do, the bill still shows as due."
   },
   {
    "t": "p",
    "text": "If they paid a different amount, record what actually arrived."
   },
   {
    "t": "h2",
    "text": "Set it up (owner)",
    "id": "set-it-up-owner"
   },
   {
    "t": "ol",
    "items": [
     "Open **Settings → Branches** and find the branch.",
     "Fill in **UPI ID for scan-to-pay**, like `clinicname@okhdfcbank`, and **Name patients see when paying**.",
     "Save. Then open a bill, scan the code with your own phone and pay ₹1.",
     "Check that ₹1 reached the clinic's account before anyone else uses it."
    ]
   },
   {
    "t": "p",
    "text": "A wrong UPI ID sends patients' money to a stranger, so do that ₹1 test every time it changes."
   },
   {
    "t": "h2",
    "text": "The QR isn't showing",
    "id": "the-qr-isnt-showing"
   },
   {
    "t": "p",
    "text": "Either no UPI ID is set for that branch, or nothing is due."
   }
  ]
 },
 {
  "slug": "waiting-room",
  "title": "Run the waiting room",
  "category": "desk",
  "order": 5,
  "summary": "Tokens, seating patients, and spotting anyone who left without a bill.",
  "can": [
   "visit.manage"
  ],
  "who": null,
  "keywords": [
   "queue",
   "token",
   "walk-in",
   "walk in",
   "seat",
   "chair",
   "waiting",
   "seen not billed"
  ],
  "related": [
   "change-an-appointment",
   "make-a-bill",
   "done-not-billed"
  ],
  "blocks": [
   {
    "t": "h2",
    "text": "Add someone",
    "id": "add-someone"
   },
   {
    "t": "p",
    "text": "Open the patient and press **Add to today's queue**. They get the next token for that branch: 1, 2, 3 and so on, starting fresh each day. For a booked patient, press **Arrived** on their appointment instead."
   },
   {
    "t": "h2",
    "text": "Move them along",
    "id": "move-them-along"
   },
   {
    "t": "img",
    "alt": "The waiting room",
    "src": "waiting-room.webp",
    "w": 1400,
    "h": 646
   },
   {
    "t": "ol",
    "items": [
     "**Seat** when they go in.",
     "**Done** when they come out."
    ]
   },
   {
    "t": "p",
    "text": "Seated the wrong person? **Back to waiting** undoes it. If someone gives up and goes home, use **Left without being seen**. Done and Left are final."
   },
   {
    "t": "p",
    "text": "The page refreshes by itself every 30 seconds, so it can stay open on a screen at the desk."
   },
   {
    "t": "h2",
    "text": "\"Seen, not billed\"",
    "id": "seen-not-billed"
   },
   {
    "t": "p",
    "text": "This lists patients marked **Done** today with no bill and no work recorded. Bill them, or record the work and bill it later. It clears as soon as you do. It's worth a look before closing the day."
   },
   {
    "t": "tip",
    "text": "\"Already in today's queue\" means they already have a token. Use that one."
   }
  ]
 }
];
