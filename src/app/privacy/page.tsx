import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

const SECTIONS: [string, string[]][] = [
  ["What we collect", [
    "Account details: your name and email address. If you sign in with Google, we receive your name, email address and profile picture from Google.",
    "Order details: your name, phone number, email address, delivery address and the items you buy.",
    "Messages: what you send us through our contact and enquiry forms.",
    "Browsing activity: which products you view, with a random browser ID and, if you are signed in, your email. We use this to understand demand and delete it after 90 days.",
    "Technical data: your IP address, used in scrambled (hashed) form to limit spam and repeated login attempts.",
  ]],
  ["How we use it", [
    "To create your account, process and deliver your orders, show your order history, answer your messages and protect the website from misuse.",
    "We do not sell your personal data. We do not use Google account data for advertising.",
  ]],
  ["Who processes it", [
    "Supabase stores our database and handles logins. Cloudflare hosts the website. Razorpay processes payments; we do not receive or store your card or UPI credentials. Google handles Google sign-in.",
    "These providers may process data outside India. We may also share data where the law requires it.",
  ]],
  ["Cookies and browser storage", [
    "We use cookies to keep you signed in and browser storage to remember your cart.",
  ]],
  ["How long we keep it and your choices", [
    "We keep data for as long as needed for your account, your orders and our legal obligations.",
    "You can ask to see, correct or delete your data, or close your account, by emailing us.",
  ]],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 text-zinc-300">
      <h1 className="font-display text-3xl font-bold text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-zinc-500">CurioVentors (curioventors.in). Last updated 28 December 2026.</p>
      {SECTIONS.map(([title, paragraphs]) => (
        <section key={title} className="mt-8">
          <h2 className="font-display text-xl font-semibold text-white">{title}</h2>
          {paragraphs.map((p) => (
            <p key={p} className="mt-3 text-sm leading-relaxed">{p}</p>
          ))}
        </section>
      ))}
      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-white">Contact</h2>
        <p className="mt-3 text-sm">
          Email <a className="text-[#FF6B1A] underline" href="mailto:curioventors@gmail.com">curioventors@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
