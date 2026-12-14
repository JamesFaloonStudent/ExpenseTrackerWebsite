import { Route, Routes } from 'react-router'
import './App.css'
import { AddExpensePage } from './Pages/AddExpensePage'
import { HomePage } from './Pages/HomePage'
import { Header } from './components/header'


function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/add" element={<AddExpensePage />} />
        
      </Routes>
    </>
  )
}

export default App
