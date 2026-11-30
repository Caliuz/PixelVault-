import { useState } from 'react';

export default function Footer() {
  const [secondaryLogoError, setSecondaryLogoError] = useState(false);

  return (
    <footer className="bg-[#090E20] border-t border-slate-800/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-slate-400">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            {!secondaryLogoError && (
              <img
                src="/logo-secundaria.png"
                alt="Logo secundária PixelVault"
                onError={() => setSecondaryLogoError(true)}
                className="h-6 w-auto object-contain"
              />
            )}
            <h3 className="text-white font-bold text-base">PixelVault</h3>
          </div>
          <p>Seu próximo nível começa aqui.</p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-1">Atendimento</h4>
          <p>WhatsApp • Seg. a sex., 9h às 18h</p>
        </div>

        <div className="md:text-right">
          <h4 className="text-white font-semibold mb-1">Compra segura. Jogo garantido.</h4>
          <p>© 2026 PixelVault. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}