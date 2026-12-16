import { Metadata } from 'next';
import ContactForm from './ContactForm';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://brandonshoop.com';

  return {
    title: 'Contact | Get in Touch',
    alternates: {
      canonical: `${baseUrl}/contact`,
    },
  };
}

export default function ContactPage() {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Contact</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <ContactForm />
      </div>
    </div>
  );
}
