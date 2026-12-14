import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Kids from './pages/Kids.jsx'
import Men from './pages/Men.jsx'
import Women from './pages/Women.jsx'
import SingleProducts from './pages/SingleProducts.jsx'
import Checkout from './pages/Checkout.jsx'
import PaymentVerified from './pages/PaymentVerified.jsx'
import { UserProvider } from './context/UserProvider.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import VerifyAccount from './pages/VerifyAccount.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import { ProductProvider } from './context/ProductProvider.jsx'

const router = createBrowserRouter([{
	element: <App />,
	path: "/",
	children: [
		{
			element: <Home/>,
			index: true,
		},
		{
			element: <About/>,
			path: 'about'
		},
		{
			element: <Contact/>,
			path: 'contact'
		},
		{
			element: <Kids/>,
			path: 'kids'
		},
		{
			element: <Men/>,
			path: 'men'
		},
		{
			element: <Women/>,
			path: 'women'
		},
		{
			element: <SingleProducts/>,
			path: 'singleProduct/:id'
		},
		{
			element: <Checkout/>,
			path: "checkout"
		},
		{
			element: <PaymentVerified/>,
			path: "payment/verified"
		},
		{
			element: <Register/>,
			path: "register"
		},
		{
			element: <Login/>,
			path: "login"
		},
		{
			element: <Profile/>,
			path: "profile"
		},
		{
			element: <VerifyAccount/>,
			path: "verify-account"
		},
		{
			element: <ResetPassword/>,
			path: "reset-password"
		}
	]
}])

createRoot(document.getElementById('root')).render(
	<UserProvider>
		<ProductProvider>
			<StrictMode>
    		<RouterProvider router={router}/>
  		</StrictMode>,
		</ProductProvider>
	</UserProvider>,
);
