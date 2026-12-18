import { ResultsList } from './features/search/ResultsList';
import { SearchForm } from './features/search/SearchForm';

function App() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/90 backdrop-blur">
        <div className="mx-auto grid max-w-5xl gap-3 px-4 py-4 sm:grid-cols-[1fr_minmax(0,36rem)_1fr] sm:items-center">
          <h1 className="text-xl font-bold text-slate-900">next-tunes</h1>
          <SearchForm />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <ResultsList />
      </main>
    </>
  );
}

export default App;
