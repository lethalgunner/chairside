---
title: Bring patients and appointments from your old software
category: start
order: 4
summary: Import from Excel or CSV, with a check first that saves nothing.
can: staff.manage
keywords: import, migrate, switch, excel, csv, practo, move, export, upload, transfer
related: set-up-your-clinic, running-alongside, not-yet
---
![The import screen after pressing Check](import.webp)

## Before you start
- Export your patients from the old software to Excel or CSV, and coming appointments if you have them.
- Pick the branch they belong to in the branch menu. Patients get that branch's file numbers.
- Choose a quiet time. A large import pauses new registrations at that branch for a few seconds.

## Import patients
1. Open **Settings → Bring your data** and stay on **1. Patients**.
2. Copy the cells in Excel and paste them in the box, or pick a .csv file.
3. Press **Check**. Every row says **Will add**, **Skipped** or **Problem**, with the reason. Nothing is saved yet.
4. If any row says **Problem**, fix it in Excel, paste again and press **Check**.
5. Press the Import button. It says how many it will add.

You can do up to 1,000 rows at a time.

## Then import appointments
Go to **2. Coming appointments** and repeat the same steps. Do patients first, because appointments find their patient by mobile number.

## What it understands
- Columns are found by their names: Name, Mobile or Phone, Gender, Age, DOB; and for appointments Mobile, Patient, Date, Time, Doctor, Duration.
- Dates like `21/11/2026` and times like `11:00` or `4:30 pm`.
- Someone already here with the same mobile and name is skipped. The same mobile with a different name is added, because families share phones.
- Past appointments are skipped.
- Doctors must match a doctor at that branch. "Dr" and full stops don't matter.

## What patients will notice
Nothing at first. Imported appointments don't trigger a booking message, since the patient already knows. The usual reminders before the appointment still go.

>! Money patients owe in the old software isn't imported yet. Please don't enter it as bills: that would count old work as new income. See [What Chairside doesn't do yet](not-yet).
