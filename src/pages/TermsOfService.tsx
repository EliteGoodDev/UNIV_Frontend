import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TermsOfService: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#1a0f0f] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <Link 
            to="/"
            className="text-orange-200 hover:text-orange-300 transition-colors"
          >
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-3xl font-bold text-orange-200 font-display">
            Terms of Service
          </h1>
        </div>

        <div className="prose prose-invert prose-orange max-w-none">
          <p className="text-orange-200/70">
            Last updated: March 15, 2025
          </p>

          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Universe Solana ("we," "us," or "our"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this platform.
          </p>

          <h2>2. Use License</h2>
          <p>
            Permission is granted to temporarily access and use Universe Solana for personal, non-commercial purposes. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul>
            <li>Modify or copy the materials</li>
            <li>Use the materials for any commercial purpose</li>
            <li>Attempt to decompile or reverse engineer any software contained on Universe Solana</li>
            <li>Remove any copyright or other proprietary notations from the materials</li>
          </ul>

          <h2>3. Platform Rules</h2>
          <p>
            Users must follow these basic rules while using Universe Solana:
          </p>
          <ul>
            <li>Do not engage in any fraudulent or manipulative behavior</li>
            <li>Do not attempt to exploit bugs or vulnerabilities</li>
            <li>Do not use automated scripts or bots without explicit permission</li>
            <li>Respect other users and maintain a positive community environment</li>
          </ul>

          <h2>4. Risks and Disclaimers</h2>
          <p>
            Users acknowledge that:
          </p>
          <ul>
            <li>Cryptocurrency investments carry inherent risks</li>
            <li>Past performance does not guarantee future results</li>
            <li>Users are responsible for their own investment decisions</li>
            <li>Market conditions can be volatile and unpredictable</li>
          </ul>

          <h2>5. Limitation of Liability</h2>
          <p>
            Universe Solana shall not be liable for any damages arising out of the use or inability to use the platform. This includes but is not limited to direct, indirect, incidental, punitive, and consequential damages.
          </p>

          <h2>6. Changes to Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. Users will be notified of any changes through the platform. Continued use of Universe Solana after such modifications constitutes acceptance of the updated terms.
          </p>

          <h2>7. Contact Information</h2>
          <p>
            For any questions regarding these Terms of Service, please contact us at:
            <br />
            <a href="mailto:universesolanaoff@gmail.com" className="text-orange-400 hover:text-orange-300">
              universesolanaoff@gmail.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;