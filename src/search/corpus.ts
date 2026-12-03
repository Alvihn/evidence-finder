import type { Doc } from "./types"

// Harbor & Pine Logistics is a fictional company. Every document, name and number below was written
// for this demo; any resemblance to a real organisation's documents is coincidental.
export const ORG = "Harbor & Pine Logistics"

export const corpus: Doc[] = [
  {
    id: "leave-policy",
    title: "Leave Policy",
    kind: "Policy",
    owner: "People Team",
    date: "2026-01-15",
    sections: [
      {
        heading: "Annual leave",
        text: "Full-time staff earn 24 days of annual leave a year, accrued monthly at two days per month. Part-time staff earn leave pro rata. Up to five unused days can be carried into the next year; anything above five days is lost on 31 March.",
      },
      {
        heading: "Requesting leave",
        text: "Request annual leave in the HR portal at least ten working days before the first day off. Your manager approves or declines within three working days. Leave of more than ten consecutive days also needs sign-off from your department head.",
      },
      {
        heading: "Sick leave",
        text: "Tell your manager before your shift starts if you are unwell and cannot work. You can self-certify up to three consecutive sick days. From the fourth day, upload a medical note to the HR portal. Sick leave does not reduce your annual leave balance.",
      },
      {
        heading: "Parental and compassionate leave",
        text: "Birthing parents receive 14 weeks of paid parental leave and other parents receive 4 weeks, which can be taken any time in the first year. Compassionate leave of up to five paid days is available after the death of a close family member; speak to your manager or the People Team.",
      },
    ],
  },
  {
    id: "remote-2024",
    title: "Remote Work Guidelines (2024)",
    kind: "Policy",
    owner: "People Team",
    date: "2024-03-01",
    supersededBy: "remote-2026",
    sections: [
      {
        heading: "Eligibility",
        text: "Office-based staff may work from home up to two days a week once they have completed their probation period. Warehouse and driver roles are not eligible for remote work.",
      },
      {
        heading: "Equipment",
        text: "Staff working remotely use their company laptop only. Home internet costs are not reimbursed.",
      },
    ],
  },
  {
    id: "remote-2026",
    title: "Hybrid Work Policy",
    kind: "Policy",
    owner: "People Team",
    date: "2026-02-01",
    sections: [
      {
        heading: "Eligibility",
        text: "Office-based staff may work from home up to three days a week from their first day, with their manager's agreement on which days. Warehouse, fleet and driver roles remain site-based because the work cannot be done remotely.",
      },
      {
        heading: "Core hours",
        text: "Everyone, wherever they work, is available between 10:00 and 15:00 East Africa Time for meetings and messages. Outside core hours, plan your own day.",
      },
      {
        heading: "Equipment and costs",
        text: "Use your company laptop for all work. Staff who work from home at least two days a week can claim a home-internet allowance of UGX 80,000 a month through the expense system.",
      },
      {
        heading: "Working abroad",
        text: "Working from another country for more than ten working days in a year needs approval from the People Team in advance, because of tax and data-protection rules.",
      },
    ],
  },
  {
    id: "expenses-2024",
    title: "Expense Policy (2024)",
    kind: "Policy",
    owner: "Finance",
    date: "2024-01-10",
    supersededBy: "expenses-2026",
    sections: [
      {
        heading: "Submitting claims",
        text: "Submit expense claims within 30 days of the purchase, with a receipt for anything above UGX 20,000. Claims are approved by your manager.",
      },
      {
        heading: "Meals",
        text: "Meals while travelling for work can be claimed up to UGX 40,000 a day.",
      },
    ],
  },
  {
    id: "expenses-2026",
    title: "Expense Policy",
    kind: "Policy",
    owner: "Finance",
    date: "2026-04-01",
    sections: [
      {
        heading: "Submitting claims",
        text: "Submit expense claims in the expense system within 14 days of the purchase. Attach a photo of the receipt for every claim, whatever the amount. Claims are paid with the next payroll run after approval.",
      },
      {
        heading: "Approval limits",
        text: "Your manager approves claims up to UGX 1,000,000. Claims above UGX 1,000,000 also need approval from Finance. You cannot approve your own claim, or a claim from someone who approves yours.",
      },
      {
        heading: "Meals and travel",
        text: "Meals while travelling for work can be claimed up to UGX 60,000 a day. Book flights through the travel desk; economy class for flights under eight hours. Mileage in a personal vehicle is reimbursed at UGX 1,200 per kilometre.",
      },
      {
        heading: "What is not covered",
        text: "Alcohol, traffic fines, personal entertainment and upgrades you choose yourself are not reimbursed.",
      },
    ],
  },
  {
    id: "it-security",
    title: "IT Security Standard",
    kind: "Policy",
    owner: "IT & Security",
    date: "2026-03-12",
    sections: [
      {
        heading: "Passwords and sign-in",
        text: "Use a passphrase of at least 14 characters for your company account, and never reuse it elsewhere. Multi-factor authentication is required on every company system. Store work credentials only in the company password manager.",
      },
      {
        heading: "Laptops and devices",
        text: "Company laptops are encrypted and updated automatically; do not disable updates or install software from outside the company catalogue. Lock your screen whenever you step away. Personal phones may be used for email and chat only after enrolling them in device management.",
      },
      {
        heading: "Lost or stolen devices",
        text: "Report a lost or stolen laptop or phone to the IT service desk immediately, day or night, on extension 4400. IT will lock and wipe the device remotely. Then file a police report and send the reference number to IT within 48 hours.",
      },
      {
        heading: "Phishing",
        text: "If an email asks for your password, payment details or an urgent transfer, do not click its links. Use the Report Phishing button in your mail client. If you already clicked or entered details, call the IT service desk straight away and change your passphrase.",
      },
    ],
  },
  {
    id: "incident-runbook",
    title: "Runbook: Tracking System Outage",
    kind: "Runbook",
    owner: "Platform Engineering",
    date: "2026-05-20",
    sections: [
      {
        heading: "Declare the incident",
        text: "If shipment tracking is unavailable for more than five minutes, the on-call engineer declares a Severity 2 incident in the incident channel and becomes incident lead until handing over. Customer-facing outages longer than 30 minutes become Severity 1.",
      },
      {
        heading: "First checks",
        text: "Check the status page of the cloud provider, then the tracking API health dashboard, then the message queue depth. A queue depth above 50,000 usually means the scan processors have stopped; restart them from the deployment console.",
      },
      {
        heading: "Communicate",
        text: "The incident lead posts an update in the incident channel every 30 minutes. Customer Support is told within 15 minutes of a Severity 1 so they can update the public status page.",
      },
      {
        heading: "After the incident",
        text: "Within five working days, the incident lead writes a blameless review: timeline, cause, impact and follow-up actions with owners. Reviews are shared with all of engineering.",
      },
    ],
  },
  {
    id: "late-delivery",
    title: "Guide: Handling Late Deliveries",
    kind: "Guide",
    owner: "Customer Support",
    date: "2026-06-03",
    sections: [
      {
        heading: "When a delivery counts as late",
        text: "A delivery is late when it misses the promised date shown to the customer. Same-city consignments are promised within one working day, upcountry consignments within three.",
      },
      {
        heading: "What to offer",
        text: "For a delivery up to two days late, apologise and refund the delivery fee. More than two days late, refund the delivery fee and offer a 20% voucher on the next shipment. Agents can issue refunds up to UGX 150,000 without approval; larger refunds go to a team lead.",
      },
      {
        heading: "Damaged or lost parcels",
        text: "If a parcel arrives damaged, ask the customer for photos within 48 hours of delivery. A parcel not scanned for seven days is treated as lost: open a claim and refund the declared value up to the insured limit.",
      },
    ],
  },
  {
    id: "onboarding",
    title: "New Starter Onboarding",
    kind: "Guide",
    owner: "People Team",
    date: "2026-01-20",
    sections: [
      {
        heading: "Before day one",
        text: "The hiring manager requests a laptop from IT at least five working days before the start date and assigns an onboarding buddy from the same team.",
      },
      {
        heading: "First week",
        text: "New starters complete security training and the data-protection course in the first week; system access beyond email is enabled only after both are done. Payroll needs bank details and a tax identification number by the 20th of the month to pay salary that month.",
      },
      {
        heading: "Probation",
        text: "Probation lasts three months. The manager holds check-ins at 30, 60 and 90 days and confirms the outcome in writing at the end.",
      },
    ],
  },
  {
    id: "payroll-faq",
    title: "Payroll FAQ",
    kind: "FAQ",
    owner: "Finance",
    date: "2026-02-28",
    sections: [
      {
        heading: "When am I paid?",
        text: "Salaries are paid on the 25th of each month. If the 25th falls on a weekend or public holiday, pay arrives on the working day before.",
      },
      {
        heading: "Where are my payslips?",
        text: "Payslips are published in the HR portal two days before payday. Contact payroll through the Finance help desk if a figure looks wrong.",
      },
      {
        heading: "Changing bank details",
        text: "Update your bank details in the HR portal. Changes made after the 20th take effect the following month. Payroll will never ask you to change bank details by email; treat any such request as phishing.",
      },
    ],
  },
  {
    id: "fleet-safety",
    title: "Fleet Safety Policy",
    kind: "Policy",
    owner: "Operations",
    date: "2025-11-05",
    sections: [
      {
        heading: "Before driving",
        text: "Drivers complete the vehicle checklist in the driver app before every shift: tyres, lights, brakes and load straps. A vehicle that fails any check is not driven until the workshop clears it.",
      },
      {
        heading: "Hours and rest",
        text: "Drivers take a 30-minute break after four and a half hours of driving, and drive no more than nine hours in a day. Night driving between 22:00 and 05:00 on upcountry routes needs approval from the fleet manager.",
      },
      {
        heading: "Accidents",
        text: "After any accident, make the area safe, call emergency services if anyone is hurt, then call the fleet control room. Photograph the scene and the vehicles. Do not admit fault at the scene.",
      },
    ],
  },
  {
    id: "ops-review-oct",
    title: "Operations Review — October 2026",
    kind: "Meeting notes",
    owner: "Operations",
    date: "2026-10-28",
    sections: [
      {
        heading: "Delivery performance",
        text: "On-time delivery was 93.1% in October against a 95% target. Most late consignments were upcountry routes during the rains; the north-western hub alone accounted for a third of delays.",
      },
      {
        heading: "Decisions",
        text: "Agreed: add a second evening dispatch from the Kampala hub from 1 December, and give upcountry routes a four-day promise during the rainy season instead of three. Customer Support to update the late-delivery guide before the change.",
      },
      {
        heading: "Actions",
        text: "Fleet manager to review driver rota for the evening dispatch by 15 November. Platform Engineering to show the new promised dates in tracking by 25 November.",
      },
    ],
  },
  {
    id: "data-protection",
    title: "Data Protection Guide",
    kind: "Guide",
    owner: "Legal",
    date: "2026-01-08",
    sections: [
      {
        heading: "Customer data",
        text: "Only access customer records you need for the task in front of you. Never export customer data to personal email, personal cloud storage or messaging apps.",
      },
      {
        heading: "Requests from customers",
        text: "If a customer asks to see or delete their personal data, log it in the support system and tag it Data Request. Legal must respond within 30 days.",
      },
      {
        heading: "Breaches",
        text: "Report any suspected data breach, including a lost device holding customer data, to the IT service desk and Legal within one hour of noticing it.",
      },
    ],
  },
]
