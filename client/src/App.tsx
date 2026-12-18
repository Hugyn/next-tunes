import { ResultsList } from './features/search/ResultsList';
import { SearchForm } from './features/search/SearchForm';

function App() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <h1 className="text-2xl font-bold text-slate-900">next-tunes</h1>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <SearchForm />
        <ResultsList />
      </main>
    </>
  );
}

export default App;
