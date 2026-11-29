import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import ProductCard from '../components/ProductCard';

const CATEGORIA_MAP = {
  'Computadores': 'computador',
  'Hardware': 'hardware',
  'Periféricos': 'periferico',
  'Jogos Digitais': 'jogo_digital',
};

export default function Catalogo({
  searchTerm,
  selectedCategory,
  setSelectedCategory,
  onlyOffers,
  setOnlyOffers,
  onAddToCart,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ordenacao, setOrdenacao] = useState('relevantes');
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [searchTerm, selectedCategory, statusFilter, onlyOffers]);

  useEffect(() => {
    let ativo = true;

    async function carregarProdutos() {
      setLoading(true);
      setErro('');

      try {
        const params = new URLSearchParams();
        params.set('pagina', String(pagina));
        params.set('limite', '8');

        if (searchTerm.trim()) {
          params.set('busca', searchTerm.trim());
        }

        const catEnum = CATEGORIA_MAP[selectedCategory];
        if (selectedCategory !== 'Todos os produtos' && catEnum) {
          params.set('categoria', catEnum);
        }

        if (statusFilter === 'inStock') {
          params.set('status', 'disponivel');
        }

        const data = await apiRequest(`/produtos?${params.toString()}`);
        if (!ativo) return;

        let lista = data.produtos || [];
        if (onlyOffers) {
          lista = lista.filter((p) => Number(p.estoque ?? 0) > 0);
        }

        if (ordenacao === 'menor_preco') {
          lista = [...lista].sort((a, b) => Number(a.preco) - Number(b.preco));
        } else if (ordenacao === 'maior_preco') {
          lista = [...lista].sort((a, b) => Number(b.preco) - Number(a.preco));
        }

        setProducts(lista);
        setTotalPaginas(data.paginacao?.totalPaginas || 1);
      } catch (err) {
        if (ativo) setErro(err.message || 'Erro ao carregar produtos.');
      } finally {
        if (ativo) setLoading(false);
      }
    }

    carregarProdutos();
    return () => {
      ativo = false;
    };
  }, [searchTerm, selectedCategory, statusFilter, onlyOffers, ordenacao, pagina]);

  return (
    <main className="max-w-7xl mx-auto px-4 pt-6">
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#0C1430] via-[#101C42] to-[#0B122B] border border-slate-800/80 grid grid-cols-1 lg:grid-cols-2">
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <span className="text-[11px] font-bold tracking-widest text-blue-400 uppercase mb-3">
            HARDWARE DE ELITE. PREÇO DE OUTRO NÍVEL.
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
            Seu próximo nível começa com um upgrade.
          </h1>
          <p className="text-sm text-slate-400 mt-3">
            10% de desconto no Pix em todo o catálogo.
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                setOnlyOffers(true);
                document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 bg-[#0044FF] hover:bg-[#0037CC] text-white text-xs font-semibold px-5 py-3 rounded-lg transition cursor-pointer"
            >
              Explorar ofertas <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="h-64 lg:h-auto relative">
          <img
            src="https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=900&q=80"
            alt="Setup Gamer PixelVault"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101C42] via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      <section id="catalogo" className="mt-10 scroll-mt-32">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {onlyOffers ? 'Ofertas da Semana' : 'Encontre seu próximo upgrade'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {onlyOffers
                ? 'Produtos disponíveis com 10% OFF no Pix.'
                : 'Performance para jogar. Liberdade para escolher.'}
            </p>
          </div>
          <span className="text-xs text-slate-400">{products.length} produtos exibidos</span>
        </div>

        <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end mb-8">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5">Categoria</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setOnlyOffers(false);
                setSelectedCategory(e.target.value);
              }}
              className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0044FF]"
            >
              <option value="Todos os produtos">Todas as categorias</option>
              <option value="Computadores">Computadores</option>
              <option value="Hardware">Hardware</option>
              <option value="Periféricos">Periféricos</option>
              <option value="Jogos Digitais">Jogos Digitais</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0044FF]"
            >
              <option value="all">Disponível e indisponível</option>
              <option value="inStock">Somente em estoque</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5">Ordenar por</label>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0044FF]"
            >
              <option value="relevantes">Mais recentes</option>
              <option value="menor_preco">Menor preço</option>
              <option value="maior_preco">Maior preço</option>
            </select>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('Todos os produtos');
              setStatusFilter('all');
              setOnlyOffers(false);
              setOrdenacao('relevantes');
            }}
            className="w-full bg-[#162144] hover:bg-[#1E2C59] text-slate-200 text-xs font-medium py-2 px-4 rounded-lg border border-slate-700/60 transition cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>

        {loading && <p className="text-xs text-slate-400 py-8">Carregando produtos...</p>}
        {!loading && erro && <p className="text-xs text-rose-400 py-8">{erro}</p>}

        {!loading && !erro && products.length === 0 && (
          <p className="text-xs text-slate-400 py-8">Nenhum produto encontrado para esse filtro.</p>
        )}

        {!loading && !erro && products.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
              ))}
            </div>

            {totalPaginas > 1 && (
              <div className="flex justify-center items-center gap-3 mt-8 text-xs">
                <button
                  disabled={pagina <= 1}
                  onClick={() => setPagina((p) => p - 1)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#131C3A] text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Anterior
                </button>
                <span className="text-slate-400">
                  Página {pagina} de {totalPaginas}
                </span>
                <button
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina((p) => p + 1)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#131C3A] text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Próxima
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}