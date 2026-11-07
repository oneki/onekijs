import TopBar from './components/TopBar';
import ProductsPage from './pages/ProductsPage';

export default function App() {
  return (
    <>
      <TopBar />
      <main className="container">
        <ProductsPage />
      </main>
    </>
  );
}
