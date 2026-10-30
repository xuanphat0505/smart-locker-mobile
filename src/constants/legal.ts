// Nội dung Chính sách quyền riêng tư và Điều khoản sử dụng hiển thị trong ứng dụng (bản demo đồ án)

export type LegalDocumentId = "privacy" | "terms";

export interface LegalSection {
  heading: string;
  // Các đoạn văn của mục
  paragraphs?: string[];
  // Các gạch đầu dòng của mục
  bullets?: string[];
}

export interface LegalDocument {
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
}

const LAST_UPDATED = "October 22, 2026";

export const LEGAL_DOCUMENTS: Record<LegalDocumentId, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    updatedAt: LAST_UPDATED,
    intro:
      "Smart Locker is a graduation project that lets residents receive parcels through smart lockers in their building. This policy explains what information the app uses, why, and what choices you have.",
    sections: [
      {
        heading: "Information we collect",
        bullets: [
          "Account details: full name, phone number, email address, apartment unit and your building.",
          "Parcel details: tracking number, carrier, locker and compartment, drop-off and pickup times, and the OTP or QR code used to open your compartment.",
          "Face ID data (optional): a numeric template derived from your face when you enroll. The enrollment photo itself is not stored.",
          "Payment details: order codes, amounts and transfer content for storage fees and the monthly pass. Payments are made by bank transfer through SePay; we never see your bank login or card details.",
          "Device details: a push notification token so we can notify you about your parcels.",
          "Activity records: actions such as opening a compartment, signing in, or paying a fee.",
        ],
      },
      {
        heading: "Permissions the app may ask for",
        bullets: [
          "Camera: to scan a locker QR code or parcel tracking code, and to enroll Face ID.",
          "Bluetooth and location: to detect a nearby locker and suggest your building. Location is not tracked in the background.",
          "Notifications: to alert you when a parcel arrives or a payment needs attention.",
        ],
      },
      {
        heading: "How we use your information",
        bullets: [
          "To notify you about parcels and let you open the right compartment.",
          "To calculate storage fees and record payments.",
          "To verify your identity (password, optional two-factor authentication and Face ID).",
          "To keep the service secure and to help building management resolve issues.",
        ],
      },
      {
        heading: "Face ID and your facial data",
        paragraphs: [
          "Face ID is optional. If you enroll, we store a numeric template that represents your face, used only to match you when you stand at your locker.",
          "When you use Face ID at a locker, its camera takes a photo to compare with stored templates. These locker photos may be kept temporarily on the server for quality checks and troubleshooting.",
          "We do not use facial data for advertising and do not share it with other residents. You can replace your template at any time from Security settings. To have your facial data removed, contact building management.",
        ],
      },
      {
        heading: "Who can see your information",
        bullets: [
          "Building management can see resident and parcel information for their own building.",
          "Service providers that help run the app: SePay (payments), Firebase (phone verification for delivery drivers), an image hosting service (profile pictures), an SMS provider, and a message broker used to send commands to lockers.",
          "We do not sell your personal information.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "We keep your information while your account is active and for as long as needed to keep parcel and payment records. As this is a demonstration project, data may be reset or deleted at any time.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "We use measures such as hashed passwords, token-based sign-in, optional two-factor authentication and encrypted connections where available. No system is completely secure, so please keep your password and codes private.",
        ],
      },
      {
        heading: "Your choices",
        bullets: [
          "Update your profile details and security settings in the app.",
          "Turn off notifications or revoke camera, Bluetooth and location permissions in your device settings.",
          "Contact building management to ask for access to, correction of, or deletion of your data, or to withdraw your consent.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "We may update this policy and will change the date above when we do. For questions, use Contact Management in your Profile to reach your building management office.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    updatedAt: LAST_UPDATED,
    intro:
      "By creating an account or using Smart Locker you agree to these terms. If you do not agree, please do not use the app.",
    sections: [
      {
        heading: "Your account",
        bullets: [
          "Residents must be approved by building management before using lockers.",
          "Provide accurate information and keep your password, OTP codes and QR codes private.",
          "You are responsible for activity under your account. Report suspected misuse to building management.",
        ],
      },
      {
        heading: "Using the lockers",
        bullets: [
          "Open only compartments that hold your own parcels, using the OTP, QR code or Face ID provided to you.",
          "Do not share codes, force a door, or tamper with locker hardware.",
          "Do not place prohibited, dangerous or perishable items in a compartment.",
        ],
      },
      {
        heading: "Storage time and fees",
        bullets: [
          "Each building sets a free storage period. After it ends, storage fees apply according to the pricing shown in the app.",
          "Fees are paid by bank transfer using the QR code and transfer content shown for your order. Keep the transfer content unchanged.",
          "If you transfer less than the amount due, the amount received is kept on your invoice and you must pay the remainder. If you transfer more, contact building management.",
          "Parcels stored beyond the maximum period may be moved to the building's warehouse.",
        ],
      },
      {
        heading: "Monthly pass",
        paragraphs: [
          "The monthly pass extends your free storage period and lowers late fees for 30 days from purchase or renewal. The price and benefits are shown in the app and may change.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Do not misuse the app, attempt to access other users' data, interfere with the service, or use it for unlawful purposes. We may suspend accounts that break these terms.",
        ],
      },
      {
        heading: "Service availability",
        paragraphs: [
          "Smart Locker is a demonstration project and is provided as is. It may be unavailable or changed at any time, and we do not guarantee uninterrupted operation.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the extent permitted by law, the project team is not liable for indirect losses or for items lost, damaged or delayed outside the app's control, including carrier delays and hardware faults.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "We may update these terms and will change the date above when we do. Continued use means you accept the updated terms. For questions, use Contact Management in your Profile.",
        ],
      },
    ],
  },
};
