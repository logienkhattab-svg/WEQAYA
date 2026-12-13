import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MedsProvider } from "./context/MedsContext";
import Splash from "./screens/Splash";
import Welcome from "./screens/Welcome";
import Login from "./screens/Login";
import SignUp from "./screens/SignUp";
import ForgotPassword from "./screens/ForgotPassword";
import AppLayout from "./components/AppLayout";
import ChatButton from "./components/ChatButton";
import { ProfilePhoto, LogoutButton } from "./components/ProfileExtras";
import Home from "./screens/Home";
import Pharmacy from "./screens/Pharmacy";
import Records from "./screens/Records";
import Bracelet from "./screens/Bracelet";
import Emergency from "./screens/Emergency";
import Profile from "./screens/Profile";
import Chat from "./screens/Chat";
import AddMedicine from "./screens/AddMedicine";
import Report from "./screens/Report"; // ← اتضاف

function App() {
  return (
    <MedsProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* الـ screens اللي فيها الـ Navigation Bar وزرار الشات */}
          <Route element={<><AppLayout /><ChatButton /></>}>
            <Route path="/home" element={<Home />} />
            <Route path="/pharmacy" element={<Pharmacy />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/bracelet" element={<Bracelet />} />
            <Route path="/records" element={<Records />} />
            <Route path="/profile" element={<><ProfilePhoto /><Profile /><LogoutButton /></>} />
            <Route path="/chat" element={<Chat />} />
          </Route>

          {/* من غير bar */}
          <Route path="/add-medicine" element={<AddMedicine />} />
          <Route path="/report" element={<Report />} /> {/* ← اتضاف */}
        </Routes>
      </BrowserRouter>
    </MedsProvider>
  );
}

export default App;
