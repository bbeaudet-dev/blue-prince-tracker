import Grid from './components/Grid';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Blue Prince Tracker</h1>
        </div>
      </header>

      <main className="container mx-auto py-6">
        <Grid />
      </main>
    </div>
  );
}
