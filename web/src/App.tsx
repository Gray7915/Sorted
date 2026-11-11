import { Routes, Route } from 'react-router'
import './App.css'
import Email from './pages/Email'
import Calendar from './pages/Calendar'
import Navbar from './components/Navbar'
import ClientsTest from './ClientsTest'

function App() {
  return (
    <>
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Email />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/email" element={<Email />} />
        </Routes>
        <ClientsTest />
      </main>
    </>
  )
}

export default App