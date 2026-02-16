import { useState, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ChakraProvider, CSSReset, Box } from '@chakra-ui/react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import AvailableSurveys from './pages/AvailableSurveys'
import SurveyDetail from './pages/SurveyDetail'
import UserDashboard from './pages/UserDashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import { authService } from './services/api'

interface User {
  id: number;
  username: string;
  email: string;
  points: number;
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function App() {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string) => {
    const response = await authService.login(email, password);
    setUser(response.user);
    return response;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <ChakraProvider>
      <CSSReset />
      <BrowserRouter>
        <AuthContext.Provider
          value={{
            user,
            setUser,
            isAuthenticated: !!user,
            login,
            logout
          }}
        >
          <Box>
            <Navbar />
            <Box p={4}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/surveys"
                  element={
                    user ? <AvailableSurveys /> : <Navigate to="/login" />
                  }
                />
                <Route
                  path="/surveys/:id"
                  element={
                    user ? <SurveyDetail /> : <Navigate to="/login" />
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    user ? <UserDashboard /> : <Navigate to="/login" />
                  }
                />
              </Routes>
            </Box>
          </Box>
        </AuthContext.Provider>
      </BrowserRouter>
    </ChakraProvider>
  )
}

export default App
