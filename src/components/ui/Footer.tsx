import React from 'react';

interface FooterProps {
  children?: React.ReactNode;
}

const Footer: React.FC<FooterProps> = ({ children }) => (
  <footer className="bg-white/80 border-t border-gray-200/60 text-center py-4 text-gray-600 text-sm mt-auto">
    {children}
  </footer>
);

export default Footer;
