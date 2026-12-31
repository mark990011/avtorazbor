import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import AdminLayout from '@/components/admin/AdminLayout'
import HomePage from '@/pages/HomePage'
import CatalogPage from '@/pages/CatalogPage'
import ProductPage from '@/pages/ProductPage'
import LoginPage from '@/pages/LoginPage'
import AdminProductsPage from '@/pages/admin/AdminProductsPage'
import ProductFormPage from '@/pages/admin/ProductFormPage'
import NotFoundPage from '@/pages/NotFoundPage'

// HashRouter — для GitHub Pages. При переезде на свой домен заменим на BrowserRouter.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/product/:productId" element={<ProductPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:productId/edit" element={<ProductFormPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
