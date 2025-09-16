import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivacyPolicy: React.FC = () => {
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
            Privacy Policy
          </h1>
        </div>

        <div className="prose prose-invert prose-orange max-w-none">
          <p className="text-orange-200/70">
            Last updated: March 15, 2025
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            We collect the following types of information:
          </p>
          <ul>
            <li>Wallet addresses and transaction data</li>
            <li>Usage data and platform interactions</li>
            <li>Communication preferences</li>
            <li>Technical information about your device and connection</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>
            Your information is used to:
          </p>
          <ul>
            <li>Provide and maintain our services</li>
            <li>Process your transactions</li>
            <li>Send you important updates and notifications</li>
            <li>Improve our platform and user experience</li>
            <li>Detect and prevent fraudulent activities</li>
          </ul>

          <h2>3. Information Sharing</h2>
          <p>
            We do not sell your personal information. We may share your information with:
          </p>
          <ul>
            <li>Service providers who assist in platform operations</li>
            <li>Legal authorities when required by law</li>
            <li>Other users for specific platform functionalities (with your consent)</li>
          </ul>

          <h2>4. Data Security</h2>
          <p>
            We implement appropriate security measures to protect your information, including:
          </p>
          <ul>
            <li>Encryption of sensitive data</li>
            <li>Regular security audits</li>
            <li>Access controls and monitoring</li>
            <li>Secure data storage practices</li>
          </ul>

          <h2>5. Your Rights</h2>
          <p>
            You have the right to:
          </p>
          <ul>
            <li>Access your personal information</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of certain data processing activities</li>
          </ul>

          <h2>6. Cookies and Tracking</h2>
          <p>
            We use cookies and similar technologies to:
          </p>
          <ul>
            <li>Remember your preferences</li>
            <li>Analyze platform usage</li>
            <li>Improve user experience</li>
            <li>Provide personalized content</li>
          </ul>

          <h2>7. Contact Us</h2>
          <p>
            For any privacy-related questions or concerns, please contact us at:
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

export default PrivacyPolicy;