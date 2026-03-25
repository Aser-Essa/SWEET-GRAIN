import { Routes, Route } from 'react-router'
import HomePage from './pages/HomePage'
import MenuPage from './pages/MenuPage'
import BakeryPage from './pages/BakeryPage'
import CookiesPage from './pages/CookiesPage'
import CakePage from './pages/CakePage'
import GalleryPage from './pages/GalleryPage'
import OrderPage from './pages/OrderPage'

export function Router() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/bakery" element={<BakeryPage />} />
      <Route path="/cookies" element={<CookiesPage />} />
      <Route path="/cake" element={<CakePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/order" element={<OrderPage />} />
    </Routes>
  )
}
