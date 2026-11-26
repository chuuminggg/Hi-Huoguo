import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import RecipeDetail from './pages/RecipeDetail'
import Editor from './pages/Editor'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="sauce/:id" element={<RecipeDetail />} />
        <Route path="my/new" element={<Editor />} />
        <Route path="my/:id/edit" element={<Editor />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
