---
title: Branches
category: settings
order: 4
summary: Address, GST, cash settings and UPI for each branch, and adding a new one.
can: branch.manage
keywords: branch, location, add branch, gstin, gst registration, float, tolerance, address, upi
related: upi-scan-to-pay, bill-header, close-the-day, doctors-and-hours
---
Open **Settings → Branches**.

## What you can set
| Setting | What it does |
|---|---|
| **GST registered: charge GST on taxable items at this branch** | Off means the branch charges no GST at all |
| **GSTIN** | Needed if registered. The first two digits must match the state |
| **Day-close tolerance (₹)** | A bigger cash difference needs a written reason |
| **Opening float (₹)** | Cash left in the drawer each morning. A change applies from the next day opened |
| **UPI ID for scan-to-pay** | Shows a QR on bills. See [UPI scan-to-pay](upi-scan-to-pay) |

Bills already issued keep the GST status and GSTIN they were issued under.

## Add a branch
1. Press **+ Add a branch**.
2. Choose a 3-character code, like `PUN`. It goes in every bill number and can't ever change.
3. Enter the name, state, address and GST details, then press **Add branch**.
4. Set [doctors' hours](doctors-and-hours) there, and give [staff access](team-and-roles).
