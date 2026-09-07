import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200 overflow-y-auto">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 p-8 md:p-12 text-gray-800 dark:text-slate-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-200 dark:border-slate-700 pb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
              <Shield className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100">Privacy Policy</h1>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">VSSPL Onboarding</p>
            </div>
          </div>
          <Link to="/login" className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium">
            Back to Portal
          </Link>
        </div>

        <div className="space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">1. Introduction</h2>
            <p>Welcome to the <strong>VSSPL Onboarding</strong> application (installed on mobile devices as <strong>"Onboarding"</strong>). This Privacy Policy explains how we collect, use, process, and protect the personal information of employees and staff during the onboarding and administrative process.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">2. Information We Collect</h2>
            <p className="mb-2">To facilitate employment onboarding, we collect the following categories of information directly from you:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Personal Information:</strong> First name, surname, father's name, husband's name, date of birth, gender, blood group, marital status, and educational qualifications.</li>
              <li><strong>Contact Information:</strong> Mobile number, permanent address, current address, city, state, PIN code, and police station details.</li>
              <li><strong>Government Identity Documents:</strong> Aadhaar number, PAN, UAN, ESIC, Driving Licence, Voter ID, and Discharge Book details (as applicable).</li>
              <li><strong>Financial Information:</strong> Bank account holder name, bank name, account number, IFSC, and MICR.</li>
              <li><strong>Emergency & Nominee Details:</strong> Names, relationships, and mobile numbers for your declared emergency contacts and nominees.</li>
              <li><strong>Media and Files:</strong> A selfie photograph and uploaded images/PDF copies of your supporting identity and educational documents.</li>
              <li><strong>Device Information:</strong> Push notification tokens and platform identifiers (to send application status updates to your device).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">3. How We Use Your Information</h2>
            <p>We use the collected data exclusively for employment and administrative purposes, including:</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Processing your employee onboarding application and generating your employee code.</li>
              <li>Verifying your identity, background, and supporting documents.</li>
              <li>Setting up your payroll, banking, and emergency contact records.</li>
              <li>Sending status updates (approvals, rejections, or corrections) via mobile push notifications.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">4. Data Sharing and Service Providers</h2>
            <p>We do not sell your personal data. We share data only with trusted infrastructure service providers strictly required to operate the application:</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Cloud Storage:</strong> Supabase is used to securely store your uploaded documents and profile images.</li>
              <li><strong>Notifications:</strong> Expo Push API is utilized to deliver real-time notifications to your mobile device.</li>
              <li><strong>Communications:</strong> Resend is used to route administrative email alerts.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">5. Data Storage and Security</h2>
            <p>Your profile data is stored in a secure PostgreSQL database. Access to your personal data is restricted to authorized administrative personnel and assigned unit supervisors. Account passwords for system access are securely encrypted using bcrypt hashing.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">6. Data Retention and Account Deletion</h2>
            <p>We retain your personal information for as long as necessary to fulfill the employment and administrative purposes outlined in this policy.</p>
            <p className="mt-2"><strong>Requesting Deletion:</strong> The mobile application does not include an automated self-deletion feature. If you wish to withdraw your application or request the permanent deletion of your personal data, you must contact our administrative team directly. Upon processing a valid deletion request, our administrators will use internal tools to permanently erase your database records and scrub all associated images and documents from our cloud storage servers.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-3">7. Contact Us</h2>
            <p>If you have any questions, concerns, or requests regarding this Privacy Policy or the handling of your data, please contact our administrative team at:</p>
            <p className="mt-2 font-medium text-blue-600 dark:text-blue-400">admin@vigilsecurity.co.in</p>
          </section>
        </div>
        
        <div className="mt-12 pt-6 border-t border-gray-200 dark:border-slate-700 text-sm text-gray-500 dark:text-slate-400 font-medium">
          Last updated: September 7, 2026
        </div>
      </div>
    </div>
  );
}