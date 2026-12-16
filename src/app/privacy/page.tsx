import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://brandonshoop.com';

  return {
    title: 'Privacy Policy | We Respect Your Data and Your Trust',
    alternates: {
      canonical: `${baseUrl}/privacy`,
    },
  };
}

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
      <div className="bg-white p-6 rounded-lg shadow prose">
        <h2>Overview</h2>
        <p>
          This privacy policy describes how brandonshoop.com (&quot;the Site&quot;) handles information. 
          We believe in minimizing data collection and being transparent about any data we do collect.
        </p>

        <h2>Information Collection</h2>
        <p>
          The Site collects only basic analytics data, which may include:
        </p>
        <ul>
          <li>Pages visited</li>
          <li>Time spent on the Site</li>
          <li>Referring websites</li>
          <li>Browser type and version</li>
          <li>Operating system</li>
        </ul>

        <h2>Contact Form Submissions</h2>
        <p>
          This applies only when you choose to submit the contact form. If you do, the Site collects the
          name, email address and message you enter, and the form also uses Cloudflare Turnstile to
          confirm you are not a bot. This information is:
        </p>
        <ul>
          <li>
            Sent to a Cloudflare Worker, which checks your Turnstile token with Cloudflare (Cloudflare
            may receive your IP address and browser details as part of that check)
          </li>
          <li>
            Forwarded by email, through Resend, to the site owner so that I can reply to you
          </li>
          <li>Not stored in a database by the Site, and not used for marketing or shared or sold</li>
        </ul>
        <p>
          Copies of your message remain in the site owner&apos;s email account until deleted. If you would
          like a message removed, ask through the contact form.
        </p>

        <h2>Usage of Information</h2>
        <p>
          This analytics data is used solely to understand site usage patterns and improve the user experience. 
          We do not:
        </p>
        <ul>
          <li>Collect personally identifiable information, other than what you submit through the contact form</li>
          <li>Use cookies for tracking</li>
          <li>Share or sell any data to third parties</li>
          <li>Use the data for marketing purposes</li>
        </ul>

        <h2>Third-Party Services</h2>
        <p>
          The Site is hosted on GitHub Pages and uses their standard hosting services. 
          Please refer to <a href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement" className="text-blue-600 hover:text-blue-800">GitHub&apos;s Privacy Statement</a> for 
          information about their data practices.
        </p>
        <p>
          When you submit the contact form, Cloudflare and Resend also process your information. See
          the <a href="https://www.cloudflare.com/privacypolicy/" className="text-blue-600 hover:text-blue-800">Cloudflare Privacy Policy</a> and
          the <a href="https://resend.com/legal/privacy-policy" className="text-blue-600 hover:text-blue-800">Resend Privacy Policy</a>.
        </p>

        <h2>Updates to This Policy</h2>
        <p>
          This privacy policy may be updated occasionally to reflect changes in our practices. 
          Users can find any material changes by visiting the Site.
        </p>

        <h2>Contact</h2>
        <p>
          If you have questions about this privacy policy, please use the contact form linked in the footer.
        </p>

        <p className="text-sm text-gray-500 mt-8">
          Last updated: 12/16/2026 {/*new Date().toLocaleDateString()*/}
        </p>
      </div>
    </div>
  );
}
