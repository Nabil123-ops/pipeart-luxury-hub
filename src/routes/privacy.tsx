import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Pipeart.shop" },
      { name: "description", content: "Privacy policy for Pipeart.shop. Learn how we protect and handle your personal data." },
      { property: "og:title", content: "Privacy Policy — Pipeart.shop" },
      { property: "og:description", content: "Privacy policy for Pipeart.shop. Learn how we protect and handle your personal data." },
      { property: "og:url", content: "https://pipeart.shop/privacy" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://pipeart.shop/privacy" }],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      {/* HEADER */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
          <h1 className="font-display text-5xl md:text-6xl">Privacy Policy</h1>
          <p className="mt-4 text-muted-foreground">Effective as of July 2026</p>
        </div>
      </section>

      {/* CONTENT */}
      <section className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
        <div className="prose prose-invert max-w-none space-y-8 text-sm leading-relaxed text-foreground">
          {/* 1. INTRODUCTION */}
          <div>
            <h2 className="font-display text-2xl text-gold">1. Introduction</h2>
            <p className="mt-4">
              Pipeart.shop ("Company," "we," "us," "our," or "Pipeart") operates the website and e-commerce platform 
              (the "Site"). This Privacy Policy explains how we collect, use, disclose, and otherwise handle your personal 
              information in connection with our Site and services.
            </p>
            <p className="mt-4">
              We are committed to protecting your privacy and ensuring you have a positive experience on our Site. Please 
              read this Privacy Policy carefully. If you do not agree with our policies and practices, please do not use 
              our Site.
            </p>
          </div>

          {/* 2. INFORMATION WE COLLECT */}
          <div>
            <h2 className="font-display text-2xl text-gold">2. Information We Collect</h2>
            
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gold">2.1 Information You Provide Directly</h3>
                <ul className="mt-3 list-inside list-disc space-y-2 pl-2">
                  <li><strong>Account Information:</strong> Name, email address, password, phone number, and profile details when you create an account.</li>
                  <li><strong>Order Information:</strong> Billing address, shipping address, payment method details (processed securely through third-party providers), and order history.</li>
                  <li><strong>Communication Data:</strong> Messages, inquiries, and feedback you send through contact forms, email, WhatsApp, or other communication channels.</li>
                  <li><strong>Preferences:</strong> Wishlist items, product preferences, and communication preferences.</li>
                  <li><strong>Optional Information:</strong> Any additional information you voluntarily provide in surveys, product reviews, or comments.</li>
                </ul>
              </div>

              <div className="mt-6">
                <h3 className="font-semibold text-gold">2.2 Information Collected Automatically</h3>
                <ul className="mt-3 list-inside list-disc space-y-2 pl-2">
                  <li><strong>Device Information:</strong> IP address, browser type, operating system, device identifiers, and device settings.</li>
                  <li><strong>Usage Data:</strong> Pages visited, links clicked, time spent on pages, search queries, and interaction patterns.</li>
                  <li><strong>Cookies & Tracking Technologies:</strong> We use cookies, web beacons, pixels, and similar technologies to recognize you, remember preferences, understand usage, and improve our Site.</li>
                  <li><strong>Location Data:</strong> General location inferred from IP address (not GPS-level precision unless you authorize).</li>
                  <li><strong>Performance Data:</strong> Error logs, crash reports, and performance metrics to maintain Site stability and security.</li>
                </ul>
              </div>

              <div className="mt-6">
                <h3 className="font-semibold text-gold">2.3 Information from Third Parties</h3>
                <ul className="mt-3 list-inside list-disc space-y-2 pl-2">
                  <li><strong>Payment Processors:</strong> Verification and fraud-prevention data from payment service providers.</li>
                  <li><strong>Analytics & Advertising Partners:</strong> Aggregated usage data from analytics and advertising platforms.</li>
                  <li><strong>Social Media:</strong> If you connect your social media account, we receive publicly available profile information.</li>
                  <li><strong>Customer Service Data:</strong> Information provided by you through support interactions.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 3. HOW WE USE YOUR INFORMATION */}
          <div>
            <h2 className="font-display text-2xl text-gold">3. How We Use Your Information</h2>
            <p className="mt-4">We use the information we collect for the following purposes:</p>
            
            <ul className="mt-4 list-inside list-disc space-y-2 pl-2">
              <li><strong>Order Processing:</strong> Fulfill, ship, and process your orders; manage payments; and handle returns and refunds.</li>
              <li><strong>Account Management:</strong> Create and maintain your account, authenticate your identity, and manage your preferences.</li>
              <li><strong>Customer Support:</strong> Respond to inquiries, provide technical support, and resolve disputes or complaints.</li>
              <li><strong>Communications:</strong> Send transactional emails (order confirmations, shipping updates), respond to messages, and contact you about account activity.</li>
              <li><strong>Marketing & Promotions:</strong> Send promotional emails, newsletters, and personalized offers (only with your consent where required by law).</li>
              <li><strong>Personalization:</strong> Customize your experience, recommend products based on your interests, and improve Site content.</li>
              <li><strong>Analytics & Improvement:</strong> Analyze usage patterns, identify trends, test features, optimize Site performance, and enhance user experience.</li>
              <li><strong>Fraud & Security:</strong> Detect, prevent, and address fraudulent activity, security breaches, and other malicious conduct.</li>
              <li><strong>Legal Compliance:</strong> Comply with applicable laws, regulations, and legal processes (e.g., tax obligations, export controls).</li>
              <li><strong>Business Operations:</strong> Internal business analysis, reporting, financial reconciliation, and auditing.</li>
            </ul>
          </div>

          {/* 4. HOW WE SHARE YOUR INFORMATION */}
          <div>
            <h2 className="font-display text-2xl text-gold">4. How We Share Your Information</h2>
            <p className="mt-4">We may share your information in the following circumstances:</p>
            
            <ul className="mt-4 list-inside list-disc space-y-2 pl-2">
              <li><strong>Service Providers:</strong> Shipping carriers, payment processors, email service providers, analytics platforms, hosting providers, and customer service tools. These providers are contractually obligated to use your data only to provide services to us.</li>
              <li><strong>Business Partners:</strong> We may share non-personally identifiable data with marketing and advertising partners to improve campaigns and audience targeting.</li>
              <li><strong>Legal Compliance:</strong> We disclose information when required by law, court order, or government request, or when necessary to protect our rights, privacy, safety, or property.</li>
              <li><strong>Business Transfers:</strong> In the event of merger, acquisition, bankruptcy, or sale of assets, your information may be transferred as part of that transaction. We will notify you of any such change and any choices you may have.</li>
              <li><strong>Consent-Based Sharing:</strong> We may share information with third parties when you explicitly consent or request it.</li>
              <li><strong>Aggregated Data:</strong> We share anonymized and aggregated data that cannot identify you for statistical and research purposes.</li>
            </ul>
          </div>

          {/* 5. COOKIES & TRACKING */}
          <div>
            <h2 className="font-display text-2xl text-gold">5. Cookies & Tracking Technologies</h2>
            <p className="mt-4">
              We use cookies and similar technologies to enhance your browsing experience, remember your preferences, 
              measure Site performance, and deliver targeted advertising.
            </p>
            
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gold">Types of Cookies:</h3>
                <ul className="mt-2 list-inside list-disc space-y-2 pl-2">
                  <li><strong>Essential Cookies:</strong> Required for Site functionality (e.g., cart, authentication).</li>
                  <li><strong>Performance Cookies:</strong> Collect data on how you use the Site to improve functionality.</li>
                  <li><strong>Marketing Cookies:</strong> Track your activity to deliver personalized advertising across the web.</li>
                  <li><strong>Third-Party Cookies:</strong> Set by external partners for analytics, advertising, and social media integration.</li>
                </ul>
              </div>

              <div className="mt-4">
                <h3 className="font-semibold text-gold">Managing Cookies:</h3>
                <p className="mt-2">
                  Most browsers allow you to control cookies through settings. You can refuse cookies or delete them at any time. 
                  However, disabling essential cookies may impact Site functionality. Do Not Track (DNT) signals are respected 
                  where technically feasible.
                </p>
              </div>
            </div>
          </div>

          {/* 6. DATA RETENTION */}
          <div>
            <h2 className="font-display text-2xl text-gold">6. Data Retention</h2>
            <p className="mt-4">
              We retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy Policy, 
              comply with legal obligations, resolve disputes, and enforce our agreements. Retention periods vary depending on the 
              context:
            </p>
            
            <ul className="mt-4 list-inside list-disc space-y-2 pl-2">
              <li><strong>Account Data:</strong> Retained while your account is active and for a reasonable period afterward for historical records and compliance.</li>
              <li><strong>Order Information:</strong> Retained for the duration of the business relationship and as required by tax and accounting laws (typically 5-7 years).</li>
              <li><strong>Marketing Data:</strong> Retained until you unsubscribe; consent data is retained to demonstrate compliance with regulations.</li>
              <li><strong>Usage & Analytics Data:</strong> Typically retained for 12-24 months unless aggregated or anonymized.</li>
            </ul>
            
            <p className="mt-4">
              Upon request, we will delete personal data that is no longer necessary, except where retention is required by law.
            </p>
          </div>

          {/* 7. YOUR RIGHTS & CHOICES */}
          <div>
            <h2 className="font-display text-2xl text-gold">7. Your Rights & Choices</h2>
            <p className="mt-4">
              Depending on your location, you may have the following rights concerning your personal information:
            </p>
            
            <ul className="mt-4 list-inside list-disc space-y-2 pl-2">
              <li><strong>Right to Access:</strong> Request a copy of the personal information we hold about you.</li>
              <li><strong>Right to Correction:</strong> Request correction of inaccurate or incomplete information.</li>
              <li><strong>Right to Deletion:</strong> Request deletion of your personal information (subject to legal retention obligations).</li>
              <li><strong>Right to Restrict Processing:</strong> Request that we limit how we use your information.</li>
              <li><strong>Right to Data Portability:</strong> Request your information in a portable, machine-readable format.</li>
              <li><strong>Right to Opt-Out:</strong> Unsubscribe from marketing communications, disable cookies, or opt out of targeted advertising.</li>
              <li><strong>Right to Object:</strong> Object to processing based on legitimate interests or for direct marketing purposes.</li>
              <li><strong>Right to Appeal:</strong> Challenge decisions made based on automated processing.</li>
            </ul>
            
            <p className="mt-4">
              To exercise these rights, contact us using the information provided in the "Contact Us" section. We will respond within 
              the timeframe required by applicable law (typically 30-45 days).
            </p>
          </div>

          {/* 8. DATA SECURITY */}
          <div>
            <h2 className="font-display text-2xl text-gold">8. Data Security</h2>
            <p className="mt-4">
              We implement industry-standard technical, administrative, and physical security measures to protect your personal 
              information against unauthorized access, alteration, disclosure, or destruction. These include:
            </p>
            
            <ul className="mt-4 list-inside list-disc space-y-2 pl-2">
              <li>Encryption of data in transit (SSL/TLS) and at rest.</li>
              <li>Secure password protocols and account authentication mechanisms.</li>
              <li>Regular security audits, penetration testing, and vulnerability assessments.</li>
              <li>Access controls and employee confidentiality agreements.</li>
              <li>Monitoring and logging of data access and modifications.</li>
            </ul>
            
            <p className="mt-4">
              While we strive to protect your information, no security system is impenetrable. We cannot guarantee absolute security. 
              If you believe your information has been compromised, please contact us immediately.
            </p>
          </div>

          {/* 9. THIRD-PARTY LINKS */}
          <div>
            <h2 className="font-display text-2xl text-gold">9. Third-Party Links & Services</h2>
            <p className="mt-4">
              Our Site may contain links to third-party websites, applications, and services not operated by us. This Privacy Policy 
              applies only to information collected through our Site. We are not responsible for the privacy practices of third-party 
              services. We recommend reviewing their privacy policies before providing personal information.
            </p>
          </div>

          {/* 10. CHILDREN'S PRIVACY */}
          <div>
            <h2 className="font-display text-2xl text-gold">10. Children's Privacy</h2>
            <p className="mt-4">
              Our Site is not intended for children under 13 (or the applicable age of digital consent in your jurisdiction). We do 
              not knowingly collect personal information from children. If we become aware that we have collected information from a 
              child without parental consent, we will take steps to delete such information and terminate the child's account. 
              Parents or guardians who believe their child has provided information to us should contact us immediately.
            </p>
          </div>

          {/* 11. INTERNATIONAL TRANSFERS */}
          <div>
            <h2 className="font-display text-2xl text-gold">11. International Data Transfers</h2>
            <p className="mt-4">
              Your information may be transferred to, stored in, and processed in countries other than your country of residence, 
              including countries that may not have data protection laws equivalent to those in your home country. By using our Site, 
              you consent to such transfers. We implement appropriate safeguards, such as standard contractual clauses or adequacy 
              decisions, to protect your information during international transfers.
            </p>
          </div>

          {/* 12. CHANGES TO THIS POLICY */}
          <div>
            <h2 className="font-display text-2xl text-gold">12. Changes to This Privacy Policy</h2>
            <p className="mt-4">
              We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, 
              or other factors. When we make material changes, we will notify you by updating the "Effective Date" at the top of this 
              policy and posting the revised version on the Site. Continued use of the Site following notification of changes constitutes 
              your acceptance of the updated Privacy Policy.
            </p>
          </div>

          {/* 13. CONTACT US */}
          <div>
            <h2 className="font-display text-2xl text-gold">13. Contact Us</h2>
            <p className="mt-4">
              If you have questions, concerns, or requests regarding this Privacy Policy or our privacy practices, please contact us:
            </p>
            
            <div className="mt-6 space-y-3 rounded-lg border border-border bg-card p-6">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-semibold text-gold">info@pipeart.shop</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">WhatsApp</p>
                <p className="font-semibold text-gold">+961 (your contact number)</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Physical Address</p>
                <p className="font-semibold text-gold">Beirut, Lebanon</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Response Time</p>
                <p className="font-semibold text-gold">Within 7-10 business days</p>
              </div>
            </div>
          </div>

          {/* FOOTER NOTE */}
          <div className="border-t border-border pt-8">
            <p className="text-xs text-muted-foreground">
              This Privacy Policy was last updated on July 13, 2026. For residents of specific jurisdictions (EU, California, etc.), 
              additional rights may apply. Please refer to jurisdiction-specific addendums if available.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
