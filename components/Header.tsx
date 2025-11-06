import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="p-4 text-center border-b border-cyan-400/20 shrink-0">
      <h1 className="text-xl md:text-2xl font-bold text-cyan-300">
        Нейро сайт (Neuro Site)
      </h1>
      <p className="text-sm text-gray-300">Забудьте о скучных страницах.</p>
    </header>
  );
};

export default Header;