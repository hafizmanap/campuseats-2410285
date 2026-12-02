import { Suspense } from "react";
import { Outlet } from "react-router";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import { Loading } from "./Status.jsx";

function Layout() {
    return (
        <>
            <Header />
            <main className="container">
                <Suspense fallback={<Loading />}> {/* shown while a lazy page downloads */}
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
        </>
    );
}

export default Layout;
