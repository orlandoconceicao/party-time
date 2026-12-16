import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Parties from './pages/Parties'
import PartyCreate from './pages/PartyCreate'
import PartyDetails from './pages/PartyDetails'
import PartyEdit from './pages/PartyEdit'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="parties" element={<Parties />} />
          <Route path="parties/new" element={<PartyCreate />} />
          <Route path="parties/:id/edit" element={<PartyEdit />} />
          <Route path="parties/:id" element={<PartyDetails />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
