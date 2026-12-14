import { lazy, Suspense } from "react";
import { Route, Routes, BrowserRouter } from "react-router-dom";

import Loading from "./pages/Loading";

import CartProvider from "./context/CartProvider";
import BookingLayout from "./components/bookings/BookingLayout";
import WhatsAppFloatingWidget from "./components/WhatsAppFloatingWidget";

const Cart = lazy(() => import("./pages/Cart"));
const Home = lazy(() => import("./pages/Home"));
const Contact = lazy(() => import("./pages/Contact"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Bookings = lazy(() => import("./pages/Bookings"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Services = lazy(() => import("./pages/Services"));
const BookingConfirmation = lazy(() => import("./pages/BookingConfirmation"));

function App() {
    const renderMainContent = () => {
        // Renders the application routes for the main site and the training checkout.
        // Parameters: None.
        // Returns: JSX.Element - The BrowserRouter wrapping the defined Routes.
        // Example return: <BrowserRouter><Routes>...</Routes></BrowserRouter>.

        return (
            <BrowserRouter>
                <CartProvider>
                    <Suspense fallback={<span className="loading-pending hidden" />}>
                        <Routes>
                            <Route element={<BookingLayout />}>
                                <Route
                                    path="/bookings"
                                    element={<Bookings />}
                                />
                                <Route
                                    path="/cart"
                                    element={<Cart />}
                                />
                                <Route
                                    path="/checkout"
                                    element={<Checkout />}
                                />
                                <Route
                                    path="/booking/confirmation"
                                    element={<BookingConfirmation />}
                                />
                            </Route>
                            <Route
                                path="/"
                                element={<Home />}
                            />
                            <Route
                                path="/services"
                                element={(
                                    <>
                                        <Services />
                                        <WhatsAppFloatingWidget />
                                    </>
                                )}
                            />
                            <Route
                                path="/gallery"
                                element={(
                                    <>
                                        <Gallery />
                                        <WhatsAppFloatingWidget />
                                    </>
                                )}
                            />
                            <Route
                                path="/contact"
                                element={<Contact />}
                            />
                            <Route
                                path="*"
                                element={<Home />}
                            />
                        </Routes>
                    </Suspense>
                    <Loading />
                </CartProvider>
            </BrowserRouter>
        );
    };

    return (
        renderMainContent()
    );
}

export default App;
