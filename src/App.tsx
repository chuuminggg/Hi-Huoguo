import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import BarGuide from './pages/BarGuide'
import Home from './pages/Home'
import RecipeDetail from './pages/RecipeDetail'
import MySauceDetail from './pages/MySauceDetail'
import MyList from './pages/MyList'
import Editor from './pages/Editor'
import ShareImport from './pages/ShareImport'
import NotFound from './pages/NotFound'
import TipBoard from './pages/TipBoard'
import TipDetail from './pages/TipDetail'
import TipEditor from './pages/TipEditor'

export default function App() {
  return (
    <Routes>
      {/* 사이트 헤더 없이 가로 전체 화면으로 띄우는 소스바 안내 */}
      <Route path="sauce/:id/bar/:branch" element={<BarGuide />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="sauce/:id" element={<RecipeDetail />} />
        <Route path="my" element={<MyList />} />
        <Route path="my/new" element={<Editor />} />
        <Route path="my/:id" element={<MySauceDetail />} />
        <Route path="my/:id/edit" element={<Editor />} />
        <Route path="tips" element={<TipBoard />} />
        <Route path="tips/new" element={<TipEditor />} />
        <Route path="tips/:id" element={<TipDetail />} />
        <Route path="tips/:id/edit" element={<TipEditor />} />
        <Route path="share" element={<ShareImport />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
