import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/api';

export default function ProductCard({ product, onAddToCart }) {
  const precoBase = Number(product.preco || 0);
  const precoPix = precoBase * 0.9;
  const emEstoque = Number(product.estoque ?? 0) > 0;

  return (
    <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl overflow-hidden flex flex-col hover:border-slate-700 transition group">
      <Link to={`/produto/${product.id}`} className="relative h-48 bg-[#090E20] overflow-hidden block">
        {emEstoque ? (
          <span className="absolute top-3 left-3 z-10 bg-[#0D3B2E] text-[#34D399] text-[11px] font-bold px-2.5 py-0.5 rounded">
            10% OFF no Pix
          </span>
        ) : (
          <span className="absolute top-3 left-3 z-10 bg-slate-800/90 text-slate-300 text-[11px] font-medium px-2.5 py-0.5 rounded">
            Indisponível / Sem Estoque
          </span>
        )}
        <img
          src={getImageUrl(product.imagem_url)}
          alt={product.nome}
          className={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${
            !emEstoque ? 'opacity-40 grayscale' : ''
          }`}
        />
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <Link to={`/produto/${product.id}`} className="font-semibold text-white text-sm hover:text-blue-400 transition">
            {product.nome}
          </Link>
          <p className="text-xs text-slate-400 mt-1">{product.descricao}</p>

          <div className="mt-4">
            <span className="text-xs text-slate-500 line-through block">
              R$ {precoBase.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-xl font-bold text-white block mt-0.5">
              R$ {precoPix.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-slate-400">no Pix • 10% OFF</span>
          </div>
        </div>

        <button
          disabled={!emEstoque}
          onClick={() => onAddToCart(product)}
          className={`mt-4 w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            emEstoque
              ? 'bg-[#0044FF] hover:bg-[#0037CC] text-white cursor-pointer'
              : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
          }`}
        >
          {emEstoque ? (
            <>
              <Plus className="w-3.5 h-3.5" /> Adicionar à Sacola
            </>
          ) : (
            'Indisponível'
          )}
        </button>
      </div>
    </div>
  );
}